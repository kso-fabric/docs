# Service authentication (mTLS)

- Resource grant endpoints require mutual TLS.
- Trust the internal [Fabric CA](../../infrastructure/ca/README.md), independent of JWT signing and public HTTPS.
- Each service generates its own private key and CSR; manual enrollment and renewal in MVP.
- Client certificate SAN URI: `urn:fabric:service:<service-uuid>`; CN is descriptive only.
- Validate certificate chain, validity, client authentication usage and revocation against current CRL.
- Reject missing, ambiguous or invalid service SAN and unknown service UUID.
- Derive namespace exclusively from verified service identity; registration alone does not establish trust.
- `AS` namespace is reserved for AS-managed grants, not generic resource endpoints.
- Internal communication directly between containers; no forwarded certificate headers.
- Separate public OAuth2/Management listener and internal mTLS listener; internal listener requires client certificate and exposes only service endpoints.
- Proposed ports: 8080 and 8443; exact Spring Boot connector configuration to verify.
- Clients verify `AS` server certificate and hostname; distribute CA trust securely.
- Certificate lifetime one year; renew with new key. CRL distribution, freshness enforcement and connection handling require implementation verification; fail closed if revocation cannot be established.
- See [deployment](deployment.md) and [authorization](authorization.md).

## Related concepts

- [Mutual TLS](../../concepts/common/mtls.md)
- [Public Key Infrastructure](../../concepts/common/pki.md)
- [X.509 certificates](../../concepts/common/x509.md)
- [Certificate Revocation List](../../concepts/common/crl.md)
