---
name: device-identification
description: Identify the inhaler or nebulizer device family and record its subtype and identity fields before assessment. Use when starting a new case or changing the selected device.
---

# Device Identification Skill

## Purpose
Collect and classify device information for MDI, DPI, SMI or Nebulizer. This skill records the information supplied by the user/assessor; it does not authenticate a product from a name alone.

## Required input
- Case ID (synthetic only)
- Device type: `MDI`, `DPI`, `SMI`, or `NEBULIZER`
- Subtype/mechanism as printed in the product information, when known
- Product name, manufacturer and model, if available
- Label/packaging evidence summary (do not upload patient-identifying information)

## Procedure
1. Read the user-entered device type and verify it is one of the four supported families.
2. Record subtype separately from the main device family.
3. Record product name, manufacturer and model exactly as supplied; use `Not specified` for missing values.
4. Do not infer manufacturer, product or model from appearance, colour or a generic category.
5. If the product/model is incomplete, set `Needs pharmacist verification`.
6. Pass the structured identity record to Reference Matching.

## Expected output
`case_id`, `device_type`, `subtype`, `product_name`, `manufacturer`, `device_model`, `identity_status`, `missing_fields`, `evidence_summary`.

## Quality criteria
- Do not silently convert one device family into another.
- Do not claim product identity is verified unless a pharmacist has checked the actual label/packaging and matching official documentation.
- A Demo case must remain clearly marked `Educational Demo Mode`.
