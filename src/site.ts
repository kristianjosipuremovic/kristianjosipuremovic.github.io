import { getCollection, type CollectionEntry } from 'astro:content';

export const site = {
  name: 'Kristian Uremovic',
  description:
    'Security researcher at Purdue. Notes on embedded and industrial systems, plus projects, labs and whatever else I am curious about.',
  email: 'kuremovi@purdue.edu',
  github: 'https://github.com/kristianjosipuremovic',
  linkedin: 'https://www.linkedin.com/in/kristian-uremovic-550884324/',
  cv: '/kristian-uremovic-cv.pdf',
};

/** Each key is a folder in src/content/ and a URL. Order here is menu order. */
export const sections = {
  research: { title: 'Research', description: 'Ongoing studies and the notes that come out of them.' },
  projects: { title: 'Projects', description: 'Things I am building.' },
  labs: { title: 'Labs', description: 'Home lab builds and hands-on writeups.' },
  journal: { title: 'Journal', description: 'Diary entries, books, tangents and open questions.' },
} as const;

export type Section = keyof typeof sections;
export type Entry = CollectionEntry<'entries'>;

export const sectionOf = (entry: Entry) => entry.id.split('/')[0] as Section;
export const urlOf = (entry: Entry) => `/${entry.id}/`;
export const day = (date: Date) => date.toISOString().slice(0, 10);

/** Active work is pinned above the dated entries. Any other status is only a label. */
export const isActive = (entry: Entry) => entry.data.status === 'Active';

/** Newest first. Drafts show up in `npm run dev` and never in a build. */
export async function getEntries(section?: Section) {
  const entries = await getCollection(
    'entries',
    (entry) => (import.meta.env.DEV || !entry.data.draft) && (!section || sectionOf(entry) === section),
  );
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
