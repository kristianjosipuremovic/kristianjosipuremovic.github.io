// The path from this laptop to the live site: build, commit, push.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { repo, placeInSite, takeOffSite, trashDraft, UserError } from './store.js';

let token = '';

function run(command, args, env = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd: repo, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    child.stdout.on('data', (data) => (output += data));
    child.stderr.on('data', (data) => (output += data));
    child.on('error', (error) => resolve({ ok: false, output: error.message }));
    // A remote URL can have a token in it. Never let one reach the screen.
    child.on('close', (code) => resolve({ ok: code === 0, output: output.replace(/\/\/[^@/\s]+@/g, '//').trim() }));
  });
}

const git = (...args) => run('git', args);

/** Talks to GitHub without ever blocking on a hidden terminal prompt. */
async function gitRemote(...args) {
  const quiet = { GIT_TERMINAL_PROMPT: '0', GIT_ASKPASS: 'true', SSH_ASKPASS: 'true' };
  if (!token) return run('git', args, quiet);
  // Leave any old token in the remote URL out of it, so the new one is what GitHub sees.
  const url = (await git('remote', 'get-url', 'origin')).output;
  return run('git', ['-c', 'credential.helper=', '-c', `remote.origin.pushurl=${url}`, ...args], {
    ...quiet,
    GIT_ASKPASS: path.join(import.meta.dirname, 'askpass.sh'),
    WRITER_GITHUB_TOKEN: token,
  });
}

const needsToken = (output) =>
  /could not read (Username|Password)|Authentication failed|Invalid username or (password|token)|error: 40[13]|Permission to .* denied/i.test(output);

const lastLines = (text) => text.split('\n').slice(-12).join('\n');

/** Commits that are on this laptop but not on GitHub yet. */
export async function waiting() {
  const { ok, output } = await git('rev-list', '--count', 'origin/main..main');
  return ok ? Number(output) : 0;
}

export async function push(newToken) {
  if (newToken) token = newToken.trim();
  const result = await gitRemote('push', 'origin', 'main');
  if (result.ok) return { live: true };
  if (needsToken(result.output)) {
    const rejected = Boolean(token);
    token = '';
    return { live: false, needsToken: true, message: rejected ? 'GitHub did not accept that token.' : '' };
  }
  return { live: false, message: `Saved on this laptop, but GitHub could not be updated.\n${lastLines(result.output)}` };
}

async function ready() {
  const branch = (await git('branch', '--show-current')).output;
  if (branch !== 'main') throw new UserError(`The repo is on the branch "${branch}". Switch to main to publish.`);
  const fetched = await gitRemote('fetch', 'origin', 'main');
  if (!fetched.ok) return; // Offline or signed out. The push step reports it.
  const merged = await git('merge', '--ff-only', 'origin/main');
  if (!merged.ok) {
    throw new UserError(`GitHub has changes that do not combine cleanly with this laptop.\n${lastLines(merged.output)}`);
  }
}

async function ship(change, message) {
  try {
    const build = await run(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build']);
    if (!build.ok) throw new UserError(`The site would not build, so nothing was published.\n${lastLines(build.output)}`);
    const added = await git('add', '-A', '--', ...change.files);
    const commit = added.ok ? await git('commit', '-m', message, '--', ...change.files) : added;
    if (!commit.ok && !/nothing to commit|nothing added|no changes added/.test(commit.output)) {
      throw new UserError(`Git could not save the change, so nothing was published.\n${lastLines(commit.output)}`);
    }
  } catch (error) {
    await change.undo();
    await git('reset', '-q', '--', ...change.files);
    throw error;
  }
}

// One at a time: two overlapping publishes would fight over the same git index.
let queue = Promise.resolve();
const oneAtATime = (task) => (queue = queue.catch(() => {}).then(task));

/** Resolves once nothing is being published. */
export const idle = () => queue.catch(() => {});

export const publish = (key, slug) =>
  oneAtATime(async () => {
    await ready();
    const change = await placeInSite(key, slug);
    await ship(change, `${change.isNew ? 'Add' : 'Update'} ${change.id}`);
    await trashDraft(key);
    return { id: change.id, ...(await push()) };
  });

export const unpublish = (id) =>
  oneAtATime(async () => {
    await ready();
    const change = await takeOffSite(id);
    await ship(change, `Remove ${id}`);
    return { key: change.key, ...(await push()) };
  });
