---
name: Authorization Server
description: Centralized authentication and authorization
icon: shield
order: 20
---

# Authorization Server

![Status: Development](https://img.shields.io/badge/Status-Development-64748b?style=flat) [![API spec](https://img.shields.io/badge/dynamic/yaml?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkso-fabric%2Fdocs%2Fmain%2Fopenapi%2Fas%2Fsrc%2Fopenapi.yaml&query=%24.info.version&label=API%20spec&color=1d4ed8&style=flat)](https://github.com/kso-fabric/docs/blob/main/openapi/as/src/openapi.yaml) ![Java: 25](https://img.shields.io/badge/Java-25-b45309?style=flat) ![Spring Boot: 4.2.0](https://img.shields.io/badge/Spring%20Boot-4.2.0-43853d?style=flat&logo=springboot&logoColor=white) ![Build: Maven](https://img.shields.io/badge/Build-Maven-b91c1c?style=flat&logo=apachemaven&logoColor=white)

- Scope: `AS` Master, proposed MVP design; implementation not verified.
- API contract: [OpenAPI 0.1.0](../../openapi/as/0.1.0/openapi.yaml).
- OAuth2/OIDC protocol endpoints are separate from the Management API.
- [Architecture](architecture.md)
- [Authentication policy](authentication.md)
- [OAuth2 and OIDC endpoints](oauth2-endpoints.md)
- [Authorization](authorization.md)
- [JWT](jwt.md)
- [mTLS](mtls.md)
- [Password policy](password-policy.md)
- [Data model](data-model.md)
- [Security persistence](persistence.md)
- [Configuration and deployment](deployment.md)
- [Known limitations](limitations.md)

## Processes

- [Authentication](processes/authentication.md)
- [Token Lifecycle](processes/token-lifecycle.md)
- [Authorization Flow](processes/authorization-flow.md)
- [Bootstrap](processes/bootstrap.md)
- [User Creation](processes/user-creation.md)
- [User Retrieval](processes/user-retrieval.md)
- [User Update](processes/user-update.md)
- [Service Registration](processes/service-registration.md)
- [Service Retrieval](processes/service-retrieval.md)
- [Service Update](processes/service-update.md)
- [Service Permission Definitions](processes/service-permission-definitions.md)
- [Service Permission Management](processes/service-permission-management.md)
- [Credential Listing](processes/credential-listing.md)
- [Password Change](processes/password-change.md)
- [Password Reset](processes/password-reset.md)
- [Resource Permission Retrieval](processes/resource-permission-retrieval.md)
- [Resource Permission Update](processes/resource-permission-update.md)
- [Permission Query](processes/permission-query.md)

## Concepts

- [Authorization Server concepts](../../concepts/as/README.md)
- [Common concepts](../../concepts/common/README.md)
