# Bootstrap

## Purpose

- Establish AS identity and first administrator before normal management operations.

## Process flow (proposed)

1. Initialize database schema.
2. Register AS with stable service UUID and its permission definitions.
3. Create first user and password credential through controlled initialization.
4. Establish initial administrator grant in AS namespace.

## Open decisions

- Initialization mechanism, secret provisioning, idempotency and transaction boundaries: TBD.
- Last administrator protection: TBD.
