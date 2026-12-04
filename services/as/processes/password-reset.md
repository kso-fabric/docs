# Password Reset

## Purpose

- Administratively replace a user password.

## Interface

- Endpoint: `PUT /users/{userId}/password`
- Input: User UUID; PasswordReset: password.
- Output: 204.

## Process flow

1. Authorize administrator (proposed MANAGE_USERS).
2. Load user; validate and hash replacement password.
3. Replace password credential; apply token/session policy.

## Database operations

- SELECT user; UPDATE credential.

## File system operations

- None in the domain process.

## Transaction boundaries

- Single database transaction for credential update.

## Error handling

- 400 invalid input; 404 user.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- Forced password change and token revocation TBD.
