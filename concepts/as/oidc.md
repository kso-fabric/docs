# OpenID Connect (OIDC)

## Purpose

- Add a standardized identity layer to OAuth2.
- Allow a client to verify who authenticated without handling user passwords.

## Terminology

| Term | Meaning |
|---|---|
| `OP` | OpenID Provider (authorization server) |
| `RP` | Relying Party (client application) |
| `openid` | Scope requesting OIDC authentication |
| `ID token` | Signed identity assertion intended for the client |
| `nonce` | Value binding an ID token to an authentication request |
| `UserInfo` | Protected endpoint returning authorized identity claims |

## Process flow

1. Client initiates Authorization Code flow with `scope=openid`, `state`, `nonce` and PKCE challenge.
2. Provider authenticates the user or reuses its SSO session.
3. Client validates callback state and exchanges code and verifier for tokens.
4. Client validates ID token signature, issuer, audience, expiration and nonce (if sent), plus applicable OIDC validation rules.
5. Client uses the access token, not the ID token, to call APIs.

```mermaid
sequenceDiagram
    participant C as Client
    participant AS as OpenID Provider
    participant R as Resource server
    C->>AS: Authorization request (via browser)
    AS-->>C: Authorization code (via redirect)
    C->>AS: Code + verifier
    AS-->>C: ID token + access token
    C->>C: Validate ID token
    C->>R: Access token
```

## Discovery

- `/.well-known/openid-configuration` publishes issuer, endpoint URLs, supported capabilities and `jwks_uri`.
- Clients must use a trusted configured issuer and verify that discovery metadata matches it.

## Security properties

- ID token audience identifies the client; access token audience identifies intended resource servers.
- OAuth2 scopes and Fabric permission masks are distinct mechanisms.
- ID tokens do not grant API access. SSO sessions and token lifetimes are independent.
- Validate `state` at callback; use PKCE and HTTPS.

## Fabric implementation

- `AS` is the OpenID Provider; each GUI or native app is a separate client.
- See [authentication policy](../../services/as/authentication.md), [protocol endpoints](../../services/as/oauth2-endpoints.md), [PKCE](pkce.md) and [JWKS](jwks.md).

## References

- [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html)
- [OpenID Connect Discovery 1.0](https://openid.net/specs/openid-connect-discovery-1_0.html)
