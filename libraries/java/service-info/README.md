---
name: Service Info
description: Build metadata and service information
icon: code
order: 10
package:
  registry: github-packages
  type: maven
  repository: kso-fabric/lib-service-info
  group-id: cz.kso.fabric
  artifact-id: service-info-parent
---

# Service Info

Provides standardized build metadata and a REST endpoint for Fabric services.

- Generate revision metadata during the Maven build.
- Package metadata with the application.
- Expose metadata through a configurable HTTP endpoint.
- Identify deployed application versions and Git commits.

## Requirements

- Java 25
- Spring Boot 4.1.1 (starter)
- Maven

## Documentation

- [Architecture](architecture.md)
- [Usage](usage.md)
- [Configuration](configuration.md)

## Source code

[lib-service-info](https://github.com/kso-fabric/lib-service-info)
