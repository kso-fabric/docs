---
name: Common API
description: Shared interfaces for API models and persistence entities
icon: code
order: 11
package:
  registry: github-packages
  type: maven
  repository: kso-fabric/lib-common-api
  group-id: cz.kso.fabric.common
  artifact-id: api
---

# Common API

Provides common Java contracts for Fabric services.

- Identify and name resources.
- Access creation and modification timestamps.
- Represent paginated API responses.
- Distinguish creation and update requests.
- Reuse generic services, repositories, mappers and utilities.

## Requirements

- Java 25
- Maven
- No external dependencies

## Documentation

- [Architecture](architecture.md)
- [Usage](usage.md)
- [Configuration](configuration.md)

## Source code

[lib-common-api](https://github.com/kso-fabric/lib-common-api)
