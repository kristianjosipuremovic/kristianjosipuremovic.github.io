import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const entries = defineCollection({
  loader: glob({ pattern: '{research,projects,labs,journal}/*.md', base: './src/content' }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
    /** "Active" pins the entry under Current work. Anything else, e.g. "Ended May 2026", is a label. */
    status: z.string().optional(),
    link: z.url().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { entries };
