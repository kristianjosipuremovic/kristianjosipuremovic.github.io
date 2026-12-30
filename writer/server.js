// The writing app. Run with `npm run write`. Listens on this computer only.
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { createServer as createVite } from 'vite';
import * as store from './store.js';
import { publish, unpublish, push, waiting, idle } from './publish.js';

const port = Number(process.env.WRITER_PORT) || 4400;
const origin = `http://localhost:${port}`;

// Opened from the applications menu there is no terminal to stop the app from,
// so it stops itself once its window has been closed for a few seconds.
const quitWithWindow = process.argv.includes('--quit-with-window');
let windows = 0;
let quitTimer;

function quitSoon(seconds) {
  clearTimeout(quitTimer);
  if (!quitWithWindow) return;
  quitTimer = setTimeout(async () => {
    await idle();
    if (!windows) process.exit();
  }, seconds * 1000);
}

/** Each window holds this request open for as long as it exists. */
function windowOpened(response) {
  windows += 1;
  clearTimeout(quitTimer);
  response.writeHead(200, { 'Content-Type': 'text/event-stream' });
  response.write(':\n\n');
  response.on('close', () => {
    windows -= 1;
    if (!windows) quitSoon(5);
  });
}

const routes = {
  'GET /api/entries': async () => ({ ...(await store.listAll()), waiting: await waiting() }),
  'GET /api/draft': ({ query }) => store.readDraft(query.get('key')),
  'GET /api/published': ({ query }) => store.readPublished(query.get('id')),
  'POST /api/draft': ({ json }) => store.saveDraft(json()),
  'POST /api/trash': async ({ json }) => (await store.trashDraft(json().key), {}),
  'POST /api/image': async ({ query, body }) => ({ url: await store.saveImage(query.get('name') ?? '', body) }),
  'POST /api/publish': ({ json }) => publish(json().key, json().slug),
  'POST /api/unpublish': ({ json }) => unpublish(json().id),
  'POST /api/push': ({ json }) => push(json().token),
};

async function readBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 25 * 1024 * 1024) throw new store.UserError('That file is over 25 MB.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

const server = createServer();
const vite = await createVite({
  root: import.meta.dirname,
  configFile: false,
  appType: 'spa',
  publicDir: false,
  logLevel: 'warn',
  cacheDir: path.join(store.repo, 'node_modules/.vite-writer'),
  optimizeDeps: { include: ['@milkdown/crepe', '@milkdown/kit/core'] },
  server: { middlewareMode: true, hmr: { server }, watch: null, fs: { allow: [store.repo] } },
});

server.on('request', async (request, response) => {
  const reply = (status, data) => {
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(data));
  };

  // This server can push to a public site, so other web pages must not be able to reach it:
  // the Host check stops DNS rebinding, the Origin check stops cross-site requests.
  if (request.headers.host !== `localhost:${port}`) return reply(403, { error: 'Open the app at ' + origin });
  if (request.method !== 'GET' && request.headers.origin !== origin) return reply(403, { error: 'Not allowed.' });

  const url = new URL(request.url, origin);
  try {
    if (url.pathname.startsWith('/images/')) {
      const data = await store.readImage(url.pathname.slice('/images/'.length));
      const type = path.extname(url.pathname).slice(1).replace('jpg', 'jpeg');
      response.writeHead(data ? 200 : 404, data ? { 'Content-Type': `image/${type}` } : {});
      return response.end(data);
    }
    if (!url.pathname.startsWith('/api/')) return vite.middlewares(request, response);

    if (url.pathname === '/api/window') return windowOpened(response);

    const route = routes[`${request.method} ${url.pathname}`];
    if (!route) return reply(404, { error: 'Not found.' });
    const body = await readBody(request);
    reply(200, await route({ query: url.searchParams, body, json: () => JSON.parse(body) }));
  } catch (error) {
    if (!(error instanceof store.UserError)) console.error(error);
    reply(error instanceof store.UserError ? 400 : 500, { error: error.message });
  }
});

function openWindow() {
  if (process.env.WRITER_NO_WINDOW) return;
  const chrome = spawn('google-chrome', [`--app=${origin}`], { detached: true, stdio: 'ignore' });
  chrome.on('error', () => {
    spawn('xdg-open', [origin], { detached: true, stdio: 'ignore' }).on('error', () => {});
  });
  chrome.unref();
}

server.on('error', (error) => {
  if (error.code !== 'EADDRINUSE') throw error;
  console.log(`Already running at ${origin}`);
  openWindow();
  vite.close();
});
server.listen(port, 'localhost', () => {
  console.log(`Writing at ${origin}\nDrafts are kept in ${store.drafts}\nPress Ctrl+C to stop.`);
  openWindow();
  quitSoon(60);
});
