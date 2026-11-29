# Item Retrieval

## Purpose

- Return item metadata.

## Interface

- Endpoint: `GET /items/{id}, /files/{id}, /directories/{id}`
- Input: UUID.
- Output: 200, ItemDTO.

## Process flow

1. Load item by ID, with type restriction for typed endpoints.
2. Map entity and metadata to DTO.

## Database operations

- SELECT item and metadata.

## File system operations

- None.

## Transaction boundaries

- Read-only transaction.

## Error handling

- 404 unknown item or wrong type.

## Known limitations

- Does not check physical file existence.
