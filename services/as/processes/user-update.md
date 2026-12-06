# User Update

## Purpose

- Update account metadata or disable an account.

## Interface

- Endpoint: `PATCH /users/{userId}`
- Input: User UUID; UserUpdate: username, email, enabled.
- Output: 200, User.

## Process flow

1. Authorize administrator.
2. Load user; validate supplied fields and uniqueness.
3. Apply supplied changes.
4. Enforce management safeguards; persist changes. On deactivation revoke all token families and SSO sessions.

## Database operations

- UPDATE user.

## File system operations

- None in the domain process.

## Transaction boundaries

- Serialize invariant-affecting account changes and enforce last administrator invariant in the transaction.

## Error handling

- 400 invalid input; 404 user; 409 conflict.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- See [authorization](../authorization.md) and [token lifecycle](token-lifecycle.md).
