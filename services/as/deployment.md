# Configuration and deployment

## Runtime

- Planned: `AS` Master and PostgreSQL in separate containers on Fabric RPi.
- Oracle Cloud Nginx gateway and WireGuard tunnel; RPi reverse proxy.
- Nginx handles routing and TLS; no JWT parsing or authorization in the gateway.
- Configure application and Liquibase database credentials separately.
- Persist database and signing-key metadata; production signing keys in TPM, development PKCS#12. Keep secrets outside source control.
- Configure stable public issuer URI and trusted proxy headers.
- See [mTLS](mtls.md) for service identity and [bootstrap](processes/bootstrap.md) for initialization.

## Deployment checks

- Verify persistent volumes and database migrations.
- Verify issuer discovery, JWKS and token signature validation.
- Verify login, refresh, account disable and namespace isolation according to finalized policies.
- Verify database restoration and TPM key recovery/replacement procedure; non-exportable keys cannot be restored from ordinary backups.
- Keep database and internal management interfaces off the public Internet where possible.

- Public OAuth2/Management traffic through Nginx; internal service API uses direct container mTLS on separate listener, not exposed publicly.
- Provision Fabric CA trust and current CRL; see [CA](../../infrastructure/ca/README.md).
- Exact environment values, listener implementation, proxy routing and heap settings remain to verify.
