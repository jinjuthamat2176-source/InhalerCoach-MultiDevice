# Tool Specification: Patient Education Content Tool

## Description
Retrieve or organize education content that has been reviewed for the exact selected device/model. In the current prototype, this tool is a placeholder and does not connect to a media library.

## Input parameters
- `device_type`
- `product_name`
- `manufacturer`
- `device_model`
- `incorrect_item_ids`
- `reference_status`
- `reference_document_id` (if a verified source is available)
- `language`

## Operation
1. Check the exact device and model.
2. If no exact verified reference exists, return a neutral placeholder that directs the pharmacist to the manufacturer instructions; do not produce operational steps.
3. In a future implementation, retrieve only approved images/videos/documents tied to the exact model and record their source/version.
4. Keep `not_observed` items in a separate list for further observation, not corrective coaching.
5. Pass the education summary and source information to Report Generation.

## Data source and technology
Current: static neutral Demo copy in `app/core.js`. No image/video library, external search or manufacturer API is connected.

## Output specification
`education_status`, `source_label`, `content_summary`, `related_item_ids`, `reference_status`, `limitations`.

## Error handling
- Missing source → `not_available` / Demo placeholder.
- Device/model mismatch → refuse to return device-specific content.
- Missing item ID → return a validation warning.
