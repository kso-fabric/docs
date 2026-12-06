# Signing key rotation

## Purpose

- Replace signing keys without interrupting validation of existing tokens.

## Terminology

- `kid`: key identifier; `pending`: published but not signing; `active`: signing; `retiring`: verification only.

## Principle

- Publish new public key before activation. Retain old public key until all legitimate old signatures expire. Persist state across restarts.

## Process flow / example

- Pending → Active → Retiring → Retired. For Fabric defaults see JWT policy.

## Security properties

- JWKS caches can delay new-key discovery and emergency revocation. Compromise is different from scheduled rotation; remove compromised trust and assess existing tokens.

## Fabric implementation

- [JWT policy](../../services/as/jwt.md); [TPM](tpm.md).

## References

- [Specification or reference](https://www.rfc-editor.org/rfc/rfc7517)
