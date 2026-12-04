# Storage Info

## Purpose

- Report capacity and managed bytes.

## Interface

- Endpoint: `GET /storage`
- Input: None.
- Output: 200, StorageInfo.

## Process flow

1. Read FileStore for configured root.
2. Sum database FILE sizes.
3. Return managed, used, usable, unallocated, total bytes and block size.

## Database operations

- SELECT aggregate file size.

## File system operations

- Read file store statistics.

## Transaction boundaries

- No encompassing transaction.

## Error handling

- I/O failure propagates.

## Known limitations

- File store usage includes unrelated data; values are not reservations.
