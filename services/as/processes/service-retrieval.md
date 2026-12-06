# Service Retrieval

## Purpose

- Retrieve registered services and available services.

## Interface

- Endpoint: `GET /services; GET /services/{serviceId}; GET /services/available`
- Input: Authenticated principal or service UUID.
- Output: 200, Service or Service[].

## Process flow

1. Authenticate caller; authorize administrative reads according to [authorization](../authorization.md). Available services is self-service for authenticated enabled users.
2. For available services, resolve current user.
3. Query `AS` namespace grants with `ACCESS` bit set.
4. Return matching service metadata.

## Database operations

- SELECT service and `resource_access` as applicable.

## File system operations

- None in the domain process.

## Transaction boundaries

- Read-only transaction.

## Error handling

- 404 unknown service for ID lookup.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- No pagination; administrative read policy remains proposed.
