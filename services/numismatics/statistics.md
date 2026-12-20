# Statistics

- PostgreSQL aggregation before pagination.
- Same filters as coin list and CSV; no filters = full collection.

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

## Groups

- Material, issuer, mint: recordCount, coinCount, pricedRecordCount, totalPurchasePrice.
- Issuer key: ruler UUID + periodId/name; same name across periods remains separate.
- Material/mint: case-insensitive filter; group by stored label.
- Unknown mint: null group.
- Average price: totalPurchasePrice / pricedRecordCount; null without known price.
- Mint share: group quantity / total matching quantity × 100; zero on zero denominator.
- Decimal arithmetic; round only for display.
- Sort: coinCount DESC, display label, UUID where applicable.

## Legacy inconsistency

- Original JS mixes record/piece counts and uses `Number(quantity) || 1`.
- New calculation: preserve quantity zero; separate record and piece counts.
- Price assumption: total acquisition cost per record (not per piece or current market value); confirm with collector.
- Synthetic check: quantities [2, 1, 0, 1], prices [100, null, null, 0] → 4 records, 4 pieces, 2 priced records, total 100 CZK, average 50 CZK.
