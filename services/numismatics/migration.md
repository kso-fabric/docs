# Backup and portability

## Native JSON

- GET /export/json → format `fabric-numismatics`, version 1.
- Complete snapshot: exportedAt, periods, rulers, coins, images.
- Domain entities use PeriodDTO, RulerDTO and CoinDTO.
- Associations: RulerDTO.periodIds, CoinDTO.periodIds and CoinDTO.rulerIds.
- Image entry: source fileId, safe fileName, contentType, contentBase64.
- Include all referenced images; fail if a referenced file cannot be exported.
- Preserve domain UUIDs, timestamps, empty periods/rulers, associations and values.
- Do not export internal `storage_directory_id` values; Storage namespaces are deployment-specific.
- Logical snapshot only; not an infrastructure disaster-recovery backup.

## Restore

- POST /import/json accepts CollectionBackupDTO only.
- dryRun=true (default): validate and report counts/warnings; no DB or Storage writes.
- dryRun=false: revalidate, acquire exclusive import lock, require an empty collection.
- Validate:
  - Format/version, required fields, UUIDs, normalized names and field limits.
  - All references, non-empty coin period/ruler sets, unique membership IDs and default ruler membership.
  - Quantities and decimals; retain zero quantity and zero price.
  - Every referenced image, decoded bytes, MIME and size limits.
- Stage images in Storage; create dedicated coin and ruler directories as needed and map source image UUIDs to newly allocated files in the destination namespace.
- Restore within one database transaction:
  1. Insert periods with defaultRuler initially null.
  2. Insert rulers and period_ruler memberships.
  3. Restore defaultRuler links.
  4. Insert coins and their period_coin/ruler_coin memberships.
- Preserve original domain IDs and timestamps; remap Storage file IDs and save newly allocated internal coin and ruler directory UUIDs.
- Compensate or reconcile staged images on failure; no partial published collection.
- Return ImportReportDTO with counts and warnings.

## CSV

- Same filters and sort as GET /coin; no paging.
- UTF-8 BOM, comma separator, CRLF, CSV quoting, null = empty, decimal point.
- One row per coin UUID; Czech column headers:

```text
ID,Období,Panovník,Životní_data,Období_vlády,Mincovní_reforma,Nominál,Díl,Rok_ražby,Mincovna,Mincmistr,Mincovní_značka,Katalog_varianta,Stav,Popis_vady,Kov,Předepsaná_jakost,Skutečná_hmotnost_g,Průměrná_hmotnost_g,Skutečná_velikost_mm,Průměrná_velikost_mm,Nákupní_cena_Kč,Zdroj_nákupu,Počet_kusů,Poznámka,Fotografie_soubor,Portret_panovnika,Mincovni_znacka_soubor
```

- Period names: semicolon-separated in normalized name/UUID order.
- Ruler names, history and portrait filenames: aligned semicolon-separated values in normalized ruler name/UUID order; preserve empty slots.
- Ruler history is read from the corresponding RulerDTO.
- Media columns: managed filenames or empty; no placeholders/binary data.
- Neutralize formula-like text cells.
- CSV cannot restore binary images or empty catalogue entities; use native JSON for lossless transfer.

## Acceptance

- Export and restore a native backup into a separate empty test instance.
- Compare domain IDs, timestamps, quantities, prices, memberships, text and media bytes.
- Verify that invalid references, nonempty targets and interrupted restores do not publish partial data.
- Initial population from external files belongs to a separate one-time script using the service API; no dedicated import format in the service.
