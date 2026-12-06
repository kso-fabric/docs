---
name: Fabric CA
description: Internal certificate authority
icon: shield
order: 40
---

# Fabric CA

- Separate infrastructure component; repository `kso-fabric/ca`.
- Bash scripts and OpenSSL for initialization, issuance, renewal and revocation.
- Independent of public HTTPS certificates and JWT signing keys.
- Root certificate validity: 10 years; service certificate validity: 1 year.
- Keep CA private keys and issuance state outside Git; offline root preferred.
- Service generates private key and PKCS#10 CSR using [PKI Library](../../libraries/pki/README.md).
- Manually verify service identity and requested SAN before signing; never blindly copy CSR extensions.
- Client SAN URI: `urn:fabric:service:<service-uuid>`; server certificates contain appropriate DNS SAN and server usage.
- Manual renewal with new key; revoke via CRL; distribute current CRL and trust anchors securely.
- CA key hierarchy, exact CRL publication/freshness policy and recovery procedure to finalize.
- Automated enrollment and renewal are future Deployment Manager work.
- See [AS mTLS](../../services/as/mtls.md).

## Related concepts

- [Public Key Infrastructure](../../concepts/common/pki.md)
- [X.509 certificates](../../concepts/common/x509.md)
- [Certificate Signing Request](../../concepts/common/csr.md)
- [Certificate Revocation List](../../concepts/common/crl.md)
