# Implementation and acceptance

## Suggested sequence

1. Confirm domain assumptions and MVP with collector.
2. Generate server interfaces/clients from API 0.7.2; verify OpenAPI 3.1 optional and nullable PATCH field handling, including collection wrappers.
3. Set up backend skeleton and Fabric CI/service-info conventions; create PostgreSQL migrations.
4. Implement CRUD with transactional memberships, validation, EXISTS filters, unique-entity pagination and statistics.
5. Integrate Storage media writes and UUID-based directory/file recovery; require Storage API 0.3.1 for recursive UUID-named ZIP download and configure direct authenticated browser media reads.
6. Implement ZIP backup/restore (JSON arrays and directory archive streaming), and CSV; test a complete restore.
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
| Storage | Validate configured root at startup; create directories lazily for coins and rulers; enforce unique nullable directory UUIDs in each table; recover missing directories; delete dedicated directory on owner deletion; upload image via Numismatics and download directly from Storage with DTO file UUID; keep UUID on replacement; recover missing file on upload; reject invalid MIME or hash mismatch; clear references only on successful deletion or confirmed absence. |
| Import | Dry run leaves both systems unchanged; reject unsafe paths, duplicate entries, excessive expanded size, invalid refs and nonempty target; no published partial state on Storage/DB failure; native roundtrip preserves domain IDs, timestamps, memberships, values, file bytes and recorded MIME types. Restore is format-independent and does not decode images; files without domain references remain excluded from restore. |
| Export | ZIP export contains manifest, three JSON arrays and the root media tree; every referenced file has a unique UUID-named entry and a manifest MIME type and verified SHA-256 content hash or export fails; accept non-image MIME types and fall back to application/octet-stream when Storage has no MIME type; CSV correctly quotes Czech text and neutralizes formulas. |
| Security | All API, image and transfer endpoints require authentication; direct bypass, CSRF and unauthorized Storage access fail. |
| Operations | Backup/restore tested, proxy limits verified, health/status available privately, DB persistence survives restart. |

## Delivery criteria

- Collector can view/edit fields and images, filter, inspect statistics and download/restore backups.
- No record/image loss without explicit resolution.
- Document measured limitations before production acceptance.

## Draft contract checks

- Previous contract checks covered create/PATCH request shapes, UUIDs and membership sets.
- New contract: verify ZIP binary request/response, UUID-based archive paths, removal of old JSON and media GET operations, and generation against Storage API 0.3.1.
- Add ZIP format, roundtrip, oversized archive, unsafe-entry and interrupted-transfer tests; cover non-whitelisted MIME types, missing source MIME metadata and checksum mismatches.
- Pending: backend tests for three-state patch handling, required-domain null rejection, atomicity and default membership conflicts.
- Pending: full OpenAPI lint and generated-client build in actual CI.
