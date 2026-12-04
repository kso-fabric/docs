# File Content Update

## Purpose

- Replace binary content without changing item ID.

## Interface

- Endpoint: `PUT /files/{id}/content`
- Input: UUID, optional checksum and content type, binary body.
- Output: 204.

## Process flow

1. Check usable space when length is known; load FILE.
2. Create temporary and backup paths.
3. Stream and validate new content in temporary file.
4. Copy original to backup; atomically replace original with temporary file.
5. Reload item in transaction; apply size delta to ancestors; update checksum, size and content type; flush and commit.
6. Remove temporary and backup files.

## Database operations

- UPDATE item and ancestor sizes.

## File system operations

- Write temporary file, copy backup, atomic move, cleanup.

## Transaction boundaries

- Explicit DB transaction after replacement; restore backup on caught failure before commit.

## Error handling

- 404 unknown file; 422 checksum mismatch; 507 failed space precheck; restore failure logged.

## Known limitations

- No crash-safe cross-store transaction; space precheck excludes backup overhead; concurrent updates not locked.
