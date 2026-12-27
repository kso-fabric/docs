# Known limitations and decisions

- Specification 0.7.2; confirm open domain decisions with collector.

| Question / decision | Proposed MVP behavior |
|---|---|
| Service name and gateway route | Service numismatics; /numismatics-api/v1. |
| Single collection or multiple | One private collection; no tenant model. |
| Price with quantity > 1 | Record-total CZK, nullable. Confirm with collector; never infer or multiply automatically. |
| Zero-quantity record | Allow intentional reference/duplicate records; report records vs pieces separately. |
| Issuer identity | Global unique catalogue label; assign existing UUID across periods. Distinct homonyms require disambiguated labels; all linked coins share ruler history. |
| Association semantics | Independent coin period and ruler sets; no ternary attribution or implied period_ruler membership. |
| Grouped statistics | Ruler groups may overlap; collection totals count each coin UUID once. |
| Material codes | Open string, not an enum; allow additional alloys. |
| Minting years and fineness | Literal string to preserve uncertainty, date ranges, BCE notation and fractional notation; lexical year sort. |
| Specimen identity | One record may describe multiple physical coins. Individual pictures/metrology per specimen not modeled. |
| Images | One combined coin photo, one mint mark photo and one portrait; generated placeholders not stored. Separate front/back and multiple photos deferred. |
| Period media | Deferred; optional default mint mark image may be added when needed. |
| Image upload compatibility | JPEG, PNG, WebP only; raw binary upload with required MIME header and optional SHA-256. Direct authenticated Storage downloads; no Numismatics media GET. |
| Storage directories | Configured root UUID validated on startup; coin and ruler directory UUIDs stored in database, unique per entity table and nullable; no normal name lookup. |
| Media consistency | Update existing file content in place; missing referenced file recovered on next upload. Distributed transactions and automatic orphan cleanup are deferred. |
| Storage outage | Prevents startup; metadata operations remain available during a later outage. |
| Portability | Native ZIP version 3 (JSON metadata + UUID-named binary media) for backup and restore; media files are opaque binary data with unrestricted MIME types in the manifest. Only domain-referenced media is restored; arbitrary attachment management is deferred. CSV for tabular export. Previous versions unsupported. |
| Record ordering | Preserve domain UUIDs and period order in native backups. Coin default sort: CREATED_AT ASC, then UUID ASC. |
| Edit conflicts | Last-write-wins for changed fields/sets; partial updates retain omitted values; no optimistic locking/ETag in the current contract. |
| Import conflicts | Empty-only, dry run by default; no merge/overwrite. |
| Exact security | MVP Basic authenticated backend over HTTPS; AS later. Direct media reads require a verified Storage/gateway resource access boundary before exposure. |

## Fabric development rules

- Complete the active MVP before expanding scope or explicitly revise the roadmap (rule 1).
- Define a narrow MVP and keep its own OpenAPI contract; generate clients from versioned artifacts (rules 2–4).
- Reuse deployed infrastructure; avoid introducing a new platform component without need (rule 5).
- Minimize cross-service coupling; allow metadata-only operation during a Storage outage after startup. Root validation at startup is a deliberate dependency; AS must not block this MVP (rules 6–7).
- Enforce authorization in backend and validate cross-service access boundaries (rule 8).
- Record ideas for market pricing, image recognition, other clients and multi-collection support as future work rather than expanding the current implementation.

- No production data/secrets.
- Pending: build, generated-client compatibility, deployment, actual browser export verification.
