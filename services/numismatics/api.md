# API design

- Contract: [OpenAPI 0.3.0](../../openapi/numismatics/0.3.0/openapi.yaml), OpenAPI 3.1.
- Singular resources; tags: Period, Ruler, Coin, Statistics, Import, Export.
- Backend base: `/api/v1`.
- Proposed gateway base: `/numismatics-api/v1` (confirm before deployment).

## Endpoints

| API | Method | Path (relative to base) | Result |
|---|---|---|---|
| Period | GET, POST | /period | Filtered page, create |
| Period | GET, PUT, DELETE | /period/{id} | Read, replace, delete |
| Ruler | GET, POST | /ruler | Filtered page, create |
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

- POST: 201 + Location + created entity; server allocates UUIDs (import excepted).
- PUT: full replacement of editable fields; omitted optional fields → null.
- Server-managed fields excluded from create/update DTOs.
- Period defaults: create with null defaultRuler; add membership through Ruler API, then assign via period PUT.
  - Unknown defaultRuler → 404; missing period_ruler membership → 409; omitted/null → clear on PUT.
- Ruler POST/PUT: required `periodIds` array (may be empty); replaces all memberships.
- Coin POST/PUT: required non-empty `periodIds` and `rulers` arrays; each ruler entry has `rulerId` and nullable historical overrides.
- Associations are replaced atomically with scalar fields; no implicit entity creation/deletion.
- Duplicate IDs or empty coin sets → 400; unknown referenced UUID → 404.
- Ruler membership removal → 409 if selected as a period default.
- Coin PATCH (`application/merge-patch+json`):
  - Omitted = unchanged; explicit null = clear nullable field.
  - Required fields cannot be removed.
  - Arrays replaced as a whole; omitted arrays unchanged; empty/null required arrays rejected.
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

- Same list envelope as Storage: items, total, page, limit, totalPages.
  - total = records matching all filters before pagination, not sum(quantity).
  - page: zero-based, default 0.
  - limit: default 100, range 1–1000.
  - totalPages = ceil(total / limit); 0 for no matches.
  - Out-of-range page: empty items; preserve total and totalPages.
- All filters optional; AND across supplied filters; inclusive bounds; invalid ranges → 400.
- Timestamp filters (all three lists): createdFrom, createdTo, updatedFrom, updatedTo.
- Coin filters (shared with CSV and statistics):
  - periodIds, rulerIds (repeatable query parameters; OR within each list), rulerName (any linked ruler).
  - denomination, fraction, mintYear (literal text), mint, mintMaster, mintMark, catalogReference, condition, metal, prescribedFineness, purchaseSource, notes, defectDescription.
  - Min/max purchasePrice, quantity, weight, averageWeight, diameter, averageDiameter.
  - hasPrice, hasPhoto, hasMintMarkPhoto.
  - search: case-insensitive substring over issuer, denomination, year, mint, mint master, reference, condition, purchase source, notes.
  - hasPrice=false → null (zero is priced); numeric ranges exclude null values.
  - Photo filters test managed references, not generated placeholders.
- Period filters: name, shortName, legacyKey, defaultMint, defaultMetal, defaultRuler, defaultNominal, rulerIds (membership).
- Ruler filters: periodIds (membership), name/search (same name matching), lifeSpan, reign, monetaryReform, hasPortrait.
- Sort: per-entity uppercase enum; defaults CREATED_AT (coin), ORDER (period), NAME (ruler).
- order: ASC (default) or DESC; nulls last; UUID ASC final tie-breaker.
- Historical years sort lexically; no arbitrary SQL parameter.
- PERIOD_NAME / RULER_NAME: alphabetically first normalized linked name, same key for ASC/DESC; nulls last.
- Filter on membership with EXISTS; count and page each entity UUID once.
- CSV accepts all coin filters and sort/order without pagination.
- Statistics accept all coin filters without sorting/pagination.
- Filter options: grouped mint/material statistics within selected period.
- UI joins lookup IDs; per-link override before that ruler default.
- Pagination is not a snapshot of concurrent changes.

## Examples

```http
GET /api/v1/coin?periodIds=9681027a-ea0c-4c33-9d77-d1ebb34527b6&metal=Ag&hasPrice=true&page=0&limit=50&sort=PURCHASE_PRICE&order=DESC
```

```http
PATCH /api/v1/coin/2f28ab41-174e-4773-b0d7-f980143937c1
Content-Type: application/merge-patch+json

{"condition":"VF","purchasePrice":null}
```

- Example PATCH clears price; omitted fields unchanged.
- Example coin attribution (UUIDs illustrative):

```json
{
  "periodIds": ["9681027a-ea0c-4c33-9d77-d1ebb34527b6", "0e8e62aa-1b7f-4ade-810d-ed36f2504d11"],
  "rulers": [
    {"rulerId": "c85e6d9d-4c47-41c5-9180-e40724ae4b93"},
    {"rulerId": "60fa3967-22a3-4ad4-8eec-4369d7634fc6", "reignOverride": "1619–1637"}
  ]
}
```

- Supply both sets in POST/PUT with the other required coin fields; use PATCH to replace only these sets.
- Verify omitted vs null in generated Java client; use merge-patch adapter if needed, not altered server semantics.
