# Implementation and acceptance

## Suggested sequence

1. Confirm domain assumptions and MVP with collector.
2. Generate server interfaces/clients from API 0.5.5; verify OpenAPI 3.1 optional and nullable PATCH field handling, including collection wrappers.
3. Set up backend skeleton and Fabric CI/service-info conventions; create PostgreSQL migrations.
4. Implement CRUD with transactional memberships, validation, EXISTS filters, unique-entity pagination and statistics.
5. Integrate Storage media lifecycle, including root validation and UUID-based directory/file recovery; test with fake Storage.
6. Implement native backup/restore and CSV; test a complete restore.
7. Build simple responsive Czech UI, including record editor, search and statistics.
8. Verify authentication, gateway, backups and resource limits; deploy to private test environment; populate production after acceptance.

## Acceptance checks

| Area | Acceptance |
|---|---|
| Contract | All OpenAPI operations have stable unique IDs, valid schema refs and expected error responses; client/server generation builds against agreed toolchain. |
| CRUD | Empty periods/rulers allowed; stable UUIDs; required fields validated; unique membership sets; non-empty coin sets; default must reference a period membership; referenced parent delete and duplicate name rejected. |
| Partial update | Omitted fields unchanged; explicit null clears nullable domain fields, rejects required domain fields; empty patch rejected; only supplied membership sets replaced atomically. Validate merged state and references. |
| Search | Diacritics preserved; all list envelopes match Storage; combined coin filters and sort agree with CSV and filters agree with statistics; empty/out-of-range pages deterministic. |
| Statistics | Distinguish records vs pieces; zero quantity, zero price, null price and no priced records handled; group before pagination; correct group counts, empty/out-of-range pages and full-collection mint share; account for overlapping ruler groups. |
| Historical data | Ruler history is shared by all linked coins; free-text historical dates and open material labels retained. |
| Storage | Validate configured root at startup; create directories lazily for coins and rulers; enforce unique nullable directory UUIDs in each table; recover missing directories; delete dedicated directory on owner deletion; upload/download image; keep UUID on replacement; recover missing file on upload; reject invalid MIME or hash mismatch; clear references only on successful deletion or confirmed absence. |
| Import | Dry run leaves both systems unchanged; reject invalid refs and nonempty target; no published partial state on Storage/DB failure; native roundtrip preserves domain IDs, timestamps, memberships, values and image bytes. |
| Export | Native export contains every referenced image or fails; CSV correctly quotes Czech text and neutralizes formulas. |
| Security | All API, image and transfer endpoints require authentication; direct bypass, CSRF and unauthorized Storage access fail. |
| Operations | Backup/restore tested, proxy limits verified, health/status available privately, DB persistence survives restart. |

## Delivery criteria

- Collector can view/edit fields and images, filter, inspect statistics and download/restore backups.
- No record/image loss without explicit resolution.
- Document measured limitations before production acceptance.

## Draft contract checks

- Passed: YAML duplicate-key check, internal refs, operation IDs, path params, JSON Schema Draft 2020-12.
- Passed: example create and partial-update request shapes and native snapshot; invalid/duplicate UUIDs, empty coin membership sets and empty update objects rejected by schema checks.
- Pending: backend tests for three-state patch handling, required-domain null rejection, atomicity and default membership conflicts.
- Pending: full OpenAPI lint and generated-client build in actual CI.
