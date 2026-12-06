# Refresh tokens and rotation

## Purpose

- Renew short-lived access without asking for credentials each time.

## Terminology

- `refresh token`: credential presented only to AS; `family`: chain of replacement tokens; `reuse detection`: detection of previously consumed tokens.

## Principle

- An opaque token is a random secret backed by server state. Rotation invalidates the old token and creates a replacement atomically.

## Process flow / example

- R1 → exchange → A2 + R2; presenting R1 again → revoke family → require authorization again.

## Security properties

- Serialize refresh requests; store replacement atomically. Lost responses may force login. Revocation does not automatically invalidate existing JWTs.

## Fabric implementation

- [Token lifecycle](../../services/as/processes/token-lifecycle.md).

## References

- [Specification or reference](https://www.rfc-editor.org/rfc/rfc9700)
