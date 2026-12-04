# Resource Permission Update

## Purpose

- Replace or remove explicit resource grants.

## Interface

- Endpoint: `PUT /resources/{resourceId}/permissions/{userId}; DELETE /resources/{resourceId}/permissions/{userId}; DELETE /resources/{resourceId}/permissions`
- Input: Resource UUID; user UUID where applicable; PermissionMask for PUT.
- Output: 200, PermissionMask for PUT; 204 for DELETE.

## Process flow

1. Authenticate service and derive namespace.
2. For PUT validate target user and signed int32 mask.
3. Replace entire mask atomically; zero removes grant.
4. DELETE removes one or all grants in caller namespace; absent grants are harmless.

## Database operations

- INSERT/UPDATE/DELETE resource_access.

## File system operations

- None in the domain process.

## Transaction boundaries

- Single database transaction.

## Error handling

- 400 invalid input; 404 target user for PUT; 401/403 invalid service identity.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- Owning service must authorize end-user action; cross-service cleanup is not atomic.
