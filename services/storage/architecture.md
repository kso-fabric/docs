# Architecture

- Java / Spring Boot REST service; OpenAPI-first contract.
- PostgreSQL: hierarchy, metadata, checksums and sizes.
- File system: binary content under `discRoot/<UUID>`.
- Directories are logical; no matching physical directory tree.
- Renaming or moving an item does not move its binary content.
- Directory ZIP download traverses the logical hierarchy and reads each file by UUID, using logical names by default or Storage UUIDs with useIds=true, preserving the hierarchy and empty directories without creating a physical directory tree.
- Temporary ZIPs are staged under a separate `tempDiscRoot` before transmission. The root must remain outside the managed binary root.
- `TemporaryFileInterceptor` attempts to delete the ZIP after the request completes. `TemporaryFileCleanupTask` periodically removes expired leftovers.

```mermaid
flowchart TD
    Client --> Controllers
    Controllers --> FileService
    Controllers --> DirectoryService
    Controllers --> ItemService
    Controllers --> StorageService
    DirectoryService --> FileService
    DirectoryService --> ItemService
    FileService --> ItemService
    FileService --> StorageService
    FileService --> Disk[(File system)]
    StorageService --> Disk
    ItemService --> DB[(PostgreSQL)]
    FileService --> DB
    DirectoryService --> DB
    DirectoryService --> Disk
    DirectoryService --> Temp[(Temporary storage)]
    TemporaryFileInterceptor --> Temp
    TemporaryFileCleanupTask --> Temp
    StorageService --> DB
```

## Consistency

- Database transactions cover database changes only.
- Binary writes and deletes require separate cleanup or compensation.
- Directory sizes are maintained incrementally to avoid recursive reads.
- SHA-256 is calculated while writing binary content.
- Directory downloads finalize the ZIP before sending it. No explicit subtree mutation lock or distributed snapshot guarantee is implemented; see [Known limitations](limitations.md).
- Temporary file cleanup is best effort. See [Temporary File Cleanup](processes/temporary-file-cleanup.md).
