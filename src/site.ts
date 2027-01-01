import { getCollection, type CollectionEntry } from 'astro:content';
import { sections, type Section } from './sections';

export const site = {
  name: 'Kristian Uremovic',
  description:
    'Security researcher at Purdue. Notes on embedded and industrial systems, plus projects, labs and whatever else I am curious about.',
  email: 'kuremovi@purdue.edu',
  github: 'https://github.com/kristianjosipuremovic',
  linkedin: 'https://www.linkedin.com/in/kristian-uremovic-550884324/',
  cv: '/kristian-uremovic-cv.pdf',
};

export { sections, type Section };
export type Entry = CollectionEntry<'entries'>;

export const sectionOf = (entry: Entry) => entry.id.split('/')[0] as Section;
export const urlOf = (entry: Entry) => `/${entry.id}/`;
export const day = (date: Date) => date.toISOString().slice(0, 10);

/** Shown at the top of the homepage, in this order, however old they get. */
const selected = ['research/cerias-binary-hardening', 'research/llm-political-bias', 'labs/soc-homelab'];
export const isSelected = (entry: Entry) => selected.includes(entry.id);
export const inSelectedOrder = (a: Entry, b: Entry) => selected.indexOf(a.id) - selected.indexOf(b.id);

/** On section pages, active work is pinned above the dated entries. Any other status is only a label. */
export const isActive = (entry: Entry) => entry.data.status === 'Active';

/** Newest first. Drafts show up in `npm run dev` and never in a build. */
export async function getEntries(section?: Section) {
  const entries = await getCollection(
    'entries',
    (entry) => (import.meta.env.DEV || !entry.data.draft) && (!section || sectionOf(entry) === section),
  );
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
