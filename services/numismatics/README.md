---
name: Numismatics
description: Private numismatic collection management
icon: database
order: 90
---

# Numismatics

![Status: Development](https://img.shields.io/badge/Status-Development-64748b?style=flat) [![API spec](https://img.shields.io/badge/dynamic/yaml?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkso-fabric%2Fdocs%2Fmain%2Fopenapi%2Fnumismatics%2Fsrc%2Fopenapi.yaml&query=%24.info.version&label=API%20spec&color=1d4ed8&style=flat)](https://github.com/kso-fabric/docs/blob/main/openapi/numismatics/src/openapi.yaml) ![Java: 25](https://img.shields.io/badge/Java-25-b45309?style=flat) ![Spring Boot: 4.1.1](https://img.shields.io/badge/Spring%20Boot-4.1.1-43853d?style=flat&logo=springboot&logoColor=white) ![Build: Maven](https://img.shields.io/badge/Build-Maven-b91c1c?style=flat&logo=apachemaven&logoColor=white)

- Status: implementation in progress; API specification 0.5.3.
- Scope: privately managed historical coin collection, with Fabric Storage integration for images.
- API contract: [OpenAPI latest](../../openapi/numismatics/latest/openapi.yaml) (0.5.3).
- Service: `numismatics`; API base: `/numismatics-api/v1`.

## Specification

- [Requirements and MVP](requirements.md)
- [Architecture](architecture.md)
- [Data model](data-model.md)
- [API design](api.md)
- [Statistics](statistics.md)
- [Backup and portability](migration.md)
- [Configuration and deployment](deployment.md)
- [Known limitations and decisions](limitations.md)
- [Implementation and acceptance](implementation.md)

## Processes

- [Coin lifecycle](processes/coin-lifecycle.md)
- [Period and ruler management](processes/period-ruler-management.md)
- [Image lifecycle](processes/image-lifecycle.md)
- [Collection import and export](processes/import-export.md)

## Purpose

- First Fabric application for an external user; not a core service.
- Persistent, searchable, portable collection management.
- No live collection data, images, prices or credentials included.
