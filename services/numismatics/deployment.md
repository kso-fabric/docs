# Configuration and deployment

- Backend: Java 25, Spring Boot, PostgreSQL, Spring Data JPA (Hibernate), Liquibase, Maven.
- Frontend: Vue/Vite; generated OpenAPI clients.
- Deployment: Docker Compose, Fabric CI, lib-service-info.
- Exact dependency versions, sizing, hostnames: implementation decisions.

## Topology

- Backend + DB on private Raspberry Pi network.
- Existing Oracle gateway / WireGuard; HTTPS frontend.
- Gateway route: /numismatics-api/v1; no separate public backend port.
- No public DB or Storage management endpoints.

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

- Bounded streaming/staging; no unbounded Base64 buffering.
- Enforce gateway/backend limits; validate decoded image dimensions, content type and bytes.
- Secrets outside committed .env files; least-privilege DB role and narrowly scoped Storage access.

## Security

- MVP: HTTP Basic over HTTPS; backend auth on every endpoint, including statistics, images, exports.
- Do not trust UI checks or unauthenticated forwarding headers.
- Secure auth forwarding; private routing; prevent direct bypass.
- Coordinate gateway Basic auth; avoid two incompatible Authorization headers.
- Same-origin browser requests; CSRF protection (also cached Basic credentials), strict CORS, safe headers.
- No logging request bodies, authorization headers, private provenance or prices.
- Safe image serving; no SVG/executables/public Storage URLs.
- If Storage lacks resource auth: isolate dedicated namespace, network and credentials; verify boundaries before publication.
- AS/JWT, service permissions, possible distinct users: later migration; version API security scheme accordingly.

## Operations

- Service Info + liveness/readiness; metadata readiness independent of Storage; separate private Storage health check.
- Coordinate DB and Storage backups; private off-host copy; test logical and operational restores.
- Monitor request failures, DB health, image cleanup backlog, disk use, backup age; no record content logs.
- Periodic cleanup/reconciliation in owned namespace only.
