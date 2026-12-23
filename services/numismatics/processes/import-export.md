# Collection import and export

```mermaid
flowchart TD
    Input[Native v1 JSON backup] --> Validate[Parse and validate complete snapshot]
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

## Import

- Format: [Backup and portability](../migration.md).
- Auth required; dry run default and non-mutating.
- Revalidate on commit; dry run does not guarantee success.
- Create dedicated coin and ruler directories for restored images and save their new UUIDs; never restore source directory UUIDs.
- Compensate already-created files/directories if staging fails.
- Native restore: periods (null defaultRuler) → rulers + period_ruler → restore defaultRuler links → coins + period_coin/ruler_coin, within one transaction.
- Validate both coin UUID sets, ruler period memberships and default ruler membership.

## Export

- Auth required; consistent metadata snapshot.
- Coordinate image updates and deletion with snapshot preparation and streaming; stable file UUIDs can refer to mutable content.
- Validate availability before response where possible; abort failed stream, never valid-looking partial backup.
- CSV: shared filters/sort; no binary reads; use stored safe names or resolve names; unavailable required name → 503.
- Never expose private Storage URLs.
