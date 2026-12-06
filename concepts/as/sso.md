# Single Sign-On

## Purpose

- Reuse an authentication session across independent applications.

## Terminology

- `session`: server-side login state; `cookie`: browser-held session identifier; `idle timeout`: inactivity limit; `absolute timeout`: maximum age.

## Principle

- Each client starts its own authorization flow. The browser sends the AS cookie only to AS; an existing session avoids another password prompt. Tokens remain separate from the session.

## Process flow / example

- Open Storage GUI → redirect to AS → login → return code; open Mizar GUI → redirect to AS → reuse session → return a different code.

## Security properties

- Secure, HttpOnly and host-only cookies reduce exposure; SameSite does not replace CSRF protection. Logout from one client is distinct from global logout.

## Fabric implementation

- [Authentication policy](../../services/as/authentication.md); Spring Session JDBC persists sessions in PostgreSQL.

## References

- [Specification or reference](https://openid.net/specs/openid-connect-core-1_0.html)
