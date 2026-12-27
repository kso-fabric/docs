# Backup and portability

## Native ZIP (format version 3)

- GET /export/zip returns an attachment (`application/zip`); POST /import/zip accepts the same media type.
- Complete logical collection backup, not an infrastructure disaster-recovery backup.
- One ZIP format only. Versions 1 (Base64 JSON) and 2 (logical filenames and manifest paths) are not supported.
- All JSON entries are UTF-8. Binary media remains binary; no Base64 encoding.

Example archive layout (source Storage UUIDs illustrative):

```text
numismatics-backup.zip
├── manifest.json
├── rulers.json
├── periods.json
├── coins.json
└── media/
    ├── 2f28ab41-174e-4773-b0d7-f980143937c1/
    │   ├── e735696f-30b1-4add-a936-644845063759
    │   └── 2cccf72e-df3f-4ec3-b7d7-9271073b79bc
    └── c85e6d9d-4c47-41c5-9180-e40724ae4b93/
        └── 7bca9f0e-d6a8-43dc-af4a-b48a42a75ebb
```

- The four JSON files are required, even for an empty collection.
- `periods.json`, `rulers.json` and `coins.json` contain plain arrays of PeriodDTO, RulerDTO and CoinDTO respectively, including empty arrays.
- Preserve domain UUIDs, timestamps, empty periods/rulers, associations and values; no list/pagination envelopes.
- Associations: RulerDTO.periodIds, CoinDTO.periodIds and CoinDTO.rulerIds.
- The configured Storage root itself is not a ZIP entry; its complete relative subtree is placed under `media/`. There may be no media entries when the root is empty.
- Every descendant file and directory path segment is its canonical lowercase hyphenated **source Storage UUID** (not a domain entity UUID). Files have no extensions; directory entries end in a slash.
- The hierarchy is retained, but a file is identified solely by its UUID basename; no path lookup from logical filenames and no manifest path mapping are required.
- The source directory UUIDs appear only in the archive paths; they are not added to the entity JSON files and are never reused on restore. Media UUIDs in the domain DTOs identify the source files.

### Manifest

- Serialize the manifest as `ManifestDTO`; each file entry is a `ManifestFileDTO`. The `files` array replaces the earlier draft `images` array; archives written with that draft manifest are not accepted.
- The following UUIDs and SHA-256 hashes are illustrative; the TIFF example demonstrates a type outside the image upload whitelist.

```json
{
  "format": "fabric-numismatics",
  "version": 3,
  "exportedAt": "2026-12-27T12:00:00Z",
  "serviceVersion": "0.1.0",
  "files": [
    {
      "fileId": "e735696f-30b1-4add-a936-644845063759",
      "contentType": "image/jpeg",
      "contentHash": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    },
    {
      "fileId": "2cccf72e-df3f-4ec3-b7d7-9271073b79bc",
      "contentType": "image/png",
      "contentHash": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
    },
    {
      "fileId": "7bca9f0e-d6a8-43dc-af4a-b48a42a75ebb",
      "contentType": "image/tiff",
      "contentHash": "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc"
    }
  ]
}
```

| Field | Type / constraint |
|---|---|
| format | String; exactly `fabric-numismatics` |
| version | Integer; exactly 3 (backup format, independent of API/service version) |
| exportedAt | ISO 8601 date-time with offset; snapshot timestamp |
| serviceVersion | Nonempty string; producing service version; informational |
| files | Array; empty if no managed files are referenced |
| files[].fileId | Source Storage file UUID, unique within the manifest; matches the basename of exactly one regular media entry |
| files[].contentType | Nonempty string; original Storage MIME type, no whitelist (e.g. `image/tiff`, `application/pdf`); `application/octet-stream` when unavailable |
| files[].contentHash | Required SHA-256 digest of the original uncompressed file bytes; exactly 64 lowercase hexadecimal characters |

- Index each referenced media file exactly once. The set of indexed UUIDs must equal the set of non-null photoFileId, mintMarkFileId and portraitFileId values in the three domain arrays.
- Each referenced file belongs to one owner and role; ambiguous duplicate references or duplicate file UUIDs in the archive are invalid, even if the files occur under different directories.
- Example: a CoinDTO with photoFileId `e735696f-30b1-4add-a936-644845063759` refers directly to the media entry with that UUID as its basename, independent of the source directory UUID. Its MIME type and SHA-256 content hash are in the manifest.
- Storage file metadata is used to validate ownership and retrieve the MIME type and stored SHA-256 checksum, not to discover archive paths or download each file separately. Copy the expected checksum to `contentHash` and independently verify the archived file bytes against it. Preserve the recorded MIME type as a string; use `application/octet-stream` if it is missing or blank. Do not infer the MIME type from ZIP names or file signatures. Fail if required metadata (other than an unavailable MIME type) or content is missing or inconsistent.
- Backup and restore treat binary files as opaque bytes: no image-format whitelist, image decoding or image-dimension checks. The MIME restrictions on the ordinary photo/portrait upload endpoints remain separate. This does not add general file attachment roles to the domain model.
- The complete Storage subtree can contain files no longer referenced by domain entities. These are not indexed, produce a warning on import, and are not restored into the new collection. Reject unsafe or non-UUID media path segments anywhere beneath media/.
- Do not export credentials, the configured root UUID, Storage tags or custom metadata. This is a logical Numismatics backup, not a Storage database backup.

## Export

- Coordinate metadata and media mutations for the complete export; prohibit unrelated writes to the dedicated Storage namespace while exporting.
- Snapshot all domain DTOs and validate that every non-null file reference resolves to the correct file and owner directory within the configured root. Use stored directory UUIDs and Storage metadata to validate ownership; do not rely on logical names.
- Request the entire root with Storage API 0.3.1: GET /directories/{id}/content?useIds=true.
- Copy directory ZIP entries into the outer ZIP with the `media/` prefix; do not embed a second ZIP file. Add the four JSON files.
- Validate the complete upstream archive, canonical UUID paths, unique file UUIDs and presence of all referenced files. Verify referenced file entries belong to the expected source owner directories; preserve MIME metadata and verify SHA-256 content hashes without interpreting the binary format. Stream with bounded memory; use bounded disk staging if necessary for complete ZIP validation.
- Fail if required content is missing or inconsistent. If a failure occurs after headers are committed, abort without finalizing a valid-looking partial ZIP; never append an error object to the ZIP stream.

## Restore

- POST /import/zip accepts raw ZIP bytes, not multipart.
- dryRun=true (default): validate and report counts/warnings; no DB or Storage writes.
- dryRun=false: revalidate, acquire exclusive import lock, require an empty collection.
- Validate before any Storage or database mutation:
  - Complete readable ZIP including central directory and CRC; reject truncated or corrupt archives.
  - No absolute paths, drive prefixes, backslashes, traversal segments, duplicate entries or symbolic links. Reject file/directory conflicts and unexpected top-level entries.
  - All path segments beneath media/ must be canonical Storage UUIDs. Reject a file UUID appearing in multiple entries or as a directory; a directory UUID must represent one logical path.
  - Bound compressed size, entry count, individual expanded file size, total expanded bytes; never trust declared ZIP sizes alone.
  - Manifest format/version and required fields; domain UUIDs, normalized names and field limits.
  - All references, non-empty coin period/ruler sets, unique membership IDs and default ruler membership.
  - Quantities and decimals; retain zero quantity and zero price.
  - Index regular media entries by UUID basename. Match every referenced file UUID and manifest MIME type and hash to exactly one entry; validate complete bytes, nonempty MIME metadata and size limits, and recompute SHA-256 over uncompressed bytes. Do not require a recognized image MIME type or decode the files. Reject missing or mismatching hashes on both dry run and commit. Unknown unreferenced files beneath media/ are skipped with warnings after safe archive validation.
- Stage only referenced files in Storage; create dedicated coin and ruler directories as needed and map source file UUIDs to newly allocated file UUIDs in the target namespace. Derive target owner and role from the domain DTOs, not the archive's source directory UUIDs. Upload with the manifest MIME type, verified content hash (Storage `X-Content-SHA256`) and backend-managed filename.
- Restore within one database transaction:
  1. Insert periods with defaultRuler initially null.
  2. Insert rulers and period_ruler memberships.
  3. Restore defaultRuler links.
  4. Insert coins and their period_coin/ruler_coin memberships.
- Preserve original domain IDs and timestamps; remap Storage file IDs and save newly allocated internal coin and ruler directory UUIDs.
- Compensate or reconcile staged files/directories on failure; no partial published collection. Clean up temporary archive data.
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
- Compare domain IDs, timestamps, quantities, prices, memberships, text, media bytes, MIME types and SHA-256 content hashes; verify correct remapping of Storage UUIDs. Include referenced media with a MIME type outside the image upload whitelist (e.g. image/tiff) and confirm that export and restore succeed. Verify the application/octet-stream fallback for unavailable MIME metadata.
- Verify that invalid references, duplicate media UUIDs, non-UUID paths, nonempty targets and interrupted restores do not publish partial data.
- Initial population from external files belongs to a separate one-time script using the service API; no dedicated import format in the service.
