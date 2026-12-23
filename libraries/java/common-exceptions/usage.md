# Usage

## Maven integration

Configure access to Fabric GitHub Packages before resolving dependencies. The following examples use version 1.0.0.

For Spring Boot REST services, add the starter:

```xml
<dependency>
    <groupId>cz.kso.fabric.common</groupId>
    <artifactId>exceptions-spring-boot-starter</artifactId>
    <version>1.0.0</version>
</dependency>
```

For modules that only need the exception classes, use the core dependency instead:

```xml
<dependency>
    <groupId>cz.kso.fabric.common</groupId>
    <artifactId>exceptions-core</artifactId>
    <version>1.0.0</version>
</dependency>
```

The starter includes the core dependency transitively.

## Throwing exceptions

```java
import cz.kso.fabric.common.exceptions.NotFoundException;

// Inside an existing service method:
var entity = coinRepository.findById(id)
        .orElseThrow(() -> new NotFoundException("Coin", id));
```

## HTTP response

Example response for a missing coin (illustrative values):

```http
HTTP/1.1 404 Not Found
Content-Type: application/problem+json
```

```json
{
    "type": "about:blank",
    "title": "Not Found",
    "status": 404,
    "detail": "Coin with ID 123e4567-e89b-12d3-a456-426614174000 not found"
}
```

Spring MVC may also populate the request instance. Exceptions without a message may have no detail.

## Migrating an existing service

- Add the starter dependency.
- Replace local exception imports with `cz.kso.fabric.common.exceptions`.
- Remove the duplicate local exceptions and handler.
- Verify that existing error responses still match the service's OpenAPI contract.
