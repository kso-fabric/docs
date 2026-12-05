# Data model

Proposed logical schema; Liquibase definitions are not finalized.

```mermaid
erDiagram
    USER ||--o{ CREDENTIAL : owns
    USER ||--o{ RESOURCE_ACCESS : receives
    SERVICE ||--o{ RESOURCE_ACCESS : owns_namespace
    SERVICE ||--o{ SERVICE_PERMISSION : defines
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
| user_id | User UUID; foreign key |
| type | PASSWORD for MVP |
| value | Encoded password hash; never returned by API |

### Invariants

- One password credential per user in MVP (proposed unique constraint).
- Credential values must never be exposed through the API.

## resource_access

| Field | Meaning |
|---|---|
| service_id | Service namespace UUID; foreign key |
| resource_id | Resource UUID; no cross-service foreign key |
| user_id | User UUID; foreign key |
| permissions | Signed 32-bit mask |

### Invariants

- Composite primary key: (service_id, resource_id, user_id).
- Zero represents no explicit grant; remove row instead of storing zero.
- Missing grants are evaluated as a zero permission mask.
- AS itself has a stable registered service UUID.
- Service-level grants use service_id = AS UUID and resource_id = target service UUID.
- Service-level grants must reference an existing target service.
- Service-level grants may contain only defined common and registered service-specific permission bits.
- Service-level grants may exist without the `ACCESS` bit.
- Resource IDs are opaque outside their owning service.
- Resource permission masks are interpreted exclusively by their owning service.

## service_permission

| Field | Meaning |
|---|---|
| service_id | Service UUID; foreign key |
| bit | Bit position (6-31) |
| name | Permission identifier |
| description | Permission description |

### Invariants

- Composite primary key: (service_id, bit).
- Bit position must be between 6 and 31.
- Permission name must be unique within the service.
- Only service-specific permission definitions are stored.
- Permission definitions are immutable once registered.
- New permission definitions may be added.
- Existing permission definitions cannot be updated or deleted.
- Previously assigned bits must never be reassigned.
- Common permission definitions are maintained by AS.
- AS validates service-level permission masks against registered definitions but does not interpret their business meaning.

---

## Normalization

- Username and email are trimmed and converted to lowercase.
- Username must match `^[a-zA-Z0-9._-]+$` before case normalization.
- Username and email must be unique after normalization.
- Normalization is performed server-side during creation, update and authentication.
- Passwords are never normalized or trimmed.

## OAuth2 persistence

- Proposed Spring Authorization Server tables:
  - oauth2_registered_client
  - oauth2_authorization
  - oauth2_authorization_consent
- Persistence implementation and schema version to be selected before migrations.

## Open design decisions

- Physical table names.
- Additional database indexes.
- Entity timestamps.
- Foreign key deletion constraints.
- OAuth2 persistence schema.
