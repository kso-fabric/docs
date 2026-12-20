# Configuration and deployment

Proposed stack: Java 25, Spring Boot, PostgreSQL, jOOQ, Liquibase, Maven, generated OpenAPI clients, Vue/Vite, Docker Compose, Fabric CI and lib-service-info. Exact versions, resource sizing and hostnames belong to implementation planning, not the API contract.

## Topology

Deploy backend and database on the private Raspberry Pi network behind the existing Oracle gateway/WireGuard architecture. The frontend is served over HTTPS. The gateway may rewrite the public route /numismatics-api/v1 to the backend /api/v1; do not require a separate Internet-facing backend port. The database and Storage management endpoints are never exposed directly for this application.

## Proposed settings

| Setting | Purpose |
|---|---|
| NUMISMATICS_DB_URL / USER / PASSWORD | Private PostgreSQL database and least-privilege credentials |
| NUMISMATICS_AUTH_USERNAME / PASSWORD_HASH | Backend-authenticated MVP account; hash stored as secret |
| NUMISMATICS_STORAGE_BASE_URL | Internal Storage API root |
| NUMISMATICS_STORAGE_ROOT_ID | Dedicated private Storage directory UUID |
| NUMISMATICS_STORAGE_CREDENTIALS | Secret for machine-to-machine access as supported by deployed Storage |
| NUMISMATICS_MAX_IMAGE_BYTES | Configurable per-image limit; proposed initial 10 MiB |
| NUMISMATICS_MAX_BACKUP_BYTES | Configurable JSON transfer limit; proposed initial 256 MiB, review RPi memory and proxy limits |

Use bounded streaming or staged temporary files for exports/imports; do not load arbitrarily large Base64 payloads at once. Enforce limits at gateway and backend; validate actual decoded image dimensions against decompression bombs, content type and bytes. Use secret management, not committed .env passwords. The backend must use its own least-privilege database role and narrowly scoped Storage access where supported.

## Security

The MVP contract advertises Basic authentication over HTTPS. Backend enforces credentials on every endpoint, including statistics, images and export. It must not infer authorization merely from a browser UI or unauthenticated forwarding header. The gateway forwards the required authentication securely; isolated internal routing prevents bypass. If the gateway has its own Basic authentication, coordinate credentials/forwarding rather than require two incompatible Authorization headers.

For browser requests, enforce same-origin use, CSRF defenses on state changes (including Basic authentication that may be cached by the browser), strict CORS and safe response headers. Do not log request bodies, authorization headers, personal provenance or acquisition prices. Use safe image serving without SVG or executable content; no public Storage URLs. For existing Storage without resource-level authorization, isolate its dedicated managed namespace, network and credentials; do not publish the collection until access boundaries are verified.

AS integration (JWT validation, service permissions, possible distinct users) is a later contract/security migration after AS is available. If Basic auth changes, update the versioned specification to accurately describe the deployed security scheme.

## Operations

- Use standard Service Info and app liveness/readiness; metadata readiness must not fail merely because image access is down. Check Storage separately and expose health information only on authorized management routes.
- DB backups and Storage binary/backing database backups must be coordinated; a private copy outside the host protects against disk loss. Test both logical JSON restore and coordinated operational restore.
- Monitor request failures, DB health, image cleanup backlog, disk usage and backup age without logging record content.
- Implement periodic cleanup/reconciliation restricted to the service-owned namespace.
