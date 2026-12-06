# Trusted Platform Module

## Purpose

- Protect cryptographic keys using hardware-backed operations.

## Terminology

- `TPM 2.0`: hardware security interface; `non-exportable key`: private material not available in plaintext to application; `PKCS#11`: cryptographic token API.

## Principle

- Generate a signing key inside TPM and request signatures through a provider. Export the public key for verification; retain provider handles and metadata.

## Process flow / example

- Application → JCA/provider → TPM signs digest or message as supported → signature returned → verifier uses public key.

## Security properties

- TPM does not stop authorized but compromised software from requesting signatures. Hardware failure and key recovery require a plan; verify algorithms and throughput.

## Fabric implementation

- [JWT policy](../../services/as/jwt.md); production Raspberry Pi integration is not yet verified.

## References

- [Specification or reference](https://trustedcomputinggroup.org/resource/tpm-library-specification/)
