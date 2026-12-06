# Token Lifecycle

## Purpose

- Refresh support, rotation and reuse detection are in MVP scope.

- Refresh tokens and terminate authorization sessions.

## Interface

- OAuth2 token and revocation endpoints; logout endpoints and integration to finalize.

## Token lifecycle

| Property | Access token | Refresh token |
|---|---|---|
| Format | Signed JWT | Opaque random token |
| Default lifetime | 15 minutes | 30 days |
| Recipient | Resource service | `AS` only |
| Validation | Local JWT validation | Persistent authorization state |
| Reuse | Until expiry | Single use (rotation) |
| Revocation | Normally effective at expiry | Immediate for subsequent refresh requests |

- Refresh tokens are bound to the issuing OAuth2 client and authorization (device/session).
- Refresh does not require the browser SSO cookie or user credentials.
- Refresh uses `POST /oauth2/token` with `grant_type=refresh_token`, `refresh_token` and client identification/authentication as applicable.
- `AS` reloads account status and current service grants before issuing each new JWT.
- Rotation issues a new refresh token and invalidates the previous one atomically.
- Retain sufficient consumed-token state to detect reuse; revoke the affected token family on detected reuse.
- Clients serialize refresh requests and replace stored tokens atomically; concurrent refresh is prohibited by clients; server enforces atomic single use.
- Sliding expiration: each replacement refresh token is valid for 30 days; configurable absolute family lifetime, disabled by default.
- No reuse grace window; lost response may require reauthorization.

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

## Logout and revocation

- Revoke refresh tokens through the standard OAuth2 revocation endpoint where applicable.
- Account deactivation and password change/reset revoke all user token families and terminate all SSO sessions; disabled accounts cannot authenticate.
- Support independent authorization revocation per device/client without revoking unrelated sessions.
- Local application logout clears its tokens/session; global SSO logout additionally terminates the `AS` session.
- Local logout revokes the current token family; global logout terminates all user SSO sessions and revokes all user token families.
- Previously issued JWTs may remain valid until expiry.
- Device/session management UI and API are outside MVP.

## Database operations

- Persist OAuth2 authorizations, refresh token state and token family relationships.
- Store refresh token verifiers securely; never log raw tokens. Exact schema and Spring integration TBD.

## Transaction boundaries

- Refresh consumption and replacement are atomic; reuse-triggered revocation must commit even when returning an OAuth2 error.

## Error handling

- Return standard OAuth2 errors (e.g. `invalid_grant` for expired, revoked or reused tokens).
- Client initiates authorization again if refresh fails permanently.

## Known limitations

- Public-client refresh issuance, reuse detection and concurrency handling require implementation and verification.
- See [authentication policy](../authentication.md) for client storage and [JWT](../jwt.md) for access token validation.

## Related concepts

- [Refresh tokens and rotation](../../../concepts/as/refresh-tokens.md)
