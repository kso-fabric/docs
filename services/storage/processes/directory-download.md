# Directory Download

## Purpose

- Export the logical contents of an existing Storage directory recursively as a ZIP archive.
- Suitable for client download and consumption by services such as Numismatics.
- Directory ZIP download introduced in Storage API 0.3.0; optional UUID-name mode added in 0.3.1. Implementation and integration tests pending.

## Interface

- Endpoint: `GET /directories/{id}/content`.
- Operation ID: `downloadDirectory`.
- Input: Directory UUID; optional query parameter `useIds` (boolean, default false).
- Output: 200, `application/zip`, attachment Content-Disposition.
- Compressed byte length is not known in advance; no Content-Length or Content-Digest guarantee.

## Archive layout

- All entry names are relative to the selected directory; do not include a wrapper directory named after it.
- Preserve original bytes and nested directories in both modes. Include empty child directories; an empty selected directory yields a valid empty ZIP.
- `useIds=false` (default): use logical item names. Use UTF-8 names and forward-slash path separators. Reject unsafe path segments (including absolute/drive paths, slash, backslash, dot, dot-dot and NUL in item names) and ambiguous paths instead of sanitizing into conflicting entries.
- `useIds=true`: use each descendant's own canonical lowercase hyphenated Storage UUID as its entry path segment, including directories. Do not append file extensions. Directory entries end in a slash. Logical item names are not used in entry paths.
- The selected root stays omitted in both modes; the query parameter affects ZIP entries only, not the attachment filename.
- No Storage metadata manifest, stored content types, checksums, custom metadata or restoration endpoints; this is a content archive, not a database backup.

```text
selected-directory.zip
├── photo.jpg
├── subdirectory/
│   └── image.png
└── empty-directory/
```

With `useIds=true`, the same tree is represented as (illustrative UUIDs):

```text
selected-directory.zip
├── 2f28ab41-174e-4773-b0d7-f980143937c1
├── c85e6d9d-4c47-41c5-9180-e40724ae4b93/
│   └── e735696f-30b1-4add-a936-644845063759
└── d2af4ccd-f2ad-4b51-9b51-af3aa9eab80f/
```

## Process flow

```mermaid
sequenceDiagram
    participant Client
    participant API as DirectoryService
    participant DB as PostgreSQL
    participant Disk as File system
    Client->>API: GET /directories/{id}/content?useIds=true or false
    API->>DB: Load directory and enumerate descendants
    DB-->>API: Logical names, types and file UUIDs
    API->>API: Authorize subtree and select entry naming mode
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

- 400: invalid query parameter.
- 404: unknown UUID or item is not a directory.
- 401/403: authentication or subtree access denied.
- 409: unsafe/conflicting archive paths, or directory changes preventing consistent preparation.
- 500: missing physical binary or archive preparation failure.
- Return the normal error response before headers are committed where possible. If a read, authorization or consistency failure occurs during streaming, abort without finalizing a valid-looking partial ZIP.
- Close opened streams on completion, failure or client disconnect.

## Acceptance

- Download nested and empty directories in both modes; confirm exact relative paths, UTF-8 logical names or canonical UUIDs, and identical binary bytes. Omitted useIds and explicit false must produce the logical-name layout.
- No selected-root wrapper; no nested ZIP introduced by the service.
- Test a large archive with bounded memory and verify cleanup on client disconnect.
- Wrong type/unknown ID, unauthorized descendants, unsafe logical names in name mode, missing binaries and conflicting concurrent mutations must not return a successful partial archive.
