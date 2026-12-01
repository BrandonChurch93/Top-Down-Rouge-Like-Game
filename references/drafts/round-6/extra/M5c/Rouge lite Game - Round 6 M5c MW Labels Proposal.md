# PEF-MW-labels Proposal (Round 5 and Round 6 Review Pages)

Status: PROPOSAL only (root's working pick, not Brandon's and not Project Planner's). Nothing under `game/`, `rr5-deploy/`, or `rr6-deploy/` was modified.
Clock time: 4:20:11 PM MT (Mon Nov 30, 2026).

## 1. Inventory and Reconciliation

Inputs (read-only): `game/references/drafts/round-6/extra/marks-M5/MW-WHO-LIST-B.tsv` (141 rows), `MW-WHO-M5-rows-dropped.tsv` (112 rows), and `MW-WHO-by-tile.tsv` (418 rows).
Full row-by-row inventory of every remaining shown still: `r6/out/m5c/MW_labels/MW-LABELS-STILLS.tsv` (111 data rows, 27,143 B, sha256 `1ad72ffe1e1fc5f8ac98dfb2f6e46a7914f1e4b29b3db38f3702484aa6555c78`).

Reconciliation against List B counts (MEASURED):
- List B total: 141 rows = 62 (Round 5 stills) + 67 (Round 6 stills) + 12 (animated previews: 5 `preview r5`, 5 `preview r6`, 2 `preview tk`).
- List B stills by origin: 129 still rows = 105 painted (62 Round 5 + 43 Round 6) + 24 coded (all Round 6). All 12 preview rows are coded (`displayed frame records`).
- Less 18 done (all coded, all Round 6):
  14 landed local tell-key lays in `AT183-1` (9) and `AT184-1` (5), commit `0edb751`; plus 4 coded plates in M0b revision 2 (`AT94-4_plate1_t2`, `AT95-1_plate1_t2`, `AT114-3_plate1_t1`, `AT115-1_plate1_t1`).
- Remaining List B rows: `141 - 18 = 123` rows = 111 shown still rows + 12 animated preview rows.
- Remaining shown still rows by page:
  62 rows on `rr5-deploy/data5.js` (24 tiles, all 62 painted) + 49 rows on `rr6-deploy/data6.js` (18 tiles: 43 painted + 6 coded `AT97-1` Shell Snap moments). Total = `62 + 49 = 111` shown still rows across `24 + 18 = 42` tiles.

Where a row and a tile are not one-to-one (MEASURED):
- Many rows to one tile: 42 labeled tiles carry 111 still rows (1 to 6 remaining rows per tile; e.g., `AT1-1`, `AT2-3`, `AT2-5`, `AT3-1`, `AT5-1`, `AT93-1`, `AT94-4`, `AT95-1`, `AT97-1` each carry 6 rows; `UI86-1`, `UI86-2`, `UI86-4` each carry 1 moment + 1 comparison plate). The 2 done tell-key tiles (`AT183-1`, `AT184-1`) carried 14 rows total (9 and 5).
- One still ID to two tiles across Round 5 and Round 6: 35 Round 5 painted moment files (`AT1-1_m1..m5`, `AT1-3_m1..m2`, `AT2-5_m1..m6`, `AT3-1_m1..m6`, `AT4-1_m1..m3`, `AT4-3_m1..m3`, `AT21-1_m1`, `AT21-3_m1..m2`, `AT21-4_m1`, `AT22-4_m1..m2`, `AT22-5_m1`, `AT23-5_m3`, `AT23-6_m3..m4`) appear both on their Round 5 tile in `rr5-deploy/data5.js` and reused on their Round 6 tile in `rr6-deploy/data6.js` (129 List B still rows represent 94 unique still IDs; `129 - 94 = 35` cross-round reuses).
- Animated preview rows: 12 List B rows (`preview r5` = 5, `preview r6` = 5, `preview tk` = 2) represent moving preview clips in `r6/preview/` rather than still tiles on `data5.js` or `data6.js`.
- Crosswalk with `MW-WHO-M5-rows-dropped.tsv` (112 rows: 107 still + 5 preview): 14 still rows in `MW-WHO-M5-rows-dropped.tsv` are earlier/unselected archive takes (`AT5-1_m6_t1`, `UI54-3_m6_t1`, `UI86-1..4_m6_t1`, `UI86-1..4_plate1_t1`, `AT93-1_m6_t1`, `AT97-1_m4_t2`, `AT22-5_m1-recolour-v1`, `AT22-5_m1-recolour-v2`) and not selected shown stills. Conversely, `AT1-3_m2_t1` (reused on `AT93-3`) is in List B and shown on both pages, but absent from authoritative M5b (so absent from `MW-WHO-M5-rows-dropped.tsv`).

## 2. Proposed Page Data Files

Built by `r6/out/m5c/MW_labels/mw_labels_proposal.py` (all deep-equality and JSON round-trip assertions passed):

| Page | Base file (bytes, sha256) | Proposed file (bytes, sha256) | Tiles labeled / total | Field updated |
| --- | --- | --- | --- | --- |
| Round 6 (`rr6-deploy/data6.js`) | `/dev/shm/pef_m0b/data6.m0b.r2.proposed.js` (9,396,088 B, `831614ef15d861f1656a03e889211cc3f1bf15fbffc374b9cb2b1a9d6ec1f987`) | `/dev/shm/pef_mwl/data6.mwl.proposed.js` (8,999,132 B, `a2f22150d93652474a8ee0366863031501e25395806b344c7319e26776276f0a`) | 18 / 536 `tiles` (0 / 3 `tellKeys.tiles`) | Appended `{"kind":"label","text":...}` to `faceLines` |
| Round 5 (`rr5-deploy/data5.js`) | `rr5-deploy/data5.js` (3,222,650 B, `e73f35c3670535bf04e1fa6473cf833fb16b317c44cec796283ee68444d7703e`) | `/dev/shm/pef_mwl/data5.mwl.proposed.js` (3,225,501 B, `931abfa9f74eee1cf14f05618bafe518c9085ff15823217c918a841d883a4e6a`) | 24 / 835 `tiles` | Appended label to `note` (see schema note below) |

Round 5 schema note (MEASURED): `rr5-deploy/data5.js` tiles have no `faceLines` field, and `rr5-deploy/app.js:379` renders `t.note` on the tile face (`Note: <t.note>`) without reading `faceLines`. Appending the exact label string to `t.note` (setting `t.note` when `null`, or appending after one space when an existing note is present) displays the label on the Round 5 page without modifying `rr5-deploy/app.js`. Every other field of every labeled tile and every untouched tile in both files is asserted deep-equal.

### Round 6 Labeled Tiles (18 tiles, 49 remaining rows)

| Tile | Rows | Origin | Appended `faceLines` label text |
| --- | --- | --- | --- |
| AT93-1 | 6 | painted | Moments 1 to 6 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT93-3 | 2 | painted | Moments 1 and 2 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT94-4 | 6 | painted | Moments 1 to 6 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT95-1 | 6 | painted | Moments 1 to 6 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT96-1 | 3 | painted | Moments 1 to 3 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT96-3 | 3 | painted | Moments 1 to 3 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT97-1 | 6 | coded | Moments 1 to 6 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT113-1 | 1 | painted | Moment 1 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT113-2 | 2 | painted | Moments 1 and 2 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT113-3 | 1 | painted | Moment 1 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT114-2 | 2 | painted | Moments 1 and 2 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT114-3 | 1 | painted | Moment 1 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT115-1 | 1 | painted | Moment 3 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT115-2 | 2 | painted | Moments 3 and 4 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| UI86-1 | 2 | painted | Moment 6 and comparison plate 1 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| UI86-2 | 2 | painted | Moment 6 and comparison plate 1 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| UI86-3 | 1 | painted | Comparison plate 1 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| UI86-4 | 2 | painted | Moment 6 and comparison plate 1 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |

### Round 5 Labeled Tiles (24 tiles, 62 remaining rows)

| Tile | Rows | Origin | Appended `note` label text |
| --- | --- | --- | --- |
| AT1-1 | 6 | painted | Moments 1 to 6 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT1-3 | 2 | painted | Moments 1 and 2 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT2-3 | 6 | painted | Moments 1 to 6 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT2-5 | 6 | painted | Moments 1 to 6 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT3-1 | 6 | painted | Moments 1 to 6 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT4-1 | 3 | painted | Moments 1 to 3 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT4-3 | 3 | painted | Moments 1 to 3 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT5-1 | 6 | painted | Moments 1 to 6 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT21-1 | 1 | painted | Moment 1 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT21-2 | 2 | painted | Moments 1 and 2 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT21-3 | 2 | painted | Moments 1 and 2 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT21-4 | 1 | painted | Moment 1 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT22-1 | 2 | painted | Moments 1 and 2 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT22-2 | 2 | painted | Moments 1 and 2 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT22-4 | 2 | painted | Moments 1 and 2 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT22-5 | 1 | painted | Moment 1 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT23-4 | 3 | painted | Moments 3 to 5 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT23-5 | 1 | painted | Moment 3 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT23-6 | 2 | painted | Moments 3 and 4 still show a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| AT24-2 | 1 | painted | Moment 1 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| UI54-1 | 1 | painted | Moment 6 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| UI54-2 | 1 | painted | Moment 6 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| UI54-3 | 1 | painted | Moment 6 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |
| UI54-4 | 1 | painted | Moment 6 still shows a ground mark. Project Planner's ruling MW: this attack has none in the game. Repaint in work. |

## 3. Rows Whose Mark Stays (No Label Applied)

No tile whose mark stays received a label (asserted in `mw_labels_proposal.py`). Rows met in `MW-WHO-by-tile.tsv` and left untouched:
- Named eligible regular hazards: Crow Sweep (`AT2-2` R5, `AT94-2` R6), Ram (`AT3-3` R5, `AT95-3` R6), Lit Fuse (`AT4-4` R5, `AT96-4` R6), LA7 Fairy-ring Raise (`AT6-3` R5, `AT98-2` R6), Dive (`AT7-3` R5), Erupt (`AT7-5` R5, `AT99-3` R6).
- Standalone land ground effects on regular carriers: Lingering Bile (`AT21-5` R5), Shatter Shards (`AT22-6` R5), Cinder Fall (`AT23-1`, `AT23-2`, `AT23-3` R5).
- Other non-removal regular rows (UNKNOWN / not tied to MW1): `AT4-6`, `AT5-3`, `AT22-3`, `AT24-3`, `AT28-5` (R5); `AT97-3`, `AT99-1`, `AT114-1`, `AT119-2` (R6).
- Non-regular classes in `MW-WHO-by-tile.tsv`: elite (92), giant (33), boss (93), lord (61), named elite (2), bodyless FX fixture (41), UNKNOWN class (20).
- Done tell-key tiles: `AT183-1` and `AT184-1` (`tellKeys.tiles`, all 14 coded lays already landed without the mark).
- Co-present kept elements on labeled List B tiles: Briar Snags (`AT1-3`, `AT93-3`, `AT21-1`, `AT113-1`, `AT21-2`), Acid Glob puddle (`AT4-3`, `AT96-3`), Lingering Bile (`AT21-3`, `AT113-2`, `AT21-4`, `AT113-3`), Sand Ridges bracket (`AT22-1`, `AT22-2`), Shatter Shards (`AT22-4`, `AT114-2`, `AT22-5`, `AT114-3`), Fae Glamour copy/step/cue (`AT23-4`, `AT23-5`, `AT23-6`, `AT115-1`, `AT115-2`, `UI54-1..4`, `UI86-1..4`), and Geometric Formation neutral bracket (`AT24-2`). On these tiles the MW label refers only to the removed regular parent mark; the land effect, shard lines, or Glamour cue stays.

## 4. AT97-1 Shell Snap (Six Moments) and Un-blend Control Proof

Why AT97-1 m1..m6 could not be replayed from a bare parent like the 18:
1. None of the six pre-overlay parents (`AT5-1_m1..m3,m5..m6` from Round 5 and `AT97-1_m4_t2` from Round 6) is a bare floor: all six already carry a painted clamp box (222 to 970 far-edge red px in `AT97-1-PREOVERLAY-WITNESS.tsv`), and `r6/code/hb_shareout_overlays.py:133-134` destructively desaturated that legacy box (`bg[legacy] = neutral[legacy]`) before laying `FX8-2`.
2. What is needed: a repaint of the LA2 floor under the clamp box on all six moments (or clean-floor compositing/painting from a bare LA2 floor with the Bramble Pod body preserved).

Un-blend control proof (MEASURED; no AT97-1 outputs made):
- Bare floor control: `r5/clean/AT5-1_m9_t1.webp` (sha256 `a9be500e69550e9cdaf41fc0bda0b7f6a67d38fefd126544c6049fee0c04c263`, held-out bare LA2 floor, 0 red px), resized to `1100x619` (`LANCZOS`).
- Tool and exact parameters from `r6/code/hb_shareout_overlays.py:129,135` and `r6/tools/lay6.py:252-294`: `lay6.paint(bare, m, cue, 'default', (j-1)/3, width=22, light_px=11, keep_rgb=RED if 4<=j<=6 else None)` on box `rect(393, 313, 279, 126)` (`35,154 px`).
- In `lay6.paint`, `outer` rim, `pale` inner rim, pinching seam `cue`, and 7-px `surround` all use `alpha_blend(..., weight=1.0)` (fully opaque, unrecoverable); for `m4..m6`, `keep_rgb=RED` overwrites `core` at `weight=1.0` as well (100% opaque). Only the open `core` interior on `m1..m3` uses `alpha < 1.0` (`0.2500`, `0.2833`, `0.3167`), and un-blending still suffers 8-bit `np.rint` rounding error (`max_ch_err = 1`).

| Moment | Seam offset `v` (px) | Core `alpha` | Box px | Fully opaque unrecoverable px (%) | Semi-transparent px | Semi px differing after un-blend (max ch err) | Total px differing vs bare floor |
| --- | --- | --- | --- | --- | --- | --- | --- |
| m1 | 39 | 0.2500 | 35,154 | 22,374 (63.6%) | 12,780 | 7,314 (1) | 29,688 |
| m2 | 26 | 0.2833 | 35,154 | 27,912 (79.4%) | 7,242 | 4,601 (1) | 32,513 |
| m3 | 13 | 0.3167 | 35,154 | 30,042 (85.5%) | 5,112 | 3,482 (1) | 33,524 |
| m4 | 0 | 1.0000 | 35,154 | 35,154 (100.0%) | 0 | 0 (0) | 35,154 |
| m5 | 0 | 1.0000 | 35,154 | 35,154 (100.0%) | 0 | 0 (0) | 35,154 |
| m6 | 0 | 1.0000 | 35,154 | 35,154 (100.0%) | 0 | 0 (0) | 35,154 |

Result: exact un-blending is not possible on any of the six moments (63.6% to 100.0% of the box is overwritten at full opacity `alpha = 1.0`, and on the real AT97-1 inputs the underlying floor already has the painted Round 5/6 clamp box baked in).

## 5. Files, Checks, and Budget

- Script: `r6/out/m5c/MW_labels/mw_labels_proposal.py`
- Stills TSV: `r6/out/m5c/MW_labels/MW-LABELS-STILLS.tsv` (27,143 B, sha256 `1ad72ffe1e1fc5f8ac98dfb2f6e46a7914f1e4b29b3db38f3702484aa6555c78`)
- Proposal doc: `r6/out/m5c/MW_labels/MW-LABELS-proposal.md`
- Proposed Round 6 data: `/dev/shm/pef_mwl/data6.mwl.proposed.js` (8,999,132 B, sha256 `a2f22150d93652474a8ee0366863031501e25395806b344c7319e26776276f0a`)
- Proposed Round 5 data: `/dev/shm/pef_mwl/data5.mwl.proposed.js` (3,225,501 B, sha256 `931abfa9f74eee1cf14f05618bafe518c9085ff15823217c918a841d883a4e6a`)
- Forbidden-word and regex counts on `MW-LABELS-proposal.md`, `mw_labels_proposal.py`, and `MW-LABELS-STILLS.tsv`: all 0 (including the banned stem check).
