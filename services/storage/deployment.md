# Configuration and deployment

## Runtime

- Storage server and PostgreSQL run as separate containers.
- Persistent volumes: PostgreSQL data and binary storage root.
- A separate, writable temporary directory is required for directory ZIP preparation and cleanup. It must not be inside the binary storage root, because integrity checks traverse that root.
- Configure database and Liquibase credentials separately.
- Production heap target: 512 MiB (deployment setting).

## Storage configuration

Storage settings are bound through `StorageProperties` under `cz.kso.fabric.storage`.

| Property | Default | Description |
| --- | --- | --- |
| `disc-root` | Deployment-specific | Root of the managed binary files. |
| `temp-disc-root` | None | Dedicated directory for temporary ZIP archives. Configure and create it before starting Storage. |
| `temp-retention` | `24h` | Minimum age since last modification before a temporary file is eligible for scheduled deletion. |
| `temp-cleanup-cron` | `0 0 6 * * *` | Spring cron expression scheduling cleanup every day at 06:00. |
| `integrity-batch-size` | `100` | Batch size for integrity checks. |

Example configuration (paths are illustrative container paths):

```yaml
cz:
  kso:
    fabric:
      storage:
        disc-root: /data/storage
        temp-disc-root: /data/temp
        temp-retention: 24h
        temp-cleanup-cron: "0 0 6 * * *"
        integrity-batch-size: 100
```

- Mount or create both directories and grant the Storage process read/write access. Place the temporary directory on a filesystem with enough free space for concurrent ZIP downloads.
- Reserve the temporary directory for disposable Storage files only: the scheduled task can remove any expired regular file in that directory, not just files with a `.tmp` suffix.
- The scheduler uses the application's default time zone because no explicit zone is configured. Configure the container/JVM time zone if 06:00 local time is required.
- See [Temporary File Cleanup](processes/temporary-file-cleanup.md) for retention semantics and failure handling.

## Deployment checks

- Verify persistent disk is mounted before starting containers.
- Verify the temporary directory exists, is writable, and is outside the managed binary root.
- Back up database and binary content before migrations.
- Verify API, upload, file and directory ZIP download (both naming modes) and integrity after deployment. Confirm gateway streaming/timeouts and archive limits on the target environment.
- Verify that completed downloads remove temporary ZIPs; check scheduled cleanup with an expired test file and confirm fresh files remain unchanged.
- Keep database and unauthenticated backend off the public Internet.

Exact environment values and proxy configuration belong to deployment-specific documentation; not verified here.
