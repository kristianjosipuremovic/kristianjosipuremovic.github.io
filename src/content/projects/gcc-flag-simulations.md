---
title: "GCC Flag Simulations"
date: 2026-04-20
description: "C programs that act out what three GCC hardening flags do, written by hand without using the flags."
status: Unfinished
link: https://github.com/kristianjosipuremovic/gcc_flag_simulations
tags: [GCC, C, Binary Hardening]
---

I started this alongside my [CERIAS research](/research/cerias-binary-hardening/) to understand what GCC's hardening flags do. Each program reproduces a flag's mechanism in plain C without turning the flag on.

I simulated three flags:

- **`-fstack-check`** touches every memory page of a large stack allocation, so it can't jump over the guard page. It doesn't apply to the Cortex-M3, which has no memory pages.
- **`-fstack-limit-symbol`** checks that a new stack frame stays within a fixed limit.
- **`-fharden-compares`** repeats a comparison in inverted form, to catch a result that was tampered with.

**Update:** I planned to cover many more flags, but I only did these three before moving on. The project won't be continued.
