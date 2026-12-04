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
4. Persist changes; apply account disable policy if required.

## Database operations

- UPDATE user.

## File system operations

- None in the domain process.

## Transaction boundaries

- Single database transaction for account changes.

## Error handling

- 400 invalid input; 404 user; 409 conflict.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- Token invalidation and last administrator protection TBD.
