# Item Listing

## Purpose

- List immediate children of a directory.

## Interface

- Endpoint: `GET /items, /files, /directories`
- Input: directoryId, name, tags, size and timestamp ranges, type (items), sort, order, limit, page.
- Output: 200, ItemListDTO.

## Process flow

1. Validate ranges and pagination.
2. Validate directory if supplied; null selects root.
3. Build item specification and sort.
4. Query requested page; map DTOs and pagination totals.

## Database operations

- SELECT matching items and count.

## File system operations

- None.

## Transaction boundaries

- Read-only transaction.

## Error handling

- 400 invalid range or pagination; 404 directory.

## Known limitations

- Non-recursive; no stable snapshot across pages. Default name ASC, ID ASC tie-breaker; limit 100, page 0.
