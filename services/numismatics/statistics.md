# Statistics

- PostgreSQL aggregation before pagination. Filter to a distinct set of coin UUIDs first; never sum over a Cartesian join of memberships.
- Same filters as coin list and CSV; no filters = full collection.

| Statistic | Definition |
|---|---|
| recordCount | Count of unique matching coin UUIDs, including zero-quantity reference rows |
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
- Issuer key: global ruler UUID, with ruler name.
- Each matching coin contributes once per linked ruler, even when it has multiple periods.
- Ruler groups include all rulers of matching coins (including co-rulers); group totals can overlap and must not be summed as collection totals.
- Example: one record with quantity 2, price 100 CZK, two periods and two rulers → summary 1 record, 2 pieces, 100 CZK; each ruler group shows 1 record, 2 pieces, 100 CZK.
- Material/mint: case-insensitive filter; group by stored label.
- Unknown mint: null group.
- Average price: totalPurchasePrice / pricedRecordCount; null without known price.
- Mint share: group quantity / total matching quantity × 100; zero on zero denominator.
- Decimal arithmetic; round only for display.
- Sort: coinCount DESC, display label ASC (null mint last), ruler UUID ASC where applicable.

## Pagination

- Summary (`CollectionSummaryDTO`): unpaginated; covers all matching records.
- Grouped endpoints: `MetalStatisticsListDTO`, `RulerStatisticsListDTO`, `MintStatisticsListDTO`.
- Standard list envelope: items, total, page, limit, totalPages.
- page: zero-based, default 0; limit: default 100, range 1–1000.
- Apply filters and aggregation before sorting and paginating groups.
- total counts matching groups before pagination; totalPages = ceil(total / limit), or 0 for no groups.
- Out-of-range page: empty items, unchanged total and totalPages.
- Coin sort/order parameters do not apply. Mint share is always based on all filtered matching pieces.

## Calculation rules

- Preserve quantity zero; separate record and piece counts.
- Price assumption: total acquisition cost per record (not per piece or current market value); confirm with collector.
- Synthetic check: quantities [2, 1, 0, 1], prices [100, null, null, 0] → 4 records, 4 pieces, 2 priced records, total 100 CZK, average 50 CZK.
