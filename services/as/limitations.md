# Known limitations

- Design only; implementation and tests have not been verified.
- Existing JWTs may remain valid until expiry after account or grant changes.
- No distributed transaction between `AS` and resource-owning services.
- Single `AS` instance; no offline authorization or permission caching in MVP.
- No pagination in current API contract.
- Account-based throttling can temporarily deny legitimate login.
- Strict refresh reuse detection can require reauthorization after lost responses.
- TPM failure may invalidate existing signing keys; cached JWKS complicates emergency revocation.

## Open decisions and implementation verification

- Confirm SPA/client provisioning and SSO timeout proposals; login UI, exact audience identifier representation.
- TPM hardware, algorithm/key size, signing integration and recovery.
- Public-client refresh issuance, reuse detection, session invalidation and persistence integration.
- mTLS listener configuration, CRL distribution/freshness and certificate renewal deployment.
- Bootstrap marker, password classification/blocklist, throttling implementation and Argon2 benchmark.
- Confirm live management authorization proposal; prevent indirect escalation via reactivation and concurrent mutations.
- `AS` unavailability: proposed fail-closed 503 for required resource checks; confirmation pending.
- Orphan resource grant cleanup, service deactivation, bulk service-grant listing and physical schema.
- Service-to-service delegation for background jobs.

## Outside MVP scope

- OAuth2 client and session management API.
- Key-based user authentication (`PUBLIC_KEY` or `CERTIFICATE`) for automation, planned before PAT; exact protocol TBD. Credentials authenticate the user and initially inherit current user permissions; use dedicated least-privilege accounts for scripts.
- Prefer standardized proof-of-possession mechanisms; OAuth2 client authentication alone does not establish user identity.
- Individual credential revocation and token/session invalidation policy TBD.
- Proposed MFA (TOTP/WebAuthn).
- Future online [Fabric CA](../../infrastructure/ca/README.md) with user certificate enrollment and AS credential registration.
- Personal Access Tokens (PAT): restricted audiences and service-level permissions, expiry and individual revocation. Proposed effective permissions intersect owner grants with token restrictions after `ADMIN` expansion; validation mechanism TBD.
- Automated certificate enrollment through Deployment Manager.
- Distributed `AS` architecture (`AS` Slave).
- Dedicated audit API.

## External dependencies

- [Service Info](../../libraries/java/service-info/README.md).
- [Fabric CA](../../infrastructure/ca/README.md) and [PKI Library](../../libraries/java/pki/README.md).

## Verification scope

- Management interfaces based on OpenAPI 0.1.0; published contract unchanged.
- Review remaining open decisions before implementing affected security behavior.
