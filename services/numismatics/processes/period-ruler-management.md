# Period and ruler management

## Create

- Period: no dummy ruler/coin; defaultRuler starts null.
- Ruler: one global identity; assign zero or more period UUIDs through its API.
- Create period and ruler membership before assigning defaultRuler by period PUT.
- GUI workflow may create coin separately; report partial success.

## Update

- Ruler PUT replaces its complete periodIds set atomically via set difference; do not delete/reinsert unchanged memberships.
- Shared ruler history/portrait changes affect every linked period and coin; retain per-coin overrides.
- Period defaults: ruler, nominal, mint, metal are suggestions; existing coins unchanged.
- A default ruler requires explicit period_ruler membership. Unknown UUID → 404; missing membership → 409.
- Coin period/ruler assignments are edited independently in the Coin API; do not infer memberships.

## Delete / unlink

- Coin links prevent deletion of a referenced period or ruler.
- Period deletion also requires removing its ruler memberships first.
- Ruler deletion removes its period memberships if no coins/defaults reference it.
- Clear/change defaultRuler before removing its membership or deleting that ruler.
- Return 409 on conflicts; never silently detach coins.
