# Requirements and MVP

## Existing application

- Seven catalogue sheets; editable forms; sortable/filterable table.
- Summary, grouped statistics, schema view, image uploads, JSON/CSV export.
- Embedded seed + IndexedDB persistence (localStorage fallback).
- Seed is not necessarily current collector data.

### Embedded seed

| Catalogue | Record count |
|---|---:|
| Ancient coins | 12 |
| Celtic Boii | 16 |
| Byzantine Empire | 2 |
| Denar period | 34 |
| Groschen period | 130 |
| Habsburg thaler period | 59 |
| Crusader states | 2 |
| **Total** | **255** |

- 255 unique inventory IDs.
- 57 period-scoped issuers (55 distinct names globally).
- Six material labels; one intentional zero-quantity reference/duplicate.
- Seed observations only.

## Functional requirements

| ID | Requirement | API coverage |
|---|---|---|
| FR-01 | Browse, create, update and remove catalogue periods without creating dummy coins. | Period |
| FR-02 | Maintain rulers and issuing authorities independently of their coins. | Ruler |
| FR-03 | Create, retrieve, edit and remove coin records; retain stable visible inventory numbers. | Coin |
| FR-04 | Search, filter, sort and page records; navigate by visible inventory number and issuer. | Coin |
| FR-05 | Store coin (obverse/reverse combined), mint mark and portrait images; replace, display and remove them. | Coin, Ruler |
| FR-06 | Preserve descriptive history, attribution, condition, metrology, purchase and provenance data. | Coin, Ruler |
| FR-07 | Show collection totals and grouped statistics by issuer, material and mint. | Statistics |
| FR-08 | Import the existing version-4 JSON export, including images, after validation. | Import |
| FR-09 | Download a complete portable backup and filtered CSV table. | Export |
| FR-10 | Support editing without reloading or manually rewriting HTML. | Coin PATCH, Period/Ruler PUT |
| FR-11 | Permit authenticated access to the private collection only. | All endpoints |

## Non-functional requirements

- OpenAPI-first; service-specific versioned API; generated Java and frontend clients.
- Persist data server-side; changes survive application restart and browser replacement.
- Preserve Czech diacritics and literal historical dates and references.
- Store binary images in Storage, not PostgreSQL or browser localStorage.
- Metadata browsing and editing without image changes must remain possible when Storage is temporarily unavailable.
- Use PostgreSQL transactions for domain mutations, deterministic pagination, explicit validation and structured errors.
- No public collection endpoints; private network/database and authenticated HTTPS frontend/API.
- Export and operational backup are distinct. Restore must be tested before migration.
- Keep dependencies minimal and deploy independently from unfinished Fabric services.

## Frontend scope

- Czech UI: period sidebar, record editor, search/table, statistics, import/export.
- Image previews or client-generated placeholders; placeholders are not stored.
- Client-side navigation/filter controls; stable API IDs and pagination.
- No arbitrary SQL execution.

## Out of scope

- Automatic identification/image recognition, market pricing, auction ingestion.
- Public catalogue, multiple collections/tenants, accounting or sales.
- Advanced grading, multi-currency conversion, additional per-side images.
- Native mobile client, offline synchronization, arbitrary SQL.
- Pixel-identical recreation of Access-inspired UI.
