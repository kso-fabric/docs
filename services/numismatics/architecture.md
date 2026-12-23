# Architecture

- Domain ownership: collection metadata, validation, search, statistics.
- Binary content: external Fabric Storage via generated client; no numismatic logic in Storage.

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

- Controllers: generated API interfaces and DTO mapping.
- Services: normalization, authorization, relationships and transactions.
- Persistence: Spring Data JPA (Hibernate) + Liquibase; no direct Storage DB access.
- Statistics: database aggregation; shared list/CSV filters.
- MediaService: Storage directory/file references, image uploads, replacement and deletion; no Storage credentials in browser.
- Import/Export: native backup DTOs, CSV export and reference validation.
- Orphan reconciliation: deferred; no public cleanup entity or required cleanup table in the current MVP.

## Dependency and failure model

- PostgreSQL: metadata CRUD independent of Storage after successful startup.
- Storage: required for startup directory validation, image operations and image-bearing backup/restore.
  - Outage → 503 for affected operations; retain metadata and references.
  - Missing files: downloads return 404; uploads can recreate a referenced missing file and update the reference.
  - No second permanent blob store.
- MVP: backend HTTP Basic over HTTPS; AS/JWT deferred.
- Reuse Service Info and Fabric CI.

## Concurrency

- DB constraints enforce integrity.
- Ordinary edits: partial updates; last-write-wins for supplied fields/sets; serialized/debounced UI autosave with error feedback.
- Coordinate all writes against import/export snapshot preparation.
- Use stored coin directory UUIDs; allocate a unique directory reference on first upload.
- Existing image content is updated in place; a new file UUID is stored only when needed.
- Clear image references only after successful Storage deletion or confirmed absence.
- Export: coordinate media mutations with snapshot generation; stable file UUIDs do not imply immutable content. Reject incomplete exports.
- No distributed transactions; failures between Storage and PostgreSQL writes may leave missing references or orphan files.
- Recover missing files on the next upload; restrict any manual cleanup to the dedicated Storage namespace.
