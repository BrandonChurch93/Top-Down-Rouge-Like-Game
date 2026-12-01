# M0b coded plates without the regular's ground mark: review-page tiles and repo record (proposal)

painter_ef, from root's 4:00 PM MT mail (PEF-M0b-tiles). Clock read 4:02:03 PM MT (Mon Nov 30, 2026). PROPOSAL only: nothing under `game/` or `rr6-deploy/` was changed, and nothing is applied until `painter_cd`'s check (PCD16 part 2) is in.

Script beside this file: `r6/out/m5c/M0b_no_mark_regulars/m0b_tiles_proposal.py`. It builds both proposed files in `/dev/shm/pef_m0b/` on top of `painter_ab`'s `/dev/shm/pab36/data6.final.proposed.js` and `/dev/shm/pab36/LANDED.proposed.json`, asserts deep equality on every other tile and top-level key, asserts byte-for-byte JSON round-trip, checks that no destination filename collides with any existing exported asset, and prints the changed byte spans.

## Proposed files (MEASURED)

| file | bytes | sha256 | base |
|---|---|---|---|
| `/dev/shm/pef_m0b/data6.m0b.proposed.js` | 9,395,984 | `4431c763c6a3a277683a16cdc7be7053f86a4d2b45f0cba1406f835b96a4bff6` | `/dev/shm/pab36/data6.final.proposed.js` (9,394,924 B, `dbe1da34a3b3b68e18efdbc8af4624eac4a42744fbdea0835cd55ea07c13dbee`) |
| `/dev/shm/pef_m0b/LANDED.m0b.proposed.json` | 405,992 | `62c1a6fadb8c189f9e0422d22c77e48495914ca7475cc593a8d29a759ca33e01` | `/dev/shm/pab36/LANDED.proposed.json` (403,474 B, `3cf2804e0b9aaae3155a3c068e4d3d7a8066e27a65d4d03f0acdee016a7d2767`) |

## Review page changes (`data6.m0b.proposed.js`)

Only four tiles in `tiles` change (`AT94-4`, `AT95-1`, `AT114-3`, `AT115-1`). Within each tile, only `extra[0]` and `faceLines` (one appended label line) change; every other tile in `tiles`, every tile in `tellKeys.tiles`, and every other top-level key are deep-equal to `data6.final.proposed.js`.

Changed byte spans against `/dev/shm/pab36/data6.final.proposed.js` (MEASURED):

| region | tile | base bytes `[start, end)` | proposed bytes `[start, end)` |
|---|---|---|---|
| `tiles` | `AT94-4` | `[2,034,135, 2,044,022)` | `[2,034,135, 2,044,230)` |
| `tiles` | `AT95-1` | `[2,046,805, 2,057,169)` | `[2,047,013, 2,057,588)` |
| `tiles` | `AT114-3` | `[4,631,442, 4,647,957)` | `[4,631,861, 4,648,714)` |
| `tiles` | `AT115-1` | `[5,638,653, 5,653,414)` | `[5,639,410, 5,654,474)` |

Per-tile changes (PROPOSAL):

- `tiles[179]` (`AT94-4`) `extra[0]`: `image` swapped from `assets6/shown/AT94-4_plate1_t2.jpg` to `assets6/shown/AT94-4_plate1_t2_M0.webp`; `code` set to `AT94-4_plate1_t2_M0`; `stamp` set to `AT94-4 plate 1, take 2, by code (M0b, no ground mark)`; `captionExtra` set to `no ground mark in the game`. `faceLines` gains one label line: `No ground mark in the game: regular Back Kick cone omitted by code (RULING-MARKS-WHO MW7, PEF-M0b).`
- `tiles[180]` (`AT95-1`) `extra[0]`: `image` swapped from `assets6/shown/AT95-1_plate1_t2.jpg` to `assets6/shown/AT95-1_plate1_t2_M0.webp`; `code` set to `AT95-1_plate1_t2_M0`; `stamp` set to `AT95-1 plate 1, take 2, by code (M0b, no ground mark)`; `captionExtra` set to `no ground mark in the game`. `faceLines` gains one label line: `No ground mark in the game: regular Shield Shove cone omitted by code (RULING-MARKS-WHO MW7, PEF-M0b).`
- `tiles[327]` (`AT114-3`) `extra[0]`: `image` swapped from `assets6/shown/AT114-3_plate1_t1.jpg` to `assets6/shown/AT114-3_plate1_t1_M0.webp`; `code` set to `AT114-3_plate1_t1_M0`; `stamp` set to `AT114-3 plate 1, take 1, by code (M0b, no ground mark)`; `captionExtra` set to `no ground mark in the game — the parent Single Bolt line is left out; the three Shatter Shard lines stay`. `faceLines` gains one label line: `No ground mark in the game: regular parent Single Bolt line omitted by code; the three Shatter Shard lines stay (RULING-MARKS-WHO MW4, MW7, PEF-M0b).`
- `tiles[377]` (`AT115-1`) `extra[0]`: `image` swapped from `assets6/shown/AT115-1_plate1_t1.jpg` to `assets6/shown/AT115-1_plate1_t1_M0.webp`; `code` set to `AT115-1_plate1_t1_M0`; `stamp` set to `AT115-1 plate 1, take 1, by code (M0b, no ground mark)`; `captionExtra` set to `no ground mark in the game — the regular's Single Bolt line is left out; the Glamour cue stays`. `faceLines` gains one label line: `No ground mark in the game: regular Single Bolt line omitted by code; the Glamour cue stays (RULING-MARKS-WHO MW7, PEF-M0b).`

## Every reference in `data6` to the four old plates (MEASURED)

Swapped on the review page (4 places):

- `tiles[179].extra[0].image` (`AT94-4`): `assets6/shown/AT94-4_plate1_t2.jpg` -> `assets6/shown/AT94-4_plate1_t2_M0.webp`
- `tiles[180].extra[0].image` (`AT95-1`): `assets6/shown/AT95-1_plate1_t2.jpg` -> `assets6/shown/AT95-1_plate1_t2_M0.webp`
- `tiles[327].extra[0].image` (`AT114-3`): `assets6/shown/AT114-3_plate1_t1.jpg` -> `assets6/shown/AT114-3_plate1_t1_M0.webp`
- `tiles[377].extra[0].image` (`AT115-1`): `assets6/shown/AT115-1_plate1_t1.jpg` -> `assets6/shown/AT115-1_plate1_t1_M0.webp`

Whole sheets, strip rows, boards, checks, or relays in `data6` that still show one of the four old plates (MEASURED):

- None (0). A full recursive scan of `data6.final.proposed.js` and `rr6-deploy/assets6/{board,check,evidence,earlier-take,tell}` found zero sheets, relays, or composite pictures containing `AT94-4_plate1_t2`, `AT95-1_plate1_t2`, `AT114-3_plate1_t1`, or `AT115-1_plate1_t1`.
- Non-rendered historical metadata strings remain untouched inside `rawRecord` on `tiles[179]`, `tiles[180]`, `tiles[327]`, and `tiles[377]` (`rawRecord.run.pictures.*.takes[0].file`, `.archive`, `.authorTest`, `.test.line`), plus text mentions in `tiles[297]` and `tiles[378]` `rawRecord.run.note`.
- Separate from the four Round 6 plates, the carried-over Round 5 strip sheets (`assets6/before/AT2-5.jpg`, `AT3-1.jpg`, `AT22-5.jpg`, `AT23-5.jpg`) and Round 5 moment frames (`assets6/older/AT2-5_m1..m9.jpg`, `AT3-1_m1..m9.jpg`, `AT22-5_m1..m2.jpg`, `AT23-5_m1..m4.jpg`) on those four tiles are Round 5 pictures and remain untouched; root's call whether to add a `before.pick.label` note on them as done for `AT183-1` and `AT184-1`.

## Copy list for root (review page and repo)

Each `_M0.webp` sits beside its old plate in `rr6-deploy/assets6/shown/` with a new name (no exported filename collision), and under `game/references/drafts/round-6/extra/M5c/` matching the 14 existing `M5c` files at `0edb751`.

### Review page copy list (`rr6-deploy/assets6/shown/`)

| source | destination | bytes | sha256 |
|---|---|---|---|
| `r6/out/m5c/M0b_no_mark_regulars/AT94-4_plate1_t2_M0.webp` | `rr6-deploy/assets6/shown/AT94-4_plate1_t2_M0.webp` | 630,976 | `b98c14dadc6b9ad66f3bd90a810486c57f17c0264fc899862a574614c2930e08` |
| `r6/out/m5c/M0b_no_mark_regulars/AT95-1_plate1_t2_M0.webp` | `rr6-deploy/assets6/shown/AT95-1_plate1_t2_M0.webp` | 465,104 | `bfa5ea0b38a344b80182979aa2de82e9d04875fdb44c9b159a380de42cb15083` |
| `r6/out/m5c/M0b_no_mark_regulars/AT114-3_plate1_t1_M0.webp` | `rr6-deploy/assets6/shown/AT114-3_plate1_t1_M0.webp` | 2,130,536 | `3997440bd8b2a4c68cdfeabe7583cf8349739811e6b58bfc50345827f2dc8f7b` |
| `r6/out/m5c/M0b_no_mark_regulars/AT115-1_plate1_t1_M0.webp` | `rr6-deploy/assets6/shown/AT115-1_plate1_t1_M0.webp` | 794,972 | `c14e1edf1a23b9f83c3dc540cec496e0ee4719d6321107600c8115093046f8af` |

Total across the 4 page files: 4,021,588 B.

### Repo copy list (`game/references/drafts/round-6/extra/M5c/`)

| source | destination | bytes | sha256 |
|---|---|---|---|
| `r6/out/m5c/M0b_no_mark_regulars/AT94-4_plate1_t2_M0.webp` | `game/references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT94-4_plate1_t2 M5c no ground mark - By Code - 1227x667.webp` | 630,976 | `b98c14dadc6b9ad66f3bd90a810486c57f17c0264fc899862a574614c2930e08` |
| `r6/out/m5c/M0b_no_mark_regulars/AT95-1_plate1_t2_M0.webp` | `game/references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT95-1_plate1_t2 M5c no ground mark - By Code - 2080x428.webp` | 465,104 | `bfa5ea0b38a344b80182979aa2de82e9d04875fdb44c9b159a380de42cb15083` |
| `r6/out/m5c/M0b_no_mark_regulars/AT114-3_plate1_t1_M0.webp` | `game/references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT114-3_plate1_t1 M5c no ground mark - By Code - 1672x941.webp` | 2,130,536 | `3997440bd8b2a4c68cdfeabe7583cf8349739811e6b58bfc50345827f2dc8f7b` |
| `r6/out/m5c/M0b_no_mark_regulars/AT115-1_plate1_t1_M0.webp` | `game/references/drafts/round-6/extra/M5c/Rouge lite Game - Round 6 AT115-1_plate1_t1 M5c no ground mark - By Code - 900x560.webp` | 794,972 | `c14e1edf1a23b9f83c3dc540cec496e0ee4719d6321107600c8115093046f8af` |

## Repo record (`LANDED.m0b.proposed.json`)

MEASURED: `/dev/shm/pef_m0b/LANDED.m0b.proposed.json` appends 4 rows to `"m5c"` (from 14 rows to 18 rows), keeping `round`, `pictures`, `retained`, and `m5c[0..13]` byte-identical to `/dev/shm/pab36/LANDED.proposed.json`. Each row sets `old` to the existing clean archive path under `clean/`, `old_sha256` to its verified sha256 (matching both `r6/clean/` and `game/references/drafts/round-6/clean/`), `checked_by` to pending `painter_cd` (PCD16 part 2) and `root`, and `landed_in` to `null` until root lands it.
