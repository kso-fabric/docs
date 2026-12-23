---
name: CI/CD
description: Shared build, validation and release workflows
icon: server
order: 10
---

# CI/CD

[![Release version](https://img.shields.io/github/v/tag/kso-fabric/ci?sort=semver&filter=v%2A.%2A.%2A&label=version&color=b91c1c&style=flat)](https://github.com/kso-fabric/ci/tags) ![CI: GitHub Actions](https://img.shields.io/badge/CI-GitHub%20Actions-2088ff?style=flat&logo=githubactions&logoColor=white) ![Build: Maven](https://img.shields.io/badge/Build-Maven-b91c1c?style=flat&logo=apachemaven&logoColor=white)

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
- [README badges](badges.md)

## Source code

[ci](https://github.com/kso-fabric/ci)

Examples use workflow version `v1.1.0`.
