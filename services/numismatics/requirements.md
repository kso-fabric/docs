# Requirements and MVP

## Existing application

The supplied HTML implements seven catalogue sheets, a coin record form, sortable/filterable table, summary and grouped statistics, a relational-schema view, image uploads and JSON/CSV export. It contains embedded initial data, and persists subsequent changes to IndexedDB with localStorage fallback. The HTML seed is therefore not necessarily the collector's current data.

The source includes these initial records:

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

The initial data has 255 unique numeric inventory IDs, 57 period-scoped issuer names (55 distinct names globally), six material labels and one intentional zero-quantity duplicate/reference record. These are seed-data observations only.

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

A Czech-language web UI will provide a period sidebar, editable record card, searchable table, dashboard and import/export controls. Display image previews or original placeholders; placeholders are generated client-side, not persisted as photos. Navigation and filters are client concerns; API responses provide stable identifiers and pagination. Never execute arbitrary SQL from the UI.

## Out of scope

Automatic coin identification, external market pricing, public searchable catalogue, multiple independent collections/tenants, accounting or sales, auction ingestion, advanced grading models, mobile native client, arbitrary SQL, image recognition, multi-currency conversion, additional photos per side and offline synchronization. The initial UX does not need to reproduce the HTML's Access-inspired chrome.
