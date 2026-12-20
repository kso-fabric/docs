# Implementation and acceptance

## Suggested sequence

1. Confirm domain assumptions with collector, obtain fresh export and approve MVP/roadmap position.
2. Freeze v0.1.0 contract and generate server interfaces/clients; verify OpenAPI 3.1 nullable and merge-patch code generation.
3. Set up backend skeleton and Fabric CI/service-info conventions; create PostgreSQL migrations.
4. Implement period/ruler/coin CRUD, validation, filter builder, pagination and statistics.
5. Integrate Storage media lifecycle and retryable cleanup, with fake Storage for integration tests.
6. Implement legacy import/native backup and CSV; validate a fresh sample, test restore.
7. Build simple responsive Czech UI, including record editor, search and statistics.
8. Verify authentication, gateway, backups and resource limits; deploy to private test environment; migrate only after acceptance.

## Acceptance checks

| Area | Acceptance |
|---|---|
| Contract | All OpenAPI operations have stable unique IDs, valid schema refs and expected error responses; client/server generation builds against agreed toolchain. |
| CRUD | Empty periods/rulers allowed; stable inventory IDs; required fields validated; cross-period ruler link, referenced parent delete and duplicate name rejected. |
| Patch | Omitted field unchanged, explicit null clears value, null required field rejected. |
| Search | Diacritics preserved; combined filters and sort agree with CSV; empty/out-of-range page behavior deterministic. |
| Statistics | Distinguish records vs pieces; zero quantity, zero price, null price and no priced records handled; grouped totals reconcile with summary. |
| Historical data | Legacy issuer differences survive through overrides; six observed metal labels and free-text historical dates retained. |
| Storage | Upload/download actual image, replace/remove association, invalid file rejected, existing link retained on upload failure, cleanup retries after commit. |
| Import | Dry run leaves both systems unchanged; reject invalid refs and nonempty target; no published partial state on Storage/DB failure; native roundtrip preserves domain IDs, bytes and effective values. |
| Export | Native export contains every referenced image or fails; CSV correctly quotes Czech text and neutralizes formulas. |
| Security | All API, image and transfer endpoints require authentication; direct bypass, CSRF and unauthorized Storage access fail. |
| Operations | Backup/restore tested, proxy limits verified, health/status available privately, DB persistence survives restart. |

## Delivery criteria

The collector can migrate current data, see and edit all required fields and images, filter the collection, use statistics and download backups without editing HTML. No existing records or photos are discarded without explicit resolution. Document measured limitations before accepting the first production deployment.

## Draft contract checks

The delivered YAML was parsed with duplicate-key detection, internal references resolved, operation IDs and path parameter declarations checked, and component schemas checked against JSON Schema Draft 2020-12. The complete embedded 255-record seed and synthetic v4 envelope passed the legacy input schemas, including zero quantity and nonstandard material labels. This is not a full OpenAPI specification lint or generated-client build; perform those checks in the project's actual CI before freezing the contract.
