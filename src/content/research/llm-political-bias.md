---
title: "LLM Political Bias Research"
date: 2026-04-15
description: "Mechanistic interpretability research with Purdue College of Liberal Arts using sparse autoencoders on Gemma-2-2B to identify political bias structures."
status: Ended May 2026
tags: [Machine Learning, Mechanistic Interpretability, Sparse Autoencoders, NLP, Gemma-2-2B]
---

Mechanistic interpretability research with Purdue College of Liberal Arts using sparse autoencoders on Gemma-2-2B.

Identified generalizable outgroup negativity node L18/15794 firing across controversial political, social, and religious prompts with activation scores ranging from 8.76 to 16.25. Secondary node L23/13919 co-activates in US-specific contexts only, revealing a two-tier architecture.

Steering experiments confirmed causality — the node is not merely correlated with the behavior but drives it.

Critical honest reframing: L18/15794 also fires on non-political prompts (cat preferences, classical music), making it a general outgroup negativity node rather than a politically specific one. This is an important nuance that prevents over-interpretation.

Next steps: completing negative controls, cross-model replication with Qwen prioritized for its non-Western training corpus, and potential Neuronpedia API automation for systematic feature mapping.
