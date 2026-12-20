# Known limitations and decisions

- Draft from HTML seed; collector validation required before implementation.

| Question / decision | Proposed MVP behavior |
|---|---|
| Service name and gateway route | Working slug numismatics; proposed /numismatics-api/v1. |
| Single collection or multiple | One private collection; no tenant model. |
| Price with quantity > 1 | Record-total CZK, nullable. Confirm with collector; never infer or multiply automatically during migration. |
| Zero-quantity record | Preserve intentional legacy duplicates/references; report records vs pieces separately. |
| Issuer identity | Global unique catalogue label; assign existing UUID across periods. Distinct homonyms require disambiguated labels; per-coin/ruler overrides preserve differing historical fields. |
| Association semantics | Independent coin period and ruler sets; no ternary attribution or implied period_ruler membership. |
| Grouped statistics | Ruler groups may overlap; collection totals count each coin UUID once. |
| Material codes | Open string, not an enum: six distinct values already exist; allow additional alloys. |
| Minting years and fineness | Literal string to preserve uncertainty, date ranges, BCE notation and fractional notation; lexical year sort. |
| Specimen identity | One record may describe multiple physical coins. Individual pictures/metrology per specimen not modeled. |
| Images | Existing one combined coin photo, one mint mark photo and one portrait; generated placeholders not stored. Separate front/back and multiple photos deferred. |
| Media compatibility | JPEG, PNG, WebP only; unsupported images require review or conversion rather than silently dropping them. |
| Legacy portability | Import legacy v4, export richer native v1; no direct old HTML round-trip export. CSV still preserves legacy column layout. |
| Record ordering | Preserve native UUIDs and period order; legacy numeric keys are import-only. Coin default sort: CREATED_AT ASC, then UUID ASC. |
| Edit conflicts | Last-write-wins, serialized autosave in UI; no optimistic locking/ETag in v0.3.0. |
| Import conflicts | Empty-only, dry run by default; no merge/overwrite. |
| Exact security | MVP Basic authenticated backend over HTTPS; AS later. Confirm gateway integration and Storage access before exposing service. |

## Fabric development rules

- This package is analysis and a contract only. Do not start implementation out of sequence without completing the active MVP or explicitly revising the roadmap (rule 1).
- Define a narrow MVP and keep its own OpenAPI contract; generate clients from versioned artifacts (rules 2–4).
- Reuse deployed infrastructure; avoid introducing a new platform component without need (rule 5).
- Minimize cross-service coupling and allow metadata-only operation during Storage outage; AS must not block this MVP (rules 6–7).
- Enforce authorization in backend and validate cross-service access boundaries (rule 8).
- Record ideas for market pricing, image recognition, other clients and multi-collection support as future work rather than expanding the current implementation.

- No production data/secrets.
- Pending: build, generated-client compatibility, deployment, actual browser export verification.
