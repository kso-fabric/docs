# Data model

- Entities: `period`, `ruler`, `coin`.
- Memberships: `period_ruler`, `period_coin`, `ruler_coin`.
- PostgreSQL UUID PKs, snake_case columns; camelCase API.
- Server-managed UUIDs/timestamps; optional scalars nullable.

```mermaid
erDiagram
    PERIOD ||--o{ PERIOD_RULER : groups
    RULER ||--o{ PERIOD_RULER : participates
    PERIOD ||--o{ PERIOD_COIN : categorizes
    COIN ||--|{ PERIOD_COIN : classified
    RULER ||--o{ RULER_COIN : attributed
    COIN ||--|{ RULER_COIN : issued_by
    PERIOD {
        uuid id PK
        text name
        uuid default_ruler FK
        text default_nominal
    }
    RULER {
        uuid id PK
        text name
        text life_span
        text reign
        text monetary_reform
        uuid portrait_file_id
    }
    COIN {
        uuid id PK
        text denomination
        text mint_year
        numeric weight
        numeric average_weight
        numeric diameter
        numeric average_diameter
        numeric purchase_price
        bigint quantity
        uuid photo_file_id
        uuid mint_mark_file_id
    }
    PERIOD_RULER {
        uuid period_id PK, FK
        uuid ruler_id PK, FK
    }
    PERIOD_COIN {
        uuid coin_id PK, FK
        uuid period_id PK, FK
    }
    RULER_COIN {
        uuid coin_id PK, FK
        uuid ruler_id PK, FK
        text life_span_override
        text reign_override
        text monetary_reform_override
    }
```

- Default relation: `period(id, default_ruler) → period_ruler(period_id, ruler_id)`.
- Each ruler has one shared identity, portrait and historical defaults.
- Coin period and ruler sets are independent. No automatic membership inference.


## Period

| API field | SQL type | Meaning |
|---|---|---|
| id | uuid | Primary key |
| name | text | Required historical period name |
| shortName | text | Optional short sidebar label |
| defaultMint | text | Optional UI creation suggestion |
| defaultMetal | text | Optional default material |
| defaultRuler | uuid | Optional default ruler within the same period |
| defaultNominal | text | Optional default denomination suggestion |
| order | bigint | Required non-negative display sort position |
| legacyKey | text | Optional original sheet key, unique when non-null |
| createdAt, updatedAt | timestamptz | Server-managed creation and last update |

- Empty periods allowed. Default ruler initially null; assign after creating its ruler.
- Defaults are UI suggestions, not constraints on existing or new coins.
- Unique trimmed, case-insensitive name.
- Order ties resolved by UUID.

## Ruler

| API field | SQL type | Meaning |
|---|---|---|
| id | uuid | Primary key |
| periodIds | uuid[] (via period_ruler) | Zero or more period memberships |
| name | text | Required ruler or issuing authority |
| lifeSpan | text | Literal historical life dates |
| reign | text | Literal historical reign |
| monetaryReform | text | Default reform/ordinance description |
| portraitFileId | uuid | Optional managed Storage file reference |
| createdAt, updatedAt | timestamptz | Server-managed timestamps |

- Global issuer: unique trimmed, case-insensitive catalogue label; disambiguate distinct issuers with identical names.
- Assign the same UUID to every applicable period.
- PUT replaces memberships; reject removal of a membership selected as a period default.

## Coin

| API field | SQL type | Meaning |
|---|---|---|
| id | uuid | Primary key |
| periodIds | uuid[] (via period_coin) | One or more catalogue periods |
| rulers | CoinRuler[] (via ruler_coin) | One or more attributed rulers, with optional per-link overrides |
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
| weight, averageWeight | numeric | Actual and average weight, grams |
| diameter, averageDiameter | numeric | Actual and average diameter, mm |
| purchasePrice | numeric | Total record acquisition price, CZK; null = unknown |
| purchaseSource | text | Seller, auction or source |
| quantity | bigint | Required non-negative physical piece count |
| notes | text | Notes and provenance |
| photoFileId | uuid | Managed combined obverse/reverse photo |
| mintMarkFileId | uuid | Managed mint mark photo |
| createdAt, updatedAt | timestamptz | Server-managed timestamps |

- Effective issuer data: non-null override on that coin–ruler link, otherwise that ruler default.
- Shared ruler updates affect inherited fields only.
- Years/fineness remain literal text.
- Average weight and diameter are supplied catalogue values, not calculated from the collection.

## Membership tables

| Table | Composite primary key | Other fields |
|---|---|---|
| period_ruler | period_id, ruler_id | None |
| period_coin | coin_id, period_id | None |
| ruler_coin | coin_id, ruler_id | life_span_override, reign_override, monetary_reform_override (nullable text) |

- FK columns reference the corresponding entity UUID.
- API: `Ruler.periodIds`, `Coin.periodIds`, `Coin.rulers[]` with `rulerId` and per-link overrides.
- Both coin sets must be non-empty; minimum cardinality validated by the service in the same transaction, not by a simple FK.
- Duplicate memberships rejected by composite PKs; duplicate ruler IDs rejected even if override values differ.
- No inferred links between periods and rulers from coin membership; maintain period_ruler explicitly.
- Membership order has no meaning; serialize ID sets and ruler associations in UUID order.

## Invariants and indexes

- Foreign keys:
  - `period(id, default_ruler) → period_ruler(period_id, ruler_id)` (nullable default).
  - Restrict deletion of a period with memberships, or ruler referenced by coins/defaults.
  - Deleting a coin cascades only its own membership rows; deleting an unreferenced ruler cascades its period memberships.
- Unique indexes: normalized period name, global normalized ruler name, non-null legacy key.
- Quantity >= 0 (preserve zero-quantity reference rows).
- Non-negative exact decimals: PostgreSQL numeric / Java BigDecimal; no silent rounding or binary floating point.
- Unknown numeric values = null, not zero.
- Metal: non-blank open string (Ag, Au, Cu, bronz, Ag (billon), electrum); preserve alloys.
- Trim required names, denomination, material; enforce API length limits; preserve historical text/Unicode.
- UTC timestamps; updated timestamp changes on field/image association changes.
- Storage references: backend-managed file IDs; no cross-DB foreign keys.
- Indexes: both directions of all membership tables, plus coin(metal), coin(mint) and common sort columns.
- Case-insensitive search; add trigram indexes only if needed.

## Deferred entities

- Separate mint, denomination, catalogue, grading and material dictionaries.
- Individual specimens (one record may represent several pieces).
- Separate per-side photos; acquisition events.
