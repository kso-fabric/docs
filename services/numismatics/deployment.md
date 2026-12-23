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
| `cz.kso.fabric.storage.base-path` | Internal Storage API root |
| `cz.kso.fabric.storage.username` / `password` | Optional machine-to-machine Basic Auth credentials; HTTPS required |
| `cz.kso.fabric.storage.ssl-bundle` | Optional Storage client TLS configuration |
| `cz.kso.fabric.numismatics.storage.directory-id` | Required existing dedicated Storage root directory UUID |
| NUMISMATICS_MAX_IMAGE_BYTES | Configurable per-image limit; proposed initial 10 MiB |
| NUMISMATICS_MAX_BACKUP_BYTES | Configurable JSON transfer limit; proposed initial 256 MiB, review RPi memory and proxy limits |

- Bounded streaming/staging; no unbounded Base64 buffering.
- Enforce gateway/backend limits; validate decoded image dimensions, content type and bytes.
- Secrets outside committed .env files; least-privilege DB role and narrowly scoped Storage access.
- Provision the Numismatics root directory in Storage before startup.
- Startup validates the configured root UUID through the Storage Directory API; absent directory, invalid credentials or unavailable Storage prevent startup.
- Create dedicated directories for coins and rulers lazily under that root; persist their UUIDs in `storage_directory_id` on each owning entity.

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

- Service Info + liveness/readiness; fail-fast Storage root check during startup, independent metadata operations once running; separate private Storage health check.
- Coordinate DB and Storage backups; private off-host copy; test logical and operational restores.
- Monitor request failures, DB health, Storage disk use and backup age; no record content logs.
- Manual orphan cleanup in the owned namespace only; automatic cleanup/reconciliation deferred.
