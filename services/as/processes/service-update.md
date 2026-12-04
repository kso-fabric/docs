# Service Update

## Purpose

- Replace registered service metadata.

## Interface

- Endpoint: `PUT /services/{serviceId}`
- Input: Service UUID; ServiceCreate.
- Output: 200, Service.

## Process flow

1. Authorize administrator.
2. Load service and validate replacement metadata.
3. Preserve service UUID; replace metadata.

## Database operations

- UPDATE service.

## File system operations

- None in the domain process.

## Transaction boundaries

- Single database transaction.

## Error handling

- 400 invalid input; 404 service; 409 conflict.
- Management API errors use Problem responses as defined by OpenAPI; 503 for service unavailability.

## Known limitations

- Service deactivation and code mutability TBD.
