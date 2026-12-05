# Known limitations

- Design only; implementation and tests have not been verified.
- Existing JWTs may remain valid until expiry after account or grant changes.
- No distributed transaction between AS and resource-owning services.
- AS is deployed as a single instance.
- No offline authorization or permission caching.
- Operations requiring AS authorization fail with 503 if AS is unavailable.
- No pagination in the current API contract.

## Open design decisions

- OAuth2/OIDC client registration.
- Login UI and authentication flow.
- JWT claims and audiences.
- Access and refresh token lifetimes.
- Logout and token invalidation policy.
- mTLS enrollment, certificate mapping, rotation and proxy termination.
- Password policy and authentication rate limiting.
- Last administrator protection.
- Orphan resource grant cleanup.
- Service deactivation.
- Bulk service-grant listing.

## Outside MVP scope

- OAuth2 client and session management API.
- Additional credential types.
- Distributed AS architecture (AS Slave).
- Dedicated audit API.

## External dependencies

- Build information endpoint will be provided by [Service Info](../../libraries/service-info/README.md).

## Verification scope

- Documentation structure based on kso-fabric/docs/storage on main.
- Management interfaces based on published openapi/as/0.1.0/openapi.yaml in the repository.
- Process flows, persistence and authorization matrix are proposed designs, not observed implementation.
- Review all TBD items before implementation; update documentation when decisions are finalized.
