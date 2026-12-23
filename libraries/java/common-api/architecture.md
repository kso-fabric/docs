# Architecture

## Interfaces

Package: `cz.kso.fabric.common.api`

| Interface | Responsibility | Methods |
| --- | --- | --- |
| `Identifiable<ID>` | Resource identifier | `ID getId()` |
| `Named` | Resource name | `String getName()` |
| `StorageDirectoryAware` | Entity associated with a dedicated Fabric Storage directory | `UUID getStorageDirectoryId()`, `void setStorageDirectoryId(UUID storageDirectoryId)`; extends `Identifiable<UUID>` |
| `Timestamped<T>` | Creation and modification timestamps | `T getCreatedAt()`, `T getUpdatedAt()` |
| `ListDTO<T>` | Paginated API response | `List<T> getItems()`, `Long getTotal()`, `Integer getPage()`, `Integer getLimit()`, `Long getTotalPages()` |
| `CreateRequest` | Resource creation request | Marker interface |
| `UpdateRequest` | Resource update request | Marker interface |

## Design

- Single Java module without runtime dependencies.
- Interfaces define contracts, not implementations.
- Most interfaces expose read-only properties; `StorageDirectoryAware` allows updating the directory reference.
- Directory UUIDs are Storage-assigned external references; the interface has no dependency on the Storage client or persistence layer.
- Identifiers and timestamp types are generic.
- Entities and DTOs may use different identifier or timestamp types.
- Request marker interfaces do not define validation or update semantics.
- Persistence annotations, validation, mapping and business logic remain in consuming services.
- Implementing interfaces does not change the OpenAPI wire contract.
