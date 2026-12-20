# Migration and portability

## Source and risks

The uploaded single-file HTML contains seven embedded initial arrays. Their 255 records have unique IDs. Actual edits and photos are stored in the user's browser (IndexedDB or localStorage fallback), not necessarily in the HTML. **Always request a fresh JSON export from the collector's active browser before migration.** Do not treat the supplied seed as authoritative or overwrite the browser copy.

Legacy version 4 exports `sheetsMeta`, `sheetsData`, redundant TOLAR `coins`, `customPhotos`, `customPortraits`, `customMintMarks`, `exportedAt` and `version`. Custom images use `{dataUrl, fileName}`. The two coin image maps are keyed by numeric ID (as string); the portrait map is keyed by issuer name.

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

Group by enclosing sheet and normalized issuer name. For each of the three historical text fields, only set the ruler default if all source rows agree including null. Otherwise set the default to null and copy each row's own non-null value into its corresponding coin override; report a warning. Thus effective values retain differences, including missing values, without inventing a canonical value. The source includes six such non-null conflicts, e.g. issuer reform descriptions; same issuer names also occur in more than one sheet. Preserve distinct period-scoped issuers. If a portrait key matches multiple scoped issuers, attach the same validated managed file to those issuers and report the mapping. Never merge across periods on name alone.

## Import validation

- Version 4 is supported explicitly; use sheetsData only, not the redundant coins alias (warn if alias differs); earlier coins-only formats are out of scope.
- Validate one-to-one sheet keys in metadata and data, required fields and unique positive global legacy IDs. Missing/contradictory period label, orphan image keys or normalized name collisions require explicit review or rejection rather than silent data loss.
- Validate all text lengths, quantity and decimals; retain zero-quantity rows and all distinct material strings.
- Decode image data URLs, validate MIME and actual image bytes and size; reject unknown image formats or corrupt content. Use safe generated Storage filenames; retain portable safe filename metadata.
- Report validation problems through Problem.errors and nonblocking observations in ImportReport.warnings.
- Dry-run default: no DB or Storage writes. Explicit dryRun=false revalidates the request and requires an empty domain database under an exclusive lock; cannot merge or replace existing collection contents.
- Stage images in the managed namespace, then insert domain rows using one DB transaction, rewrite all references, advance inventory sequence and commit. If staging/DB commit fails, compensate/reconcile orphan files. No partially published collection.
- Legacy historic names and date strings, original IDs, counts, effective historical fields and image associations must survive migration. UI-derived display labels need not be byte-for-byte identical.

## Native export format

GET /export/json returns format `fabric-numismatics`, version 1 (not legacy version 4), exportedAt, periods, rulers, coins and images. Each image contains original Storage fileId, safe fileName, contentType and Base64 content. All UUID references present in the domain rows must resolve to one of the exported images. Preserve domain UUIDs, original timestamps and inventory numbers on native restore; allocate fresh Storage files and remap every old fileId. Empty periods/rulers and all overrides round-trip, unlike exporting solely back to the legacy flat representation.

Portable backup is a logical snapshot. It does not preserve Storage UUIDs, operational logs or physical database sequence metadata. It is not intended for import into the old HTML application. Native and legacy restore share the same validation/empty-target policy.

## CSV

Export all filtered records using the same filter and sort semantics as GET /coin, without paging. UTF-8 BOM, comma separator, CRLF line endings; quoted fields per CSV rules; null rendered as empty; decimal point notation. Keep the existing Czech column names, in order:

```text
ID,Období,Panovník,Životní_data,Období_vlády,Mincovní_reforma,Nominál,Díl,Rok_ražby,Mincovna,Mincmistr,Mincovní_značka,Katalog_varianta,Stav,Popis_vady,Kov,Předepsaná_jakost,Skutečná_hmotnost_g,Průměrná_hmotnost_Halačka_g,Skutečná_velikost_mm,Průměrná_velikost_Halačka_mm,Nákupní_cena_Kč,Zdroj_nákupu,Počet_kusů,Poznámka,Fotografie_soubor,Portret_panovnika,Mincovni_znacka_soubor
```

Use effective ruler values; image columns contain managed file names or empty values, not generated placeholders and not image bytes. Neutralize formula-like text cells for spreadsheet safety; the native JSON is the lossless transfer format. CSV cannot restore image data or empty catalogue entities.

## Cutover checklist

1. Export a fresh version-4 JSON from the actual browser and keep two secure copies.
2. Run dry import; resolve warnings, especially price interpretation and issuer overrides.
3. Test an import into a separate empty environment. Compare counts, exact prices, quantities, representative notes, historical strings and uploaded photos/portraits.
4. Export native backup; restore into another empty test instance and compare domain data/media bytes.
5. Freeze edits to old HTML, obtain final export, repeat validation and import into empty production.
6. Verify with collector and retain old HTML/data untouched until acceptance.
