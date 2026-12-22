---
name: Numismatics
description: Private numismatic collection management
icon: database
order: 90
---

# Numismatics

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
