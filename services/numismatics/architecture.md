# Architecture

- Domain ownership: collection metadata, validation, search, statistics.
- Binary content: Fabric Storage; Numismatics uses its generated client for writes and backup, while the browser downloads images directly from Storage.

```mermaid
flowchart TD
    Browser[Vue / Vite GUI] --> Gateway[HTTPS gateway]
    Gateway --> Api[Numismatics REST API]
    Gateway --> Storage[Fabric Storage]
    Api --> Period[PeriodService]
    Api --> Ruler[RulerService]
    Api --> Coin[CoinService]
    Api --> Stats[StatisticsService]
    Api --> Transfer[Import / Export services]
    Coin --> Media[MediaService]
    Ruler --> Media
    Period --> DB[(PostgreSQL)]
    Ruler --> DB
    Coin --> DB
    Stats --> DB
    Transfer --> DB
    Transfer --> Media
    Transfer --> Storage
    Media --> Storage
    Future[Fabric AS - future] -.-> Api
    Future -.-> Storage
```

## Responsibilities

- Controllers: generated API interfaces and DTO mapping.
- Services: normalization, authorization, relationships and transactions.
- Persistence: Spring Data JPA (Hibernate) + Liquibase; no direct Storage DB access.
- Statistics: database aggregation; shared list/CSV filters.
- MediaService: shared Storage directory/file operations, image uploads, replacement and deletion for coins and rulers. Browser downloads use separately authorized Storage access; never disclose Numismatics service credentials.
- CoinService / RulerService: load and authorize owner, manage transactions and persist Storage references. MediaService works with `StorageDirectoryAware` rather than concrete entities or repositories.
- Import/Export: native ZIP archive with JSON DTO arrays and raw binary media, CSV export and reference validation. Export consumes the root directory ZIP from Storage with useIds=true. File UUIDs identify media entries directly; directory UUIDs preserve source hierarchy and are not restored. Backup/restore treats files as opaque bytes, preserving their MIME types and verifying SHA-256 hashes independently of image upload rules.
- Orphan reconciliation: deferred; no public cleanup entity or required cleanup table in the current MVP.

## Dependency and failure model

- PostgreSQL: metadata CRUD independent of Storage after successful startup.
- Storage: required for startup directory validation, image writes and native ZIP export/restore. UUID-named directory download requires Storage API 0.3.1.
  - Outage → 503 for affected operations; retain metadata and references.
  - Missing files: direct Storage downloads return 404; uploads through Numismatics can recreate a referenced missing file and update the reference.
  - No second permanent blob store.
- MVP: authenticated gateway / HTTP Basic over HTTPS; AS/JWT deferred. Browser Storage reads must use an authenticated route with the appropriate resource access boundary.
- Reuse Common API, Common Exceptions, Service Info and Fabric CI.

## Concurrency

- DB constraints enforce integrity.
- Ordinary edits: partial updates; last-write-wins for supplied fields/sets; serialized/debounced UI autosave with error feedback.
- Coordinate all writes against import/export snapshot preparation.
- Use stored coin and ruler directory UUIDs; allocate a dedicated directory on first upload. Coordinate concurrent allocations for the same owner.
- Existing image content is updated in place; a new file UUID is stored only when needed.
- Clear image references only after successful Storage deletion or confirmed absence.
- Export: coordinate all domain/media writes with snapshot preparation and directory ZIP streaming; stable file UUIDs do not imply immutable content. Reject incomplete exports. External mutation of the dedicated Storage root must be prevented during export.
- No distributed transactions; failures between Storage and PostgreSQL writes may leave missing references or orphan files.
- Recover missing files on the next upload; restrict any manual cleanup to the dedicated Storage namespace.
