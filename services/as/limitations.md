# Known limitations

- Design only; implementation and tests have not been verified.
- Existing JWTs may remain valid until expiry after account or grant changes.
- No distributed transaction between AS and resource-owning services.
- AS is deployed as a single instance.
- No offline authorization or permission caching planned for MVP.
- No pagination in the current API contract.

## Open design decisions

- OAuth2/OIDC client registration, login UI, web SPA versus BFF and session lifetime.
- JWT claims, audiences, signing configuration and key rotation.
- Access and refresh token lifetimes, refresh family lifetime, concurrency and lost-response handling.
- Logout and token invalidation policy.
- Public-client refresh issuance, reuse detection and persistence integration require verification.
- mTLS enrollment, certificate mapping, rotation and proxy termination.
- Bootstrap mechanism and secret provisioning.
- Password policy and authentication rate limiting.
- Management authorization, privilege escalation and last administrator protection.
- AS unavailability: proposed fail-closed 503 for required resource checks; confirmation pending.
- Orphan resource grant cleanup, service deactivation and bulk service-grant listing.
- Physical database schema and OAuth2 persistence.

## Outside MVP scope

- OAuth2 client and session management API.
- Additional credential types.
- Distributed AS architecture (AS Slave).
- Dedicated audit API.

## External dependencies

- Build information endpoint will be provided by [Service Info](../../libraries/service-info/README.md).

## Verification scope

- Management interfaces based on OpenAPI 0.1.0.
- Process flows, persistence and authorization matrix are designs, not observed implementation.
- Review remaining TBD items before implementing affected security behavior.
