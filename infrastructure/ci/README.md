---
name: CI/CD
description: Shared build, validation and release workflows
icon: server
order: 10
---

# CI/CD

Centralized reusable GitHub Actions workflows for Fabric Maven projects.

- Consistent build and test execution.
- Release version validation.
- Maven artifact publication to GitHub Packages.
- Multi-platform Docker image publication to GitHub Container Registry.
- Git release tagging.

## Documentation

- [Maven Validation](maven-validation.md)
- [Maven Release](maven-release.md)
- [Maven Configuration](maven-configuration.md)

## Source code

[ci](https://github.com/kso-fabric/ci)

Examples use workflow version `v1.1.0`.
