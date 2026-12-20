# API design

- Contract: [OpenAPI 0.1.0](../../openapi/numismatics/0.1.0/openapi.yaml), OpenAPI 3.1.
- Singular resources; tags: Period, Ruler, Coin, Statistics, Import, Export.
- Backend base: `/api/v1`.
- Proposed gateway base: `/numismatics-api/v1` (confirm before deployment).

## Endpoints

| API | Method | Path (relative to base) | Result |
|---|---|---|---|
| Period | GET, POST | /period | List, create |
| Period | GET, PUT, DELETE | /period/{id} | Read, replace, delete |
| Ruler | GET, POST | /ruler | List, create |
| Ruler | GET, PUT, DELETE | /ruler/{id} | Read, replace, delete |
| Ruler | GET, PUT, DELETE | /ruler/{id}/portrait | Read, replace, remove portrait |
| Coin | GET, POST | /coin | Filtered page, create |
| Coin | GET, PUT, PATCH, DELETE | /coin/{id} | Read, replace, merge patch, delete |
| Coin | GET, PUT, DELETE | /coin/{id}/photo | Read, replace, remove combined photo |
| Coin | GET, PUT, DELETE | /coin/{id}/mint-mark | Read, replace, remove mint mark image |
| Statistics | GET | /statistics/summary | Summary |
| Statistics | GET | /statistics/metal | Groups by material |
| Statistics | GET | /statistics/ruler | Groups by issuer |
| Statistics | GET | /statistics/mint | Groups by mint |
| Import | POST | /import/json | Validate or import legacy/native JSON |
| Export | GET | /export/json | Native, self-contained JSON |
| Export | GET | /export/csv | Filtered CSV |

## Request and response semantics

- POST: 201 + Location + created entity; server allocates IDs/inventory numbers (import excepted).
- PUT: full replacement of editable fields; omitted optional fields → null.
- Server-managed fields excluded from create/update DTOs.
- Coin PATCH (`application/merge-patch+json`):
  - Omitted = unchanged; explicit null = clear nullable field.
  - Required fields cannot be removed.
  - Validate merged state and references.
- Media PUT: raw JPEG/PNG/WebP; optional fileName; returns updated entity.
- Media GET: original bytes and correct Content-Type; missing association → 404.
- Media DELETE: 204, including already-absent association on existing entity.
- Resource DELETE: 204; missing → 404; referenced parent/conflicting move → 409.
- All requests authenticated.
- Errors: `application/problem+json`, stable machine-readable code; no sensitive data in errors/logs.

| Status | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 204 | Deleted / image association cleared |
| 400 | Invalid fields, malformed JSON, inconsistent backup contents |
| 401 / 403 | Authentication required / forbidden |
| 404 | Resource or referenced resource not found |
| 409 | Duplicate key, incompatible relationship or nonempty import target |
| 413 / 415 | Payload too large / unsupported media type |
| 503 | Required dependency unavailable, retry later |

## Search and pagination

- Shared AND filters (coin list, CSV, statistics):
  - inventoryNumber (exact), periodId, rulerId, mint, metal.
  - hasPrice=false → null (zero is priced).
  - hasPhoto=false → absent custom photo, irrespective of placeholder.
  - search: case-insensitive substring over inventory ID, issuer, denomination, year, mint, mint master, reference, condition, purchase source, notes.
- Coin page: zero-based page (0), size (50, max 200), totalElements, totalPages.
  - Whitelisted sort; default inventoryNumber ASC; nulls last.
  - Tie-breaker: inventoryNumber ASC.
  - Mint year: lexical order (ranges/uncertainty).
  - Out-of-range page: empty items.
- Period/ruler lookups: unpaginated; ruler filters by period/name.
- Filter options: grouped mint/material statistics within selected period.
- UI joins lookup IDs; coin override before ruler default; exact inventoryNumber for quick jump.
- No arbitrary SQL parameter.

## Examples

```http
GET /api/v1/coin?periodId=9681027a-ea0c-4c33-9d77-d1ebb34527b6&metal=Ag&hasPrice=true&page=0&size=50&sort=purchasePrice&order=desc
```

```http
PATCH /api/v1/coin/2f28ab41-174e-4773-b0d7-f980143937c1
Content-Type: application/merge-patch+json

{"condition":"VF","purchasePrice":null}
```

- Example PATCH clears price; omitted fields unchanged.
- Verify omitted vs null in generated Java client; use merge-patch adapter if needed, not altered server semantics.
