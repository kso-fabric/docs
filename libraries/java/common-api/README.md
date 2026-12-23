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

[![Validation](https://img.shields.io/github/actions/workflow/status/kso-fabric/lib-common-api/validate.yml?event=pull_request&label=validation&style=flat&logo=githubactions&logoColor=white)](https://github.com/kso-fabric/lib-common-api/actions/workflows/validate.yml) [![Release](https://img.shields.io/github/actions/workflow/status/kso-fabric/lib-common-api/release.yml?branch=main&label=release&style=flat&logo=githubactions&logoColor=white)](https://github.com/kso-fabric/lib-common-api/actions/workflows/release.yml) [![Release version](https://img.shields.io/github/v/tag/kso-fabric/lib-common-api?sort=semver&filter=v%2A.%2A.%2A&label=version&color=b91c1c&style=flat)](https://github.com/kso-fabric/lib-common-api/tags) ![Java: 25](https://img.shields.io/badge/Java-25-b45309?style=flat) ![Build: Maven](https://img.shields.io/badge/Build-Maven-b91c1c?style=flat&logo=apachemaven&logoColor=white)

Provides common Java contracts for Fabric services.

- Identify and name resources.
- Associate entities with dedicated Fabric Storage directories.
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
