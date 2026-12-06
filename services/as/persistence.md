# Security persistence

- Extend the [logical data model](data-model.md) with persistent OAuth2 registered clients, authorizations and consent as applicable.
- Spring Session JDBC tables managed by Liquibase; index sessions by stable user identity for global logout.
- Persist refresh family identity, issuance/expiry, consumed-token verifiers and revocation state; retain reuse evidence while family remains usable.
- Persist signing key lifecycle metadata (kid, provider reference, state, publication/activation/retirement timestamps); no production private keys in PostgreSQL.
- Persist authentication failure counters and durable bootstrap completion marker.
- Physical schema, indexes, locking and cleanup strategy remain implementation decisions.
- Serialize last-administrator invariant checks across grant and account mutations.
