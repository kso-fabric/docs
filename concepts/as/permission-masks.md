# Permission masks

## Purpose

- Represent independent permissions as bits in an integer.

## Terminology

- `bit`: position; `mask`: combined flags; `effective permissions`: permissions after implication rules.

## Principle

- Combine flags with bitwise OR; test with AND; remove with AND NOT. Signed int32 still contains 32 bits.

## Process flow / example

- ACCESS = 1, ADMIN = 2, combined = 3. `(mask & required) == required` checks all required bits. `mask & ~flag` removes a flag.

## Security properties

- Validate reserved bits; do not reuse assigned positions. ADMIN implication is application policy, not a property of bit arithmetic.

## Fabric implementation

- [Authorization](../../services/as/authorization.md).

## References

- [Specification or reference](https://docs.oracle.com/javase/tutorial/java/nutsandbolts/op3.html)
