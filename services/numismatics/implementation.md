# Implementation and acceptance

## Suggested sequence

1. Confirm domain assumptions with collector, obtain fresh export and approve MVP/roadmap position.
2. Freeze v0.3.0 contract and generate server interfaces/clients; verify OpenAPI 3.1 nullable and merge-patch code generation.
3. Set up backend skeleton and Fabric CI/service-info conventions; create PostgreSQL migrations.
4. Implement CRUD with transactional memberships, validation, EXISTS filters, unique-entity pagination and statistics.
5. Integrate Storage media lifecycle and retryable cleanup, with fake Storage for integration tests.
6. Implement legacy import/native backup and CSV; validate a fresh sample, test restore.
7. Build simple responsive Czech UI, including record editor, search and statistics.
8. Verify authentication, gateway, backups and resource limits; deploy to private test environment; migrate only after acceptance.

## Acceptance checks

| Area | Acceptance |
|---|---|
| Contract | All OpenAPI operations have stable unique IDs, valid schema refs and expected error responses; client/server generation builds against agreed toolchain. |
| CRUD | Empty periods/rulers allowed; stable UUIDs; required fields validated; unique membership sets; non-empty coin sets; default must reference a period membership; referenced parent delete and duplicate name rejected. |
| Patch | Omitted field unchanged, explicit null clears value, null required field rejected. |
| Search | Diacritics preserved; all list envelopes match Storage; combined coin filters and sort agree with CSV and filters agree with statistics; empty/out-of-range pages deterministic. |
| Statistics | Distinguish records vs pieces; zero quantity, zero price, null price and no priced records handled; grouped totals reconcile with summary. |
| Historical data | Legacy issuer differences survive through per-coin/ruler overrides; six observed metal labels and free-text historical dates retained. |
| Storage | Upload/download actual image, replace/remove association, invalid file rejected, existing link retained on upload failure, cleanup retries after commit. |
| Import | Dry run leaves both systems unchanged; reject invalid refs and nonempty target; no published partial state on Storage/DB failure; native roundtrip preserves domain IDs, bytes and effective values. |
| Export | Native export contains every referenced image or fails; CSV correctly quotes Czech text and neutralizes formulas. |
| Security | All API, image and transfer endpoints require authentication; direct bypass, CSRF and unauthorized Storage access fail. |
| Operations | Backup/restore tested, proxy limits verified, health/status available privately, DB persistence survives restart. |

## Delivery criteria

- Collector can migrate, view/edit fields and images, filter, inspect statistics and download backups without editing HTML.
- No record/image loss without explicit resolution.
- Document measured limitations before production acceptance.

## Draft contract checks

- Passed: YAML duplicate-key check, internal refs, operation IDs, path params, JSON Schema Draft 2020-12.
- Passed: 255 embedded seed records + synthetic v4 envelope (zero quantity and nonstandard metals included).
- Pending: full OpenAPI lint and generated-client build in actual CI.
