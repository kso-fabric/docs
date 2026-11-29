# Known limitations

- Authorization is not implemented in the inspected service methods.
- Database and file system do not share an atomic transaction.
- Upload DB failure or delete I/O failure may leave orphan files.
- Content replacement compensation is not crash recovery.
- Recursive deletion is not atomic; partial failure may leave stale sizes.
- No explicit locking for concurrent subtree moves or content replacement.
- Space checks are advisory; unknown-length uploads skip precheck.
- Integrity checks detect presence and size differences, not content corruption or directory-size inconsistencies.
- Integrity checks do not repair data and may observe active operations.

## Verification scope

- Process flows based on FileService, DirectoryService, ItemService, StorageService and FileController read from repository main.
- API paths other than the controller methods, schema details, deployment settings and converter implementation were not independently rechecked in this pass; review against current OpenAPI and configuration before committing.
