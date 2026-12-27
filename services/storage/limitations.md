# Known limitations

- Authorization is not implemented in the inspected service methods. Directory ZIP download must authorize the entire subtree; direct Numismatics browser file reads require a verified resource access boundary before exposure.
- Database and file system do not share an atomic transaction.
- Upload DB failure or delete I/O failure may leave orphan files.
- Content replacement compensation is not crash recovery.
- Recursive deletion is not atomic; partial failure may leave stale sizes.
- No explicit locking for concurrent subtree moves or content replacement; a directory download is not guaranteed to represent an atomic snapshot. Mutation coordination or detection remains future work.
- Space checks are advisory; unknown-length uploads skip precheck.
- Integrity checks detect presence and size differences, not content corruption or directory-size inconsistencies.
- Integrity checks do not repair data and may observe active operations.

- Directory ZIP download prepares the full compressed archive on disk before sending it; the client waits for preparation, and sufficient temporary disk space is required for concurrent requests.
- Scheduled cleanup is a fallback, not an exact retention guarantee. It also does not exclude active temporary files whose last modification predates the retention threshold.
- No Storage metadata manifest or directory restore endpoint is included.

## Verification scope

- Process flows based on FileService, DirectoryService, ItemService, StorageService and FileController. Directory download and temporary cleanup configuration were rechecked against the Storage 0.3.1 server on main.
- API paths other than the controller methods, schema details, deployment settings and converter implementation were not independently rechecked in this pass; review against current OpenAPI and configuration before committing.
