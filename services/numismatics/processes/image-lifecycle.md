# Image lifecycle

```mermaid
sequenceDiagram
    participant UI
    participant API as MediaService
    participant Storage
    participant DB
    UI->>API: PUT resource image (raw bytes)
    API->>API: Validate authentication, owner record, bytes and limits
    API->>Storage: Create new managed file
    Storage-->>API: New file UUID
    API->>DB: Atomically swap reference + enqueue old-file cleanup
    alt Commit succeeds
        API-->>UI: 200 updated entity
        API->>Storage: Retryable cleanup if no remaining refs
    else DB transaction fails
        API->>Storage: Compensate new upload or mark orphan
        API-->>UI: Problem response
    end
```

## Upload / replace

- Validate auth, record, size, actual media type and image structure.
- Preserve bytes; reject unsupported files; generate safe unique Storage names; retain safe original filename where possible.
- Never overwrite existing binary in place.

## Download

- Authorize, resolve managed reference, stream original bytes.
- Missing association/file → 404; missing expected file = integrity fault; retain reference.
- Dependency unavailable → 503.

## Delete / recovery

- Commit DB reference removal first; cleanup only with no remaining refs/export pins.
- Handle shared imported portraits.
- Durable staging/cleanup bookkeeping; reconcile owned namespace only.
- Normal entity-write DTOs reject user-supplied Storage file IDs.
