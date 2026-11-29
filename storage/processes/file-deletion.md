# File Deletion

## Purpose

- Remove a file.

## Interface

- Endpoint: `DELETE /files/{id}`
- Input: File UUID.
- Output: 204.

## Process flow

1. Load FILE in transaction.
2. Subtract size from ancestors unless suppressed by recursive deletion.
3. Delete item and owned metadata; commit.
4. Delete UUID file if present.

## Database operations

- DELETE item and owned metadata; UPDATE ancestor sizes when enabled.

## File system operations

- Delete UUID file; warn if absent.

## Transaction boundaries

- Database commit precedes physical deletion.

## Error handling

- 404 unknown file; I/O failure propagates.

## Known limitations

- Physical deletion failure can leave orphan content.
