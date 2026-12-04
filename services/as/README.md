---
name: Authentication Server
description: Centralized authentication and authorization
icon: shield
order: 20
---

# Authorization Server

- Scope: AS Master, proposed MVP design; implementation not verified.
- API contract: [OpenAPI 0.1.0](../../openapi/as/0.1.0/openapi.yaml).
- OAuth2/OIDC protocol endpoints are separate from the Management API.
- [Architecture](architecture.md)
- [Data model](data-model.md)
- [Configuration and deployment](deployment.md)
- [Known limitations](limitations.md)
- [Authorization](authorization.md)

## Processes

- [User Creation](processes/user-creation.md)
- [User Retrieval](processes/user-retrieval.md)
- [User Update](processes/user-update.md)
- [Service Registration](processes/service-registration.md)
- [Service Retrieval](processes/service-retrieval.md)
- [Service Update](processes/service-update.md)
- [Credential Listing](processes/credential-listing.md)
- [Password Change](processes/password-change.md)
- [Password Reset](processes/password-reset.md)
- [Resource Permission Retrieval](processes/resource-permission-retrieval.md)
- [Resource Permission Update](processes/resource-permission-update.md)
- [Permission Query](processes/permission-query.md)
- [Service Permission Management](processes/service-permission-management.md)
- [Authentication](processes/authentication.md)
- [Token Lifecycle](processes/token-lifecycle.md)

## Concepts
- [PCKE](concepts/pkce.md)
