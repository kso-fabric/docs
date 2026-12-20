# Known limitations and decisions

This is a draft based on one HTML seed, not a confirmed functional specification from the collector. Validate these decisions before starting implementation.

| Question / decision | Proposed MVP behavior |
|---|---|
| Service name and gateway route | Working slug numismatics; proposed /numismatics-api/v1. |
| Single collection or multiple | One private collection; no tenant model. |
| Price with quantity > 1 | Record-total CZK, nullable. Confirm with collector; never infer or multiply automatically during migration. |
| Zero-quantity record | Preserve intentional legacy duplicates/references; report records vs pieces separately. |
| Issuer identity | Scoped by historical period; shared defaults plus coin-level text overrides preserve inconsistent legacy data. |
| Material codes | Open string, not an enum: six distinct values already exist; allow additional alloys. |
| Minting years and fineness | Literal string to preserve uncertainty, date ranges, BCE notation and fractional notation; lexical year sort. |
| Specimen identity | One record may describe multiple physical coins. Individual pictures/metrology per specimen not modeled. |
| Images | Existing one combined coin photo, one mint mark photo and one portrait; generated placeholders not stored. Separate front/back and multiple photos deferred. |
| Media compatibility | JPEG, PNG, WebP only; unsupported images require review or conversion rather than silently dropping them. |
| Legacy portability | Import legacy v4, export richer native v1; no direct old HTML round-trip export. CSV still preserves legacy column layout. |
| Record ordering | Preserve IDs and period order; not exact HTML navigation-index state. |
| Edit conflicts | Last-write-wins, serialized autosave in UI; no optimistic locking/ETag in v0.1.0. |
| Import conflicts | Empty-only, dry run by default; no merge/overwrite. |
| Exact security | MVP Basic authenticated backend over HTTPS; AS later. Confirm gateway integration and Storage access before exposing service. |

## Fabric development rules

- This package is analysis and a contract only. Do not start implementation out of sequence without completing the active MVP or explicitly revising the roadmap (rule 1).
- Define a narrow MVP and keep its own OpenAPI contract; generate clients from versioned artifacts (rules 2–4).
- Reuse deployed infrastructure; avoid introducing a new platform component without need (rule 5).
- Minimize cross-service coupling and allow metadata-only operation during Storage outage; AS must not block this MVP (rules 6–7).
- Enforce authorization in backend and validate cross-service access boundaries (rule 8).
- Record ideas for market pricing, image recognition, other clients and multi-collection support as future work rather than expanding the current implementation.

No production data or secrets are included. The OpenAPI artifact describes a proposed API; build, generated client compatibility, deployment and the collector's actual browser export have not yet been verified.
