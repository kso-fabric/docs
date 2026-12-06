# Credential Listing

## Purpose

- List credential metadata without secrets.

## Interface

- Endpoint: `GET /users/{userId}/credentials`
- Input: User UUID.
- Output: 200, Credential[].

## Process flow

1. Authenticate and authorize owner or `MANAGE_USERS` according to [authorization](../authorization.md).
2. Load user and credential metadata.
3. Return IDs and types only; never return credential values.

## Database operations

- SELECT user and credential.

## File system operations

- None in the domain process.

## Transaction boundaries

- Read-only transaction.

## Error handling

- 404 unknown user.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- `PASSWORD` only.
