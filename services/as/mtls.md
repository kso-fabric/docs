# Service authentication (mTLS)

- Resource grant endpoints use mutual TLS in OpenAPI 0.1.0.
- Derive service identity from verified credentials; reject unknown services.
- Service registration alone does not establish trusted identity.
- Never trust arbitrary forwarded certificate headers.
- CA, enrollment, certificate mapping, rotation, revocation and proxy termination: TBD.
- See [authorization](authorization.md) and [deployment](deployment.md).
