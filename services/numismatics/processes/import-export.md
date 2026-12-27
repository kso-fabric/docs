# Collection import and export

## Import

```mermaid
flowchart TD
    Input[Native v3 ZIP backup] --> Validate[Validate ZIP, manifest, JSON and files]
    Validate --> Valid{Valid?}
    Valid -->|No| Error[Problem response]
    Valid -->|Yes| Dry{dryRun?}
    Dry -->|Yes| Report[Counts and warnings]
    Dry -->|No| Lock[Exclusive import / empty target check]
    Lock --> Empty{Empty?}
    Empty -->|No| Conflict[409 Conflict]
    Empty -->|Yes| Stage[Stage referenced files in Storage]
    Stage --> Tx[One domain DB transaction]
    Tx --> OK{Committed?}
    OK -->|Yes| Result[Import report]
    OK -->|No| Cleanup[Compensate staged files]
```

- Format: [Backup and portability](../migration.md).
- Auth required; dry run default and non-mutating.
- Validate the entire ZIP, limits, safe entry names, domain arrays, manifest MIME types and SHA-256 content hashes, UUID entry names and file bytes before writes. Revalidate on commit; dry run does not guarantee success.
- Create dedicated coin and ruler directories for restored files and save their new UUIDs; never restore source directory UUIDs.
- Resolve source file UUIDs from the regular-file entry basenames beneath media/ and obtain the MIME type and expected SHA-256 hash from the manifest. Recompute the hash over uncompressed file bytes before staging and pass the verified digest to Storage on upload. Reject duplicate file UUIDs even across different directories. Ignore unreferenced media with a warning. Restore the recorded MIME type without a format whitelist or image decoding.
- Compensate already-created files/directories if staging fails.
- Native restore: periods (null defaultRuler) → rulers + period_ruler → restore defaultRuler links → coins + period_coin/ruler_coin, within one transaction.
- Validate both coin UUID sets, ruler period memberships and default ruler membership.
- Clean up staging files on success or failure.

## Export

```mermaid
sequenceDiagram
    participant UI
    participant API as ExportService
    participant DB as PostgreSQL
    participant Storage
    UI->>API: GET /export/zip
    API->>API: Coordinate domain and media writes
    API->>DB: Snapshot domain records and media references
    DB-->>API: Complete collection
    API->>Storage: Validate referenced file metadata
    Storage-->>API: File UUIDs, parent IDs, MIME types and hashes
    API->>Storage: GET /directories/{rootId}/content?useIds=true
    Storage-->>API: Directory ZIP stream
    API->>API: Copy entries into media/ and add JSON files
    API-->>UI: Stream complete ZIP attachment
```

- Auth required; consistent metadata snapshot. Coordinate image updates and deletion throughout snapshot preparation and archive generation.
- Use Storage recursive ZIP download with useIds=true, not individual file downloads. Validate all referenced UUID-named media entries, including their SHA-256 hashes against Storage metadata. Preserve MIME types without requiring a supported image format; use application/octet-stream when MIME metadata is unavailable. Do not finalize the outer ZIP if the source archive or stream is incomplete.
- Produce one ZIP, no nested archive and no Base64. Use bounded disk staging when required for validation; never buffer all media in heap.
- Do not expose private Storage URLs or service credentials in the archive.
- CSV: shared filters/sort; no binary reads; use stored safe names or resolve names; unavailable required name → 503.
