# Public Key Infrastructure

## Purpose

- Establish trust in public keys through certificates.

## Terminology

- `CA`: certificate authority; `root`: trust anchor; `intermediate`: delegated CA; `leaf`: end-entity certificate.

## Principle

- A CA signs a certificate binding a public key to an identity. A verifier builds a chain to a trusted root and checks certificate constraints.

## Process flow / example

- Generate key → submit CSR → CA verifies identity → issue certificate → distribute trust anchor → validate chain.

## Security properties

- Protect CA private keys; never distribute them to services. Trust is limited by certificate usage, validity and revocation.

## Fabric implementation

- [Fabric CA](../../infrastructure/ca/README.md); [PKI library](../../libraries/java/pki/README.md).

## References

- [Specification or reference](https://www.rfc-editor.org/rfc/rfc5280)
