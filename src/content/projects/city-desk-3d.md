---
title: "City Desk 3D"
date: 2027-01-01
description: "My desktop dashboard: one 3D scene that brings together my projects, notes, GitHub, music and security news."
status: Active
tags: [Electron, three.js, JavaScript, Linux]
---

![City Desk 3D: a chrome and green control panel with project tiles on the left, a glass globe in the middle, and to-dos and notes on the right](/images/city-desk-3d.webp)

*Shown with sample data.*

City Desk 3D fills my main screen with what I'm working on. It brings my other apps and lists together in one place.

## What it does

- **Projects** each get a lot on a 16-space grid, with their own next steps, notes and commits.
- **News** collects cyber and AI headlines. I can attach one to a project or save it to a list of things to learn.
- **Notes** connect to Notebook, the app I use to write and publish this site.
- **GitHub, Spotify, a to-do list and a focus timer** are built in.

## How it's made

It's an Electron app that draws the scene with three.js, with a small local server behind it. Each source, such as GitHub or Spotify, is its own plugin. My lists are saved on my laptop.

I design and direct it, and build it with Claude Code. The code isn't public.
