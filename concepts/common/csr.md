# Certificate Signing Request

## Purpose

- Request a certificate without transferring the private key.

## Terminology

- `PKCS#10`: CSR format; `subject`: requested identity; `extensionRequest`: requested extensions.

## Principle

- The requester generates a key pair and signs a request containing its public key and requested identity. The CA independently validates the identity and chooses certificate extensions.

## Process flow / example

- Generate key locally → sign CSR → send CSR to CA → verify returned certificate matches key → install chain.

## Security properties

- CSR signature proves possession, not entitlement to a requested identity. Never send the private key with the CSR.

## Fabric implementation

- [Fabric CA](../../infrastructure/ca/README.md); [PKI library](../../libraries/java/pki/README.md).

## References

- [Specification or reference](https://www.rfc-editor.org/rfc/rfc2986)
