---
name: Numismatics
description: Private numismatic collection management
icon: database
order: 90
---

# Numismatics

- Status: proposed application design, version 0.1.0; no implementation or deployment yet.
- Scope: privately managed historical coin collection, with Fabric Storage integration for images.
- API contract: [OpenAPI 0.1.0](../../openapi/numismatics/0.1.0/openapi.yaml).
- Working service identifier: `numismatics`; naming and gateway route remain provisional.

## Specification

- [Requirements and MVP](requirements.md)
- [Architecture](architecture.md)
- [Data model](data-model.md)
- [API design](api.md)
- [Statistics](statistics.md)
- [Migration and portability](migration.md)
- [Configuration and deployment](deployment.md)
- [Known limitations and decisions](limitations.md)
- [Implementation and acceptance](implementation.md)

## Processes

- [Coin lifecycle](processes/coin-lifecycle.md)
- [Period and ruler management](processes/period-ruler-management.md)
- [Image lifecycle](processes/image-lifecycle.md)
- [Collection import and export](processes/import-export.md)

## Purpose

Numismatics is the first proposed Fabric application for an external user. It provides the collector with a persistent, searchable and portable replacement for an existing single-file HTML application. Its domain remains independent of the platform's infrastructure services. It is not a new Fabric core service.

The source of requirements is the supplied Czech HTML and its embedded JavaScript data, not a workshop with the collector. No live collection, photos, acquisition prices or credentials are distributed in this documentation.
