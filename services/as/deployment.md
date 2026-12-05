# Configuration and deployment

## Runtime

- Planned: AS Master and PostgreSQL in separate containers on Fabric RPi.
- Oracle Cloud Nginx gateway and WireGuard tunnel; RPi reverse proxy.
- Nginx handles routing and TLS; no JWT parsing or authorization in the gateway.
- Configure application and Liquibase database credentials separately.
- Persist database and JWT signing keys; keep private keys outside source control.
- Configure stable public issuer URI and trusted proxy headers.
- See [mTLS](mtls.md) for service identity and [bootstrap](processes/bootstrap.md) for initialization.

## Deployment checks

- Verify persistent volumes and database migrations.
- Verify issuer discovery, JWKS and token signature validation.
- Verify login, refresh, account disable and namespace isolation according to finalized policies.
- Verify backups and restoration of database and signing keys.
- Keep database and internal management interfaces off the public Internet where possible.

Exact environment values, proxy routing, certificate termination and heap settings are not finalized.
