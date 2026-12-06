# Service Permission Management

## Purpose

- Manage grants to registered services in `AS` namespace.

## Interface

- Endpoint: `GET, PUT, DELETE /services/{serviceId}/permissions/{userId}`
- Input: Service UUID, user UUID; PermissionMask for PUT.
- Output: 200, PermissionMask for GET/PUT; 204 for DELETE.

## Process flow

1. Authenticate user; authorize management operation and enforce [management safeguards](../authorization.md).
2. Resolve `AS` namespace UUID and target service UUID.
3. Validate target service and user.
4. For PUT, validate mask against defined common and registered service-specific bits. Zero removes the grant.
5. Read, replace or remove grant keyed by `AS` UUID, target service UUID and user UUID.
6. Return zero for absent grant on GET.

## Database operations

- SELECT/INSERT/UPDATE/DELETE `resource_access`.

## File system operations

- None in the domain process.

## Transaction boundaries

- Single transaction for mutation; serialize invariant-affecting changes; read-only for GET.

## Error handling

- 400 invalid input; 404 unknown user or service; 403 insufficient permission; 409 last administrator invariant violation.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- Last administrator protection is mandatory. See [authorization](../authorization.md).
