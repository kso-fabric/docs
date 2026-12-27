# Directory Download

## Purpose

- Export the logical contents of an existing Storage directory recursively as a ZIP archive.
- Suitable for client download and consumption by services such as Numismatics.
- Directory ZIP download introduced in Storage API 0.3.0; optional UUID-name mode added in 0.3.1. The Storage 0.3.1 server prepares the archive in temporary storage before sending the response.

## Interface

- Endpoint: `GET /directories/{id}/content`.
- Operation ID: `downloadDirectory`.
- Input: Directory UUID; optional query parameter `useIds` (boolean, default false).
- Output: 200, `application/zip`, attachment Content-Disposition.
- The server finalizes the temporary ZIP before sending the response and supplies its exact compressed byte length in `Content-Length` and SHA-256 digest in `Content-Digest` (Base64, format `sha-256=:<digest>:`). These additional headers are implementation behavior; the published 0.3.1 OpenAPI does not require them.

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
    participant API as Storage API
    participant DB as PostgreSQL
    participant Disk as Binary storage
    participant Temp as Temporary storage
    participant Cleanup as TemporaryFileInterceptor
    Client->>API: GET /directories/{id}/content
    API->>DB: Load directory and enumerate descendants
    DB-->>API: Logical names, types and file UUIDs
    API->>API: Select entry naming mode
    loop Each descendant
        opt File
            API->>Disk: Open binary content by file UUID
            Disk-->>API: File stream
        end
        API->>Temp: Write ZIP entry
    end
    API->>Temp: Finalize ZIP
    API->>Temp: Read archive size and calculate SHA-256
    API-->>Client: Stream completed ZIP and headers
    API->>Cleanup: Complete HTTP request
    Cleanup->>Temp: Delete temporary archive
```

- Archive preparation runs in a read-only database transaction. Concurrent hierarchy and content mutations are not fully coordinated by the current implementation; see [Known limitations](../limitations.md).
- Directories are logical; binary paths remain `discRoot/<UUID>`.
- Use bounded buffers and read file streams sequentially. Create one temporary ZIP under `tempDiscRoot` with a random UUID filename and `.tmp` extension; do not copy the individual files or accumulate the archive in memory.
- Finalize the ZIP before reading its size and digest. Stream the finalized file using a file-backed Spring Resource; do not hold the database transaction open during response transfer.
- Authorization must cover the selected directory and every descendant when implemented. Never return an incomplete authorized subset as a successful full-directory archive.

## Temporary file lifecycle

- If archive creation or digest calculation fails, attempt to delete the temporary ZIP before propagating the error.
- The controller marks the ZIP path as a request attribute. `TemporaryFileInterceptor.afterCompletion()` attempts deletion after synchronous HTTP request processing, including failed transfers.
- Files that survive failed deletion or an unclean server shutdown are eligible for scheduled removal. See [Temporary File Cleanup](temporary-file-cleanup.md).
- The server does not wait for confirmation that the client has saved the archive. A new download generates a new temporary ZIP.

## Error handling

- 400: invalid query parameter.
- 404: unknown UUID or item is not a directory.
- 401/403: authentication or subtree access denied.
- 409: unsafe/conflicting archive paths, or directory changes preventing consistent preparation.
- 500: missing physical binary or archive preparation failure.
- Archive preparation failures occur before the response is sent. If transmission fails after headers are committed, the client can receive an incomplete body and must treat the download as failed.
- Close opened streams on completion, failure or client disconnect.

## Acceptance

- Download nested and empty directories in both modes; confirm exact relative paths, UTF-8 logical names or canonical UUIDs, and identical binary bytes. Omitted useIds and explicit false must produce the logical-name layout.
- No selected-root wrapper; no nested ZIP introduced by the service.
- Verify a complete central directory, Content-Length and Content-Digest against the generated bytes.
- Verify archive removal after response completion and preparation failure; verify retention with expired and fresh files.
- Test a large archive with bounded memory and verify cleanup on client disconnect.
- Wrong type/unknown ID, unauthorized descendants, unsafe logical names in name mode, missing binaries and conflicting concurrent mutations must not return a successful partial archive.
