# Known limitations

- Authorization is not implemented in the inspected service methods. Directory ZIP download must authorize the entire subtree; direct Numismatics browser file reads require a verified resource access boundary before exposure.
- Database and file system do not share an atomic transaction.
- Upload DB failure or delete I/O failure may leave orphan files.
- Content replacement compensation is not crash recovery.
- Recursive deletion is not atomic; partial failure may leave stale sizes.
- No explicit locking for concurrent subtree moves or content replacement in the inspected implementation; the new directory download needs mutation coordination or detection and an aborted stream on inconsistency.
- Space checks are advisory; unknown-length uploads skip precheck.
- Integrity checks detect presence and size differences, not content corruption or directory-size inconsistencies.
- Integrity checks do not repair data and may observe active operations.

- ZIP directory download is a new API design; verify both logical-name and UUID-name modes. No Storage metadata manifest or directory restore endpoint is included.

## Verification scope

- Process flows based on FileService, DirectoryService, ItemService, StorageService and FileController read from repository main.
- API paths other than the controller methods, schema details, deployment settings and converter implementation were not independently rechecked in this pass; review against current OpenAPI and configuration before committing.
