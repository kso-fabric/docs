# OAuth2 and OIDC endpoints

- Protocol endpoints are separate from the versioned Management API (`/as-api/v1`).
- Paths below are planned Spring Authorization Server defaults, not verified deployed routes.
- Enable only required capabilities; confirm methods, security filters and metadata during implementation.

| Method | Path | Purpose | MVP policy |
|---|---|---|---|
| GET | `/.well-known/openid-configuration` | OIDC discovery | Public |
| GET | `/.well-known/oauth-authorization-server` | OAuth2 metadata | Public |
| GET / POST | `/oauth2/authorize` | Authorization Code request | Registered client, browser login, PKCE |
| POST | `/oauth2/token` | Code exchange and refresh | Client binding/authentication as applicable |
| GET | `/oauth2/jwks` | Public signing keys | Public |
| POST | `/oauth2/revoke` | Token revocation | Validate client and token ownership |
| POST | `/oauth2/introspect` | Token introspection | Not required for local JWT validation; restrict or disable |
| GET / POST | `/userinfo` | OIDC identity claims | Valid access token with appropriate scope |
| GET / POST | `/connect/logout` | OIDC RP-initiated logout | Validate logout request and redirect; integration TBD |

## Application endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/login` | Login page |
| POST | `/login` | Credential authentication |
| POST | `/logout` | Session termination |

- Application endpoints require appropriate CSRF protection and secure session handling.
- Local logout revokes the current token family; global logout terminates all user SSO sessions and token families. Standard endpoint behavior alone does not implement this Fabric policy.
- Public-client refresh/revocation support and exact logout mapping require verification.
- Dynamic client registration, device authorization and other unused grants are outside MVP.
- Do not expose internal mTLS resource endpoints through the public listener.

## Related documentation

- [Authentication policy](authentication.md)
- [Token lifecycle](processes/token-lifecycle.md)
- [OAuth2](../../concepts/as/oauth2.md)
- [OIDC](../../concepts/as/oidc.md)
- [JWKS](../../concepts/as/jwks.md)

## References

- [RFC 6749 — OAuth2](https://www.rfc-editor.org/rfc/rfc6749)
- [RFC 7009 — Token Revocation](https://www.rfc-editor.org/rfc/rfc7009)
- [RFC 7662 — Token Introspection](https://www.rfc-editor.org/rfc/rfc7662)
- [OIDC RP-Initiated Logout](https://openid.net/specs/openid-connect-rpinitiated-1_0.html)
