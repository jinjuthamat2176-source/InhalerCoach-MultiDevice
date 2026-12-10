---
name: coaching-teachback
description: Prepare pharmacist-supervised learning prompts from incorrect observations and identify missing observations for reassessment, without inventing device instructions.
---

# Coaching and Teach-back Skill

## Purpose
Help the pharmacist organize which items need review and which items need observation. It does not independently teach product-specific operation in the absence of an exact, verified reference.

## Required input
- Device family, product/model identity and reference status
- Technique Assessment result
- Exact-product official instructions, if a pharmacist has verified them
- Patient-friendly language preference

## Procedure
1. Select only items marked `incorrect` as learning/review needs.
2. List `not_observed` separately as missing observations; never call them errors.
3. If Reference Matching is missing/unverified, provide only a neutral Demo placeholder: ask the pharmacist to consult the exact device manual and demonstrate according to that manual. Do not state the operational steps.
4. If an exact reference is verified in a future governed workflow, summarize only content present in that reference and cite the relevant section/page supplied.
5. Prepare a teach-back prompt asking the assessor to observe the same item again.
6. Ask the assessor to enter a new status for every item in a clearly separated reassessment round.
7. Label simulated observations as `Simulated` in every downstream handoff.

## Expected output
- Learning needs (incorrect items)
- Missing observations (not_observed items)
- Neutral coaching/assessor prompt
- Reassessment checklist and input schema
- Handoff summary

## Quality criteria
Do not invent priming, loading, actuation, inhalation, breathing, breath-hold, cleaning, maintenance or dose instructions. Do not claim an AI vision/audio assessment occurred.
