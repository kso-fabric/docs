---
name: Fabric CA
description: Internal certificate authority
icon: shield
order: 40
---

# Fabric CA

![Status: Design](https://img.shields.io/badge/Status-Design-64748b?style=flat)

- Separate infrastructure component; repository `kso-fabric/ca`.
- Bash scripts and OpenSSL for initialization, issuance, renewal and revocation.
- Independent of public HTTPS certificates and JWT signing keys.
- Root certificate validity: 10 years; service certificate validity: 1 year.
- Keep CA private keys and issuance state outside Git; offline root preferred.
- Service generates private key and PKCS#10 CSR using [PKI Library](../../libraries/java/pki/README.md).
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

## Future extension — CA Service (outside MVP)

- Proposed online issuing service with GUI and CLI; keep root CA offline and preserve independent bootstrap/recovery.
- Generate or import private keys locally; submit only signed CSRs, never private keys.
- Authenticate requester and authorize enrollment; verify CSR signature and derive identity from trusted account data, not untrusted CSR fields.
- Separate user and service certificate profiles and preferably issuing CAs; proposed user SAN URI: `urn:fabric:user:<user-uuid>`.
- User certificates must never authenticate as backend services.
- Return issued certificate to requester and optionally register it as an AS credential through a narrowly authorized integration.
- Define issuance approval, renewal, revocation, audit, credential binding and failure recovery before implementation.
- Avoid circular dependency between CA enrollment and AS service authentication.
