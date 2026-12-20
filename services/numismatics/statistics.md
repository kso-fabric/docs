# Statistics

The service calculates statistics in PostgreSQL over the matching coin records before pagination. Summary and grouped endpoints use the identical filter predicates as the list and CSV export. Without filters they describe the full collection.

| Statistic | Definition |
|---|---|
| recordCount | COUNT(*) including zero-quantity reference rows |
| coinCount | COALESCE(SUM(quantity), 0) |
| pricedRecordCount | COUNT(purchase_price), including zero acquisition price |
| totalPurchasePrice | COALESCE(SUM(purchase_price), 0), in CZK |
| rulerCount | Count of distinct referenced ruler IDs |
| mintCount | Count of distinct non-null mint labels |
| coinPhotoCount | Number of matching records with a photo reference |
| rulerPortraitCount | Number of distinct referenced rulers with a portrait |
| mintMarkPhotoCount | Number of matching records with a mint mark image |

The grouped material, issuer and mint responses expose record count, physical piece count, priced record count and total acquisition price per group. Issuer groups are keyed by ruler UUID and include periodId/name (same name in different periods remains separate). Material and mint labels use case-insensitive filter matching; grouping retains actual stored labels. Unknown mints form the null group.

Issuer average price = total known record price / priced record count. Return null if no price is known. Mint share = group quantity / total matching quantity × 100; if the denominator is zero, return zero. Percentages can be rounded for presentation; compute with decimal arithmetic and allow minor display rounding differences. Sort groups by coinCount descending then display label and UUID where applicable.

## Legacy inconsistency

The original JavaScript uses `Number(quantity) || 1` in some aggregations, counts rows rather than pieces in another metal view and sums acquisition price without multiplying by quantity. The revised contract treats quantity zero as zero and counts records separately from pieces. It assumes purchasePrice is the total acquisition cost for the record, not price per piece; obtain confirmation from the collector before implementation. This is acquisition cost, not current appraised or market value.

Acceptance example (synthetic): holdings A quantity 2, price 100; B quantity 1, price null; C quantity 0, price null; D quantity 1, price 0. Results: 4 records, 4 pieces, 2 priced records, total 100 CZK, average known record price 50 CZK.
