# Backup and portability

## Native ZIP (format version 2)

- GET /export/zip returns an attachment (`application/zip`); POST /import/zip accepts the same media type.
- Complete logical collection backup, not an infrastructure disaster-recovery backup.
- One ZIP format only. The previous monolithic version 1 JSON with Base64 images is no longer supported.
- All JSON entries are UTF-8. Binary media remains binary; no Base64 encoding.

Example archive layout (UUIDs illustrative):

```text
numismatics-backup.zip
├── manifest.json
├── rulers.json
├── periods.json
├── coins.json
└── media/
    ├── 2f28ab41-174e-4773-b0d7-f980143937c1/
    │   ├── coinPhoto
    │   └── mintMark
    └── c85e6d9d-4c47-41c5-9180-e40724ae4b93/
        └── portrait
```

- The four JSON files are required, even for an empty collection.
- `periods.json`, `rulers.json` and `coins.json` contain plain arrays of PeriodDTO, RulerDTO and CoinDTO respectively, including empty arrays.
- Preserve domain UUIDs, timestamps, empty periods/rulers, associations and values; no list/pagination envelopes.
- Associations: RulerDTO.periodIds, CoinDTO.periodIds and CoinDTO.rulerIds.
- The configured Storage root itself is not a ZIP entry; its complete relative subtree is placed under `media/`. There may be no media entries when the root is empty.
- Owner directories are normally named after domain UUIDs; managed file names are `coinPhoto`, `mintMark` and `portrait`. The manifest identifies actual paths; never infer file identity from an arbitrary filename alone.
- Internal Storage directory UUIDs are not exported. The media UUIDs in the domain DTOs identify the source files only.

### Manifest

```json
{
  "format": "fabric-numismatics",
  "version": 2,
  "exportedAt": "2026-12-24T12:00:00Z",
  "serviceVersion": "0.1.0",
  "images": [
    {
      "fileId": "e735696f-30b1-4add-a936-644845063759",
      "path": "media/2f28ab41-174e-4773-b0d7-f980143937c1/coinPhoto",
      "contentType": "image/jpeg"
    }
  ]
}
```

| Field | Type / constraint |
|---|---|
| format | String; exactly `fabric-numismatics` |
| version | Integer; exactly 2 (backup format, independent of API/service version) |
| exportedAt | ISO 8601 date-time with offset; snapshot timestamp |
| serviceVersion | Nonempty string; producing service version; informational |
| images | Array; empty if no managed images are referenced |
| images[].fileId | Source Storage UUID, unique within the manifest |
| images[].path | Unique, safe, case-sensitive relative ZIP entry path beneath `media/`; must identify a regular file |
| images[].contentType | `image/jpeg`, `image/png` or `image/webp` |

- Index each referenced media file exactly once. The set of indexed UUIDs must equal the set of non-null photoFileId, mintMarkFileId and portraitFileId values in the three domain arrays.
- Each image belongs to one owner and role; ambiguous duplicate references or paths are invalid. The indexed path must correspond to the referenced Storage file in the owner's dedicated directory.
- Storage file metadata is used to establish the mapping (actual names, parent directory and MIME), not to download each file separately. Validate the actual image bytes and supported MIME.
- Example: the CoinDTO with id `2f28ab41-174e-4773-b0d7-f980143937c1` has photoFileId equal to the manifest UUID above. The corresponding entry contains its original bytes.
- The complete Storage subtree can contain files no longer referenced by domain entities. These are not indexed, produce a warning on import, and are not restored into the new collection. Reject unsafe paths anywhere in the archive.
- Do not export credentials, internal root/directory UUIDs, Storage tags or custom metadata. This is a logical Numismatics backup, not a Storage database backup.

## Export

- Coordinate metadata and media mutations for the complete export; prohibit unrelated writes to the dedicated Storage namespace while exporting.
- Snapshot all domain DTOs and validate that every non-null image reference resolves to the correct file and owner directory within the configured root.
- Request the entire root with Storage API 0.3.0: GET /directories/{id}/content.
- Copy directory ZIP entries into the outer ZIP with the `media/` prefix; do not embed a second ZIP file. Add the four JSON files.
- Validate the complete upstream archive and referenced paths. Stream with bounded memory; use bounded disk staging if necessary for complete ZIP validation.
- Fail if required content is missing or inconsistent. If a failure occurs after headers are committed, abort without finalizing a valid-looking partial ZIP; never append an error object to the ZIP stream.

## Restore

- POST /import/zip accepts raw ZIP bytes, not multipart.
- dryRun=true (default): validate and report counts/warnings; no DB or Storage writes.
- dryRun=false: revalidate, acquire exclusive import lock, require an empty collection.
- Validate before any Storage or database mutation:
  - Complete readable ZIP including central directory and CRC; reject truncated or corrupt archives.
  - No absolute paths, drive prefixes, backslashes, traversal segments, duplicate entries or symbolic links. Reject file/directory conflicts and unexpected top-level entries.
  - Bound compressed size, entry count, individual expanded file size, total expanded bytes and image dimensions; never trust declared ZIP sizes alone.
  - Manifest format/version and required fields; domain UUIDs, normalized names and field limits.
  - All references, non-empty coin period/ruler sets, unique membership IDs and default ruler membership.
  - Quantities and decimals; retain zero quantity and zero price.
  - Every indexed image, matching UUID/path, complete bytes, supported MIME and size limits. Unknown unreferenced files beneath media/ are skipped with warnings after safe archive validation.
- Stage only referenced images in Storage; create dedicated coin and ruler directories as needed and map source image UUIDs to newly allocated file UUIDs in the target namespace. Upload with the indexed MIME type and backend-managed filename.
- Restore within one database transaction:
  1. Insert periods with defaultRuler initially null.
  2. Insert rulers and period_ruler memberships.
  3. Restore defaultRuler links.
  4. Insert coins and their period_coin/ruler_coin memberships.
- Preserve original domain IDs and timestamps; remap Storage file IDs and save newly allocated internal coin and ruler directory UUIDs.
- Compensate or reconcile staged images/directories on failure; no partial published collection. Clean up temporary archive data.
- Return ImportReportDTO with counts and warnings; imageCount counts referenced images, not orphan entries.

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
- CSV cannot restore binary images or empty catalogue entities; use native ZIP for lossless transfer.

## Acceptance

- Export and restore a native backup into a separate empty test instance.
- Compare domain IDs, timestamps, quantities, prices, memberships, text and media bytes.
- Verify that invalid references, nonempty targets and interrupted restores do not publish partial data.
- Initial population from external files belongs to a separate one-time script using the service API; no dedicated import format in the service.
