# Usage

## Maven integration

Configure access to Fabric GitHub Packages before resolving the dependency. The following example uses version 1.0.0.

```xml
<dependency>
    <groupId>cz.kso.fabric.common</groupId>
    <artifactId>api</artifactId>
    <version>1.0.0</version>
</dependency>
```

## Persistence entities

Implement the relevant interfaces on existing entities. Keep JPA annotations and lifecycle behavior in the entity.

```java
public class PeriodEntity implements
        Identifiable<UUID>,
        Named,
        Timestamped<Instant> {
    // Existing fields, annotations and getters.
}
```

## Generic utilities

```java
public static <E extends Identifiable<ID>, ID> Set<ID> getIds(
        Collection<E> entities
) {
    return entities.stream()
            .map(Identifiable::getId)
            .collect(Collectors.toSet());
}
```

## API models

- Configure generated DTOs and request classes to implement the relevant interfaces.
- Match actual generated getter types (for example, `OffsetDateTime` rather than `Instant`).
- Implement `ListDTO<T>` only on compatible paginated responses.

See [Configuration](configuration.md) for OpenAPI Generator integration.
