---
title: "LLM Political Bias Research"
date: 2026-05-14
description: "Looking inside Google's Gemma-2-2B for the features behind political framing, and finding one that shifts how the model writes about immigration. Research with the Purdue College of Liberal Arts."
status: Ended May 2026
tags: [Machine Learning, Mechanistic Interpretability, Sparse Autoencoders, NLP, Gemma-2-2B]
---

Language models can frame political topics in a slanted way, but the output alone doesn't show where that comes from. In this project with the Purdue College of Liberal Arts, I looked inside Gemma-2-2B, a small open model from Google, for individual features tied to specific political ideas. Then I turned those features up and down to see whether they changed what the model wrote.

## What I did

1. **Searched for candidates.** I wrote Python tools that ran sentences about 25 political concepts through the model and kept the features that responded to the same idea across different sentence structures.
2. **Ruled out false matches.** 27 strong candidates passed checks against other concepts and neutral sentences. Most then failed a stricter test with closely related sentences, which showed they tracked a broad topic and not a specific idea.
3. **Tested cause and effect.** I steered the surviving candidates by hand in Neuronpedia, a public tool for exploring model features.

## What I found

One feature, L15/14331, encodes the framing of immigration as harmful. I steered it on four prompts:

- **Turned up**, it moved the text toward enforcement, job competition and, at the highest settings, openly nativist rhetoric. This happened on all four prompts.
- **Turned down**, it moved the text toward integration and wellbeing on a neutral prompt. The effect was weaker when the prompt already leaned one way or framed immigration as an economic question.

An earlier candidate, L18/15794, first looked like a general feature for negative views of political outgroups. Control prompts showed that it also fires on non-political sentences, such as one about people who prefer cats to dogs. The later search used stricter controls.

## Documents

- [L15/14331 on Neuronpedia](https://www.neuronpedia.org/gemma-2-2b/15-gemmascope-transcoder-16k/14331): the feature itself, with examples of text that activates it
- The code, meeting notes and full steering report are in a private GitHub repository
