# Temporary File Cleanup

## Purpose

- Remove temporary files that remain after an interrupted request, failed deletion or unexpected Storage server shutdown.
- Keep temporary archives separate from the managed binary files under `discRoot`.
- Introduced in Storage server 0.3.1.

## Scheduled task

- Component: `TemporaryFileCleanupTask`.
- Spring scheduling is enabled by `@EnableScheduling` on `StorageApplication`.
- Task method: `cleanup()`.
- Default schedule: every day at 06:00 using `0 0 6 * * *`.
- Default retention: 24 hours since the file's last modification.
- Both values are configurable through `cz.kso.fabric.storage.temp-cleanup-cron` and `cz.kso.fabric.storage.temp-retention`; the target directory is configured with `cz.kso.fabric.storage.temp-disc-root`.
- The cron uses the scheduler's default time zone. See [Configuration and deployment](../deployment.md).

## Process

1. Calculate the expiration threshold as the current instant minus the configured retention.
2. Enumerate direct children of the temporary directory.
3. Skip entries that are not regular files. Do not recurse into subdirectories.
4. Read the file's last modification time.
5. Attempt to delete the file if its last modification time is strictly earlier than the threshold.
6. Log successful deletion or per-file I/O failures. Continue with the remaining files when an individual file operation fails.

```mermaid
flowchart TD
    Start[Scheduled cleanup] --> Threshold[Calculate expiration threshold]
    Threshold --> List[List temporary directory]
    List --> Next{More files?}
    Next -->|No| Done[Finish]
    Next -->|Yes| Regular{Regular file?}
    Regular -->|No| Next
    Regular -->|Yes| Expired{Older than retention?}
    Expired -->|No| Next
    Expired -->|Yes| Delete[Attempt deletion]
    Delete --> Next
```

## Retention semantics

- A normal directory download attempts to remove its temporary ZIP immediately upon request completion; it does not wait for scheduled cleanup.
- The scheduled task is a safety net, not the primary deletion mechanism.
- Retention determines eligibility for deletion, not a maximum guaranteed lifetime. With 24-hour retention and a daily schedule, a leftover file can remain for roughly 24 to 48 hours after its last modification, or longer if a run is missed or deletion fails.
- The cleanup is destructive for expired regular files in the configured directory regardless of filename or extension. Never place managed files or valuable data there.
- The current implementation does not track active downloads during scheduled cleanup. Configure retention with sufficient headroom for archive preparation and transmission. An active-file exclusion mechanism would be needed if downloads can exceed the retention window.

## Error handling

- An inability to list the temporary directory fails the scheduled execution; the root must exist and be readable/writable.
- Individual deletion or last-modified lookup failures are logged and do not stop the remaining cleanup.
- A file that could not be removed can be retried on a later run.

## Acceptance

- Expired regular files are deleted; fresh files and subdirectories are preserved.
- Custom retention and cron values are respected.
- An empty directory does not cause an error.
- Normal download completion and preparation errors attempt immediate cleanup.
- A leftover archive from an unclean shutdown is removed after becoming eligible for scheduled cleanup.
