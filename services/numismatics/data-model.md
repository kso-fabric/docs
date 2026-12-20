# Data model

Three principal relational entities: `period`, `ruler`, `coin`. Use PostgreSQL UUID primary keys and snake_case columns; the API exposes camelCase. IDs and timestamps are server-managed. Unless otherwise specified, optional scalar attributes may be null.

```mermaid
erDiagram
    PERIOD ||--o{ RULER : groups
    PERIOD ||--o{ COIN : groups
    RULER ||--o{ COIN : issues
    PERIOD {
        uuid id PK
        text name
        text short_name
        text default_mint
        text default_metal
        bigint order
        text legacy_key
    }
    RULER {
        uuid id PK
        uuid period_id FK
        text name
        text life_span
        text reign
        text monetary_reform
        uuid portrait_file_id
    }
    COIN {
        uuid id PK
        bigint inventory_number UK
        uuid period_id FK
        uuid ruler_id FK
        text denomination
        text mint_year
        numeric weight
        numeric purchase_price
        bigint quantity
        uuid photo_file_id
        uuid mint_mark_file_id
    }
```

## Period

| API field | SQL type | Meaning |
|---|---|---|
| id | uuid | Primary key |
| name | text | Required historical period name |
| shortName | text | Optional short sidebar label |
| defaultMint | text | Optional UI creation suggestion |
| defaultMetal | text | Optional default material |
| order | bigint | Required non-negative display sort position |
| legacyKey | text | Optional original sheet key, unique when non-null |
| createdAt, updatedAt | timestamptz | Server-managed creation and last update |

Periods may be empty. Names should be unique within the collection under case-insensitive trimmed comparison. Order values may tie; use UUID as deterministic tie breaker.

## Ruler

| API field | SQL type | Meaning |
|---|---|---|
| id | uuid | Primary key |
| periodId | uuid | Required parent period |
| name | text | Required ruler or issuing authority |
| lifeSpan | text | Literal historical life dates |
| reign | text | Literal historical reign |
| monetaryReform | text | Default reform/ordinance description |
| portraitFileId | uuid | Optional managed Storage file reference |
| createdAt, updatedAt | timestamptz | Server-managed timestamps |

An issuer is scoped to a period (unique trimmed case-insensitive name per period). This is a catalogue grouping, not a universal historical person identity. The same issuer may occur in multiple periods. An issuer cannot move to another period while coins reference it.

## Coin

| API field | SQL type | Meaning |
|---|---|---|
| id | uuid | Primary key |
| inventoryNumber | bigint | Unique positive human-facing number; immutable, allocated by sequence |
| periodId, rulerId | uuid | Required catalogue period and issuer |
| denomination | text | Required nominal value/designation |
| fraction | text | Literal denomination part |
| mintYear | text | Literal year/range incl. BCE and uncertainty |
| mint | text | Mint name |
| mintMaster | text | Mint master(s) |
| mintMark | text | Textual mark |
| catalogReference | text | Catalogue citation and variant |
| condition | text | Grade/condition |
| defectDescription | text | Defects or patina |
| metal | text | Required open material label |
| prescribedFineness | text | Literal prescribed fineness |
| weight, referenceWeight | numeric | Actual and reference weight, grams |
| diameter, referenceDiameter | numeric | Actual and reference diameter, mm |
| purchasePrice | numeric | Total record acquisition price, CZK; null = unknown |
| purchaseSource | text | Seller, auction or source |
| quantity | bigint | Required non-negative physical piece count |
| notes | text | Notes and provenance |
| lifeSpanOverride, reignOverride, monetaryReformOverride | text | Optional coin-specific issuer data |
| photoFileId | uuid | Managed combined obverse/reverse photo |
| mintMarkFileId | uuid | Managed mint mark photo |
| createdAt, updatedAt | timestamptz | Server-managed timestamps |

The effective issuer field is the non-null coin override, otherwise the ruler default. Changes to a shared ruler affect only fields that inherit that default. The API does not parse literal years or fineness into dates or numeric values. Reference metrology represents existing catalogue values, not calculated averages.

## Invariants and indexes

- Foreign keys: `ruler.period_id → period.id`; `coin.period_id → period.id`; composite `coin(ruler_id, period_id) → ruler(id, period_id)` (add unique key on ruler(id, period_id)). Restrict parent deletion; no cascade deletion of collection content.
- Unique indexes on inventory number, normalized period name, normalized (period_id, ruler name), legacy sheet key when present.
- Positive inventory number; quantity >= 0. Zero is a valid intentional duplicate/reference row from existing data; do not coerce it to one.
- Non-negative decimal measurements and purchase prices. Use exact PostgreSQL numeric / Java BigDecimal without binary floating-point or silent rounding. Missing numeric values are null, not zero.
- Metal is an extensible non-blank string; observed labels: Ag, Au, Cu, bronz, Ag (billon), electrum. Do not silently normalize an alloy to pure metal.
- Required names/denomination/material are stripped, non-blank; optional text may be null. Preserve descriptive text and Unicode on migration. Enforce API size limits.
- Timestamp fields are UTC; updated time changes when a row's fields or managed image reference changes.
- Foreign binary references are not PostgreSQL foreign keys into Storage. Only backend-managed file IDs are attached.
- Index coin(period_id), coin(ruler_id), coin(metal), coin(mint). Begin with simple case-insensitive search; add trigram indexing only when measured need warrants it.
- Sequence allocation never reuses a deleted inventory number in a running collection. On restore advance above the maximum restored number; sequence gaps are normal.

## Deferred entities

Mint, denomination, catalogue, condition grading and material dictionaries are not separate tables in the MVP. A coin row may represent multiple pieces; individual specimen tracking is a future design decision. Separate per-side photos and acquisition events are likewise deferred.
