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
    API->>DB: Apply supplied fields/sets; validate resulting state and commit
    DB-->>API: Committed record
    API-->>UI: 200 Coin
```

## Create / edit

- Create/resulting coin requires non-empty periodIds, non-empty rulerIds, denomination, metal, quantity.
- Create record and both full sets of UUID links atomically.
- PATCH: at least one editable property; omitted values/sets unchanged.
- Explicit null clears nullable values; null on a required domain field returns 400.
- Each supplied periodIds or rulerIds set replaces only that set; neither can be null or empty.
- Validate resulting state and supplied references; commit changes atomically.
- Independent period and ruler sets; no duplicate IDs, no inferred memberships.
- Period defaults: UI suggestions only.
- Create missing issuer through Ruler API first.
- Coin UUID immutable.

## Delete

- Confirm in UI; remove record and its association rows in one DB transaction.
- Queue unreferenced managed image cleanup.
- Repeated delete → 404.
- Never implicitly delete ruler/period.
