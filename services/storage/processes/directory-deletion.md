# Directory Deletion

## Purpose

- Remove a directory and optionally its subtree.

## Interface

- Endpoint: `DELETE /directories/{id}`
- Input: Directory UUID, recursive flag.
- Output: 204.

## Process flow

1. Reject virtual root; load DIRECTORY.
2. Reject non-empty directory unless recursive=true.
3. Delete direct files in batches of 100, repeatedly reading page zero.
4. Recursively delete child directories in batches of 100.
5. Suppress descendant size updates; subtract original subtree size from external ancestors once.
6. Delete directory record.

## Database operations

- DELETE descendant items and owned metadata; UPDATE external ancestor sizes.

## File system operations

- Delete descendant UUID files.

## Transaction boundaries

- Multiple transactions; no encompassing subtree transaction.

## Error handling

- 400 root at service level; 404 unknown directory; 409 non-empty without recursive; I/O failure propagates.

## Known limitations

- Partial failure can leave stale directory sizes or a partially deleted subtree; no locking.
