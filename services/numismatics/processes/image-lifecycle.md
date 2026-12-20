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

Never overwrite an existing binary in place. Validate the actual media type and image structure, reject unsupported files, preserve original uploaded image bytes, generate safe unique Storage filenames. Retain safe original filename for exports where possible.

GET resolves the managed reference and streams bytes after authorization; absent references yield 404. Dependency failure yields 503. If an expected Storage file is missing, report 404 and expose an operational integrity fault; do not silently clear the reference. When deleting an association (or record), commit the database clear first, then delete only if no remaining references and no export pin. This matters when an imported portrait is shared by multiple scoped rulers.

For crash recovery, reconcile staged files and cleanup jobs within the service-owned Storage namespace using durable bookkeeping. No user-supplied Storage file IDs are accepted through normal entity-write DTOs.
