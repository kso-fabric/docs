---
name: Common Exceptions
description: Shared exceptions and HTTP problem responses
icon: code
order: 12
package:
  registry: github-packages
  type: maven
  repository: kso-fabric/lib-common-exceptions
  group-id: cz.kso.fabric.common
  artifact-id: exceptions-parent
---

# Common Exceptions

Provides shared exceptions and standardized HTTP error handling for Fabric services.

- Reuse framework-independent runtime exceptions.
- Map supported exceptions to Spring MVC `ProblemDetail` responses.
- Register exception handling automatically in servlet web applications.
- Keep domain-specific exceptions in their owning services.

## Requirements

- Java 25
- Spring Boot 4.1.1 (starter)
- Maven

## Documentation

- [Architecture](architecture.md)
- [Usage](usage.md)
- [Configuration](configuration.md)

## Source code

[lib-common-exceptions](https://github.com/kso-fabric/lib-common-exceptions)
