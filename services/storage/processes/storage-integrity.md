# Storage Integrity

## Purpose

- Detect database/disk inconsistencies.

## Interface

- Endpoint: `GET /storage/integrity`
- Input: None.
- Output: 200, StorageIntegrity counters.

## Process flow

1. Walk regular files under storage root; count files and bytes.
2. Parse file names as UUIDs; invalid names count as orphans.
3. Query database file sizes in configured batches; count orphans and size mismatches.
4. Stream database file IDs; check corresponding root UUID paths.
5. Return database and disk counts, bytes, missing, orphaned and size mismatch counts.

## Database operations

- SELECT file IDs, sizes and aggregates.

## File system operations

- Walk root and inspect file sizes and existence.

## Transaction boundaries

- Read-only database transaction.

## Error handling

- I/O failure propagates.

## Known limitations

- No checksum verification, automatic repair or directory-size validation; active writes can affect results.
