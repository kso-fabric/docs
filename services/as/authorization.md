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
| Credential listing | TBD: owner and/or MANAGE_USERS |

- ACCESS bit indicates service access; numeric flag assignments TBD.
- Default deny for protected operations.
- Validate token signature, issuer, expiry and intended audience.
- Audience and service access are separate concepts.
- Resource permissions are not embedded in JWTs.
- Service access claims, stale grant handling and last administrator protection: TBD.
