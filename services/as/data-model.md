# Data model

Proposed logical schema; Liquibase definitions are not finalized.

```mermaid
erDiagram
    USER ||--o{ CREDENTIAL : owns
    USER ||--o{ RESOURCE_ACCESS : receives
    SERVICE ||--o{ RESOURCE_ACCESS : owns_namespace
```

## user

| Field | Meaning |
|---|---|
| id | UUID, primary key |
| username | Unique login name (normalization) |
| email | Email address (uniqueness and normalization) |
| enabled | Account status |

## service

| Field | Meaning |
|---|---|
| id | Stable UUID, primary key |
| code | Unique service code (proposed) |
| name | Display name |
| description | Optional description |
| base_url | Service base URI |
| icon | Optional icon reference |

## credential

| Field | Meaning |
|---|---|
| id | UUID, primary key |
| user_id | User reference |
| type | PASSWORD for MVP |
| value | Encoded password hash; never returned by API |

## resource_access

| Field | Meaning |
|---|---|
| service_id | Service namespace UUID; foreign key |
| resource_id | Resource UUID; no cross-service foreign key |
| user_id | User UUID; foreign key |
| permissions | Signed 32-bit mask |

## Invariants

- Composite primary key: (service_id, resource_id, user_id).
- One password credential per user in MVP (proposed unique constraint).
- Zero represents no explicit resource grant; remove row instead of storing zero.
- AS itself has a stable registered service UUID.
- Service-level grants use service_id = AS UUID and resource_id = target service UUID.
- Resource IDs are opaque outside their owning service.
- Physical table names, indexes, timestamps and deletion constraints: TBD.

## Normalization

- Username and email are trimmed and converted to lowercase.
- Username must match `^[a-zA-Z0-9._-]+$` before case normalization.
- Username and email must be unique after normalization.
- Normalization is performed server-side during creation,
  update and authentication.
- Passwords are never normalized or trimmed.

## OAuth2 persistence

- Proposed Spring Authorization Server tables: oauth2_registered_client, oauth2_authorization, oauth2_authorization_consent.
- Persistence implementation and schema version to be selected before migrations.
