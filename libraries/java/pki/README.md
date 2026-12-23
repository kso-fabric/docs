---
name: PKI Library
description: Service key and CSR generation
icon: key
order: 20
package:
  status: unreleased
---

# PKI Library

![Status: Unreleased](https://img.shields.io/badge/Status-Unreleased-64748b?style=flat)

- Shared library for generating service key pairs and PKCS#10 CSRs locally.
- Private keys never sent to CA; only CSR is transferred for signing.
- Include service UUID SAN for client certificates; DNS SAN for server certificates.
- Proposed repository: `kso-fabric/lib-pki`.
- Proposed implementation: Java 25, JCA and Bouncy Castle; no custom cryptography.
- Proposed additional scope: certificate import, keystore/truststore handling and expiry checks.
- Verify returned certificate matches generated key and intended identity before use.
- Manual CSR/certificate transfer in MVP; automated provisioning later.
- See [Fabric CA](../../../infrastructure/ca/README.md).

## Related concepts

- [Public Key Infrastructure](../../../concepts/common/pki.md)
- [Certificate Signing Request](../../../concepts/common/csr.md)
- [X.509 certificates](../../../concepts/common/x509.md)
