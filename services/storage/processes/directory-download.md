# Directory Download

## Purpose

- Export the logical contents of an existing Storage directory recursively as a ZIP archive.
- Suitable for client download and consumption by services such as Numismatics.
- New contract in Storage API 0.3.0; implementation and integration tests pending.

## Interface

- Endpoint: `GET /directories/{id}/content`.
- Operation ID: `downloadDirectory`.
- Input: Directory UUID.
- Output: 200, `application/zip`, attachment Content-Disposition.
- Compressed byte length is not known in advance; no Content-Length or Content-Digest guarantee.

## Archive layout

- All entry names are relative to the selected directory; do not include a wrapper directory named after it.
- Preserve logical file names, original bytes and nested directories. Include empty child directories; an empty selected directory yields a valid empty ZIP.
- Use UTF-8 names and forward-slash path separators. Reject unsafe path segments (including absolute/drive paths, slash, backslash, dot, dot-dot and NUL in item names) and ambiguous paths instead of sanitizing into conflicting entries.
- No Storage metadata manifest, UUIDs, custom metadata or restoration endpoints; this is a content archive, not a database backup.

```text
selected-directory.zip
├── photo.jpg
├── subdirectory/
│   └── image.png
└── empty-directory/
```

## Process flow

```mermaid
sequenceDiagram
    participant Client
    participant API as DirectoryService
    participant DB as PostgreSQL
    participant Disk as File system
    Client->>API: GET /directories/{id}/content
    API->>DB: Load directory and enumerate descendants
    DB-->>API: Logical names, types and file UUIDs
    API->>API: Authorize subtree and validate archive paths
    loop Each descendant
        opt File
            API->>Disk: Open binary content by file UUID
            Disk-->>API: File stream
        end
        API-->>Client: Stream ZIP entry
    end
    API-->>Client: Finalize ZIP after successful traversal
```

- Coordinate hierarchy and content mutations for archive generation; detect inconsistency and fail instead of silently omitting content.
- Directories are logical; binary paths remain `discRoot/<UUID>`.
- Use bounded buffers and read file streams sequentially. Do not accumulate the directory in memory or create a permanent archive.
- Authorization applies to the selected directory and every descendant. Never return an incomplete authorized subset as a successful full-directory archive.

## Error handling

- 404: unknown UUID or item is not a directory.
- 401/403: authentication or subtree access denied.
- 409: unsafe/conflicting archive paths, or directory changes preventing consistent preparation.
- 500: missing physical binary or archive preparation failure.
- Return the normal error response before headers are committed where possible. If a read, authorization or consistency failure occurs during streaming, abort without finalizing a valid-looking partial ZIP.
- Close opened streams on completion, failure or client disconnect.

## Acceptance

- Download nested and empty directories; confirm exact relative paths, UTF-8 names and binary bytes.
- No selected-root wrapper; no nested ZIP introduced by the service.
- Test a large archive with bounded memory and verify cleanup on client disconnect.
- Wrong type/unknown ID, unauthorized descendants, unsafe names, missing binaries and conflicting concurrent mutations must not return a successful partial archive.
