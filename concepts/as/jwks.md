# JSON Web Key Set (JWKS)

## Purpose

- Publish public verification keys in a machine-readable format.
- Allow resource servers to validate signed JWTs locally and support key rotation.

## Terminology

| Field | Meaning |
|---|---|
| `keys` | Array of JSON Web Keys |
| `kty` | Key type (e.g. RSA or EC) |
| `kid` | Key identifier |
| `use` | Intended use (e.g. sig) |
| `alg` | Intended algorithm, when present |
| `n`, `e` | RSA public modulus and exponent |

## Example

Illustrative only; modulus is a placeholder, not a usable key.

```json
{"keys":[{"kty":"RSA","kid":"key-001","use":"sig","alg":"RS256","n":"...","e":"AQAB"}]}
```

## Process flow

1. Issuer publishes public keys at its configured `jwks_uri`.
2. Resource server retrieves and caches the set from the trusted issuer.
3. Resource server selects a compatible trusted key using JWT header `kid`.
4. Verify signature and validate token claims before authorizing any operation.
5. On unknown `kid`, refresh the set with bounded retries and rate limiting; reject if no valid key is available.

## Security properties

- Never publish private key parameters or symmetric signing secrets.
- Do not trust arbitrary key URLs supplied by untrusted JWT headers.
- Enforce an algorithm allowlist independently of token headers.
- A valid signature does not establish audience, issuer, expiry or permissions by itself.
- Publish replacement public keys before activation; retain old keys while their tokens remain valid.
- Cached keys complicate emergency revocation.

## Fabric implementation

- See [JWT policy](../../services/as/jwt.md), [protocol endpoints](../../services/as/oauth2-endpoints.md), [key rotation](../common/key-rotation.md) and [TPM](../common/tpm.md).

## References

- [RFC 7517 — JSON Web Key](https://www.rfc-editor.org/rfc/rfc7517)
- [RFC 8725 — JWT Best Current Practices](https://www.rfc-editor.org/rfc/rfc8725)
