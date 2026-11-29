# Directory Creation

## Purpose

- Create a logical directory.

## Interface

- Endpoint: `POST /directories`
- Input: Name, optional parentId.
- Output: 201, ItemDTO.

## Process flow

1. Validate parent and unique name.
2. Allocate UUID, DIRECTORY type, zero size and empty metadata.
3. Save and flush; return DTO.

## Database operations

- INSERT item and metadata.

## File system operations

- None.

## Transaction boundaries

- Single database transaction.

## Error handling

- 404 parent; 409 name conflict.

## Known limitations

- Concurrent name conflicts may be rejected by database constraint.
