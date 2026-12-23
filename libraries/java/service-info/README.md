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

[![Validation](https://img.shields.io/github/actions/workflow/status/kso-fabric/lib-service-info/validate.yml?event=pull_request&label=validation&style=flat&logo=githubactions&logoColor=white)](https://github.com/kso-fabric/lib-service-info/actions/workflows/validate.yml) [![Release](https://img.shields.io/github/actions/workflow/status/kso-fabric/lib-service-info/release.yml?branch=main&label=release&style=flat&logo=githubactions&logoColor=white)](https://github.com/kso-fabric/lib-service-info/actions/workflows/release.yml) [![Release version](https://img.shields.io/github/v/tag/kso-fabric/lib-service-info?sort=semver&filter=v%2A.%2A.%2A&label=version&color=b91c1c&style=flat)](https://github.com/kso-fabric/lib-service-info/tags) ![Java: 25](https://img.shields.io/badge/Java-25-b45309?style=flat) ![Spring Boot: 4.1.1](https://img.shields.io/badge/Spring%20Boot-4.1.1-43853d?style=flat&logo=springboot&logoColor=white) ![Build: Maven](https://img.shields.io/badge/Build-Maven-b91c1c?style=flat&logo=apachemaven&logoColor=white)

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
