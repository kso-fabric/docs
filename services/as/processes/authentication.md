# Authentication

## Purpose

- Issue user tokens through OAuth2/OIDC.

## Interface

- OAuth2/OIDC protocol endpoints, separate from Management API.
- Input: registered client, credentials or existing `AS` session, authorization code and PKCE verifier.
- Output: signed access token and refresh token where supported.

## Process flow

1. Client initiates OpenID Connect Authorization Code flow with PKCE.
2. User submits credentials to `AS` over HTTPS.
3. `AS` normalizes the login identifier, loads the user and verifies the password hash and account status.
4. `AS` issues an authorization code.
5. Client exchanges the code with the PKCE verifier; `AS` validates the exchange, checks account status and loads current service grants before issuing tokens.
6. Client sends the access token as `Authorization: Bearer <token>` to the target service.

## Database operations

- SELECT user, credential and service grants; persist OAuth2 authorization and session state as applicable.

## Transaction boundaries

- OAuth2 persistence boundaries TBD.

## Error handling

- Reject invalid credentials without disclosing account existence; reject disabled accounts.
- Use standard OAuth2 protocol errors.

## Related policies

- [Authentication policy](../authentication.md)
- [JWT](../jwt.md)
- [Token lifecycle](token-lifecycle.md)
