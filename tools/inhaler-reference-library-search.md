# Tool Specification: Inhaler Reference Library Search Tool

## Description
Search or register an official reference supplied for an exact device/product/model. In the current prototype this is a **design specification only**; no manufacturer database, drug database or external API is connected.

## Input parameters
- `device_type`: `MDI | DPI | SMI | NEBULIZER`
- `subtype`
- `product_name`
- `manufacturer`
- `device_model`
- `reference_title`
- `reference_issuer`
- `reference_version_or_date`
- `reference_document_location` (user-supplied file path or internal document ID; not an arbitrary URL unless retrieval is explicitly implemented)
- `pharmacist_verified`: boolean

## Operation
1. Validate device family and exact model fields.
2. Locate the supplied reference in an approved local library (future implementation).
3. Check the document metadata and model match.
4. Return a source record and verification status.
5. If no exact-match source exists, return `reference_missing` / `verification_required`.

## Data source and technology
Current: manual metadata fields only. Future: a curated, version-controlled local document library with pharmacist review. No external APIs are configured.

## Output specification
`reference_status`, `matched_device`, `title`, `issuer`, `version_or_date`, `exact_match`, `pharmacist_verified`, `limitations`.

## Error handling
- Missing product/model or reference metadata → `reference_missing`.
- Family/model mismatch → `reference_mismatch`.
- Unreviewed document → `verification_required`.
- Do not fabricate a result if a file cannot be opened or checked.
