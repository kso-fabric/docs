# Authorization

## Namespace isolation

- Resource grant endpoints authenticate the calling service using serviceAuth (mutual TLS in current contract).
- Derive service_id from verified identity; reject unknown services.
- Never allow a caller to select another service namespace.
- Owning service checks end-user authority before requesting grant changes.
- AS does not interpret resource permission bits of other services.
- AS namespace is reserved for AS-managed service-level grants.

## Proposed management permissions

| Operation | Required authority (proposal) |
|---|---|
| Current user profile, own password, available services | Authenticated enabled user |
| List/read other users, create/update user, reset password | MANAGE_USERS |
| List/read/register/update services | MANAGE_SERVICES |
| Read/change service-level grants | MANAGE_PERMISSIONS |
| Resource grant operations | Authenticated service in own namespace |
| Credential listing | owner and/or MANAGE_USERS |
| List service-specific permission definitions | MANAGE_SERVICES or MANAGE_PERMISSIONS |
| Register service-specific permission definition | MANAGE_SERVICES |

- ACCESS bit indicates service access.
- Default deny for protected operations.
- Validate token signature, issuer, expiry and intended audience.
- Audience and service access are separate concepts.
- Resource permissions are not embedded in JWTs.
- Service access claims, stale grant handling and last administrator protection: TBD.

### Numeric flag assignments

| Permission | Bit | Integer value |
| --- | --- | --- |
| `ACCESS` | 0 | 1 |
| `ADMIN`  | 1 | 2 |
| Reserved | 2-5 | - |
| Service-specific | 6-31 | - |

- Numeric flag assignments apply to service-level permissions only.
- Bits 0-5 are reserved for common service-level permissions.
- Unassigned reserved bits must remain unset.
- Bits 6-31 are defined independently by each service.
- `ADMIN` implies all defined service-specific permissions.
- `ADMIN` does not imply resource-level permissions.
- `ADMIN` does not imply `ACCESS`.
- `ACCESS` is required for service operations unless explicitly exempted by the endpoint authorization policy.
- Self-service operations in AS require an authenticated enabled user, but do not require `ACCESS` to AS.
- Missing service-level grants are evaluated as a zero permission mask.
- Permission masks are signed 32-bit integers.

## AS-specific permissions

| Permission | Bit | Integer value |
| --- | --- | --- |
| `MANAGE_USERS` | 6 | 64 |
| `MANAGE_SERVICES` | 7 | 128 |
| `MANAGE_PERMISSIONS` | 8 | 256 |

### Service-specific permission definitions

- Service-specific permission definitions are registered and stored in AS.
- Each service defines and interprets its own service-specific permissions.
- AS validates permission masks against registered definitions but does not interpret their business meaning.
- Unregistered service-specific bits must remain unset.
- Permission definitions are immutable once registered.
- Previously assigned bits must never be reused for a different permission.
- Only authorized AS users may register permission definitions.
- Services cannot modify their own service-level grants.
- AS does not depend on other services to retrieve permission definitions.
