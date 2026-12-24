# Image lifecycle

## Storage ownership

- The configured Numismatics root directory must exist and is validated at startup.
- Each coin and ruler has its own dedicated Storage directory, created lazily on first image upload.
- The directory is named after the owning entity's UUID; the allocated Storage UUID is persisted in `coin.storage_directory_id` or `ruler.storage_directory_id`.
- Use the persisted directory UUID for Storage operations; never resolve an owner directory by name during normal uploads.
- Coin photo and mint-mark files belong to the coin directory; the portrait belongs to the ruler directory.
- `CoinEntity` and `RulerEntity` implement `StorageDirectoryAware`; their domain services persist references. Shared MediaService handles Storage operations.
- Directory and file UUIDs are assigned by Storage, never supplied by the UI.

## Upload / replace

```mermaid
sequenceDiagram
    participant UI
    participant API as MediaService
    participant Storage
    participant DB
    UI->>API: PUT resource image (raw bytes + headers)
    API->>DB: Load owner and stored references
    API->>API: Validate authentication, media type, bytes and limits
    opt Directory UUID recorded
        API->>Storage: Check directory by stored UUID
        Storage-->>API: Directory metadata or 404
    end
    opt Owner directory not assigned or confirmed missing
        API->>Storage: Create directory under configured root
        Storage-->>API: Directory UUID
    end
    alt File UUID recorded
        API->>Storage: Update existing file content
        alt File exists
            Storage-->>API: 204 updated
        else File absent (404)
            API->>Storage: Upload new file
            Storage-->>API: New file UUID
        end
    else No file UUID recorded
        API->>Storage: Upload new file
        Storage-->>API: New file UUID
    end
    API->>DB: Save references and updated timestamp
    DB-->>API: Commit
    API-->>UI: 200 updated entity
```

- Request body: `application/octet-stream`.
- Required `X-Content-Type`: image/jpeg, image/png or image/webp.
- Optional `X-Content-SHA256`: 64 hexadecimal characters; mismatch → 422.
- Validate authentication, owner record, image size and actual format; reject unsupported files.
- Use backend-managed filenames: `coinPhoto`, `mintMark` and `portrait`; no original filename supplied to the media API.
- If a referenced coin or ruler directory is missing, create a replacement and store its new UUID. If the intended directory name conflicts, report the conflict for explicit recovery rather than guessing ownership.
- Retain the file UUID when updating existing content; replace it only when a new file is uploaded.
- On other Storage failures, do not publish a new reference; return the appropriate error.
- Update the owner timestamp on successful media writes.

## Download

```mermaid
sequenceDiagram
    participant UI
    participant API as Numismatics
    participant Storage
    UI->>API: GET /coin/{id} or /ruler/{id}
    API-->>UI: DTO with managed media file UUIDs
    opt Media file UUID present
        UI->>Storage: GET /files/{fileId}/content
        Storage-->>UI: Original image bytes and Content-Type
    end
```

- Numismatics provides file UUIDs in its normal DTOs; it does not serve image bytes or proxy downloads.
- UI uses its configured browser-facing Storage base URL and file UUID. A null reference renders a placeholder without requesting a file.
- Storage/gateway must authenticate the caller and authorize reads of the collection's managed files. UUID knowledge is not authorization. Never ship service credentials to the browser.
- Storage returns 404 for a missing file; show a placeholder/error and retain the reference for recovery on the next upload. Show a temporary error when Storage is unavailable.
- Use the returned Content-Type and original bytes; configure the authenticated browser route and CORS as needed. Do not expose a general unauthenticated Storage read endpoint.

## Delete / recovery

- Delete the referenced Storage file first; successful deletion or confirmed absence permits clearing the database reference.
- When deleting a coin or unreferenced ruler, delete its dedicated Storage directory recursively; never delete the configured root.
- Deleting an individual image does not remove its owner directory; reuse that directory on the next upload.
- A failure between Storage and PostgreSQL commits can leave stale references or orphan files.
- Missing files are recovered during another upload; do not attempt to rediscover unreferenced images.
- Automatic orphan cleanup and distributed transactions are deferred. Manual cleanup must stay within the owned namespace.
- Normal entity-write DTOs reject user-supplied Storage directory and file UUIDs.
