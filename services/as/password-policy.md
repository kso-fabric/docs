# Password policy

- Store encoded password hashes only; never expose credential values.
- Passwords are never normalized or trimmed.
- Verify current password for self-service password change.
- Hash algorithm, length limits, password validation and authentication rate limiting: TBD.
- See [data model](data-model.md) and [token lifecycle](processes/token-lifecycle.md) for account changes.
