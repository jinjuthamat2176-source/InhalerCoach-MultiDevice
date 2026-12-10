---
name: report-generation
description: Create a pharmacist-review report from device identity, reference status, initial assessment, coaching and any reassessment data.
---

# Report Generation Skill

## Purpose
Produce an auditable summary that preserves device-family boundaries, observation provenance and reference limitations.

## Required input
- Case and device identity
- Reference Matching result
- Initial Assessment result
- Coaching handoff
- Reassessment result, if available, with source label

## Procedure
1. State `Educational Demo Mode` prominently for demo records.
2. Identify device family, subtype and product/model fields exactly as supplied.
3. State the checklist source and reference status.
4. Summarize initial observations by status and list per-item details.
5. Summarize coaching, distinguishing incorrect from not observed.
6. If no reassessment exists, state `Pending Reassessment` and omit Pre/Post comparison.
7. If reassessment exists, state its provenance (`Simulated`, `Manual Demo Entry`, or pharmacist-observed in a separately governed workflow) and compare item by item.
8. Include limitations, missing data and pharmacist review requirements.
9. Never label a demo result as clinical success or pass/fail.

## Expected output
A structured report with case information, device/reference status, initial results, coaching summary, reassessment status, comparison when available and limitations.

## Quality criteria
All numbers must reconcile with checklist length. Never mix data across device types or rounds. Never remove a Demo/Simulated label.
