# Configuration

## Spring Boot properties

| Property | Default | Description |
| --- | --- | --- |
| `cz.kso.fabric.service-info.enabled` | `true` | Enable starter auto-configuration |
| `cz.kso.fabric.service-info.path` | `/info` | HTTP endpoint mapping |

```yaml
cz:
  kso:
    fabric:
      service-info:
        enabled: true
        path: /info
```

## Maven properties

| Property | Description |
| --- | --- |
| `api.version` | Optional API contract version included in revision metadata |

The Maven plugin obtains the remaining metadata from the project, system clock and Git repository. Disabling the starter does not disable build-time generation.
