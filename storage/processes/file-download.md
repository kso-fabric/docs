# File Download

## Purpose

- Return stored binary content.

## Interface

- Endpoint: `GET /files/{id}/content`
- Input: File UUID.
- Output: 200, binary body, Content-Length, Content-Type, Content-Disposition, Content-Digest.

## Process flow

1. Load FILE item.
2. Resolve UUID path and check existence.
3. Use stored size, name and checksum; default media type to application/octet-stream.
4. Return FileSystemResource for streaming.

## Database operations

- SELECT item and metadata.

## File system operations

- Read UUID file.

## Transaction boundaries

- Read-only preparation; streaming occurs after preparation.

## Error handling

- 404 unknown or wrong type; missing physical file raises IllegalStateException.

## Known limitations

- Checksum is not recalculated; concurrent changes can affect download.
