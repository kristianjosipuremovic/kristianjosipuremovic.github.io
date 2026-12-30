import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/jetbrains-mono';
import '../src/styles/global.css';
import './writer.css';
import { sections } from '../src/sections.ts';
import { openEditor, editorText } from './editor.js';

const $ = (id) => document.getElementById(id);
const form = $('entry');
const fields = form.elements;

/** What is open: `key` once it has a draft on disk, `source` if it is already on the site. */
let current = {};
let dirty = false;
let timer;
let saving = Promise.resolve();
let busy = false;

async function api(path, body) {
  const response = await fetch(`/api/${path}`, body && { method: 'POST', body: JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

function say(text, isError = false) {
  $('state').textContent = text;
  $('state').classList.toggle('error', isError);
}

/** Run something the person asked for, and show it if it fails. */
async function attempt(task) {
  try {
    await task();
  } catch (error) {
    say(error.message === 'Failed to fetch' ? 'The app has stopped. Run npm run write again.' : error.message, true);
  }
}

// Saving

function changed() {
  dirty = true;
  say('Saving…');
  clearTimeout(timer);
  timer = setTimeout(() => attempt(save), 700);
}

function save() {
  clearTimeout(timer);
  saving = saving.catch(() => {}).then(async () => {
    if (!dirty) return;
    dirty = false;
    const isNew = !current.key;
    try {
      const { key } = await api('draft', {
        key: current.key,
        source: current.source,
        section: fields.section.value,
        title: fields.title.value.trim(),
        date: fields.date.value,
        description: fields.description.value.trim(),
        tags: fields.tags.value.split(',').map((tag) => tag.trim()).filter(Boolean),
        status: fields.status.value.trim(),
        link: fields.link.value.trim(),
        body: editorText(),
      });
      current.key = key;
    } catch (error) {
      dirty = true;
      throw error;
    }
    if (!dirty) say('Saved on this laptop');
    if (isNew) showButtons();
    await showLists();
  });
  return saving;
}

// Opening

const today = () => new Date().toLocaleDateString('sv');
const grow = (area) => {
  area.style.height = 'auto';
  area.style.height = `${area.scrollHeight}px`;
};

async function open(entry) {
  current = { key: entry.key, source: entry.source };
  fields.section.value = entry.section ?? 'journal';
  fields.title.value = entry.title ?? '';
  fields.date.value = entry.date ?? today();
  fields.description.value = entry.description ?? '';
  fields.tags.value = (entry.tags ?? []).join(', ');
  fields.status.value = entry.status ?? '';
  fields.link.value = entry.link ?? '';
  form.querySelector('details').open = Boolean(entry.status || entry.link);
  grow(fields.title);
  grow(fields.description);
  await openEditor($('editor'), entry.body ?? '', { onChange: changed, upload });
  dirty = false;
  say(entry.key ? 'Draft' : entry.source ? 'On the site' : '');
  showButtons();
  await showLists();
  scrollTo(0, 0);
  if (!entry.title) fields.title.focus();
}

async function go(load) {
  if (busy) return;
  await save();
  await open(await load());
}

async function upload(file) {
  const response = await fetch(`/api/image?name=${encodeURIComponent(file.name)}`, { method: 'POST', body: file });
  const data = await response.json();
  if (response.ok) return data.url;
  say(data.error, true);
  throw new Error(data.error);
}

// Sidebar

function showButtons() {
  $('publish').textContent = current.source ? 'Publish changes' : 'Publish';
  $('publish').disabled = busy;
  $('new').disabled = busy;
  $('remove').disabled = busy;
  $('remove').hidden = !current.key && !current.source;
  $('remove').textContent = !current.key ? 'Take off site' : current.source ? 'Discard changes' : 'Delete draft';
}

function group(title, items) {
  const heading = document.createElement('h2');
  heading.className = 'rule';
  heading.textContent = title;
  const list = document.createElement('ul');
  for (const { label, note, open: load, active } of items) {
    const button = document.createElement('button');
    button.textContent = label;
    if (active) button.setAttribute('aria-current', 'true');
    button.onclick = () => attempt(() => go(load));
    const detail = document.createElement('span');
    detail.className = 'label';
    detail.textContent = note;
    const item = document.createElement('li');
    item.append(button, detail);
    list.append(item);
  }
  return [heading, list];
}

async function showLists() {
  const { drafts, published, waiting } = await api('entries');
  const editing = new Set(drafts.map((draft) => draft.source));
  const nodes = [];
  if (drafts.length) {
    nodes.push(
      ...group('Drafts', drafts.map((draft) => ({
        label: draft.title || 'Untitled',
        note: draft.source ? 'Edits' : (sections[draft.section]?.title ?? ''),
        active: draft.key === current.key,
        open: () => api(`draft?key=${draft.key}`),
      }))),
    );
  }
  for (const [section, { title }] of Object.entries(sections)) {
    const items = published.filter((entry) => entry.section === section && !editing.has(entry.id));
    if (!items.length) continue;
    nodes.push(
      ...group(title, items.map((entry) => ({
        label: entry.title,
        note: entry.hidden ? 'Hidden' : entry.date,
        active: !current.key && entry.id === current.source,
        open: () => api(`published?id=${entry.id}`),
      }))),
    );
  }
  $('lists').replaceChildren(...nodes);
  $('waiting').hidden = busy || !waiting;
  $('waiting').textContent = 'Send to GitHub';
}

// Dialog

function ask({ title, text, yes, slug, token }) {
  const dialog = $('confirm');
  $('confirm-title').textContent = title;
  $('confirm-text').textContent = text;
  $('confirm-yes').textContent = yes;
  $('slug-row').hidden = slug === undefined;
  $('slug').disabled = $('slug').required = false;
  $('slug').disabled = slug === undefined;
  $('slug').required = slug !== undefined;
  $('slug').value = slug ?? '';
  $('slug-section').textContent = `/${fields.section.value}/`;
  $('token-row').hidden = !token;
  $('token').disabled = !token;
  $('token').required = Boolean(token);
  $('token').value = '';
  dialog.returnValue = '';
  dialog.showModal();
  (slug !== undefined ? $('slug') : token ? $('token') : $('confirm-yes')).focus();
  return new Promise((resolve) => {
    dialog.onclose = () => resolve(dialog.returnValue === 'yes');
  });
}

// Publishing

async function whileBusy(message, task) {
  busy = true;
  $('editor').inert = form.inert = true;
  showButtons();
  say(message);
  try {
    return await task();
  } finally {
    busy = false;
    $('editor').inert = form.inert = false;
    showButtons();
  }
}

/** Finish getting a commit to GitHub, asking for a token if it wants one. */
async function deliver(result, done) {
  while (result.needsToken) {
    const agreed = await ask({
      title: 'Sign in to GitHub',
      text: `${result.message ? `${result.message} ` : ''}Your change is committed on this laptop. Paste a personal access token to send it. It is forgotten when the app closes.`,
      yes: 'Send',
      token: true,
    });
    if (!agreed) {
      await showLists();
      return say('Committed on this laptop, not on the site yet');
    }
    const token = $('token').value;
    $('token').value = '';
    result = await whileBusy('Sending to GitHub…', () => api('push', { token }));
  }
  await showLists();
  if (result.live) say(done);
  else say(result.message, true);
}

const slugFrom = (title) =>
  title.normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/^-+|-+$/g, '');

$('publish').onclick = () =>
  attempt(async () => {
    await save();
    if (!current.key) return say(current.source ? 'Nothing has changed' : 'Write something first');
    if (!fields.title.value.trim()) {
      fields.title.focus();
      return say('Give the entry a title first', true);
    }
    const agreed = await ask({
      title: current.source ? 'Publish these changes?' : 'Publish this entry?',
      text: 'It will be public on your site and on GitHub.',
      yes: 'Publish',
      slug: current.source ? current.source.split('/')[1] : slugFrom(fields.title.value),
    });
    if (!agreed) return;
    const slug = $('slug').value;
    const { key } = current;
    const result = await whileBusy('Checking the site and publishing…', () => api('publish', { key, slug }));
    await open(await api(`published?id=${result.id}`));
    await deliver(result, 'Published. The site updates in about a minute.');
  });

$('remove').onclick = () =>
  attempt(async () => {
    await save();
    const { key, source } = current;
    if (key) {
      const agreed = await ask({
        title: source ? 'Discard your changes?' : 'Delete this draft?',
        text: `${source ? 'The version on the site stays as it is. ' : ''}The draft moves to the trash folder inside notebook-drafts.`,
        yes: source ? 'Discard' : 'Delete',
      });
      if (!agreed) return;
      await api('trash', { key });
      return open(source ? await api(`published?id=${source}`) : {});
    }
    const agreed = await ask({
      title: 'Take this off the site?',
      text: 'It becomes a draft on this laptop. Older versions stay visible in the GitHub history.',
      yes: 'Take off site',
    });
    if (!agreed) return;
    const result = await whileBusy('Taking it off the site…', () => api('unpublish', { id: source }));
    await open(await api(`draft?key=${result.key}`));
    await deliver(result, 'Off the site in about a minute. Kept here as a draft.');
  });

$('waiting').onclick = () =>
  attempt(async () => {
    const result = await whileBusy('Sending to GitHub…', () => api('push', {}));
    await deliver(result, 'Sent. The site updates in about a minute.');
  });

$('new').onclick = () => attempt(() => go(async () => ({})));

// Start

for (const [value, { title }] of Object.entries(sections)) fields.section.add(new Option(title, value));
form.oninput = (event) => {
  if (event.target.tagName === 'TEXTAREA') grow(event.target);
  changed();
};
form.onsubmit = (event) => event.preventDefault();
form.onkeydown = (event) => {
  if (event.key !== 'Enter' || event.target.tagName !== 'TEXTAREA') return;
  event.preventDefault();
  if (event.target === fields.title) fields.description.focus();
  else $('editor').querySelector('.ProseMirror').focus();
};
addEventListener('keydown', (event) => {
  if (!(event.ctrlKey || event.metaKey) || event.key !== 's') return;
  event.preventDefault();
  attempt(save);
});
addEventListener('beforeunload', (event) => {
  if (dirty || busy) event.preventDefault();
});

new EventSource('/api/window');
attempt(() => open({}));
