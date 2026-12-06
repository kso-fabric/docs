# JWT access tokens

- Issuer: `https://as.kso-fabric.cz`.
- Access token lifetime: 15 minutes (configurable).
- RS256, RSA 3072 preferred; verify TPM support before finalizing key size/algorithm.
- Header: `alg`, `typ: at+jwt`, unique `kid`.
- Public keys distributed through JWKS; private keys never published.

## Claims

| Claim | Meaning |
|---|---|
| iss | `AS` issuer |
| sub | User UUID |
| aud | Intended resource services |
| iat / exp | Issue and expiration timestamps |
| jti | Unique token identifier |
| client_id | OAuth2 client identifier |
| services | Service UUID to signed int32 permission mask |

- Allowed audiences configured per OAuth2 client; one or multiple services.
- Audience is independent of user grants and SSO session.
- Include only grants for services in the token audience; missing grants evaluate to zero.
- No username, email or resource-level permissions.
- Reload current account status and grants on issuance and refresh.
- Audience identifiers must map unambiguously to stable service UUIDs; exact representation to finalize during implementation.

## Validation

- Validate allowed algorithm, access-token type, key identifier, signature, issuer, audience, required claims and expiration; validate nbf if present.
- Cache JWKS locally; refresh on unknown key with bounded retry/rate limiting.
- Evaluate permissions only after validation; see [authorization](authorization.md).
- Existing JWTs normally remain valid until expiry; no per-request blacklist.

## Signing keys and rotation

| Setting | Default |
|---|---|
| Rotation interval | 30 days |
| Prepublication | 24 hours |
| Retention after deactivation | 24 hours |
| Rotation check | 1 hour and startup |

- Intervals configurable; retention must cover maximum issued token lifetime and clock tolerance.
- Exactly one active signing key; pending and retiring public keys are published in JWKS.
- Generate pending key, publish, activate after prepublication, retire previous key, remove after retention.
- Persist lifecycle metadata in PostgreSQL; rotation must survive restart and be idempotent.
- Manual emergency rotation; compromised-key removal must account for cached JWKS.
- Production target: non-exportable TPM 2.0 signing keys on Raspberry Pi; signing occurs in hardware.
- Development alternative: PKCS#12. Abstract signing/key operations from storage provider.
- TPM hardware, supported algorithm, JCA/PKCS#11 integration and recovery procedure require verification. Never silently fall back to software in production.
- TPM failure may require new keys and reauthorization; TPM does not prevent misuse by a compromised `AS`.

## Related concepts

- [JSON Web Token and JWKS](../../concepts/as/jwt.md)
- [Signing key rotation](../../concepts/common/key-rotation.md)
- [Trusted Platform Module](../../concepts/common/tpm.md)
