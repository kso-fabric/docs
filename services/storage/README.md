---
name: Storage
description: File and directory management
icon: database
order: 10
---

# Storage

[![Validation](https://img.shields.io/github/actions/workflow/status/kso-fabric/storage/validate.yml?event=pull_request&label=validation&style=flat&logo=githubactions&logoColor=white)](https://github.com/kso-fabric/storage/actions/workflows/validate.yml) [![Release](https://img.shields.io/github/actions/workflow/status/kso-fabric/storage/release.yml?branch=main&label=release&style=flat&logo=githubactions&logoColor=white)](https://github.com/kso-fabric/storage/actions/workflows/release.yml) [![Release version](https://img.shields.io/github/v/tag/kso-fabric/storage?sort=semver&filter=v%2A.%2A.%2A&label=version&color=b91c1c&style=flat)](https://github.com/kso-fabric/storage/tags) [![API spec](https://img.shields.io/badge/dynamic/yaml?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkso-fabric%2Fdocs%2Fmain%2Fopenapi%2Fstorage%2Fsrc%2Fopenapi.yaml&query=%24.info.version&label=API%20spec&color=1d4ed8&style=flat)](https://github.com/kso-fabric/docs/blob/main/openapi/storage/src/openapi.yaml) ![Java: 25](https://img.shields.io/badge/Java-25-b45309?style=flat) ![Spring Boot: 4.1.1](https://img.shields.io/badge/Spring%20Boot-4.1.1-43853d?style=flat&logo=springboot&logoColor=white) ![Distribution: Docker](https://img.shields.io/badge/Distribution-Docker-2496ed?style=flat&logo=docker&logoColor=white)

- Scope: Storage server; existing implementation including directory ZIP download and temporary-file cleanup.
- API contract: [OpenAPI latest](../../openapi/storage/latest/openapi.yaml) (0.3.1).
- [Architecture](architecture.md)
- [Data model](data-model.md)
- [Configuration and deployment](deployment.md)
- [Known limitations](limitations.md)

## Processes
- [File Upload](processes/file-upload.md)
- [File Download](processes/file-download.md)
- [File Content Update](processes/file-content-update.md)
- [File Deletion](processes/file-deletion.md)
- [Directory Creation](processes/directory-creation.md)
- [Directory Download](processes/directory-download.md)
- [Temporary File Cleanup](processes/temporary-file-cleanup.md)
- [Directory Deletion](processes/directory-deletion.md)
- [Item Update](processes/item-update.md)
- [Item Retrieval](processes/item-retrieval.md)
- [Item Listing](processes/item-listing.md)
- [Directory Size Management](processes/directory-size-management.md)
- [Storage Info](processes/storage-info.md)
- [Storage Integrity](processes/storage-integrity.md)
