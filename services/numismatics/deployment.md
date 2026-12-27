# Configuration and deployment

- Backend: Java 25, Spring Boot, PostgreSQL, Spring Data JPA (Hibernate), Liquibase, Maven.
- Frontend: Vue/Vite; generated OpenAPI clients.
- Deployment: Docker Compose, Fabric CI, lib-service-info.
- Exact dependency versions, sizing, hostnames: implementation decisions.

## Topology

- Backend + DB on private Raspberry Pi network.
- Existing Oracle gateway / WireGuard; HTTPS frontend.
- Gateway routes: /numismatics-api/v1 for Numismatics and authenticated /storage-api/v1/files/{id}/content for direct media reads. No separate public backend port.
- No public DB or unrestricted Storage management endpoints. Configure a separate browser-facing Storage base URL; keep internal Storage credentials server-side.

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
| NUMISMATICS_MAX_BACKUP_BYTES | Configurable ZIP upload limit; proposed initial 256 MiB, review disk/proxy limits |

- Bounded streaming/staging, with separate limits on ZIP entry count, individual files and total expanded bytes; no full-archive heap buffering.
- Enforce gateway/backend limits; validate archive paths, expanded file sizes, entry counts, integrity and manifest metadata. Image dimensions and supported image MIME types apply to image uploads, not native ZIP backup/restore.
- Secrets outside committed .env files; least-privilege DB role and narrowly scoped Storage access.
- Provision the Numismatics root directory in Storage before startup.
- Startup validates the configured root UUID through the Storage Directory API; absent directory, invalid credentials or unavailable Storage prevent startup.
- Create dedicated directories for coins and rulers lazily under that root; persist their UUIDs in `storage_directory_id` on each owning entity.

## Security

- MVP: HTTP Basic over HTTPS; backend auth on every endpoint, including statistics, image writes and exports. Direct image reads must be authenticated and authorized at the Storage/gateway boundary.
- Do not trust UI checks or unauthenticated forwarding headers.
- Secure auth forwarding; private routing; prevent direct bypass.
- Coordinate gateway Basic auth; avoid two incompatible Authorization headers.
- Prefer same-origin browser routes; configure strict CORS if Storage uses another origin. Do not embed service-account credentials in frontend config. Protect mutations against CSRF, including cached Basic credentials.
- No logging request bodies, authorization headers, private provenance or prices.
- Safe image serving; no SVG/executables or unauthenticated image access. Browser Storage access is read-only for managed collection media; mutations remain in Numismatics.
- If Storage lacks resource auth: restrict the authenticated gateway's media route to the dedicated collection namespace using a verified access boundary; do not expose unrestricted file-ID downloads. Direct browser media serving must wait until that boundary exists.
- AS/JWT, service permissions, possible distinct users: later migration; version API security scheme accordingly.

## Operations

- Service Info + liveness/readiness; fail-fast Storage root check during startup, independent metadata operations once running; separate private Storage health check.
- Coordinate DB and Storage backups; private off-host copy; test logical and operational restores.
- Monitor request failures, DB health, Storage disk use and backup age; no record content logs.
- Manual orphan cleanup in the owned namespace only; automatic cleanup/reconciliation deferred.
