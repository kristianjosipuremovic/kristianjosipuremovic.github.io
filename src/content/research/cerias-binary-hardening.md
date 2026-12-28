---
title: "CERIAS Binary Hardening Research"
date: 2026-05-01
description: "Caterpillar-funded research through Purdue CERIAS on compiler-level binary hardening for ARM Cortex-M3 embedded systems running Zephyr RTOS."
status: Active
tags: [Embedded Security, ARM Cortex-M3, GCC, Zephyr RTOS, Binary Hardening, CERIAS]
---

Caterpillar-funded research through Purdue CERIAS on compiler-level binary hardening for ARM Cortex-M3 embedded systems running Zephyr RTOS. Supervised with biweekly technical meetings with two Caterpillar representatives.

Confirmed GCC hardening flag availability on arm-zephyr-eabi-gcc SDK 0.17.0: stack protector family, FORTIFY_SOURCE, and fPIE are available; sanitizers and -fcf-protection are unavailable on this target.

Cross-referenced against Zephyr Kconfig: zero stack protector variants are exposed through Kconfig; FORTIFY_SOURCE is well-exposed; CONFIG_STACK_SENTINEL and CONFIG_MPU_STACK_GUARD are exposed but mutually exclusive.

Key finding: the FUNC_NO_STACK_PROTECTOR macro in gcc.h proves Zephyr was designed assuming global canary enablement — a significant architectural observation.

Targeting publication via cross-platform comparison with a FreeRTOS partner. Goal is a comprehensive survey of hardening flag availability and Kconfig exposure across both RTOS targets.
