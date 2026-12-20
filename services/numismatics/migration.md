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
| ID | coin.inventoryNumber (UUID generated separately) |
| Období | Parent period determined by enclosing sheet key; check against metadata |
| Panovník | ruler.name within destination period |
| Životní_data | ruler.lifeSpan or coin.lifeSpanOverride |
| Období_vlády | ruler.reign or coin.reignOverride |
| Mincovní_reforma | ruler.monetaryReform or coin.monetaryReformOverride |
| Nominál, Díl | denomination, fraction |
| Rok_ražby | mintYear |
| Mincovna, Mincmistr, Mincovní_značka | mint, mintMaster, mintMark |
| Katalog_varianta, Stav | catalogReference, condition |
| Popis_vady, Kov, Předepsaná_jakost | defectDescription, metal, prescribedFineness |
| Skutečná_hmotnost_g, Průměrná_hmotnost_Halačka_g | weight, referenceWeight |
| Skutečná_velikost_mm, Průměrná_velikost_Halačka_mm | diameter, referenceDiameter |
| Nákupní_cena_Kč, Zdroj_nákupu, Počet_kusů | purchasePrice, purchaseSource, quantity |
| Poznámka | notes |
| customPhotos, customMintMarks, customPortraits | Storage-managed binary references on coin/ruler |

## Ruler deduplication without data loss

- Group by sheet + normalized issuer name; never merge periods by name.
- For lifeSpan, reign, monetaryReform:
  - All rows agree (including null) → ruler default.
  - Differences → null default, original non-null values in coin overrides, warning.
- Preserve effective historical data, including missing values.
- Seed: six non-null conflicts; same issuer names across sheets.
- Shared portrait key → attach same managed file to matching scoped issuers; report mapping.

## Import validation

- Accept legacy v4; use sheetsData only; warn if redundant coins alias differs.
- Reject older coins-only formats.
- Validate:
  - One-to-one sheet keys, required fields, unique positive global legacy IDs.
  - Period labels, orphan image keys, normalized name collisions (review/reject).
  - Text lengths, quantities, decimals; preserve zero quantity and material labels.
  - Decoded image MIME, bytes and size; reject unsupported/corrupt content.
- Safe generated Storage names; retain portable safe filename metadata.
- Problems: Problem.errors; nonblocking observations: ImportReport.warnings.
- Dry-run default: no DB/Storage writes.
- Commit: dryRun=false; revalidate; exclusive lock; empty domain DB only.
- Stage images → single DB transaction → insert/map references, advance sequence, commit.
- Compensate/reconcile staging or DB failure; no partial collection.
- Preserve historical text, IDs, counts, effective historical values, image associations; navigation labels may differ.

## Native export format

- GET /export/json → format `fabric-numismatics`, version 1 (not legacy 4).
- Envelope: exportedAt, periods, rulers, coins, images.
- Image entry: original fileId, safe fileName, contentType, Base64 bytes.
- All referenced image UUIDs must resolve.
- Native restore: retain domain UUIDs, timestamps, inventory numbers; allocate new Storage files and remap fileIds.
- Empty periods/rulers and all overrides round-trip.
- Logical snapshot only: no Storage UUID preservation, operational logs or physical sequence metadata.
- Not importable into old HTML; same validation/empty-target policy as legacy import.

## CSV

- Same filters/sort as GET /coin; no paging.
- UTF-8 BOM, comma separator, CRLF, CSV quoting, null = empty, decimal point.
- Existing Czech column order:

```text
ID,Období,Panovník,Životní_data,Období_vlády,Mincovní_reforma,Nominál,Díl,Rok_ražby,Mincovna,Mincmistr,Mincovní_značka,Katalog_varianta,Stav,Popis_vady,Kov,Předepsaná_jakost,Skutečná_hmotnost_g,Průměrná_hmotnost_Halačka_g,Skutečná_velikost_mm,Průměrná_velikost_Halačka_mm,Nákupní_cena_Kč,Zdroj_nákupu,Počet_kusů,Poznámka,Fotografie_soubor,Portret_panovnika,Mincovni_znacka_soubor
```

- Effective ruler values; managed image filenames or empty; no placeholders/binary data.
- Neutralize formula-like text cells.
- CSV cannot restore images or empty catalogue entities; use native JSON for lossless transfer.

## Cutover checklist

1. Export a fresh version-4 JSON from the actual browser and keep two secure copies.
2. Run dry import; resolve warnings, especially price interpretation and issuer overrides.
3. Test an import into a separate empty environment. Compare counts, exact prices, quantities, representative notes, historical strings and uploaded photos/portraits.
4. Export native backup; restore into another empty test instance and compare domain data/media bytes.
5. Freeze edits to old HTML, obtain final export, repeat validation and import into empty production.
6. Verify with collector and retain old HTML/data untouched until acceptance.
