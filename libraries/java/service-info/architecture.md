# Architecture

## Modules

| Module | Responsibility |
| --- | --- |
| `service-info-core` | Shared `Revision` record |
| `service-info-maven-plugin` | Build-time revision generation |
| `service-info-spring-boot-starter` | Runtime metadata loading and REST endpoint |
| `service-info-test` | Integration test application (not published) |

## Lifecycle

```mermaid
flowchart TD
    A[Maven generate-resources] --> B[Generate revision metadata]
    B --> C[Write .revision to build output]
    C --> D[Package application]
    D --> E[Spring Boot startup]
    E --> F[Load revision from classpath]
    F --> G[Expose GET /info]
```

## Revision model

| Field | Source |
| --- | --- |
| `name` | Maven project name |
| `version` | Maven project version |
| `apiVersion` | Maven property `api.version` |
| `buildTime` | Build-time UTC instant (ISO 8601) |
| `commit` | Output of `git rev-parse HEAD` |

The API version may be null if the property is not defined. The Git commit may be null if Git is unavailable, fails or exceeds the five-second timeout.

## Runtime behavior

- Auto-configuration applies to servlet web applications.
- Metadata is loaded once during initialization.
- The endpoint returns the loaded `Revision` object.
- Missing or unreadable revision metadata causes initialization to fail when auto-configuration is active.
