# OAuth2 and OpenID Connect

## Purpose

- OAuth2 delegates access; OIDC adds authentication.

## Terminology

- `client`: application requesting access; `authorization server`: issues tokens; `resource server`: validates access tokens; `scope`: requested capability; `aud`: intended recipient.

## Principle

- Authorization Code exchanges a short-lived code for tokens. Public clients cannot keep secrets; confidential clients authenticate at the token endpoint. Client Credentials represents an application, not a user.

## Process flow / example

- Client redirects browser to AS → user authenticates → AS returns code → client exchanges code with PKCE → client calls resource server.

## Security properties

- An ID token identifies the user to the client; an access token authorizes API calls. Never substitute one for the other. Validate redirect URI, state and OIDC nonce.

## Fabric implementation

- See [OIDC](oidc.md) for identity and discovery.
- [Authentication policy](../../services/as/authentication.md); [PKCE](pkce.md).

## References

- [Specification or reference](https://www.rfc-editor.org/rfc/rfc6749)
