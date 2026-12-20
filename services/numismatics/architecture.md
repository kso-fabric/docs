# Architecture

Numismatics owns collection metadata, validation, search and statistics. It uses Storage as an external binary-content service through the generated Storage client. Storage never needs to know numismatic entities, statistics or UI concepts.

```mermaid
flowchart TD
    Browser[Vue / Vite GUI] --> Gateway[HTTPS gateway]
    Gateway --> Api[Numismatics REST API]
    Api --> Period[PeriodService]
    Api --> Ruler[RulerService]
    Api --> Coin[CoinService]
    Api --> Stats[StatisticsService]
    Api --> Transfer[Import / Export services]
    Api --> Media[MediaService]
    Period --> DB[(PostgreSQL)]
    Ruler --> DB
    Coin --> DB
    Stats --> DB
    Transfer --> DB
    Transfer --> Media
    Media --> DB
    Media --> Storage[Fabric Storage]
    Future[Fabric AS - future] -.-> Api
```

## Responsibilities

- Controllers implement the generated API interfaces and convert request/response DTOs.
- Services enforce normalization, foreign-key consistency, authorization and transaction boundaries.
- Repositories use jOOQ; Liquibase owns schema evolution. No direct writes into Storage's database.
- Statistics use aggregated SQL and the same filter builder as list and CSV export.
- MediaService owns managed image associations and cleanup. The browser does not need Storage access or Storage credentials.
- Import/Export use explicit format DTOs and validate all references before publication. No parsing or executing arbitrary JavaScript from uploaded HTML.
- Background cleanup retries Storage file removal after database commit; a small internal cleanup table is an implementation detail, not a domain API entity.

## Dependency and failure model

Core metadata operations depend only on PostgreSQL. Image reads/writes and complete image-bearing backup/restore require Storage. A Storage outage yields a recoverable 503 for affected operations; the collection metadata and references remain intact. Missing binaries are reported, not silently replaced or discarded. The service must not introduce a second independent permanent blob store.

MVP authentication is backend-enforced HTTP Basic over HTTPS (see deployment), requiring no AS implementation. AS/JWT integration is a later change, not a dependency of the first release. Service Info and Fabric CI should be reused where already available.

## Concurrency

Database constraints are the final integrity guard. Ordinary edits use last-write-wins in v0.1.0; the GUI serializes/debounces auto-save and displays failures. A single shared collection mutation coordination mechanism must serialize **all** write operations against import/export snapshot preparation. Image staging occurs before publication and cleanup only after publication. For a full export, take a coherent metadata snapshot and pin referenced immutable Storage files against cleanup until the export completes; refuse incomplete exports.

Avoid cross-service distributed transactions. For interrupted uploads, retain a pending/staged file registry and reconcile orphan files within the dedicated Storage namespace. Never delete unrelated Storage files.
