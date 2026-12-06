# JSON Web Token and JWKS

## Purpose

- Represent signed claims that a recipient can verify locally.

## Terminology

- `alg`: algorithm; `kid`: key identifier; `typ`: token type; `iss`: issuer; `sub`: subject; `aud`: audience; `exp`: expiration; `jti`: token ID.

## Principle

- A compact signed JWT consists of Base64URL header, payload and signature. Encoding is not encryption. JWKS publishes public verification keys, not private keys.

## Process flow / example

- Issuer signs header and payload → recipient selects public key by kid → verifies signature and claims → evaluates permissions.

## Security properties

- A valid signature alone is insufficient: validate issuer, audience, type, algorithm and time. A stolen bearer token can be replayed until expiry.

## Fabric implementation

- See [JWKS](jwks.md) for key publication and selection.
- [JWT policy](../../services/as/jwt.md); [Key rotation](../common/key-rotation.md).

## References

- [Specification or reference](https://www.rfc-editor.org/rfc/rfc9068)
