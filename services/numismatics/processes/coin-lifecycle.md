# Coin lifecycle

```mermaid
sequenceDiagram
    participant UI
    participant API as Coin controller/service
    participant DB as PostgreSQL
    UI->>API: POST /coin
    API->>DB: Validate memberships and insert record + links with generated UUID
    DB-->>API: Committed record
    API-->>UI: 201 + Location + Coin
    UI->>API: PATCH /coin/{id}
    API->>DB: Read current state, merge and validate, update
    DB-->>API: Committed record
    API-->>UI: 200 Coin
```

## Create / edit

- Required: non-empty periodIds, non-empty rulers, denomination, metal, quantity.
- Each ruler association stores its own optional overrides.
- Create/replace record and links atomically; PATCH replaces supplied arrays as a whole.
- Independent period and ruler sets; no duplicate IDs, no inferred memberships.
- Period defaults: UI suggestions only.
- Create missing issuer through Ruler API first.
- Coin UUID immutable.

## Delete

- Confirm in UI; remove record and its association rows in one DB transaction.
- Queue unreferenced managed image cleanup.
- Repeated delete → 404.
- Never implicitly delete ruler/period.
