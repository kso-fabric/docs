# API design

The source of truth is [OpenAPI 0.1.0](../../openapi/numismatics/0.1.0/openapi.yaml), a self-contained OpenAPI 3.1 contract. Service paths use singular resources and tags (Period, Ruler, Coin, Statistics, Import, Export) as agreed for this draft. Direct base URL: `/api/v1`. Proposed gateway base URL: `/numismatics-api/v1`, consistent with the existing gateway convention; confirm before deployment.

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

- POST creates a new UUID and returns 201 with Location and the resulting resource. Only import can supply existing IDs/inventory numbers.
- PUT fully replaces editable fields. Omitted optional fields are cleared to null. Server-managed fields cannot be written through create/update DTOs.
- Coin PATCH uses `application/merge-patch+json`: absent properties retain their existing value; explicit null clears nullable properties. Required properties cannot be removed. Validate the entire merged state, including cross-field references.
- A media PUT receives raw JPEG, PNG or WebP bytes and optional fileName query parameter; successful response is the updated entity. Media GET returns original bytes with the correct Content-Type; absent association gives 404. Removing an already-absent association on an existing entity is safe and returns 204.
- Resource DELETE returns 204; deleting nonexistent resources returns 404. Delete referenced periods/rulers or conflicting moves return 409.
- All requests are authenticated. Problem responses use `application/problem+json` with stable machine-readable error code; avoid including passwords, binary data or private records in errors/logs.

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

Coin list, CSV and statistics share AND-combined optional filters: inventoryNumber (exact), periodId, rulerId, mint, metal, hasPrice, hasPhoto, search. A false hasPrice matches null; zero is priced. A false hasPhoto matches missing custom coin photo, not whether a client placeholder is rendered. The search is a case-insensitive substring over the displayed inventory ID, issuer name, denomination, mint-year text, mint, mint master, catalogue reference, condition, purchase source and notes.

Coin list returns zero-based page (default 0), size (default 50, max 200), totalElements and totalPages. Sort is whitelisted; default inventoryNumber ascending; nulls last and ties use inventoryNumber ascending. Mint year sort is lexical in MVP because the source contains ranges and uncertainty. Out-of-range pages are empty. No arbitrary SQL query parameter.

Period and ruler lists are small, unpaginated lookups. Ruler list can filter by period and name search. The UI can obtain relevant mint and material values via the grouped statistics endpoints for a selected period, then pass the chosen filter into coin list.

The GUI can join the period/ruler lookups to coin records by ID. Display inherited historical text by applying the coin override first. Quick jump uses the exact inventoryNumber query parameter.

## Examples

```http
GET /api/v1/coin?periodId=9681027a-ea0c-4c33-9d77-d1ebb34527b6&metal=Ag&hasPrice=true&page=0&size=50&sort=purchasePrice&order=desc
```

```http
PATCH /api/v1/coin/2f28ab41-174e-4773-b0d7-f980143937c1
Content-Type: application/merge-patch+json

{"condition":"VF","purchasePrice":null}
```

The latter deliberately clears the known price without changing the rest of the record. Test omitted versus null properties with the generated Java client; if its generated model collapses the distinction, use a small explicit merge-patch adapter. Do not change server semantics.
