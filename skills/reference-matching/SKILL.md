---
name: reference-matching
description: Match a supplied reference document to the exact device and model before any product-specific assessment or coaching. Use after device identification.
---

# Reference Matching Skill

## Purpose
Check whether the supplied source is identifiable and claimed to match the exact product/model. This skill does not browse an external product database in the current prototype.

## Required input
- Structured device identity from Device Identification
- Reference title, issuer/publisher, version/date
- Source document or a pharmacist-entered evidence summary
- Pharmacist verification flag and verification note

## Procedure
1. Check that device family, product name and model are sufficiently specific.
2. Check that a source title, issuer/publisher and version/date are recorded.
3. Require the source to match the exact product/model, not merely the same device family.
4. Treat user-entered reference metadata as unverified until a pharmacist has reviewed the original document.
5. If evidence is missing or mismatched, return `Reference Missing` or `Needs pharmacist verification`.
6. Do not create a device-specific checklist or detailed operating instruction when exact-product evidence is unavailable.
7. Keep Demo mode separate: a Demo Placeholder may be used to test UI and workflow but is never a clinical reference.

## Expected output
`reference_status`, `reference_title`, `issuer`, `version_or_date`, `exact_model_match`, `pharmacist_verified`, `allowed_mode`, `limitations`.

## Quality criteria
- Never invent document titles, dates, publishers or URLs.
- Never say a reference was found in an external database unless an actual retrieval tool returned it.
- `Reference Missing` must remain visible downstream.
