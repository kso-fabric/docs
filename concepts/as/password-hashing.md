# Password hashing

## Purpose

- Verify passwords without storing reversible plaintext.

## Terminology

- `salt`: unique random value; `hash`: derived verifier; `memory cost`: RAM required per calculation; `Argon2id`: memory-hard password hashing algorithm.

## Principle

- Store algorithm, parameters, salt and derived hash. Recompute using submitted password and stored parameters; compare securely. Salts are not secrets.

## Process flow / example

- Register → random salt → derive hash → store encoded verifier; login → derive again → compare → optionally upgrade parameters.

## Security properties

- Hashing is not encryption. Slow memory-hard hashing raises offline guessing cost; rate limits and concurrency bounds protect online login.

## Fabric implementation

- [Password policy](../../services/as/password-policy.md).

## References

- [Specification or reference](https://www.rfc-editor.org/rfc/rfc9106)
