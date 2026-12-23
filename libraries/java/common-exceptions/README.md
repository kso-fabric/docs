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

[![Validation](https://img.shields.io/github/actions/workflow/status/kso-fabric/lib-common-exceptions/validate.yml?event=pull_request&label=validation&style=flat&logo=githubactions&logoColor=white)](https://github.com/kso-fabric/lib-common-exceptions/actions/workflows/validate.yml) [![Release](https://img.shields.io/github/actions/workflow/status/kso-fabric/lib-common-exceptions/release.yml?branch=main&label=release&style=flat&logo=githubactions&logoColor=white)](https://github.com/kso-fabric/lib-common-exceptions/actions/workflows/release.yml) [![Release version](https://img.shields.io/github/v/tag/kso-fabric/lib-common-exceptions?sort=semver&filter=v%2A.%2A.%2A&label=version&color=b91c1c&style=flat)](https://github.com/kso-fabric/lib-common-exceptions/tags) ![Java: 25](https://img.shields.io/badge/Java-25-b45309?style=flat) ![Spring Boot: 4.1.1](https://img.shields.io/badge/Spring%20Boot-4.1.1-43853d?style=flat&logo=springboot&logoColor=white) ![Build: Maven](https://img.shields.io/badge/Build-Maven-b91c1c?style=flat&logo=apachemaven&logoColor=white)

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
