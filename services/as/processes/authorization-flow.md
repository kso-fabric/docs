# Authorization flow

## Purpose

- Enforce endpoint permissions locally and resource permissions through `AS`.

## Authorization flow

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant AS
    participant Service
    participant DB as AS database
    Client->>AS: Start authorization
    User->>AS: Submit credentials
    AS->>DB: Verify account
    AS-->>Client: Authorization code
    Client->>AS: Exchange code with PKCE verifier
    AS->>DB: Verify account and load current service grants
    AS-->>Client: Access token and optional refresh token
    Client->>Service: Request with Bearer JWT
    Service->>Service: Validate signature, issuer, audience and expiry
    Service->>Service: Check service and endpoint permissions
    opt Resource authorization required
        Service->>AS: Query resource permissions using service identity
        AS->>DB: Read grant in caller namespace
        AS-->>Service: Explicit permission mask
        Service->>Service: Evaluate effective resource permissions
    end
    Service-->>Client: Result or authorization error
```

## Resource authorization

1. Determine the resource and required permission from the requested operation.
2. Query `AS` using the authenticated service identity and the user UUID from the validated JWT.
3. `AS` derives the service namespace from the authenticated caller, never from an untrusted request parameter.
4. `AS` returns the explicit permission mask; absent grant returns zero.
5. Resource-owning service combines the mask with its own visibility and permission rules.
6. Execute the operation only if effective permissions allow it.

- Single query: `GET /resources/{resourceId}/permissions/{userId}`.
- Batch query: `POST /permissions/query` (1–500 unique resource UUIDs).
- Endpoints are relative to `/as-api/v1`.
- Resource existence and business authorization are owned by the resource service.

## Database operations

- SELECT resource grants in caller namespace.

## Transaction boundaries

- Resource lookup is read-only. No distributed transaction with owning service.
- Grants may change between authorization and execution.

## Error handling

- 401: missing or invalid token on protected endpoint.
- 403: insufficient permissions.
- 503: `AS` unavailable when resource check is required; fail closed (proposed policy).

## Related policies

- [Authorization](../authorization.md)
- [JWT](../jwt.md)
- [mTLS](../mtls.md)
