# Certificate Revocation List

## Purpose

- Reject certificates revoked before their natural expiry.

## Terminology

- `CRL`: signed list of revoked serial numbers; `thisUpdate`: issuance time; `nextUpdate`: expected next publication.

## Principle

- A CA publishes a signed CRL. Verifiers check issuer, signature, freshness and whether the certificate serial is listed.

## Process flow / example

- Revoke certificate → publish new CRL → distribute → verifier rejects revoked certificate.

## Security properties

- Stale CRLs can miss revocation. Existing TLS connections may require separate termination or revalidation. Define behavior when CRL is unavailable.

## Fabric implementation

- [Fabric CA](../../infrastructure/ca/README.md); [AS mTLS policy](../../services/as/mtls.md).

## References

- [Specification or reference](https://www.rfc-editor.org/rfc/rfc5280)
