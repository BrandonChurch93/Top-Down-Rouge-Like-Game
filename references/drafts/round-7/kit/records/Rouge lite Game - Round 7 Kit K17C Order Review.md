# Review of K17C take 1 order (by painter_ef)

Reviewed against `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt` (C) and `r6/kit/briefs/LESSONS-TAKE1.md` (L). Files read: `r6/kit/orders/K17C/ORDER.md`, `r6/kit/briefs/K17C_t1_words.txt`, `r6/kit/guides/K17C_t1.json`, `r6/kit/guides/Rouge lite Game - Round 7 Kit K17C Take 1 Layout Guide - 1672x941.png`, `r6/kit/briefs/SEND_K17C_t1.txt`, `game/references/kit/KIT-PARTS.md` (M), and `game/references/kit/kit_parts.json` (J). Nothing in the order was edited.

Verdict: READY AFTER ROOT CUTS PICTURE 2 AND RULES ON THE THREE ENTRY CHANGES BELOW. Zero checklist blockers in `K17C_t1_words.txt`, `K17C_t1.json`, or the guide picture. One send gate (Picture 2 does not exist yet; root must cut it and fill in its sha256 in `ORDER.md:78` and `SEND_K17C_t1.txt:9`). Three minor order-doc faults listed below.

## Independent verification of files and hashes (MEASURED)

- `r6/kit/briefs/K17C_t1_words.txt`: 2,739 bytes, ASCII only, sha256 `07f69f02fab30e754cd7e39eaff354f40fa5862a96a90520ed6848f856da9ec7`. Matches `ORDER.md:66` and `SEND_K17C_t1.txt:5`. Byte-for-byte identical to the block between `---` markers in `SEND_K17C_t1.txt:18-24`.
- `r6/kit/guides/K17C_t1.json`: sha256 `1f06583217d315503c7cfb8fa4adc3a2a489ead599380f7030e2e1860129222b`. Matches `ORDER.md:79`.
- `r6/kit/guides/Rouge lite Game - Round 7 Kit K17C Take 1 Layout Guide - 1672x941.png`: 13,917 bytes, 1672 x 941 RGB, sha256 `d93baed75aba52d53ce4b2b3949794771487dc183aac767cbb2ddd9b9ac4a045`. Matches `ORDER.md:79` and `SEND_K17C_t1.txt:10`. Visually inspected: flat grey diamond-bar shape on flat magenta `#FF00FF`, no guide text or marks. Pixel check at half-grey (`G >= 64`): box `[76, 356, 1520, 229]` (anti-aliased diamond tips; `SEND_K17C_t1.txt:38` measured `228` at its threshold), channel height `134`, plain run columns `144..1527` (`1,384 px`), left end `68 px`, right end `68 px`.
- `game/references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png`: exists, sha256 `d3bcec1eb0ec4af48c7573f1dbca2bb40e9123b4689ef3d8a43cb9b1856d84af`. Matches `ORDER.md:77` and `SEND_K17C_t1.txt:8`.
- Picture 2 (`Rouge lite Game - Round 7 Kit K17A Take 1 Escape Track Crop - 708x182.png`): does not exist yet (UNKNOWN until root cuts box `[869, 612, 708, 182]` from K17A take 1 raw `58bd5f5c5b5ee5fc6afbfafb9931b407c8d9bdb905c77d1b746caa346b202ede`, verified in `K17A_t1.txt:2, 34`).

## Every number in `K17C_t1_words.txt` checked against spec and guide (MEASURED)

| Number in words | Line | Spec / source check | Guide check | Verdict |
|---|---|---|---|---|
| 16:9, 1672 x 941 | 1 | STATED root Job 19 mail (`ORDER.md:97`); L:1, L:28. Differs from M:172 (`1536 x 1024`) and L:7 (3:1 sheet for one long plate). | `K17C_t1.json` canvas `[1672, 941]`; PNG `1672 x 941`. | Consistent with guide; note deviation from L:7. |
| `#FF00FF` (named 3 times) | 1, 7 | M:78, M:172 (`magenta #FF00FF`); J `key_colour`. | Guide corner pixel RGB `(255, 0, 255)`. | Exact match. |
| 76 (L and R margins) | 1 | `1672 - 1520 = 152`, halved = `76 >= 48` (M:330). Below L:6's `100 px` edge guideline. | Box x `76`, right edge `1595`, right margin `76`. | Arithmetic exact; note L:6 edge gap. |
| 355 (top), 356 (bottom) | 1 | `941 - 230 = 711 = 355 + 356`, both `>= 48` (M:330). | Box y `355`, height `230`. | Exact match. |
| 1520 x 230 at x 76, y 355 | 5 | PROPOSAL replacing M:78/M:450/J `600 x 180`. Short side `230 >= 180` (M:21). | `K17C_t1.json` box `[76, 355, 1520, 230]`. | Exact match to guide; changes entry size (see Proposal 1). |
| 134 (channel height) | 5 | PROPOSAL (`230 x 118/204 = 133.0`, rounded up). Not in M:78. | `K17C_t1.json` `bar: 134`; PNG middle `134 px`. | Exact match to guide. |
| 96 (diamond width) | 5 | PROPOSAL (gives 68 px end). Not in M:78. | `K17C_t1.json` `dw: 96`. | Exact match to guide. |
| 230 (diamond full height) | 5 | Equal to box height. Not in M:78. | `K17C_t1.json` box height `230`; PNG `229 px` at `G >= 64` (AA tips). | Exact match to guide. |
| 48 (above and below) | 5 | `(230 - 134) / 2 = 48`. | Matches `bar: 134` centred in `230`. | Exact match. |
| 68 (each end) | 5 | PROPOSAL replacing M:78/J `about 117 px`. Geometry: `96 x (1 - 134/460) = 68.03 px`. | PNG measured `68 px` left, `68 px` right. | Exact match to guide; changes entry (see Proposal 2). |
| 1384 (plain middle) | 5 | `1520 - 2 x 68 = 1384 >= max(360, 2 x 230) = 460` (M:431); `1384/230 = 6.017 >= 366/180 = 2.033`. | PNG measured `1,384 px` (`x 144..1527`). | Exact match to guide; exceeds M:78/M:431 run floor. |

All arithmetic in `ORDER.md:37, 41-47, 53-62` was independently checked (MEASURED) and is exact.

## The four PROPOSALs against the entry's own lines

Entry lines quoted verbatim from `game/references/kit/KIT-PARTS.md` (M) and `game/references/kit/kit_parts.json` (J):

- M:78: `| bar.escape.track | Thin Runner escape bar frame: gold line channel with small diamond ends. | painted: normal | HUD Runner fight | 225 x 8; about 300 x 8; about 420 x 10; about 760 x 12<br>MEASURED by eye on UI57-1_m4, plus or minus 30%; width follows the boss bar (STATED) | scaled whole to its height; the end caps keep their shape; nothing is stretched. G22 way 3: the run is laid by code from the piece's own cross-section (the median colour of each row of its painted plain run), with the grain of fill.goldleaf multiplied in at low strength; the painted end caps are kept | 600 x 180 px. Run asked 3583 px; plain run 366 px; each end cap about 117 px. Run rule: G22 way 3. Cutter delivers: two end caps that match and 366 px of plain run, from which code reads the cross-section. | magenta #FF00FF | K17 | Round 6 UI57-1_m4 (escape bar); only with fill |`
- M:450: `| bar.escape.track | track | K17 | 600 x 180 | 3, from the cross-section | 366 | 0.037 | two end caps that match and 366 px of plain run, from which code reads the cross-section | G22 way 3: ... |`
- M:21: `3. Paint size: about 6 px per pt of the largest drawn size, never under 180 px on the short side. Code measures each piece after the cut and sets its slice lines from the piece (STATED LR238 (4)).`
- M:355: `7. Slices: code measures the piece and sets the slice lines from it. The sizes in this order are what was asked, not what is used.`
- M:431: `The cutter delivers the two caps and a short plain run (360 px or twice the height, whichever is more).`
- J (`bar.escape.track`): `paint_px: [600, 180]`, `run_ordered_px: 366`, `plain_run: "plain run 366 px; each end cap about 117 px"`, `look: "Round 6 UI57-1_m4 (escape bar)"`.

1. **1520 x 230 instead of 600 x 180**: **Changes the entry's asked size and aspect ratio, while staying inside its scaling, floor, and Way 3 run rules.** M:78, M:450, M:172, and J all specify `600 x 180 px` (3.33:1) and `366 px` plain run. Asking `1520 x 230 px` (6.61:1) with a `1,384 px` plain run changes the entry's paint-size cell, though M:21 (`>= 180 px`), M:78 (`scaled whole to its height`), M:355 (`asked, not what is used`), and M:431 (`360 px or twice the height, whichever is more`: `460 px` at `230` high) permit a taller/longer Way 3 paint.
2. **A 68 px end instead of about 117**: **Changes the entry.** M:78 and J say `each end cap about 117 px` at `180 px` high (`117/180 = 0.650` of height). Here `68 px` at `230 px` high is `68/230 = 0.296` of height (equivalent to `53.2 px` at `180 px` high, less than half of `117 px`). Because M:78 says `scaled whole to its height; the end caps keep their shape`, this changes the rendered proportion of the end caps relative to the bar's height (a deliberate trade to fit root's 80 px limit and the stock cutter's support window).
3. **Dark iron diamonds with a thin gold edge line**: **Stays inside the entry's wording; relationship to `UI57-1_m4` is UNKNOWN without inspecting m4.** M:78 says `gold line channel with small diamond ends` and names neither solid gold nor dark iron for the diamond fill. This changes the prior K17A take 1/2 working pick (`small gold diamond end caps` in `SEND_K17A_t1.txt:23`), not M:78's text.
4. **UI57-1_m4 not handed in (K17A take 1 crop handed in instead)**: **Changes the entry.** M:78 and J explicitly name `Round 6 UI57-1_m4 (escape bar)` as the look source. Replacing it with a crop of K17A take 1 changes the entry's reference source (following root's Job 19 working pick and C:3's rule against whole sheets where a crop exists, at the logged risk that take 1's crop has pointed arrow ends).

## Checklist (C1 to C10) and lessons (L) audit: faults and replacement words

Checklist items C1, C2, C5, C6, C7 (N/A), C8, and C9 (working picks labeled, not presented as Brandon's or Project Planner's rule) pass. Measured word check on `K17C_t1_words.txt`: zero state words, control/device names, letters, numerals, or symbols asked for; `vial` appears only in the never list as allowed by L:26 because `UI17-1` is handed in.

Faults found in `r6/kit/orders/K17C/ORDER.md`:

1. **ORDER.md line 78 (and SEND_K17C_t1.txt line 9) — Send gate (C3)**: Picture 2 (`Rouge lite Game - Round 7 Kit K17A Take 1 Escape Track Crop - 708x182.png`) does not exist on disk yet. Keep as blocked until root cuts `[869, 612, 708, 182]` from K17A take 1 raw, saves the crop, and fills in its path and sha256 in both files.
2. **ORDER.md line 79 — Path incomplete (C3)**: The Path column lists only the directory `r6/kit/guides/` instead of the file's full path.
   - Put instead: `` `r6/kit/guides/Rouge lite Game - Round 7 Kit K17C Take 1 Layout Guide - 1672x941.png` (made with `r6/kit/tools/layout_guide.py` from `r6/kit/guides/K17C_t1.json`, sha256 1f06583217d315503c7cfb8fa4adc3a2a489ead599380f7030e2e1860129222b) ``
3. **ORDER.md line 114 — Misattributed quote (C9)**: Says `The K17 order said "small gold diamond end caps".` MEASURED: `r6/kit/orders/K17/ORDER.md:29` says `"two small diamond end caps"` (without "gold"). The exact phrase `"small gold diamond end caps"` is from `r6/kit/briefs/SEND_K17A_t1.txt:23` (`LDA_K17A_t1.txt:21`) and `r6/kit/briefs/K17A_t2_words.txt:5`.
   - Put instead: `The K17A take 1 send brief (SEND_K17A_t1.txt line 23) said "small gold diamond end caps".`
4. **ORDER.md line 116 — Incomplete L:6 citation (and omitted L:7 note)**: Says `There are no other pieces, so the 100 px between pieces of L line 6 does not apply.` MEASURED: L line 11 (point 6) says `leave at least 100 px of key between pieces and at the picture's edges`, so the 76 px left/right margins are below L:6's 100 px edge guideline (while above M:330's 48 px floor). Also, L line 12 (point 7) puts every long plate alone on a 3:1 sheet (`2172 x 724`); this order uses 16:9 (`1672 x 941`) per root's Job 19 mail (`ORDER.md:97`).
   - Put instead: `Margin 76 px left and right, centred top to bottom. This clears M:330's 48 px floor and follows K29 take 1's 76 px margin, but is below L point 6's 100 px edge guideline; using 16:9 (1672 x 941) instead of L point 7's 3:1 sheet follows root's Job 19 mail.`
5. **ORDER.md lines 122 to 123 — Missing explicit PROPOSAL tags (C10)**: Both lines list UNKNOWNs without a `PROPOSAL:` label.
   - Put instead on line 122: add `PROPOSAL: accept take 1 as painted; if check 10 or 11 fails alone, log it for root rather than running a third take the same way (M:361).`
   - Put instead on line 123: add `PROPOSAL: root cuts the crop and fills in its sha256 in ORDER.md and SEND_K17C_t1.txt before sending.`

Minor wording note (not a blocker): `K17C_t1_words.txt:5` says `its widest point on the end of the channel`. In `layout_guide.py:77-79` (`diamondbar`), the diamond's vertical peaks (top/bottom corners) sit at the rectangle's end (`x 124` and `x 1548`), while its inner angled sides meet the channel's outer edges at `68 px` in (`x 144` and `x 1527`). The guide picture and the `68 px` / `1384 px` numbers make the shape unambiguous, so no words edit is required.
