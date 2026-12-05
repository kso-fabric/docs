# Authentication policy

- Use OAuth2/OIDC Authorization Code with PKCE S256 for all Authorization Code clients.
- See [PKCE](concepts/pkce.md) and [authentication process](processes/authentication.md).

## Single sign-on (SSO)

- AS hosts the central login page; clients never store user credentials.
- AS maintains a server-side authentication session with a host-only `Secure`, `HttpOnly`, `SameSite=Lax` cookie on `as.kso-fabric.cz`.
- Each GUI or native application has its own registered OAuth2 client.
- Opening another application initiates its own authorization flow; an existing AS session avoids repeated credential entry.
- Trusted first-party clients may skip consent where configured.
- No shared authentication cookie across Fabric subdomains; no shared access token required.
- AS session lifetime: proposed 7 days; idle and absolute limits TBD.

## Client token storage

- Android: Authorization Code + PKCE through the system browser; no embedded login form or bundled client secret.
- Android: access token in memory; refresh token encrypted at rest using an Android Keystore-backed key.
- Android: register redirect URIs and validate authorization state; prefer verified app links where practical.
- Web SPA: access token in memory; renew through the existing AS session and authorization flow when refresh tokens are not available.
- Web BFF (alternative): store both tokens server-side; browser receives only a session cookie; enforce CSRF protection.
- Web SPA versus BFF remains TBD. No custom cookie-based refresh endpoint assumed.
- Public-client refresh token issuance and reuse detection require extensions beyond default Spring Authorization Server behavior; implementation must be verified.

## Open decisions

- Client registration, login UI and web SPA versus BFF remain TBD.
- See [token lifecycle](processes/token-lifecycle.md) for refresh and logout.
