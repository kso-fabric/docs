# Migration and portability

## Source and risks

- HTML seed: seven embedded arrays, 255 unique IDs.
- Current edits/photos: browser IndexedDB or localStorage fallback.
- **Obtain fresh version-4 JSON from active browser before migration.** Retain original browser data.
- Legacy envelope: sheetsMeta, sheetsData, redundant TOLAR coins alias, customPhotos, customPortraits, customMintMarks, exportedAt, version.
- Images: `{dataUrl, fileName}`.
  - Coin/mint-mark map key: numeric ID as string.
  - Portrait map key: issuer name.

## Source mapping

| Legacy field | Destination |
|---|---|
| sheet key, period, shortLabel | period.legacyKey, name, shortName |
| label / sheet insertion order | Display order and generated navigation label |
| defaultMint, defaultMetal | period.defaultMint, defaultMetal |
| Not present in legacy sheet metadata | period.defaultRuler and defaultNominal initially null |
| ID | Temporary legacy key → generated coin UUID; used to resolve photos / mint marks; never persisted |
| Období | Initial period_coin membership determined by enclosing sheet key; check against metadata |
| Panovník | Global ruler label; assign period_ruler and ruler_coin memberships |
| Životní_data | ruler.lifeSpan or ruler_coin.life_span_override |
| Období_vlády | ruler.reign or ruler_coin.reign_override |
| Mincovní_reforma | ruler.monetaryReform or ruler_coin.monetary_reform_override |
| Nominál, Díl | denomination, fraction |
| Rok_ražby | mintYear |
| Mincovna, Mincmistr, Mincovní_značka | mint, mintMaster, mintMark |
| Katalog_varianta, Stav | catalogReference, condition |
| Popis_vady, Kov, Předepsaná_jakost | defectDescription, metal, prescribedFineness |
| Skutečná_hmotnost_g, Průměrná_hmotnost_Halačka_g | weight, averageWeight |
| Skutečná_velikost_mm, Průměrná_velikost_Halačka_mm | diameter, averageDiameter |
| Nákupní_cena_Kč, Zdroj_nákupu, Počet_kusů | purchasePrice, purchaseSource, quantity |
| Poznámka | notes |
| customPhotos, customMintMarks, customPortraits | Storage-managed binary references on coin/ruler |

## Ruler deduplication without data loss

- Candidate global ruler identity: normalized source issuer label across all sheets.
- Flag labels occurring across sheets and contradictory historical values for collector review; matching text alone does not establish historical identity.
- Dry-run report includes these candidates. Review before commit; correct distinct homonyms in a copy of the input with disambiguated labels (and matching portrait keys). Commit groups identical normalized labels; never infer identities from different names.
- One confirmed ruler UUID receives every observed period membership; legacy coin row initially has one period and one issuer. Do not split literal compound labels or merge coin rows based on metadata similarity.
- For lifeSpan, reign, monetaryReform:
  - All rows agree (including null) → ruler default.
  - Differences → null default, original non-null values in coin overrides, warning.
- Preserve effective historical data, including missing values.
- Seed: 57 sheet/issuer combinations, 55 distinct issuer-name strings; cross-sheet candidates: Ferdinand I. Habsburský and Václav II.
- Shared portrait key → attach one managed file to corresponding ruler; warn on ambiguous identities.

## Import validation

- Accept legacy v4; use sheetsData only; warn if redundant coins alias differs.
- Reject older coins-only formats.
- Validate:
  - One-to-one sheet keys, required fields, unique positive global legacy IDs (import validation only).
  - Period labels, orphan image keys, normalized name collisions (review/reject).
  - Text lengths, quantities, decimals; preserve zero quantity and material labels.
  - Decoded image MIME, bytes and size; reject unsupported/corrupt content.
- Safe generated Storage names; retain portable safe filename metadata.
- Problems: Problem.errors; nonblocking observations: ImportReport.warnings.
- Dry-run default: no DB/Storage writes.
- Commit: dryRun=false; revalidate; exclusive lock; empty domain DB only.
- Stage images → single DB transaction → insert/map references, commit.
- Compensate/reconcile staging or DB failure; no partial collection.
- Preserve historical text, counts, effective historical values and image associations; allocate new coin UUIDs. Discard temporary legacy ID mapping after import.

## Native export format

- GET /export/json → format `fabric-numismatics`, version 1 (not legacy 4).
- Envelope: exportedAt, periods, rulers, coins, images.
- Image entry: original fileId, safe fileName, contentType, Base64 bytes.
- All referenced image UUIDs must resolve.
- Native restore: retain domain UUIDs and timestamps; allocate new Storage files and remap fileIds.
- Restore periods with null defaultRuler, insert rulers and period_ruler memberships, restore defaultRuler links, then insert coins and their associations in one DB transaction. Retain defaultNominal and original timestamps.
- Native association arrays: Ruler.periodIds, Coin.periodIds and Coin.rulers (with per-link overrides). Validate all referenced IDs, duplicate links, non-empty coin sets and default membership.
- Empty periods/rulers and all overrides round-trip.
- Logical snapshot only: no Storage UUID preservation, or operational logs.
- Not importable into old HTML; same validation/empty-target policy as legacy import.

## CSV

- Same filters/sort as GET /coin; no paging.
- UTF-8 BOM, comma separator, CRLF, CSV quoting, null = empty, decimal point.
- Existing Czech column order, with Halačka removed from average measurement headers; ID contains the coin UUID, not a legacy numeric key:

```text
ID,Období,Panovník,Životní_data,Období_vlády,Mincovní_reforma,Nominál,Díl,Rok_ražby,Mincovna,Mincmistr,Mincovní_značka,Katalog_varianta,Stav,Popis_vady,Kov,Předepsaná_jakost,Skutečná_hmotnost_g,Průměrná_hmotnost_g,Skutečná_velikost_mm,Průměrná_velikost_mm,Nákupní_cena_Kč,Zdroj_nákupu,Počet_kusů,Poznámka,Fotografie_soubor,Portret_panovnika,Mincovni_znacka_soubor
```

- One row per coin UUID, irrespective of the selected filters and number of memberships.
- Period names: semicolon-separated in normalized name/UUID order.
- Ruler names and effective history/portrait columns: aligned semicolon-separated values in normalized ruler name/UUID order; preserve empty slots for missing values.
- Managed image filenames or empty; no placeholders/binary data. Native JSON is authoritative for unambiguous membership and literal text round-trip.
- Neutralize formula-like text cells.
- CSV cannot restore images or empty catalogue entities; use native JSON for lossless transfer.

## Cutover checklist

1. Export a fresh version-4 JSON from the actual browser and keep two secure copies.
2. Run dry import; resolve warnings, especially price interpretation and issuer overrides.
3. Test an import into a separate empty environment. Compare counts, exact prices, quantities, representative notes, historical strings and uploaded photos/portraits.
4. Export native backup; restore into another empty test instance and compare domain data/media bytes.
5. Freeze edits to old HTML, obtain final export, repeat validation and import into empty production.
6. Verify with collector and retain old HTML/data untouched until acceptance.
