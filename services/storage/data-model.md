# Data model

```mermaid
erDiagram
    ITEM o|--o{ ITEM : parent
    ITEM ||--|| METADATA : owns
    METADATA ||--o{ METADATA_TAG : contains
    TAG ||--o{ METADATA_TAG : referenced_by
```

## item

| Field | Meaning |
|---|---|
| id | UUID, primary key and physical file name |
| parent_id | Parent directory UUID; null = virtual root |
| name | Logical item name |
| type | FILE or DIRECTORY |
| size | File bytes or recursive directory size |
| checksum | SHA-256 hex; files only |
| content_type | Optional file media type |
| created_at / updated_at | Timestamps |
| metadata_id | Owned metadata reference |

## metadata / tag / metadata_tag

- `metadata`: ID, description, custom JSON data.
- `tag`: ID, unique tag value.
- `metadata_tag`: metadata-to-tag association.

## Invariants

- Unique name within a parent, across both item types (including root).
- Parent must be a directory; cycles are rejected by the service.
- Non-negative sizes; directory size equals descendant file bytes in a consistent state.
- Directories have no binary content or checksum.
- Each item owns one metadata record.
