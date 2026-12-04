# Authentication

## Purpose

- Issue user access tokens through OAuth2/OIDC.

## Interface

- Endpoint: `OAuth2/OIDC endpoints provided separately by Spring Authorization Server`
- Input: Registered client; user credentials; authorization code and PKCE (proposed).
- Output: Signed JWT access token; refresh token where permitted (proposed).

## Process flow

1. Validate client and authorization request.
2. Authenticate enabled user against password hash.
3. Issue authorization code; validate code and PKCE during exchange.
4. Resolve service grants and issue signed access token.

## Database operations

- SELECT user, credential and grants; persist OAuth2 authorization if configured.

## File system operations

- None in the domain process.

## Transaction boundaries

- OAuth2 persistence boundaries TBD.

## Error handling

- OAuth2 protocol errors; reject disabled accounts and invalid credentials.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- Client registration, claims, audience, token lifetimes and login UI TBD.
