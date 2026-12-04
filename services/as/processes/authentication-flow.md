# Authentication and authorization flow

## Purpose

- Authenticate Fabric users centrally through AS.
- Issue signed JWT access tokens containing service-level grants.
- Enforce endpoint permissions locally and resource permissions through AS.

## Authentication

1. Client initiates OpenID Connect Authorization Code flow with PKCE.
2. User submits credentials to AS over HTTPS.
3. AS normalizes the login identifier, loads the user and verifies the password hash and account status.
4. AS loads service-level grants from `resource_access` using its own service ID as the namespace.
5. AS issues an authorization code. The client exchanges it with the PKCE verifier for a signed access token and, where supported, a refresh token.
6. Client sends the access token as `Authorization: Bearer <token>` to the target service.

## Single sign-on (SSO)

- AS hosts the central login page; clients never store user credentials.
- AS maintains a server-side authentication session with a host-only `Secure`, `HttpOnly`, `SameSite=Lax` cookie on `as.kso-fabric.cz`.
- Each GUI or native application has its own registered OAuth2 client.
- Opening another application initiates its own authorization flow; an existing AS session avoids repeated credential entry.
- Trusted first-party clients may skip consent where configured.
- No shared authentication cookie across Fabric subdomains; no shared access token required.
- AS session lifetime: proposed 7 days; idle and absolute limits TBD.

## Token lifecycle

| Property | Access token | Refresh token |
|---|---|---|
| Format | Signed JWT | Opaque random token |
| Proposed lifetime | 15 minutes | 30 days |
| Recipient | Resource service | AS only |
| Validation | Local JWT validation | Persistent authorization state |
| Reuse | Until expiry | Single use (rotation) |
| Revocation | Normally effective at expiry | Immediate for subsequent refresh requests |

- Refresh tokens are bound to the issuing OAuth2 client and authorization (device/session).
- Refresh does not require the browser SSO cookie or user credentials.
- Refresh uses `POST /oauth2/token` with `grant_type=refresh_token`, `refresh_token` and client identification/authentication as applicable.
- AS reloads account status and current service grants before issuing each new JWT.
- Rotation issues a new refresh token and invalidates the previous one atomically.
- Retain sufficient consumed-token state to detect reuse; revoke the affected token family on detected reuse.
- Clients serialize refresh requests and replace stored tokens atomically; concurrent refresh and lost-response handling require explicit design.
- Proposed 30-day refresh lifetime renewal and absolute family lifetime policy: TBD.

## Refresh flow

```mermaid
sequenceDiagram
    participant Client
    participant AS
    participant DB as AS database
    Client->>AS: POST /oauth2/token (refresh token)
    AS->>DB: Validate client, authorization and token state
    alt Valid unused refresh token and active account
        AS->>DB: Load current service grants
        AS->>DB: Consume old token and persist replacement
        AS-->>Client: New access token and refresh token
        Client->>Client: Replace stored tokens
    else Reused refresh token
        AS->>DB: Revoke affected token family
        AS-->>Client: invalid_grant
    else Invalid, expired or revoked token
        AS-->>Client: invalid_grant
    end
```

## Client token storage

- Android: Authorization Code + PKCE through the system browser; no embedded login form or bundled client secret.
- Android: access token in memory; refresh token encrypted at rest using an Android Keystore-backed key.
- Android: register redirect URIs and validate authorization state; prefer verified app links where practical.
- Web SPA: access token in memory; renew through the existing AS session and authorization flow when refresh tokens are not available.
- Web BFF (alternative): store both tokens server-side; browser receives only a session cookie; enforce CSRF protection.
- Web SPA versus BFF remains TBD. No custom cookie-based refresh endpoint assumed.
- Public-client refresh token issuance and reuse detection require extensions beyond default Spring Authorization Server behavior; implementation must be verified.

## Logout and revocation

- Revoke refresh tokens through the standard OAuth2 revocation endpoint where applicable.
- Revoke affected user authorizations on account deactivation or password change (proposed policy).
- Support independent authorization revocation per device/client without revoking unrelated sessions.
- Local application logout clears its tokens/session; global SSO logout additionally terminates the AS session.
- Global logout scope and revocation of other application authorizations: TBD.
- Previously issued JWTs may remain valid until expiry.
- Device/session management UI and API are outside MVP.

## JWT claims

| Claim | Meaning |
|---|---|
| iss | AS issuer |
| sub | User UUID |
| aud | Intended token recipients; not a permission grant |
| iat / exp | Issue and expiration timestamps |
| services | Map of service UUIDs to service-level permission masks (proposed) |

- Resource-level permissions are not included in JWTs.
- Audience selection: TBD. Proposed access token lifetime: 15 minutes.
- Service-level grants are snapshots at token issuance; changes may not take effect until token expiry or refresh.
- Refresh must reload current grants and verify account status.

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
    AS->>DB: Verify account and load service grants
    AS-->>Client: Authorization code
    Client->>AS: Exchange code with PKCE verifier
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

## Service and endpoint authorization

- Nginx handles routing and TLS; no JWT parsing or authorization in the gateway.
- Validate JWT signature, issuer, audience and time claims before trusting permissions.
- Resolve only the grant for the current service UUID.
- Proposed service-level flags: `ACCESS = 1`, `ADMIN = 2`; additional flags may be defined by the owning service.
- Protected service endpoints require ACCESS; administrative endpoints additionally require ADMIN or a more specific permission.
- Map service-level bits to Spring Security authorities using a custom JWT authentication converter.
- Enforce permissions through request matchers and/or method security (`@PreAuthorize`).
- Default deny for endpoints without an explicit access policy.
- Public or authenticated-only endpoints may explicitly bypass the service grant requirement (e.g. Storage PUBLIC and INTERNAL visibility policies).
- Administrative permissions do not implicitly grant access to all private resources.
- AS interprets its own permission flags; other services interpret their respective masks.

## Resource authorization

1. Determine the resource and required permission from the requested operation.
2. Query AS using the authenticated service identity and the user UUID from the validated JWT.
3. AS derives the service namespace from the authenticated caller, never from an untrusted request parameter.
4. AS returns the explicit permission mask; absent grant returns zero.
5. Resource-owning service combines the mask with its own visibility and permission rules.
6. Execute the operation only if effective permissions allow it.

- Single query: `GET /resources/{resourceId}/permissions/{userId}`.
- Batch query: `POST /permissions/query` (1–500 unique resource UUIDs).
- Endpoints are relative to `/as-api/v1`.
- Resource existence and business authorization are owned by the resource service.

## Database operations

- SELECT user, credential and service-level grants during authentication/token issuance.
- SELECT resource grants during resource authorization.
- Persist OAuth2 clients, authorizations, refresh token state and token family relationships.
- Persist AS session state as required by the selected session implementation.
- Store refresh token verifiers securely; never log raw tokens. Exact persistence schema and Spring integration: TBD.

## Transaction boundaries

- Refresh token consumption and replacement are atomic; reuse-triggered revocation must be committed even when returning an OAuth2 error.
- Resource permission lookup is read-only.
- No distributed transaction between AS and resource-owning services.
- A grant may change between authorization and execution of an operation.

## Error handling

- Invalid credentials: reject authentication without disclosing account existence.
- 401: missing or invalid token on a protected endpoint.
- 403: valid token but insufficient service, endpoint or resource permissions.
- 503: AS unavailable when a resource permission check is required; fail closed (proposed MVP policy).
- OAuth2 protocol endpoints use standard OAuth2 error responses (e.g. `invalid_grant` for expired, revoked or reused refresh tokens).
- Client initiates authorization again if refresh fails permanently.

## Known limitations / open decisions

- Claim structure and service-level flag assignments remain proposals.
- Refresh token support, rotation and reuse detection are in MVP scope.
- Login UI, client registration, audiences, final token/session lifetimes and global logout policy: TBD.
- Public-client refresh support, token family persistence and concurrent refresh handling have not been implemented or verified.
- Service authentication currently specified as mTLS in OpenAPI 0.1.0; certificate mapping and termination: TBD.
- Existing JWTs can retain stale service-level permissions until expiry; immediate revocation is not guaranteed.
- No offline AS or permission cache planned for MVP; failure policy requires confirmation.
- Resource-level checks are not atomic with the subsequent resource operation.
