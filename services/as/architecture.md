# Architecture

- Java 25 / Spring Boot 4; OpenAPI-first Management API.
- Spring Security and Spring Authorization Server for authentication and OAuth2/OIDC.
- PostgreSQL 17, Spring Data JPA / Hibernate, Liquibase.
- `AS` owns user identities, credentials, service registry and explicit grants.
- Resource-owning services interpret their own permission bits and enforce access.
- OAuth2 clients and registered Fabric services are distinct identities.
- `AS` Master only; `AS` Slave is outside MVP.

```mermaid
flowchart TD
    Client --> OAuth2[OAuth2 / OIDC]
    Admin --> Management[Management API]
    Service --> Management
    OAuth2 --> Identity[Identity and credentials]
    OAuth2 --> Grants[Resource access]
    Management --> Identity
    Management --> Registry[Service registry]
    Management --> Grants
    Identity --> DB[(PostgreSQL)]
    Registry --> DB
    Grants --> DB
    OAuth2 --> DB
```

## Consistency

- Account and initial credential creation are atomic.
- Grant replacement is atomic within `AS`.
- Resource creation/deletion and `AS` grant changes do not share a transaction.
- See [data model](data-model.md) and [authorization](authorization.md).

## Security

- See [authentication](authentication.md), [JWT](jwt.md), [mTLS](mtls.md) and [token lifecycle](processes/token-lifecycle.md).
