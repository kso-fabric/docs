# Service Permission Definitions

## Purpose

- Retrieve and register immutable service-specific permission definitions.

## Interface

- GET, POST `/services/{serviceId}/permission-definitions`
- GET: 200, ServicePermission[]. POST: ServicePermissionCreate; 201, ServicePermission.

## Process flow

1. Authorize caller according to [authorization](../authorization.md).
2. Resolve target service.
3. GET: return registered service-specific definitions only.
4. POST: validate bit 6–31, name and uniqueness of bit and name within service.
5. Insert definition; never update, delete or reassign existing definitions.

## Database operations

- SELECT service and `service_permission`; INSERT `service_permission` for POST.

## Transaction boundaries

- Read-only GET; single transaction for POST.

## Error handling

- 400 invalid input; 401/403 authentication or authorization failure; 404 unknown service; 409 duplicate bit or name; 503 service unavailable.
