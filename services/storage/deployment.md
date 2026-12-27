# Configuration and deployment

## Runtime

- Storage server and PostgreSQL run as separate containers.
- Persistent volumes: PostgreSQL data and binary storage root.
- Configure database and Liquibase credentials separately.
- Configure `discRoot` and integrity batch size through StorageProperties.
- Production heap target: 512 MiB (deployment setting).

## Deployment checks

- Verify persistent disk is mounted before starting containers.
- Back up database and binary content before migrations.
- Verify API, upload, file and directory ZIP download (both naming modes) and integrity after deployment. Confirm gateway streaming/timeouts and archive limits on the target environment.
- Keep database and unauthenticated backend off the public Internet.

Exact environment values and proxy configuration belong to deployment-specific documentation; not verified here.
