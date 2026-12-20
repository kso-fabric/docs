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

Creation requires periodId, rulerId, denomination, metal and quantity. Period defaults are UI suggestions. A new issuer must first be created through Ruler API. Record ID and inventory number do not change during editing.

For deletion, confirm in UI; backend removes the record in a database transaction and records cleanup work for its now-unreferenced managed images. Repeated resource deletion returns 404. Never delete associated ruler or period implicitly.
