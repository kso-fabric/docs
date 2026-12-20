# Collection import and export

```mermaid
flowchart TD
    Input[Legacy v4 or native v1 JSON] --> Validate[Parse and validate complete snapshot]
    Validate --> Valid{Valid?}
    Valid -->|No| Error[Problem response]
    Valid -->|Yes| Dry{dryRun?}
    Dry -->|Yes| Report[Counts and warnings]
    Dry -->|No| Lock[Exclusive import / empty target check]
    Lock --> Empty{Empty?}
    Empty -->|No| Conflict[409 Conflict]
    Empty -->|Yes| Stage[Stage validated images in Storage]
    Stage --> Tx[One domain DB transaction]
    Tx --> OK{Committed?}
    OK -->|Yes| Result[Import report]
    OK -->|No| Cleanup[Compensate staged files]
```

See [Migration and portability](../migration.md) for precise mapping. Failures during staging must also compensate files already created. Dry run is the default and always revalidated on commit; it is not a promise that later import will succeed. Only an authenticated user may import or export.

Native JSON export obtains a coherent metadata snapshot and reserves all referenced immutable images until streaming completes, then releases pins and allows queued cleanup. Validate availability before starting response when possible; abort failed stream and surface incomplete download rather than returning a valid-looking partial backup. CSV export reuses filtered, sorted results and needs no image binary reads (use stored safe filename metadata or resolve managed file names; return 503 if a required name cannot be obtained). Exports must not expose raw private Storage URLs.
