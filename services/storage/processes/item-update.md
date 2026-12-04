# Item Update

## Purpose

- Rename, move or update metadata.

## Interface

- Endpoint: `PATCH /files/{id} or /directories/{id}`
- Input: UUID; optional name, parentId, additionalData.
- Output: 200, ItemDTO.

## Process flow

1. Load item of requested type.
2. Resolve supplied fields; distinguish omitted values from explicit null.
3. Validate changed parent; reject directory cycles.
4. Validate name uniqueness in target parent.
5. If moved, subtract size from old ancestors and add to new ancestors.
6. Apply name, parent and metadata changes.

## Database operations

- UPDATE item, metadata and tag associations as applicable; UPDATE ancestor sizes on move.

## File system operations

- None.

## Transaction boundaries

- Single database transaction.

## Error handling

- 404 item or parent; 409 name conflict or cycle; invalid metadata rejected.

## Known limitations

- Concurrent moves are not serialized.
