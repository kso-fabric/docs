# File Upload

## Purpose

- Store a new file.

## Interface

- Endpoint: `POST /files`
- Input: X-File-Name, optional X-Directory-Id, X-Content-SHA256, X-Content-Type; binary body.
- Output: 201, ItemDTO.

## Process flow

1. Check usable space if Content-Length is known.
2. Validate parent and name; allocate UUID and empty metadata.
3. Stream content to UUID path using DigestInputStream; calculate SHA-256 and actual size.
4. Compare supplied checksum if present; set content type.
5. Update ancestor sizes; persist item and metadata; flush and commit.
6. Return item DTO.

## Database operations

- INSERT item and metadata; UPDATE ancestor sizes.

## File system operations

- Create storage directory if needed; write UUID file; remove failed write.

## Transaction boundaries

- Binary write precedes explicit database transaction.

## Error handling

- 404 parent; 409 name conflict; 422 checksum mismatch; 507 failed space precheck.

## Known limitations

- Unknown length skips space precheck. DB failure after write can leave an orphan.
