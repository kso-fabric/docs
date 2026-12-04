# Password Change

## Purpose

- Replace the authenticated user password.

## Interface

- Endpoint: `PUT /users/me/password`
- Input: PasswordChange: currentPassword, newPassword.
- Output: 204.

## Process flow

1. Resolve authenticated user.
2. Verify current password against stored hash.
3. Validate and hash new password.
4. Replace password credential; apply token/session policy.

## Database operations

- SELECT and UPDATE credential.

## File system operations

- None in the domain process.

## Transaction boundaries

- Single database transaction for credential update.

## Error handling

- 400 invalid request; 401/403 authentication or authorization failure.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- Exact wrong-password status and token revocation policy TBD.
