# Kit parts

Every cut piece of the Round 7 kit at its standing take: 86 pieces of 64 parts, indexed by the part ids in `../kit_parts.json`. Each piece has a status line in `kit_parts_status.json` (and the same rows in `kit_parts_status.tsv`). The measured slice values are in `kit_parts_measured.json` and `.tsv`.

For 13 pieces (K24 nodes and crest, K26) the filed file is the whole r5 cut (root's working pick 66); the file the As It Stands sheet showed is recorded in `shown_on_as_it_stands_sheet_from`.

## The three statuses

In Project Planner's words (KP42, KIT-RULINGS-2.md):

> Ruling: confirmed, with three bins and not two. Passed. Shown with a fault. Not yet judged. A count is not an approval, and only Brandon approves a look.

> Not yet judged: a row the stock cutter cannot score and no proved seat has read. It is never counted with the faults and never with the passes.

> Filing (KP15): `references/kit/parts/` takes every piece at its standing take, each with a status line in the parts data: `passed`, `fault` (the fault's words beside it), or `not judged`. Why: the screens must be composed from the whole kit, and a fault is best judged in its place on a screen. A composed screen prints under it every part it uses that is not `passed`. No screen is called final while it uses one.

Counts, revision 2, over the 86 pieces: passed 41, fault 31, not judged 14 (revision 1 filed passed 39, fault 35, not judged 12). Root's count, not an approval.

Revision 1's words for node:current and cap.dpad:cap named how a blind card was built; revision 2 takes that out (root's working pick 71). The As It Stands sheets of landing 19 show passed 36, fault 39, not judged 11: they were drawn from the Job 5 Recovery cuts for K24 and K26, and before the KG3 and KG19 proofs came in. Where a proof changed a word, `proof_words` and `proof_evidence` give it; `as_it_stands_word` keeps the sheet's word.

A status is not an approval. Only Brandon approves a look.

`bounded: true` marks a piece whose check 11 was read at the spec's named sizes (KG24); that read is kept apart from the stock row, and the status shown is the stock row's.

## Which rulings these words already carry

Applied (their proofs are in): KG3 (stray islands), KG19 (mirrored ends), KG8 (names by the painter's order), KG24 (a bounded read is kept apart), KG22 (dark chroma floor, root's working pick 72: met as worded; on parchment one seat of six found the high row; the eight pieces it clears carry that in proof_words). Words changed but not ruled: KG23 and KG26 (the six K30B pips: body, loose-island and halo rows pass; the danger-hue row fails on faint pixels, and whether that row counts a pixel so faint is not ruled; a recolour is a proposal and is not filed). Read at the named sizes only, so bounded: KG11 (the two tabs fail even so; pill.dark and plaque.land pass there and stay not judged). Not yet applied to these words: KG2 (the cutter's proof disagrees with the ruling's figure; button.gold keeps "The key varies at corners"; put to Project Planner), KG13, KG15, KG9, KG14 and KG18, how a blind reading clears a check 6 flag (pick 70; dot_empty keeps its letter words), and KP42's rule for frames (no laid frame has had its frame read, and no laid frame is filed as passed; frame.ready is a fixed piece, scaled whole, with no made join, and is filed as passed). So these counts will move again; each change will come as a new revision of the two status files.

## File names

Pick 74: the second floor picture is filed as `floor.iron.floor.2274x1422.png` (K04 take 1 enlarged by the picture model), listed under `variants` of `floor.iron` / `floor` in the JSON and on its own `variant` row in the two TSVs; it is not one of the 86 pieces and is not in the count. It is filed as the PNG bytes the cutter read, so its extension is .png.

Pick 67: the parts folder's file names follow KIT-PARTS.md line 364 (`<part id>.<piece>.<ext>`) and not the house form, because the compose tool reads a part by that name; each piece's house-named source file and its sha256 are in the status data (`source`, `sha256`).

`<part id>.<piece>.<ext>`, after the spec's example `dk_compose/parts/tab.selected.webp` (KIT-PARTS.md line 364). Where the cutter's size matcher swapped names, the piece is bound by the painter's stated order (KG8); the source file is listed in `source`.

## Sources (sha256)

- `r6/kit/status/tools/AS-IT-STANDS.tsv`: `276111c2f7a611c2d3c3f2fba9277be351c2609b94b463b9a66bd30871830e73`
- `game/references/kit/kit_parts.json (version 3.2)`: `5b5624256aa89f664bca30c634319d3e392982f99859668370cf9b70ec602933`
- `game/references/kit/KIT-PARTS.md`: `d30eaef634107fd47536181a6a6fbf96e7f1e057f19d62b27a67442b06658e09`
- `r6/pp/in/repo_21397e6/KIT-RULINGS-2.md (KP42)`: `c51bc1ec0a290882916572a66a6d945098895d531965c586d41d8ce3800311a5`
- `r6/kit/KIT-TRACKER.md`: `54bd3d042022e07d4441f38685407b76a0c456df4187b08a977f0783e5a517b2`

## Revision 3: the first redraw landing (`redraw/`)

Prepared by painter_ab (PAB53) for root. Root's working pick 189: redraw pieces land beside the revision 2 parts under `references/kit/parts/redraw/` and replace nothing until Project Planner says which way. The 86 pieces above and their rows are unchanged; their counts stand as written.

Thirteen redraw pieces, all `not judged`, none `passed`, none `fault`. Each carries the line "cap join: read by eye, not by dE" (Project Planner, answer B1 of 1:21 AM, Dec 1). `plate.row` row, `card.frame.cosmetic` frame_2 and frame_6 also carry "blind join reading JR1b: no seat of three saw a join or a mark at the sizes laid". The ten painted pieces also carry: "painted on Project Planner's redraw order of Nov 30; not approved by Brandon". The three `card.frame.cosmetic` frames are bought frames scaled by the cutter and were not painted; they carry: "scaled from the bought frame on Project Planner's redraw order of Nov 30 (a bought frame, not painted); not approved by Brandon". (Wording of the three bought frames set by root at landing; painter_ab's build is kept at r6/kit/out/pab53/land_r1_asbuilt_pab/.)

The rows are in `kit_parts_status.json` under `redraw_parts`, in `kit_parts_measured.json` under `redraw_parts`, and in the two TSVs as rows whose `variant` is `redraw`. In the status TSV the painter, the cutter and the B1 slices are in the `evidence` column, so that the revision 2 rows keep their bytes.

File names: `<part id>.<piece>.png`, the form of pick 67 (KIT-PARTS.md line 364). They are the PNG bytes the cutter cut and read, so the extension is .png (the rule this README gives for the second floor picture). The slices are knight_builder_a's, from `x_kba_SLICES_B1/SLICES.tsv` (where each run begins, pick 206). The painted takes, their words and the cutter's landing sheets are under `references/drafts/round-7/kit/`.

| file | take | painter | slices (B1, px from each side) | status |
|---|---|---|---|---|
| `redraw/card.frame.default.frame.png` | R1.1 take 3 | look_developer_b | left 43 top 30 right 39 bottom 33 | not judged |
| `redraw/tab.selected.png` | R1.7 take 4 | painter_ab | left 60 right 64 | not judged |
| `redraw/tab.unselected.png` | R1.7 take 4 | painter_ab | left 64 right 64 | not judged |
| `redraw/chip.selected.png` | R1.8 take 4 | painter_ab | left 41 right 42 | not judged |
| `redraw/chip.unselected.png` | R1.8 take 4 | painter_ab | left 38 right 32 | not judged |
| `redraw/pill.dark.pill.png` | R1.10 take 2 | painter_ab | left 40 right 41 | not judged |
| `redraw/pill.pale.pill.png` | R1.11 take 1 | painter_ab | left 15 right 15 | not judged |
| `redraw/plate.row.row.png` | R1.12 take 3 | look_developer_a | left 507 top 64 right 99 bottom 61 | not judged |
| `redraw/panel.crest.crest.png` | R1.5 take 3 | look_developer_a | none: a fixed piece, no row in SLICES.tsv | not judged |
| `redraw/seal.seal.png` | R1.6 take 1 | look_developer_a | none: a fixed piece, no row in SLICES.tsv | not judged |
| `redraw/card.frame.cosmetic.frame_1.png` | bought frame, scaled by the cutter (pick 182); no painted take | none (bought frame) | left 25 top 25 right 23 bottom 24 | not judged |
| `redraw/card.frame.cosmetic.frame_2.png` | bought frame, scaled by the cutter (pick 182); no painted take | none (bought frame) | left 26 top 27 right 26 bottom 27 | not judged |
| `redraw/card.frame.cosmetic.frame_6.png` | bought frame, scaled by the cutter (pick 182); no painted take | none (bought frame) | left 27 top 28 right 27 bottom 29 | not judged |

Counts, revision 3: the 86 revision 2 pieces as above (passed 41, fault 31, not judged 14), plus 13 redraw pieces not judged. Root's count, not an approval.

A status is not an approval. Only Brandon approves a look.
