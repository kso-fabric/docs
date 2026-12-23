# Architecture

## Interfaces

Package: `cz.kso.fabric.common.api`

| Interface | Responsibility | Methods |
| --- | --- | --- |
| `Identifiable<ID>` | Resource identifier | `ID getId()` |
| `Named` | Resource name | `String getName()` |
| `Timestamped<T>` | Creation and modification timestamps | `T getCreatedAt()`, `T getUpdatedAt()` |
| `ListDTO<T>` | Paginated API response | `List<T> getItems()`, `Long getTotal()`, `Integer getPage()`, `Integer getLimit()`, `Long getTotalPages()` |
| `CreateRequest` | Resource creation request | Marker interface |
| `UpdateRequest` | Resource update request | Marker interface |

## Design

- Single Java module without runtime dependencies.
- Interfaces define read-only contracts, not implementations.
- Identifiers and timestamp types are generic.
- Entities and DTOs may use different identifier or timestamp types.
- Request marker interfaces do not define validation or update semantics.
- Persistence annotations, validation, mapping and business logic remain in consuming services.
- Implementing interfaces does not change the OpenAPI wire contract.
