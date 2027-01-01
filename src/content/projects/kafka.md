---
title: "Kafka"
date: 2027-01-01
description: "A robot companion who lives on my second monitor, does chores, and answers when I say his name."
status: Active
tags: [Electron, three.js, Speech Recognition, Claude, AI Security]
---

![Kafka, a floating robot with a white head, glowing eyes and a red and white checkered body, in a round metal corridor](/images/kafka.webp)

Kafka is a personal project I built for fun: a robot companion who lives on my desktop and answers when I talk to him. He floats around a spaceship corridor on my side monitor, behind my windows. Say "Hey Kafka" and he can play music, set a timer, read the news or add a to-do in [City Desk](/projects/city-desk-3d/). He answers other questions through Claude.

## Keeping him safe

An assistant with an open microphone and a language model behind it is a security problem, so I set limits:

- **Sound stays on the laptop.** His speech recognition runs locally, and recordings are never saved. Only the words I say to him after his name can go to Claude.
- **He can only do what's on a fixed list.** He can't run commands, touch my files or use my mouse and keyboard.
- **Outside text can't give him orders.** Once an answer has seen a headline or a song title, it can't trigger an action.
- **He shows when he's listening.** A light comes on with the microphone, and I can mute him from the menu bar.

## What's next

These are plans, not things he does yet:

- **Run on an open model.** I want to put a Qwen model beneath him, on an old Dell XPS that I'll turn into a dedicated Linux machine.
- **Answer faster.** I'm going to research what slows a voice assistant down and how to shorten the wait.
- **Speak more languages.** I'd like to use him for language learning.

## How he's made

I design and direct him, and build him with Claude Code. The code isn't public.
