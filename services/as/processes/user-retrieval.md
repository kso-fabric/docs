# User Retrieval

## Purpose

- Retrieve account metadata.

## Interface

- Endpoint: `GET /users; GET /users/me; GET /users/{userId}`
- Input: Authenticated principal or user UUID.
- Output: 200, User or User[].

## Process flow

1. Authenticate caller.
2. Resolve current user from authenticated subject for /me.
3. Authorize administrative reads (proposed MANAGE_USERS).
4. Query and map account metadata.

## Database operations

- SELECT user.

## File system operations

- None in the domain process.

## Transaction boundaries

- Read-only transaction.

## Error handling

- 404 unknown user for ID lookup.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- No pagination; administrative read policy TBD.
