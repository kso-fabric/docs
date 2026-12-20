# Period and ruler management

## Create

- Period: no dummy ruler/coin.
- Ruler: independent, within existing period.
- GUI workflow may create coin separately; report partial success.

## Update

- Ruler defaults: update ruler; retain coin overrides.
- Period defaults: do not modify existing coin mint/metal.
- Move coin: update periodId + rulerId atomically; target ruler belongs to target period.

## Delete / move conflicts

- Reject ruler deletion/move while referenced by coins.
- Reject period deletion while referenced by rulers/coins.
- Return 409 with meaningful error code; explicit child reassignment/deletion required.
