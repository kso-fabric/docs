# Configuration

The library does not require runtime configuration.

## OpenAPI Generator

For OpenAPI Generator 7.26.0, define schema-specific interfaces in a JSON configuration file in the consuming server module, for example `openapi-generator.json`:

```json
{
  "schemaImplements": {
    "CreatePeriodRequest": "cz.kso.fabric.common.api.CreateRequest",
    "UpdatePeriodRequest": "cz.kso.fabric.common.api.UpdateRequest",
    "PeriodDTO": [
      "cz.kso.fabric.common.api.Identifiable<java.util.UUID>",
      "cz.kso.fabric.common.api.Named",
      "cz.kso.fabric.common.api.Timestamped<java.time.OffsetDateTime>"
    ],
    "PeriodListDTO": "cz.kso.fabric.common.api.ListDTO<PeriodDTO>"
  }
}
```

Reference the file in the existing Maven generator execution:

```xml
<configuration>
    <configurationFile>${project.basedir}/openapi-generator.json</configurationFile>
    <!-- Existing generator settings -->
</configuration>
```

- Schema names must match the OpenAPI definitions.
- Interface method signatures must match generated getters.
- Add the Common API dependency to the module compiling the generated models.
- Keep the interface configuration in the consuming Java project; no OpenAPI schema changes are required.
