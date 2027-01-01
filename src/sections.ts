/** Each key is a folder in src/content/ and a URL. Order here is menu order. */
export const sections = {
  research: { title: 'Research', description: 'Studies I have worked on and the notes that came out of them.' },
  projects: { title: 'Projects', description: 'Things I am building.' },
  labs: { title: 'Labs', description: 'Home lab builds and hands-on writeups.' },
  journal: { title: 'Journal', description: 'Diary entries, books, tangents and open questions.' },
} as const;

export type Section = keyof typeof sections;
