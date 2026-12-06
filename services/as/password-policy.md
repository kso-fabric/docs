# Password policy

## Validation

- Minimum 8, maximum 128 characters; configurable.
- Require lowercase, uppercase, digit and special character; configurable categories.
- Unicode and spaces allowed; never normalize or trim passwords.
- Reject common and compromised passwords using a local blocklist.
- No periodic mandatory password change.
- Verify current password for self-service change.
- Exact Unicode character classification and blocklist source to finalize during implementation.

## Storage

- Argon2id: 64 MiB memory, 3 iterations, parallelism 1, random 16-byte salt, 32-byte hash.
- Spring Security DelegatingPasswordEncoder; upgrade outdated hashes after successful authentication.
- Store encoded hashes only; never expose or log credential values.
- Benchmark on Raspberry Pi and bound concurrent hashing operations.

## Brute-force protection

- Maximum 5 failed attempts per account and 30 per IP within 15 minutes; temporarily reject further attempts.
- Persist counters in PostgreSQL; no permanent account lockout.
- Generic authentication failure for unknown account or incorrect password; avoid account enumeration.
- Apply limits atomically and derive client IP only from trusted proxy configuration.
- Account-based throttling can be abused to temporarily deny access to another user.
- Counter/window implementation and cleanup to finalize.
- See [token lifecycle](processes/token-lifecycle.md) for password change/reset revocation.

## Related concepts

- [Password hashing](../../concepts/as/password-hashing.md)
