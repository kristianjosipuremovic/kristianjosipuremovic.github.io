# kristianjosipuremovic.github.io

My notebook: research, projects, labs and a journal. Built with Astro as plain HTML and CSS, with no client-side JavaScript.

## Writing something

Add a markdown file to the folder it belongs in. The folder decides the section and the URL.

| Folder                    | For                                     |
| ------------------------- | --------------------------------------- |
| `src/content/research/`    | Ongoing studies and research notes      |
| `src/content/projects/`    | Things being built                      |
| `src/content/labs/`        | Home lab and CTF writeups               |
| `src/content/journal/`     | Diary entries, books, tangents, questions |

```yaml
---
title: "Modbus in Practice"   # required
date: 2026-08-02              # required, zero-padded
description: "One sentence."  # optional
tags: [ICS, Modbus]           # optional
status: Active                # optional. Active = "Current work"; other text is a label
link: https://github.com/...  # optional
draft: true                   # optional, visible in dev but never published
---
```

The title is already printed on the page, so start the text with a paragraph or a `##` heading.

## Commands

```sh
npm install
npm run dev        # http://localhost:4321, drafts included
npm run build      # writes dist/
npm run typecheck
```

Pushing to `main` deploys to GitHub Pages.

## Where things are

- `src/site.ts`: name, links, and the list of sections
- `src/pages/about.astro`: background, certifications, tools
- `src/styles/global.css`: all of the styling
- `astro.config.mjs`: redirects from the old site's addresses

Originally forked from [MarcusHoltz/astro-portfolio-theme](https://github.com/MarcusHoltz/astro-portfolio-theme).
