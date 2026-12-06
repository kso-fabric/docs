# Mutual TLS

## Purpose

- Authenticate both ends of a TLS connection.

## Terminology

- `TLS`: encrypted authenticated transport; `truststore`: trusted CA certificates; `keystore`: private key and certificate chain; `SAN`: subject alternative name.

## Principle

- Ordinary TLS authenticates the server; mTLS additionally requests a client certificate and proof of private-key possession. Certificate identity is mapped to application identity.

## Process flow / example

- Client connects → verifies server certificate and hostname → server verifies client chain and proof → application maps SAN to service identity.

## Security properties

- A valid certificate is not an authorization grant. Verify usage, revocation and identity; do not trust arbitrary forwarded certificate headers.

## Fabric implementation

- [AS mTLS policy](../../services/as/mtls.md); [PKI](pki.md).

## References

- [Specification or reference](https://www.rfc-editor.org/rfc/rfc8446)
