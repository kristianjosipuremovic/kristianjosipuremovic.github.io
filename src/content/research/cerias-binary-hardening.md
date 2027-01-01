---
title: "CERIAS Binary Hardening Research"
date: 2026-08-28
description: "Which GCC hardening flags actually protect embedded firmware? I tested them against 17 real Zephyr RTOS vulnerabilities, in research at Purdue CERIAS sponsored by Caterpillar."
status: Ended August 2026
tags: [Embedded Security, ARM Cortex-M3, GCC, Zephyr RTOS, Binary Hardening, CERIAS]
---

Compilers can add protections to a program as they build it, such as a check that catches a buffer overflow before an attacker can use it. Small embedded chips rarely have the memory or the operating system that many of these protections expect. This project asked how well GCC's hardening flags protect firmware for the ARM Cortex-M3 running Zephyr RTOS. I did it at Purdue CERIAS, supervised by Dr. Tian and sponsored by Caterpillar Inc.

## What I did

1. **Mapped the flags.** I sorted GCC's hardening flags into four groups (stack protection, memory safety, control flow and code generation) and recorded what each one does, what it defends against, and whether it works on a Cortex-M3.
2. **Found what could be tested.** Of Zephyr's 1,193 sample applications, 115 could run on the emulated Cortex-M3 board. I also proposed a method for benchmarking the flags across them.
3. **Tested flags against real vulnerabilities.** I recreated the vulnerable code patterns behind published Zephyr CVEs in a small sample application, then built it with and without the matching flags. All tests ran in the QEMU emulator with GCC 14.3.

## What I found

At least one flag worked against 5 of the 17 CVEs I tested. Flags only helped when the bug matched what they were designed to catch.

| Flag | Worked against | Missed | Added flash when it worked |
|------|----------------|--------|----------------------------|
| `-D_FORTIFY_SOURCE` | Out-of-bounds copies when the compiler knows the buffer's size | Buffers reached through pointers or allocated on the heap | 16 to 100 bytes |
| `-ftrivial-auto-var-init=zero` | Uninitialized stack variables | Out-of-bounds reads, where it only limits the damage | 44 to 56 bytes |
| `-ftrapv` | Signed integer overflow | Unsigned integer overflow | 80 bytes |
| `-fstack-protector-strong` | Overflows that run through the stack canary | Writes that skip the canary, heap overflows, runaway recursion | 340 bytes |

None of the flags I tested stopped heap overflows or use-after-free bugs. Those need protection beyond compiler flags.

## Documents

- [Evaluation of GCC Compiler-Level Hardening on ARM Cortex-M3 Zephyr RTOS (PDF, 126 pages)](/cerias-gcc-hardening-evaluation.pdf): the final report, with every test and result
- [GCC 15.2 Hardening Flag Ontology (PDF)](https://github.com/kristianjosipuremovic/embedded-binary-hardening/blob/main/GCC_15.2_Hardening_Flag_Ontology.pdf): the map of every flag, from June 2026
- [GCC flag simulations](https://github.com/kristianjosipuremovic/gcc_flag_simulations): C programs I wrote to understand how three of the flags work
- Related notes: [Stuxnet](/research/stuxnet/) and [URGENT/11](/research/urgent11/)
