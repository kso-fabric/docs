# Permission Query

## Purpose

- Retrieve multiple explicit masks in one request.

## Interface

- Endpoint: `POST /permissions/query`
- Input: PermissionQuery: userId, 1–500 unique resourceIds.
- Output: 200, PermissionResult[].

## Process flow

1. Authenticate service and derive namespace.
2. Validate UUIDs and batch size.
3. Query grants for user and requested resources in one batch.
4. Return one result per requested resource; missing grant returns zero.

## Database operations

- SELECT resource_access.

## File system operations

- None in the domain process.

## Transaction boundaries

- Read-only transaction.

## Error handling

- 400 invalid batch; 401/403 invalid service identity.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- No effective permission evaluation or inheritance.
