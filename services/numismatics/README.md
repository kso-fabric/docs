---
name: Numismatics
description: Private numismatic collection management
icon: database
order: 90
---

# Numismatics

- Status: proposed application design, version 0.3.0; no implementation or deployment yet.
- Scope: privately managed historical coin collection, with Fabric Storage integration for images.
- API contract: [OpenAPI latest](../../openapi/numismatics/latest/openapi.yaml).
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

- First Fabric application for an external user; not a core service.
- Replace the single-file HTML with persistent, searchable, portable collection management.
- Source: supplied Czech HTML and embedded JavaScript data; collector confirmation pending.
- No live collection data, images, prices or credentials included.
