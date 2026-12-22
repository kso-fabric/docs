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
- MediaService: image associations and cleanup; no Storage credentials in browser.
- Import/Export: native backup DTOs, CSV export and reference validation.
- Cleanup: internal retry table for post-commit file removals; no public cleanup entity.

## Dependency and failure model

- PostgreSQL: metadata CRUD independent of Storage.
- Storage: required for image operations and image-bearing backup/restore.
  - Outage → 503 for affected operations; retain metadata and references.
  - Missing files → explicit error; no silent replacement or deletion.
  - No second permanent blob store.
- MVP: backend HTTP Basic over HTTPS; AS/JWT deferred.
- Reuse Service Info and Fabric CI.

## Concurrency

- DB constraints enforce integrity.
- Ordinary edits: partial updates; last-write-wins for supplied fields/sets; serialized/debounced UI autosave with error feedback.
- Coordinate all writes against import/export snapshot preparation.
- Stage images before publication; cleanup after commit.
- Export: consistent metadata snapshot; pin immutable referenced files until completion; reject incomplete exports.
- No distributed transactions; reconcile staged/orphan files via durable registry.
- Cleanup restricted to dedicated Storage namespace.
