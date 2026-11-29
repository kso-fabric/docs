# Directory Size Management

## Purpose

- Maintain recursive directory sizes.

## Interface

- Endpoint: `Internal: ItemService.updateDirectorySize`
- Input: Parent UUID and signed byte delta.
- Output: None.

## Process flow

1. Skip null parent or zero delta.
2. Find ancestors using recursive SQL.
3. Apply size = size + delta to each ancestor.

## Database operations

- UPDATE ancestor item rows.

## File system operations

- None.

## Transaction boundaries

- Participates in caller transaction where present.

## Error handling

- 404 if no directory updated.

## Known limitations

- Partial recursive deletion and concurrent moves may break consistency.
