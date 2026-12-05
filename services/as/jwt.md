# JWT access tokens

- Signed JWT access tokens; resource services validate locally using JWKS.
- Signing algorithm, key size, header, audience selection and final lifetime: TBD.
- Persist signing keys outside source control; see [deployment](deployment.md).

## JWT claims

| Claim | Meaning |
|---|---|
| iss | AS issuer |
| sub | User UUID |
| aud | Intended token recipients; not a permission grant |
| iat / exp | Issue and expiration timestamps |
| services | Map of service UUIDs to service-level permission masks (proposed) |

- Resource-level permissions are not included in JWTs.
- Audience selection: TBD. Proposed access token lifetime: 15 minutes.
- Service-level grants are snapshots at token issuance; changes may not take effect until token expiry or refresh.
- Refresh must reload current grants and verify account status.

## Validation

- Validate signature, issuer, intended audience and time claims before trusting permissions.
- See [authorization](authorization.md) for permission evaluation.
- Key rotation policy: TBD.
