# Period and ruler management

## Create

- Period: no dummy ruler/coin; defaultRuler starts null.
- Ruler: one global identity; assign zero or more period UUIDs through its API.
- Create period and ruler membership before assigning defaultRuler by period PATCH.
- GUI workflow may create coin separately; report partial success.

## Update

- Ruler PATCH replaces its complete periodIds set only when supplied (may be empty, never null); use set difference and do not delete/reinsert unchanged memberships.
- Period and ruler PATCH: require at least one editable property, retain omitted values, clear nullable values on explicit null; null required domain values return 400.
- Shared ruler history/portrait changes affect every linked period and coin.
- Period defaults: ruler, nominal, mint, metal are suggestions; existing coins unchanged.
- A default ruler requires explicit period_ruler membership. Unknown UUID → 404; missing membership → 409. Omitted defaultRuler retains the selection; null clears it.
- Coin periodIds/rulerIds assignments are edited independently in the Coin API; do not infer memberships.

## Delete / unlink

- Coin links prevent deletion of a referenced period or ruler.
- Period deletion also requires removing its ruler memberships first.
- Ruler deletion removes its period memberships if no coins/defaults reference it.
- After checking deletion eligibility, delete the ruler's dedicated Storage directory recursively (or the portrait file if no directory is referenced); treat confirmed absence as success.
- Retain the ruler and its references if Storage deletion fails for another reason.
- Clear/change defaultRuler before removing its membership or deleting that ruler.
- Return 409 on conflicts; never silently detach coins.
