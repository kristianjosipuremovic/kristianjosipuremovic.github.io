# kristianjosipuremovic.github.io

The source of [my website](https://kristianjosipuremovic.github.io/): research, projects, labs and a journal. Built with Astro as plain HTML and CSS, with no client-side JavaScript.

**Status:** Active.

## Writing something

`npm run write` opens the writing app. It runs only on this computer. Drafts save themselves to `~/notebook-drafts/`, outside this public repo. Publish checks that the site builds, commits the entry and pushes it.

To do it by hand instead, add a markdown file to the folder it belongs in. The folder decides the section and the URL.

| Folder                    | For                                     |
| ------------------------- | --------------------------------------- |
| `src/content/research/`    | Studies and research notes              |
| `src/content/projects/`    | Things being built                      |
| `src/content/labs/`        | Home lab and CTF writeups               |
| `src/content/journal/`     | Diary entries, books, tangents, questions |

```yaml
---
title: "Modbus in Practice"   # required
date: 2026-08-02              # required, zero-padded
description: "One sentence."  # optional
tags: [ICS, Modbus]           # optional
status: Active                # optional. Active = "Current work" on its section page; other text is a label
link: https://github.com/...  # optional
draft: true                   # optional, visible in dev but never published
---
```

The title is already printed on the page, so start the text with a paragraph or a `##` heading.

## Commands

```sh
npm install
npm run write      # the writing app
npm run dev        # http://localhost:4321, drafts included
npm run build      # writes dist/
npm run typecheck
```

Pushing to `main` deploys to GitHub Pages.

## Where things are

- `src/site.ts`: name, links and the selected work on the homepage
- `src/sections.ts`: the list of sections
- `writer/`: the writing app
- `src/pages/about.astro`: background, certifications, tools
- `src/styles/global.css`: all of the styling
- `astro.config.mjs`: redirects from the old site's addresses

Originally forked from [MarcusHoltz/astro-portfolio-theme](https://github.com/MarcusHoltz/astro-portfolio-theme).
