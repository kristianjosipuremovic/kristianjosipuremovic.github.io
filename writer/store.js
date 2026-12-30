// Reading and writing entries. Drafts live outside the repo because the repo is public.
import { copyFile, mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { parse } from 'yaml';
import { sections } from '../src/sections.ts';

export const repo = path.resolve(import.meta.dirname, '..');
export const drafts = process.env.WRITER_DRAFTS || path.join(homedir(), 'notebook-drafts');
const content = path.join(repo, 'src/content');
const publicImages = path.join(repo, 'public/images');
const draftImages = path.join(drafts, 'images');

export class UserError extends Error {}

const slugPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const draftPattern = /^[a-f0-9-]{36}$/;
const imagePattern = /^[a-z0-9-]+\.(png|jpe?g|gif|webp|avif)$/;

/** "labs/modbus" -> its file, refusing anything that is not a real section and a plain slug. */
export function entryFile(id) {
  const [section, slug, ...rest] = String(id).split('/');
  if (rest.length || !Object.hasOwn(sections, section) || !slugPattern.test(slug ?? '')) {
    throw new UserError('The address can only use lowercase letters, numbers and single dashes.');
  }
  return path.join(content, section, `${slug}.md`);
}

function draftFile(key) {
  if (!draftPattern.test(key)) throw new UserError('Unknown draft.');
  return path.join(drafts, `${key}.md`);
}

function split(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { meta: {}, body: text };
  // The core schema has no date type, so dates stay the strings that were typed.
  return { meta: parse(match[1]) ?? {}, body: match[2].replace(/^\n+/, '') };
}

function join(fields, body) {
  const lines = Object.entries(fields)
    .filter(([, value]) => value !== undefined && value !== '' && value !== false && value?.length !== 0)
    .map(([key, value]) => `${key}: ${key === 'date' ? value : JSON.stringify(value)}`);
  return `---\n${lines.join('\n')}\n---\n\n${body.trim()}\n`;
}

async function read(file) {
  return split(await readFile(file, 'utf8'));
}

const list = (dir) =>
  readdir(dir).then(
    (names) => names.filter((name) => name.endsWith('.md')),
    () => [],
  );

/** Write beside the target, then swap it in, so a crash cannot leave half a file. */
async function write(file, text) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(`${file}.tmp`, text);
  await rename(`${file}.tmp`, file);
}

const summary = (meta) => ({ title: String(meta.title ?? ''), date: String(meta.date ?? '') });

export async function listAll() {
  const draftList = await Promise.all(
    (await list(drafts)).map(async (name) => {
      const { meta } = await read(path.join(drafts, name));
      return { key: name.slice(0, -3), section: meta.section, source: meta.source, saved: meta.saved ?? '', ...summary(meta) };
    }),
  );
  const published = [];
  for (const section of Object.keys(sections)) {
    for (const name of await list(path.join(content, section))) {
      const { meta } = await read(path.join(content, section, name));
      published.push({ id: `${section}/${name.slice(0, -3)}`, section, hidden: Boolean(meta.draft), ...summary(meta) });
    }
  }
  published.sort((a, b) => b.date.localeCompare(a.date));
  draftList.sort((a, b) => b.saved.localeCompare(a.saved));
  return { drafts: draftList, published };
}

const form = ({ meta, body }) => ({
  section: meta.section,
  title: String(meta.title ?? ''),
  date: String(meta.date ?? ''),
  description: meta.description ?? '',
  tags: meta.tags ?? [],
  status: meta.status ?? '',
  link: meta.link ?? '',
  source: meta.source,
  body,
});

export const readDraft = async (key) => ({ key, ...form(await read(draftFile(key))) });

export async function readPublished(id) {
  return { ...form(await read(entryFile(id))), section: id.split('/')[0], source: id };
}

export async function saveDraft(entry) {
  const key = entry.key || randomUUID();
  const { section, source, title, date, description, tags, status, link, body } = entry;
  await write(
    draftFile(key),
    join({ section, source, saved: new Date().toISOString(), title, date, description, tags, status, link }, String(body)),
  );
  return { key };
}

/** Deleted drafts are moved, not erased. */
export async function trashDraft(key) {
  const trash = path.join(drafts, 'trash');
  await mkdir(trash, { recursive: true });
  await rename(draftFile(key), path.join(trash, `${key}.md`));
}

export async function saveImage(name, data) {
  const ext = path.extname(name).toLowerCase();
  const base = path.basename(name, path.extname(name)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const file = `${base || 'image'}-${randomUUID().slice(0, 6)}${ext}`;
  if (!imagePattern.test(file)) throw new UserError('Images need to be PNG, JPEG, GIF, WebP or AVIF.');
  await mkdir(draftImages, { recursive: true });
  await writeFile(path.join(draftImages, file), data);
  return `/images/${file}`;
}

export async function readImage(name) {
  if (!imagePattern.test(name)) return undefined;
  for (const dir of [draftImages, publicImages]) {
    const data = await readFile(path.join(dir, name)).catch(() => undefined);
    if (data) return data;
  }
}

/**
 * Put a draft into the site's folders. Returns the files touched and a way to undo it.
 */
export async function placeInSite(key, slug) {
  const { meta, body } = await read(draftFile(key));
  const title = String(meta.title ?? '').trim();
  if (!title) throw new UserError('Give the entry a title first.');
  if (!body.trim()) throw new UserError('The entry is empty.');
  const date = String(meta.date);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date).toJSON()?.slice(0, 10) !== date) {
    throw new UserError('Pick a date first.');
  }

  const id = `${meta.section}/${slug}`;
  const target = entryFile(id);
  const old = meta.source ? entryFile(meta.source) : undefined;
  if (target !== old && (await readFile(target).catch(() => undefined))) {
    throw new UserError(`There is already an entry at /${id}/. Change the address.`);
  }

  const before = new Map();
  const remember = async (file) => before.set(file, await readFile(file).catch(() => undefined));
  const undo = async () => {
    for (const [file, data] of before) await (data === undefined ? rm(file, { force: true }) : writeFile(file, data));
  };

  try {
    await remember(target);
    await write(
      target,
      join({ title, date, description: meta.description, tags: meta.tags, status: meta.status, link: meta.link }, body),
    );
    if (old && old !== target) {
      await remember(old);
      await rm(old, { force: true });
    }
    for (const [, name] of body.matchAll(/\/images\/([a-z0-9-]+\.[a-z]+)/g)) {
      const from = path.join(draftImages, name);
      const to = path.join(publicImages, name);
      if (before.has(to) || !(await readFile(from).catch(() => undefined))) continue;
      await remember(to);
      await mkdir(publicImages, { recursive: true });
      await copyFile(from, to);
    }
  } catch (error) {
    await undo();
    throw error;
  }
  return { id, title, isNew: !old, files: [...before.keys()].map((file) => path.relative(repo, file)), undo };
}

/** Take an entry off the site and keep it as a draft. */
export async function takeOffSite(id) {
  const file = entryFile(id);
  const text = await readFile(file, 'utf8');
  const entry = await readPublished(id);
  const { key } = await saveDraft({ ...entry, source: undefined });
  await rm(file);
  return {
    key,
    id,
    title: entry.title,
    files: [path.relative(repo, file)],
    undo: async () => {
      await writeFile(file, text);
      await rm(draftFile(key), { force: true });
    },
  };
}
