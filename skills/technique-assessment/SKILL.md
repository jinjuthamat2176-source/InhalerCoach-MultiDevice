---
name: technique-assessment
description: Organize an assessor's observed technique checklist for the selected device family and summarize Correct, Incorrect and Not observed separately.
---

# Technique Assessment Skill

## Purpose
Structure human-entered observations against the selected device family's own checklist. It does not observe the user and does not determine clinical competence.

## Required input
- Device type and device-specific checklist
- Initial or reassessment round
- Assessor-entered status for every checklist item: `correct`, `incorrect`, `not_observed`
- Checklist source and reference status

## Procedure
1. Confirm the checklist belongs to the selected device family.
2. Reject item IDs that belong to another device family's checklist.
3. Confirm each required item has exactly one allowed status.
4. Count `correct`, `incorrect`, `not_observed` and incomplete items separately.
5. Do not count `not_observed` as `incorrect` or `correct`.
6. Do not invent the cause of an incorrect observation.
7. Do not calculate a pass/fail clinical score unless an explicitly approved validated rubric is supplied (none is included in this project).
8. Pass findings and data limitations to Coaching and Teach-back.

## Expected output
- Per-item status table
- Counts by status
- Incorrect item IDs
- Not-observed item IDs
- Incomplete data warnings
- Checklist and reference limitations

## Quality criteria
Counts must reconcile with the number of checklist items. Keep the initial and reassessment rounds distinct. All built-in checklists must remain labelled Educational Placeholder.
