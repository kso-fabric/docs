# User Creation

## Purpose

- Create an account and initial password.

## Interface

- Endpoint: `POST /users`
- Input: UserCreate: username, email, password.
- Output: 201, User.

## Process flow

1. Authorize administrator (`MANAGE_USERS`).
2. Validate input and uniqueness.
3. Allocate user UUID; hash password using configured password encoder.
4. Persist user and password credential atomically.
5. Return user without credential value.

## Database operations

- INSERT user and credential.

## File system operations

- None in the domain process.

## Transaction boundaries

- Single database transaction.

## Error handling

- 400 invalid input; 409 conflict.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- See [password policy](../password-policy.md); initial enabled state remains TBD.
