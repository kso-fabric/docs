# Requirements and MVP

## Functional requirements

| ID | Requirement | API coverage |
|---|---|---|
| FR-01 | Browse, create, update and remove catalogue periods without creating dummy coins. | Period |
| FR-02 | Maintain one global ruler/authority with zero or more period memberships. | Ruler |
| FR-03 | Manage coins with one or more periods and rulers; retain stable UUIDs and independent association sets. | Coin |
| FR-04 | Search, filter, sort and page records; navigate by issuer. | Coin |
| FR-05 | Store coin (obverse/reverse combined), mint mark and portrait images; replace and remove through Numismatics; display through authenticated Storage reads. | Coin, Ruler, Storage File API |
| FR-06 | Preserve descriptive history, attribution, condition, metrology, purchase and provenance data. | Coin, Ruler |
| FR-07 | Show collection totals and grouped statistics by issuer, material and mint. | Statistics |
| FR-08 | Restore a validated native Numismatics ZIP backup with JSON metadata and raw binary files, independent of file format. | Import |
| FR-09 | Download a complete portable ZIP backup and filtered CSV table. | Export |
| FR-10 | Support partial updates to editable entity fields and complete replacement of selected membership sets. | Coin, Period, Ruler PATCH |
| FR-11 | Permit authenticated access to the private collection only. | All endpoints |

## Non-functional requirements

- OpenAPI-first; service-specific versioned API; generated Java and frontend clients.
- Persist data server-side; changes survive application restart and browser replacement.
- Preserve Czech diacritics and literal historical dates and references.
- Store binary images in Storage, not PostgreSQL or browser localStorage. Track each coin's and ruler's dedicated directory by its internal Storage UUID.
- Validate the configured existing Storage root at startup; metadata browsing/editing without image changes remains possible during a later Storage outage.
- Use PostgreSQL transactions for domain mutations, deterministic pagination, explicit validation and structured errors.
- No public collection endpoints; private network/database and authenticated HTTPS frontend/API.
- Export and operational backup are distinct. Restore must be tested before production use.
- Keep dependencies minimal and deploy independently from unfinished Fabric services.

## Frontend scope

- Czech UI: period sidebar, record editor, search/table, statistics, import/export.
- Period defaults: ruler, nominal, mint, metal. Average measurement labels: Průměrná hmotnost, Průměrný průměr.
- Image previews fetched directly from authorized Storage file-content endpoints using DTO file UUIDs; client-generated placeholders for absent/unavailable images. Placeholders are not stored.
- Client-side navigation/filter controls; stable API IDs and pagination.
- No arbitrary SQL execution.

## Out of scope

- Automatic identification/image recognition, market pricing, auction ingestion.
- Public catalogue, multiple collections/tenants, accounting or sales.
- Advanced grading, multi-currency conversion, additional per-side images.
- Period-level media and optional default mint mark images (future extension).
- Native mobile client, offline synchronization, arbitrary SQL.
- Initial data population from external formats: one-time tooling outside the service.
