# Bootstrap

## Purpose

- Establish `AS` identity and first administrator before normal management operations.

## Process flow

1. Start `AS` with dedicated bootstrap profile; do not expose HTTP endpoints.
2. Apply Liquibase migrations.
3. Refuse initialization if database has already been bootstrapped; serialize concurrent attempts.
4. Register `AS` with stable UUID and `AS` permission definitions.
5. Create first enabled user and password credential using normal validation and encoder; read initial password from Docker secret.
6. Grant `ACCESS` | `ADMIN` (3) in `AS` namespace.
7. Commit domain initialization atomically and exit.
8. Remove bootstrap secret from deployment and start normal `AS`.

- Never log initial password.
- Verify last administrator invariant before commit.
- Migration transaction boundaries and durable bootstrap marker implementation to verify.
