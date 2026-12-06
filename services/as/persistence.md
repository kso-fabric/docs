# Security persistence

- Extend the [logical data model](data-model.md) with persistent OAuth2 registered clients, authorizations and consent as applicable.
- Spring Session JDBC tables managed by Liquibase; index sessions by stable user identity for global logout.
- Persist refresh family identity, issuance/expiry, consumed-token verifiers and revocation state; retain reuse evidence while family remains usable.
- Persist signing key lifecycle metadata (kid, provider reference, state, publication/activation/retirement timestamps); no production private keys in PostgreSQL.
- Persist authentication failure counters and durable bootstrap completion marker.
- Physical schema, indexes, locking and cleanup strategy remain implementation decisions.
- Serialize last-administrator invariant checks across grant and account mutations.

## Framework tables

| Table | Responsibility |
|---|---|
| `oauth2_registered_client` | Registered OAuth2 clients |
| `oauth2_authorization` | Authorization and token state |
| `oauth2_authorization_consent` | Consent, where applicable |
| `spring_session` | Persistent HTTP sessions |
| `spring_session_attributes` | Session attributes |

- Conventional framework table names; adopt schemas matching the actual dependency versions via Liquibase.
- Keep framework tables outside the domain ER diagram.

## Additional security persistence (proposed)

| Candidate table | Responsibility |
|---|---|
| `signing_key` | Signing key metadata, provider reference and lifecycle |
| `refresh_token_family` | Family ownership, expiry and revocation |
| `refresh_token` | Token verifier, consumption and reuse evidence |
| `authentication_attempt` | Persistent throttling state |
| `bootstrap_state` | Durable initialization marker |

- Names and physical separation are provisional; reuse framework persistence where safe.
- Review framework token storage and custom verifier integration; do not assume default persistence implements reuse detection or hash-only storage.
