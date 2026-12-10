# Tool Specification: Device-specific Checklist and Assessment Tool

## Description
Render and collect checklist observations for one selected device family. Item IDs and item definitions must be scoped to that family.

## Input parameters
- `case_id` (synthetic only)
- `device_type`
- `subtype`
- `device_model`
- `checklist_source`
- `reference_status`
- `round`: `initial | reassessment`
- `observations`: array of `{ item_id, status, assessor_note }`

Allowed statuses: `correct`, `incorrect`, `not_observed`.

## Operation
1. Load only the selected device family's checklist.
2. Confirm each submitted item ID belongs to that checklist.
3. Validate that each item has one allowed status.
4. Count each status and incomplete items separately.
5. Preserve round and observation provenance.
6. Reject cross-device IDs and unknown statuses.

## Data source and technology
Current: `DEVICE_CONFIGS` in `app/core.js` and browser memory. No backend or persistent patient database exists.

## Output specification
Per-item results, status counts, invalid/missing IDs, selected device family, checklist source and round.

## Error handling
- Unknown device family → reject.
- Item ID from a different device → reject.
- Missing or invalid status → report incomplete/invalid input; do not guess.
- `not_observed` remains distinct from `incorrect`.
