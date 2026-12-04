# Service Registration

## Purpose

- Register a Fabric service.

## Interface

- Endpoint: `POST /services`
- Input: ServiceCreate: code, name, baseUrl; optional description, icon.
- Output: 201, Service.

## Process flow

1. Authorize administrator (proposed MANAGE_SERVICES).
2. Validate metadata and unique code.
3. Allocate stable service UUID.
4. Persist service metadata.

## Database operations

- INSERT service.

## File system operations

- None in the domain process.

## Transaction boundaries

- Single database transaction.

## Error handling

- 400 invalid input; 409 conflict.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- Registration does not establish trusted service identity; certificate enrollment TBD.
