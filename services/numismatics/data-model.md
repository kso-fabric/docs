# Data model

- Entities: `period`, `ruler`, `coin`.
- PostgreSQL UUID PKs, snake_case columns; camelCase API.
- Server-managed IDs/timestamps; optional scalars nullable.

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
        text default_ruler
        text default_nominal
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
| defaultRuler | uuid | Optional default ruler |
| defaultNominal | text | Optional default nominal |
| order | bigint | Required non-negative display sort position |
| legacyKey | text | Optional original sheet key, unique when non-null |
| createdAt, updatedAt | timestamptz | Server-managed creation and last update |

- Empty periods allowed.
- Unique trimmed, case-insensitive name.
- Order ties resolved by UUID.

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

- Scoped issuer: unique trimmed, case-insensitive name per period.
- Same issuer may occur in multiple periods; no universal person identity.
- No period move while referenced by coins.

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

- Effective issuer data: non-null coin override, otherwise ruler default.
- Shared ruler updates affect inherited fields only.
- Years/fineness remain literal text.
- Reference metrology = catalogue values, not calculated averages.

## Invariants and indexes

- Foreign keys:
  - `ruler.period_id → period.id`
  - `coin.period_id → period.id`
  - `coin(ruler_id, period_id) → ruler(id, period_id)` (unique target key).
  - Restrict parent deletion; no cascade.
- Unique indexes: inventory number, normalized period name, normalized (period_id, ruler name), non-null legacy key.
- Inventory number > 0; quantity >= 0 (preserve zero-quantity reference rows).
- Non-negative exact decimals: PostgreSQL numeric / Java BigDecimal; no silent rounding or binary floating point.
- Unknown numeric values = null, not zero.
- Metal: non-blank open string (Ag, Au, Cu, bronz, Ag (billon), electrum); preserve alloys.
- Trim required names, denomination, material; enforce API length limits; preserve historical text/Unicode.
- UTC timestamps; updated timestamp changes on field/image association changes.
- Storage references: backend-managed file IDs; no cross-DB foreign keys.
- Indexes: coin(period_id), coin(ruler_id), coin(metal), coin(mint).
- Case-insensitive search; add trigram indexes only if needed.
- Inventory sequence: never reuse deleted numbers; gaps allowed; advance above restored maximum on restore.

## Deferred entities

- Separate mint, denomination, catalogue, grading and material dictionaries.
- Individual specimens (one record may represent several pieces).
- Separate per-side photos; acquisition events.
