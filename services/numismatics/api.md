# API design

- Contract: [OpenAPI latest](../../openapi/numismatics/latest/openapi.yaml) (0.5.3), OpenAPI 3.1.
- Singular resources; tags: Period, Ruler, Coin, Statistics, Import, Export.
- Backend base: `/numismatics-api/v1`

## Endpoints

| API | Method | Path (relative to base) | Result |
|---|---|---|---|
| Period | GET, POST | /period | Filtered page, create |
| Period | GET, PATCH, DELETE | /period/{id} | Read, update, delete |
| Ruler | GET, POST | /ruler | Filtered page, create |
| Ruler | GET, PATCH, DELETE | /ruler/{id} | Read, update, delete |
| Ruler | GET, PUT, DELETE | /ruler/{id}/portrait | Read, replace, remove portrait |
| Coin | GET, POST | /coin | Filtered page, create |
| Coin | GET, PATCH, DELETE | /coin/{id} | Read, update, delete |
| Coin | GET, PUT, DELETE | /coin/{id}/photo | Read, replace, remove combined photo |
| Coin | GET, PUT, DELETE | /coin/{id}/mint-mark | Read, replace, remove mint mark image |
| Statistics | GET | /statistics/summary | Summary |
| Statistics | GET | /statistics/metal | Groups by material |
| Statistics | GET | /statistics/ruler | Groups by issuer |
| Statistics | GET | /statistics/mint | Groups by mint |
| Import | POST | /import/json | Validate or restore native JSON backup |
| Export | GET | /export/json | Native, self-contained JSON |
| Export | GET | /export/csv | Filtered CSV |

## Request and response semantics

- POST: 201 + Location + created entity; server allocates UUIDs (import excepted).
- PATCH: partial update with `application/json`, as in Storage.
  - At least one editable property required; no unknown/server-managed fields.
  - Omitted: retain current value.
  - Explicit null: clear nullable domain values; return 400 for required domain values.
  - Supplied value: validate and replace.
  - Validate the resulting entity and all supplied references; commit atomically.
- Operation/DTO names remain `updateCoin` / `UpdateCoinRequest`, `updatePeriod` / `UpdatePeriodRequest`, and `updateRuler` / `UpdateRulerRequest`.
- POST: optional nullable domain values may be omitted; supplied values must conform to the create schema.
- Java: nullable patch property schemas support `JsonNullable<T>` and three-state handling (undefined, explicit null, value).
  - All editable patch fields are optional, including required domain fields.
  - The service must reject explicit null for required domain fields before applying the patch; request schema nullability represents the input state, not permission to store null.
  - Required domain fields: period name/order; ruler name/periodIds; coin periodIds/rulerIds/denomination/metal/quantity.
  - Reject an empty patch; apply only defined values.
- Server-managed fields excluded from create/update DTOs.
- Period defaults: create with null defaultRuler; add membership through Ruler API, then assign via period PATCH.
  - Unknown defaultRuler → 404; missing period_ruler membership → 409; omitted → retain, explicit null → clear.
- Ruler POST: required `periodIds` set (may be empty).
- Coin POST: required non-empty `periodIds` and `rulerIds` UUID sets.
- PATCH: each supplied membership set replaces that entire set; omitted sets are unchanged.
  - Ruler periodIds may be empty; coin periodIds and rulerIds must remain non-empty.
  - Null sets are invalid; no implicit entity creation/deletion.
- Scalar updates and supplied membership changes are committed atomically.
- Duplicate IDs or empty coin sets → 400; unknown referenced UUID → 404.
- Ruler membership removal → 409 if selected as a period default.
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
- Period filters: name, shortName, defaultMint, defaultMetal, defaultRuler, defaultNominal, rulerIds (membership).
- Ruler filters: periodIds (membership), name/search (same name matching), lifeSpan, reign, monetaryReform, hasPortrait.
- Sort: per-entity uppercase enum; defaults CREATED_AT (coin), ORDER (period), NAME (ruler).
- order: ASC (default) or DESC; nulls last; UUID ASC final tie-breaker.
- Historical years sort lexically; no arbitrary SQL parameter.
- PERIOD_NAME / RULER_NAME: alphabetically first normalized linked name, same key for ASC/DESC; nulls last.
- Filter on membership with EXISTS; count and page each entity UUID once.
- CSV accepts all coin filters and sort/order without pagination.
- Statistics accept all coin filters without sorting/pagination.
- Filter options: grouped mint/material statistics within selected period.
- UI resolves ruler and period UUIDs through their respective APIs. Historical values belong to the ruler.
- Pagination is not a snapshot of concurrent changes.

## Examples

```http
GET /numismatics-api/v1/coin?periodIds=9681027a-ea0c-4c33-9d77-d1ebb34527b6&metal=Ag&hasPrice=true&page=0&limit=50&sort=PURCHASE_PRICE&order=DESC
```

Example PATCH (UUID illustrative):

```http
PATCH /numismatics-api/v1/coin/2f28ab41-174e-4773-b0d7-f980143937c1
Content-Type: application/json

{
  "quantity": 2,
  "purchasePrice": null
}
```

- Quantity is changed to 2; price is cleared.
- All other fields and both membership sets remain unchanged.
- `{"rulerIds":["c85e6d9d-4c47-41c5-9180-e40724ae4b93"]}` replaces only the ruler set.
- `{"quantity":null}`, `{"rulerIds":[]}` and `{}` are invalid (400).
- Server-managed IDs, timestamps and Storage references are not accepted.
