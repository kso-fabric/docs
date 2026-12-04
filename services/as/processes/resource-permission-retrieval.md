# Resource Permission Retrieval

## Purpose

- Retrieve explicit grants in caller namespace.

## Interface

- Endpoint: `GET /resources/{resourceId}/permissions/{userId}; GET /resources/{resourceId}/permissions`
- Input: Resource UUID; optional user UUID.
- Output: 200, PermissionMask or ResourceAccess[].

## Process flow

1. Authenticate service and derive service UUID from trusted identity.
2. Query grants using caller service UUID and resource UUID.
3. For single lookup return zero if absent; for list return existing grants.

## Database operations

- SELECT resource_access.

## File system operations

- None in the domain process.

## Transaction boundaries

- Read-only transaction.

## Error handling

- 400 invalid UUID; 401/403 service authentication or authorization failure.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- AS does not validate resource existence in owning service.
