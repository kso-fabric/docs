# Authorization

## Namespace isolation

- Resource grant endpoints authenticate the calling service using [mTLS](mtls.md).
- Derive `service_id` from verified identity; reject unknown services.
- Never allow a caller to select another service namespace.
- Owning service checks end-user authority before requesting grant changes.
- `AS` does not interpret resource permission bits of other services.
- `AS` namespace is reserved for AS-managed service-level grants.

## Management permissions

| Operation | Required authority |
|---|---|
| Current user profile, own password, available services | Authenticated enabled user |
| List/read other users, create/update user, reset password | `MANAGE_USERS` |
| List/read/register/update services | `MANAGE_SERVICES` |
| Read/change service-level grants | `MANAGE_PERMISSIONS` |
| Resource grant operations | Authenticated service in own namespace |
| Credential listing | Owner or `MANAGE_USERS` |
| List service-specific permission definitions | `MANAGE_SERVICES` or `MANAGE_PERMISSIONS` |
| Register service-specific permission definition | `MANAGE_SERVICES` |

- Management operations require `ACCESS` to `AS` unless explicitly exempted by endpoint policy.
- See management safeguards below.

## Numeric flag assignments

| Permission | Bit | Integer value |
|---|---|---|
| `ACCESS` | 0 | 1 |
| `ADMIN` | 1 | 2 |
| Reserved | 2–5 | - |
| Service-specific | 6–31 | - |

- Numeric flag assignments apply to service-level permissions only.
- Bits 0–5 are reserved for common service-level permissions.
- Unassigned reserved bits must remain unset.
- Bits 6–31 are defined independently by each service.
- `ADMIN` implies all defined service-specific permissions.
- `ADMIN` does not imply resource-level permissions or `ACCESS`.
- `ACCESS` is required for service operations unless explicitly exempted by endpoint policy.
- Self-service operations in `AS` require an authenticated enabled user, but do not require `ACCESS` to `AS`.
- Missing service-level grants are evaluated as zero.
- Permission masks are signed 32-bit integers.

## AS-specific permissions

| Permission | Bit | Integer value |
|---|---|---|
| `MANAGE_USERS` | 6 | 64 |
| `MANAGE_SERVICES` | 7 | 128 |
| `MANAGE_PERMISSIONS` | 8 | 256 |

## Service-specific permission definitions

- Definitions are registered and stored in `AS`.
- Each service defines and interprets its own service-specific permissions.
- `AS` validates service-level masks against registered definitions but does not interpret their business meaning.
- Unregistered service-specific bits must remain unset.
- Definitions are immutable once registered; previously assigned bits must never be reused.
- Only authorized `AS` users may register definitions.
- Services cannot modify their own service-level grants.
- `AS` does not depend on other services to retrieve definitions.
- See [data model](data-model.md) for persistence invariants.

## Service and endpoint authorization

- Validate JWT according to [JWT policy](jwt.md) before trusting permissions.
- Resolve only the grant for the current service UUID.
- Protected endpoints require `ACCESS`; administrative endpoints additionally require `ADMIN` or a more specific permission.
- Map service-level bits to Spring Security authorities using a custom JWT authentication converter.
- Enforce permissions through request matchers and/or method security (`@PreAuthorize`).
- Default deny for endpoints without explicit policy.
- Public or authenticated-only endpoints may explicitly bypass service grant requirements (e.g. `Storage` PUBLIC and INTERNAL).
- `AS` interprets its own flags; other services interpret their respective masks.
- See [authorization flow](processes/authorization-flow.md).

## Management safeguards

- Users cannot modify their own service-level grants.
- For `AS` grants, a caller cannot grant or remove permissions they do not effectively possess; evaluate changes to effective permissions, including `ADMIN` implications.
- Only an `AS` administrator may grant or remove `AS` `ADMIN`.
- `MANAGE_PERMISSIONS` permits management of all registered flags in other services, subject to the self-modification prohibition.
- `MANAGE_USERS` cannot reset passwords or deactivate `AS` administrators unless caller is also an `AS` administrator.
- Always retain at least one enabled user with both `ACCESS` and `ADMIN` in `AS`.
- Reject invariant violations with 409 Conflict; serialize relevant mutations and check invariant within the transaction.
- Proposed additional safeguard: recheck current caller status and grants in the database for sensitive management operations; confirmation pending.
- Implementation must address indirect escalation via account reactivation and concurrent grant changes before enabling delegated administration.

## Related concepts

- [Permission masks](../../concepts/as/permission-masks.md)
