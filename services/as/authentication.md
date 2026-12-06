# Authentication policy

- Use OAuth2/OIDC Authorization Code with PKCE S256 for all Authorization Code clients.
- See [PKCE](../../concepts/as/pkce.md) and [authentication process](processes/authentication.md).

## Single sign-on (SSO)

- `AS` hosts the central login page; clients never store user credentials.
- `AS` maintains a server-side authentication session with a host-only `Secure`, `HttpOnly`, `SameSite=Lax` cookie on `as.kso-fabric.cz`.
- Each GUI or native application has its own registered OAuth2 client.
- Opening another application initiates its own authorization flow; an existing `AS` session avoids repeated credential entry.
- Trusted first-party clients may skip consent where configured.
- No shared authentication cookie across Fabric subdomains; no shared access token required.
- Spring Session JDBC with PostgreSQL; Liquibase-managed tables; sessions survive `AS` restart.
- Proposed idle timeout: 7 days; configurable absolute timeout disabled by default (confirm).
- Session activity on `AS` extends idle timeout; resource requests and token refresh do not.

## Client token storage

- Android: Authorization Code + PKCE through the system browser; no embedded login form or bundled client secret.
- Android: access token in memory; refresh token encrypted at rest using an Android Keystore-backed key.
- Android: register redirect URIs and validate authorization state; prefer verified app links where practical.
- Web SPA: access token in memory; renew through the existing `AS` session and authorization flow when refresh tokens are not available.
- Web BFF is an alternative outside the proposed MVP SPA approach.
- Web SPA without BFF is the proposed MVP approach. No custom cookie-based refresh endpoint assumed.
- Public-client refresh token issuance and reuse detection require extensions beyond default Spring Authorization Server behavior; implementation must be verified.

## Open decisions

- Use persistent RegisteredClientRepository in PostgreSQL; proposed provisioning through deployment configuration, no client management API in MVP.
- Each client has explicit redirect URIs, grant types, authentication method, allowed audiences and consent settings.
- CLI: proposed public client with system browser, PKCE and loopback redirect.
- Backend confidential clients and service delegation remain open.
- Login UI and final confirmation of SPA/client provisioning and session timeouts remain open.
- See [token lifecycle](processes/token-lifecycle.md) for refresh and logout.

## Related concepts

- [OAuth2 and OpenID Connect](../../concepts/as/oauth2.md)
- [Proof Key for Code Exchange (PKCE)](../../concepts/as/pkce.md)
- [Single Sign-On](../../concepts/as/sso.md)
