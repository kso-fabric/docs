# Coin lifecycle

```mermaid
sequenceDiagram
    participant UI
    participant API as Coin controller/service
    participant DB as PostgreSQL
    UI->>API: POST /coin
    API->>DB: Validate period/ruler and insert record with next inventory number
    DB-->>API: Committed record
    API-->>UI: 201 + Location + Coin
    UI->>API: PATCH /coin/{id}
    API->>DB: Read current state, merge and validate, update
    DB-->>API: Committed record
    API-->>UI: 200 Coin
```

## Create / edit

- Required: periodId, rulerId, denomination, metal, quantity.
- Period defaults: UI suggestions only.
- Create missing issuer through Ruler API first.
- ID and inventoryNumber immutable.

## Delete

- Confirm in UI; remove record in DB transaction.
- Queue unreferenced managed image cleanup.
- Repeated delete → 404.
- Never implicitly delete ruler/period.
