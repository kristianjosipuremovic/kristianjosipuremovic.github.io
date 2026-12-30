import { Crepe } from '@milkdown/crepe';
import { remarkStringifyOptionsCtx } from '@milkdown/kit/core';
import '@milkdown/crepe/theme/common/style.css';

// The editor keeps an image's size in its alt text and the caption in its title.
// On disk an image is plain markdown: the caption is the alt text.
const imageLine = /^!\[([^\]]*)\]\((\S+?)(?: "((?:[^"\\]|\\.)*)")?\)$/gm;
const fromDisk = (text) =>
  text.replace(imageLine, (_, alt, url) => `![1.00](${url}${alt ? ` ${JSON.stringify(alt)}` : ''})`);
const toDisk = (text) =>
  text.replace(imageLine, (_, alt, url, title) =>
    /^\d+(\.\d+)?$/.test(alt) ? `![${(title ?? '').replace(/\\"/g, '"').replace(/[[\]]/g, '')}](${url})` : _,
  );

let crepe;

export async function openEditor(root, text, { onChange, upload }) {
  await crepe?.destroy();
  root.replaceChildren();
  const next = new Crepe({
    root,
    defaultValue: fromDisk(text),
    features: { [Crepe.Feature.Latex]: false },
    featureConfigs: {
      [Crepe.Feature.Placeholder]: { text: 'Start writing, or type / for headings, lists, tables and code', mode: 'doc' },
      [Crepe.Feature.ImageBlock]: { onUpload: upload },
    },
  });
  next.editor.config((ctx) => {
    ctx.update(remarkStringifyOptionsCtx, (options) => ({ ...options, bullet: '-', rule: '-', emphasis: '*' }));
  });
  crepe = next;
  await next.create();
  // The editor tidies some lists just after opening. Only report a change in the text itself.
  let last = next.getMarkdown();
  next.on((listener) =>
    listener.markdownUpdated((_, markdown) => {
      if (crepe !== next || markdown === last) return;
      last = markdown;
      onChange();
    }),
  );
}

export const editorText = () => toDisk(crepe.getMarkdown());
