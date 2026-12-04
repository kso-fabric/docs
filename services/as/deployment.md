# Configuration and deployment

## Runtime

- Planned: AS Master and PostgreSQL in separate containers on Fabric RPi.
- Oracle Cloud Nginx gateway and WireGuard tunnel; RPi reverse proxy.
- Configure application and Liquibase database credentials separately.
- Persist database and JWT signing keys; keep private keys outside source control.
- Configure stable public issuer URI and trusted proxy headers.
- Service certificate trust and identity mapping: TBD; do not trust arbitrary forwarded certificate headers.
- Bootstrap first administrator and AS service identity through controlled database initialization.

## Deployment checks

- Verify persistent volumes and database migrations.
- Verify issuer discovery, JWKS and token signature validation.
- Verify login, refresh, account disable and namespace isolation according to finalized policies.
- Verify backups and restoration of database and signing keys.
- Keep database and internal management interfaces off the public Internet where possible.

Exact environment values, proxy routing, certificate termination and heap settings are not finalized.
