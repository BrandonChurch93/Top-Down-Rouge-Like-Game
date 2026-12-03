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

## Revision 4: the second redraw landing (`redraw/`)

Prepared by painter_ab (PAB-REDRAW-7) for root. As in revision 3, the pieces land beside the revision 2 parts under `references/kit/parts/redraw/` and replace nothing (pick 189). Revision 3's rows stand as written, except one: `card.frame.default.frame.png` (R1.1 take 3), whose picture is unchanged and whose words now read: "laid with a mirrored run a join showed at 311.3 x 126 pt (blind reading JR3b); laid under pick 221, the whole frame scaled 378/374 so that both posts are 315 px with no mirror or repeat, it was read without a join at 311.3 x 126 and 311.3 x 118 pt (blind reading JR4); not judged".

28 redraw pieces, all `not judged`, none `passed`, none `fault`. Each carries the line "cap join: read by eye, not by dE". Each painted piece read blind carries "read blind without a join (root, PAB-REDRAW-7)"; the two fixed pieces of the fifth list carry "a fixed piece of the fifth list, no run to read (root, PAB-REDRAW-7)". Each also carries: "painted on Project Planner's redraw order of Nov 30; not approved by Brandon".

Two pictures of one piece land side by side where root asked it: icon.crown takes 1, 2 and 4 (none marked as chosen), and the seal's star in two readings, RA5 take 1 (red wax) and RA5b take 1 (pale cream), neither marked as chosen: Project Planner rules which is used. header.plate lands take 3 under pick 227; take 2 is kept and not landed.

File names: `<part id>.<piece>.png` (pick 67). The four priority 2 pieces keep the cutter's names. Where revision 2 has the part, its piece name is used (button.small.gold.normal, badge.iron, timer.flourish.flourish, card.frame.dark.frame, ...). Where a part lands twice its piece name carries the take or the reading (icon.crown.crown_t1, seal.star_wax). The rest are painter_ab's names for root to confirm.

Held out of this landing: slot R1.14 take 3 and the Pause box R3.2h take 2 (each waits for Project Planner's word on the HUD's rim); plate.note RT12 (take to be named: root names take 2 or take 3 when the cutter's line and corner readings are in); the riveted pill R1.10c take 1 (not yet read blind); card.frame.evolved R1.4c take 2 (a join showed in the blind reading); every code whose last take has a measured fault.

| file | take | slices (from each side) | status |
|---|---|---|---|
| `redraw/section.pill.pill.png` | R2.13 take 2 | left 52 right 52 | not judged |
| `redraw/plate.wallet.plate.png` | R2.9 take 2 | left 54 right 54 | not judged |
| `redraw/button.gold.normal.png` | R2.1 take 2 | left 90 right 90 | not judged |
| `redraw/button.warn.normal.png` | R2.6 take 2 | left 38 right 38 | not judged |
| `redraw/button.small.gold.normal.png` | RA2g take 3 | rail T caps 110/110 paint px rail B caps 110/110 paint px | not judged |
| `redraw/button.small.iron.normal.png` | RA2i take 1 | rail T caps 96/96 paint px rail B caps 96/96 paint px | not judged |
| `redraw/badge.iron.png` | RA3d take 1 | rail T caps 50/50 paint px rail B caps 50/50 paint px | not judged |
| `redraw/badge.gold.png` | RA3g take 3 | rail T caps 44/86 paint px rail B caps 44/86 paint px | not judged |
| `redraw/strip.parchment.strip.png` | RA8 take 1 | rail T caps 210/37 paint px rail B caps 210/37 paint px | not judged |
| `redraw/pennant.victory.pennant.png` | RA6 take 1 | none: a fixed piece (SLICES.tsv has a header and no rail) | not judged |
| `redraw/timer.flourish.flourish.png` | RA12 take 3 | none: a fixed piece (SLICES.tsv has a header and no rail) | not judged |
| `redraw/plate.lesson.stud.png` | RA7b take 1 | none: a fixed piece (SLICES.tsv has a header and no rail) | not judged |
| `redraw/plate.notice.stud.png` | RA7d take 1 | none: a fixed piece (SLICES.tsv has a header and no rail) | not judged |
| `redraw/icon.crown.crown_t1.png` | RA9 take 1 | none: a fixed piece (SLICES.tsv has a header and no rail) | not judged |
| `redraw/icon.crown.crown_t2.png` | RA9 take 2 | none: a fixed piece (SLICES.tsv has a header and no rail) | not judged |
| `redraw/icon.crown.crown_t4.png` | RA9 take 4 | none: a fixed piece (SLICES.tsv has a header and no rail) | not judged |
| `redraw/seal.star_wax.png` | RA5 take 1 | none: a fixed piece (SLICES.tsv has a header and no rail) | not judged |
| `redraw/seal.star.pale.png` | RA5b take 1 | none: a fixed piece | not judged |
| `redraw/plate.level.plate.png` | RT1 take 2 | left 35 right 35 paint px (MEASURED.json paint_caps) | not judged |
| `redraw/pill.dark.plain.png` | RT3 take 1 | left 44 right 165 paint px (MEASURED.json paint_caps) | not judged |
| `redraw/button.iron.normal.png` | R2.2c take 2 | left 129 right 129 paint px (MEASURED.json paint_caps) | not judged |
| `redraw/button.dock.normal.png` | R2.5c take 1 | left 155 right 120 paint px (MEASURED.json paint_caps) | not judged |
| `redraw/header.plate.plate.png` | R2.10c take 3 | left 120 right 120 paint px (MEASURED.json paint_caps) | not judged |
| `redraw/plate.notice.frame.png` | RA7c take 3 | L 118 T 14 R 119 B 15 paint px (MEASURED.json paint_caps) | not judged |
| `redraw/card.frame.dark.frame.png` | R1.2c take 2 | L 30 T 30 R 31 B 30 paint px (MEASURED.json paint_caps) | not judged |
| `redraw/card.frame.gold.frame.png` | R1.3c take 1 | L 39 T 38 R 39 B 37 paint px (MEASURED.json paint_caps) | not judged |
| `redraw/link.chain.link.png` | RT7 take 2 | none: a fixed piece | not judged |
| `redraw/base.knight.base.png` | RT9 take 1 | none: a fixed piece | not judged |

Counts, revision 4: the 86 revision 2 pieces as in revision 2 (passed 41, fault 31, not judged 14), plus 13 redraw pieces of revision 3 and 28 of revision 4, all not judged. Root's count, not an approval.

A status is not an approval. Only Brandon approves a look.

## Revision 5: the third redraw landing (`redraw/`)

Prepared by painter_ab (PAB-REDRAW-9 and -10) for root. Priority 3, the icons and the pieces read blind with no join seen. It holds 61 fixed pieces from the 35 ledger rows (r6/kit/redraw/LEDGER-P3-ICONS.tsv, sha256 d5ae61b4cf52e96d24784b68e3474893af374db2dbabdbb144c4c7a2285fe443) that read "no measured fault, fixed piece, waits for landing 3", and 22 pieces with a run that were read blind in JR5 or JR6 with no join seen (r6/kit/redraw/ledger_in/JR5-JR6-cards-sizes.tsv, sha256 a7324adb04d9c562a11c89b8f19a169286e6fd5f11281e9b45ad65aa28695a78). They land beside the revision 2 parts under `references/kit/parts/redraw/` and replace nothing (pick 189). Revision 4's rows stand as written.

Pass 6 (PAB-REDRAW-14) adds button.danger R3.1 take 3; pass 7 (PAB-REDRAW-15, pick 244) adds bar.xp.track R3.21c take 2 (the native 2056 x 52 cut, one-direction repeat, its fault named), bar.bestlord.track R3.27 take 2 and bar.groove.track R3.23 take 2, the cuts the seats read in JR9. Every piece is `not judged` except header.bar R2.8c t3 and button.second2 R2.4c t1, which are `fault` with the reading written on them (Project Planner, answer 10); none is `passed`. slider.track R3.9 t1 is `not judged` and its words begin "HELD": held until JR10 is scored (root, PAB-REDRAW-14). Under pick 241 a not judged row names every fault its piece carries. Beside these: A fixed piece carries "a fixed piece, no run to read"; a piece with a run carries "cap join: read by eye, not by dE" and "read blind at <its card sizes>: no join seen (three seats; a reading, not an approval)". Each ends with "painted on Project Planner's redraw order of Nov 30; not approved by Brandon". A blind reading with no join seen is a reading, not a pass.

File names are the cutter's piece names (pick 67; working names, pick 230). The four JR5 pieces have names given by painter_ab, for root to confirm.

Held out of this landing (root, PAB-REDRAW-10 to -14): bar.boss.track R3.22 (a join shows in JR8); button.disabled R3.3 t2 (a join shows on all four JR9 cards; the cutter tries another lay for JR10); plaque.land R3.18 (not until the cutter has measured takes 3 and 4 against Project Planner's F2 band); plate.row and frame.page (provisional); card.frame.evolved R1.4c t4; the rim and face layers of the wells; RI.8's other takes; the HUD heights recut. Each is listed with its reason in LANDING-R3-REPORT.md.

| file | take | slices | status |
|---|---|---|---|
| `redraw/pips.diamond.filled.png` | R2.12 take 1 | none: a fixed piece | not judged |
| `redraw/pips.diamond.empty.png` | R2.12 take 1 | none: a fixed piece | not judged |
| `redraw/toggle.track.on.png` | R3.8 take 3 | none: a fixed piece | not judged |
| `redraw/knob.round.knob.png` | R3.8 take 3 | none: a fixed piece | not judged |
| `redraw/node.current.node.png` | R3.10 take 1 | none: a fixed piece | not judged |
| `redraw/path.dash.travelled.png` | R3.12 take 3 | none: a fixed piece | not judged |
| `redraw/banner.red.banner.png` | R3.13 take 1 | none: a fixed piece | not judged |
| `redraw/ring.medallion.ring.png` | R3.20 take 2 | none: a fixed piece | not judged |
| `redraw/bar.boss.twin.pin.png` | R3.26 take 1 | none: a fixed piece | not judged |
| `redraw/marker.chest.plate.png` | R3.30 take 1 | none: a fixed piece | not judged |
| `redraw/seal.collar.collar.png` | R3.31 take 3 | none: a fixed piece | not judged |
| `redraw/panel.parchment.ornament.corner.png` | R3.33 take 1 | none: a fixed piece | not judged |
| `redraw/pips.dot.filled.png` | R3.34 take 2 | none: a fixed piece | not judged |
| `redraw/pips.dot.empty.png` | R3.34 take 2 | none: a fixed piece | not judged |
| `redraw/medallion.element.medallion.png` | R3.34 take 2 | none: a fixed piece | not judged |
| `redraw/mark.chevron.mark.png` | R3.35 take 1 | none: a fixed piece | not judged |
| `redraw/icon.padlock.png` | RI.1 take 1 | none: a fixed piece | not judged |
| `redraw/icon.laurel_padlock.png` | RI.2 take 1 | none: a fixed piece | not judged |
| `redraw/icon.tick.png` | RI.3 take 1 | none: a fixed piece | not judged |
| `redraw/icon.coin_stack.png` | RI.4 take 1 | none: a fixed piece | not judged |
| `redraw/icon.hourglass.png` | RI.5 take 2 | none: a fixed piece | not judged |
| `redraw/icon.skull.large.png` | RI.6 take 1 | none: a fixed piece | not judged |
| `redraw/icon.level_star.png` | RI.7 take 1 | none: a fixed piece | not judged |
| `redraw/icon.single.card_pair.png` | RI.9 take 1 | none: a fixed piece | not judged |
| `redraw/icon.single.winged_heart.png` | RI.9g take 1 | none: a fixed piece | not judged |
| `redraw/icon.single.chest.png` | RI.9g take 1 | none: a fixed piece | not judged |
| `redraw/icon.reroll.png` | RI.10 take 1 | none: a fixed piece | not judged |
| `redraw/icon.hold.png` | RI.10 take 1 | none: a fixed piece | not judged |
| `redraw/icon.banish.png` | RI.10 take 1 | none: a fixed piece | not judged |
| `redraw/icon.skip.png` | RI.10 take 1 | none: a fixed piece | not judged |
| `redraw/icon.horse.black.png` | RI.11 take 1 | none: a fixed piece | not judged |
| `redraw/icon.horse.gold.png` | RI.11 take 1 | none: a fixed piece | not judged |
| `redraw/icon.horseshoe.png` | RI.12 take 1 | none: a fixed piece | not judged |
| `redraw/icon.book.png` | RI.13 take 1 | none: a fixed piece | not judged |
| `redraw/icon.menu.castle.png` | RI.14 take 1 | none: a fixed piece | not judged |
| `redraw/icon.menu.crossed_swords.png` | RI.14 take 1 | none: a fixed piece | not judged |
| `redraw/icon.gear.png` | RI.15 take 1 | none: a fixed piece | not judged |
| `redraw/icon.pause.png` | RI.16 take 1 | none: a fixed piece | not judged |
| `redraw/icon.back.png` | RI.17 take 1 | none: a fixed piece | not judged |
| `redraw/icon.turn.png` | RI.18 take 1 | none: a fixed piece | not judged |
| `redraw/icon.stepper.png` | RI.19 take 1 | none: a fixed piece | not judged |
| `redraw/icon.warning.png` | RI.20 take 1 | none: a fixed piece | not judged |
| `redraw/icon.controller_lost.png` | RI.21 take 1 | none: a fixed piece | not judged |
| `redraw/icon.portcullis.png` | RI.23 take 1 | none: a fixed piece | not judged |
| `redraw/icon.settings_tile.bell.png` | RI.24a take 1 | none: a fixed piece | not judged |
| `redraw/icon.settings_tile.painting.png` | RI.24a take 1 | none: a fixed piece | not judged |
| `redraw/icon.settings_tile.flag.png` | RI.24a take 1 | none: a fixed piece | not judged |
| `redraw/icon.settings_tile.controller.png` | RI.24b take 1 | none: a fixed piece | not judged |
| `redraw/icon.settings_tile.book.png` | RI.24b take 1 | none: a fixed piece | not judged |
| `redraw/icon.settings_tile.letter.png` | RI.24bg take 1 | none: a fixed piece | not judged |
| `redraw/icon.land_badge.tower.png` | RI.27 take 1 | none: a fixed piece | not judged |
| `redraw/icon.land_badge.flame.png` | RI.27 take 1 | none: a fixed piece | not judged |
| `redraw/plate.lesson.frame.png` | RA7a take 4 | L 30 T 29 R 30 B 30 paint px (MEASURED.json paint_caps) | not judged |
| `redraw/banner.save.plate.png` | RT11 take 2 | left 30 right 30 paint px (MEASURED.json paint_caps) | not judged |
| `redraw/bar.health.track.track.png` | RT2 take 3 | left 83 right 83 paint px (hud_recut/MEASURED.json new_caps) | not judged |
| `redraw/plate.note.plate.png` | RT12 take 4 | left 28 right 20 paint px (MEASURED.json paint_caps) | not judged |
| `redraw/tag.new.tag.png` | R3.28 take 2 | paint run of 240x87 px: T 44-196 of 240 (caps 44/44); B 44-196 of 240 (caps 44/44) | not judged |
| `redraw/field.text.field.png` | R3.19 take 3 | paint run of 969x154 px: T 83-886 of 969 (caps 83/83); B 83-886 of 969 (caps 83/83); L 29-127 of 154 (caps 29/27); R 28-127 of 154 (caps 28/27) | not judged |
| `redraw/banner.danger.plate.png` | R3.14 take 2 | paint run of 715x153 px: T 77-638 of 715 (caps 77/77); B 270-638 of 715 (caps 270/77) | not judged |
| `redraw/section.strip.gold.strip.png` | R3.6 take 3 | paint run of 864x108 px: T 108-756 of 864 (caps 108/108); B 108-756 of 864 (caps 108/108) | not judged |
| `redraw/button.iconbox.box.png` | R3.2 take 3 | paint run of 192x192 px: T 36-156 of 192 (caps 36/36); B 36-156 of 192 (caps 36/36); L 36-156 of 192 (caps 36/36); R 36-156 of 192 (caps 36/36) | not judged |
| `redraw/bar.escape.track.track.png` | R3.24 take 2 | paint run of 698x44 px: T 60-638 of 698 (caps 60/60); B 60-638 of 698 (caps 60/60) | not judged |
| `redraw/scroll.thumb.png` | R3.17 take 2 | paint run, read on the cutter's rotated diagnostic (36x127, the piece turned on its side): T 17-112 of 127 (caps 17/15); B 17-110 of 127 (caps 17/17) | not judged |
| `redraw/button.iconbox.pause.png` | R3.2h take 2 | L 53 T 53 R 53 B 53 paint px (hud_recut/MEASURED.json new_caps) | not judged |
| `redraw/pill.dark.riveted.png` | R1.10c take 1 | left 94 right 355 paint px (MEASURED.json paint_caps) | not judged |
| `redraw/panel.gold.panel.png` | R3.7 take 3 | paint run of 549x717 px: T 46-503 of 549 (caps 46/46); B 46-503 of 549 (caps 46/46); L 46-671 of 717 (caps 46/46); R 46-671 of 717 (caps 46/46) | not judged |
| `redraw/icon.stat.sword.png` | RI.8a take 2 | none: a fixed piece | not judged |
| `redraw/icon.stat.shield.png` | RI.8a take 2 | none: a fixed piece | not judged |
| `redraw/icon.stat.leaf_drop.png` | RI.8a take 2 | none: a fixed piece | not judged |
| `redraw/icon.stat.crossed_swords.png` | RI.8a take 2 | none: a fixed piece | not judged |
| `redraw/plate.name.mount.png` | RT5b take 2 | left 56 right 57 paint px (CUT FACTS.json paint_caps) | not judged |
| `redraw/well.art.normal.png` | RA4n take 1 | none: laid whole, 564x540, no slices, no mirror | not judged |
| `redraw/well.art.chosen.png` | RA4c take 1 | none: laid whole, 564x540, no slices, no mirror | not judged |
| `redraw/well.art.locked.png` | RA4l take 1 | none: laid whole, 564x540, no slices, no mirror | not judged |
| `redraw/header.bar.bar.png` | R2.8c take 3 | left 54 right 54 paint px (CUT FACTS.json paint_caps) | fault |
| `redraw/button.second2.plate.png` | R2.4c take 1 | left 107 right 107 paint px (CUT FACTS.json paint_caps) | fault |
| `redraw/slider.track.track.png` | R3.9 take 1 | paint run of 262x20 px: T 23-239 of 262 (caps 23/23); B 22-239 of 262 (caps 22/23) | not judged (HELD) |
| `redraw/plate.level.plate_h145.png` | RT1 take 2 | left 88 right 88 paint px (hud_recut/MEASURED.json new_caps) | not judged |
| `redraw/pill.dark.plain_h160.png` | RT3 take 1 | left 98 right 367 paint px (hud_recut/MEASURED.json new_caps) | not judged |
| `redraw/bar.xp.track.track.webp` | R3.21c take 2 | caps left 72 right 72 paint px; repeated tile X[189,1190) of 2056, original direction only (CUT FACTS.json) | not judged |
| `redraw/bar.bestlord.track.track.png` | R3.27 take 2 | caps left 66 right 51 paint px (CUT FACTS.json paint_caps); run X[66,2025) | not judged |
| `redraw/bar.groove.track.track.png` | R3.23 take 2 | caps left 30 right 30 paint px (CUT FACTS.json paint_caps) | not judged |
| `redraw/button.danger.plate.png` | R3.1 take 3 | paint run of 676x204 px: T 103-573 of 676 (caps 103/103); B 103-573 of 676 (caps 103/103) | not judged |

A status is not an approval. Only Brandon approves a look.

## Revision 6: the fourth redraw landing (`redraw/`)

Prepared by painter_ab (PAB-REDRAW-16) for root, from JR10 (scored 7:30 AM MT). Three rows of revision 5 change their words only: card.frame.default R1.1 take 3 (the mirrored repeat stands at its six longest uses, read blind in JR10), slider.track R3.9 take 1 (the words beginning HELD are replaced by its JR10 reading), button.danger R3.1 take 3 (its repeated run shows at both longest uses; it stays landed). 2 new pieces land beside them, each the cut the readers read (pick 244). All rows are `not judged`; none is `passed`. A reading is not an approval.

| file | take | slices | status |
|---|---|---|---|
| `redraw/bar.boss.track.track.png` | R3.22 take 2 | paint run of 2074x94 px: caps 79/79 native (centre x 79-1995); bands top/bottom 17/17 px | not judged |
| `redraw/plaque.land.plaque.png` | R3.18 take 3 | native slices 36 px each side (L/R/T/B); bands T 16 B 17 L 16 R 16 px; four 36 px cuts | not judged |

Not in this landing (root, PAB-REDRAW-16): frame.page RT5a take 1 (its band against F5 not yet measured); button.disabled R3.3 take 2 (shows at 1566 x 156 and 1002 x 102 px); plate.row (evidence only; a repaint under F3 is ordered); the three bought frames (call 3); card.frame.evolved (F7).

A status is not an approval. Only Brandon approves a look.

## Revision 7: the fifth redraw landing (`redraw/`, landing 5, on main at 7f90a1e)

Prepared by painter_ab (PAB-REDRAW-18) for root, from JR11 (r6/kit/redraw/ledger_in/JR11-cards-sizes.tsv, sha256 0efe8e34f7e97abb, and JR11-words-to-measure.tsv, sha256 14b548bc67fb1817; JR11 scored 8:21:28 AM MT, STATED by root; every seat 8 of 8 on the controls of both questions, STATED by root). Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look.

- plaque.land R3.18 take 3: words only. Its JR10 cards read "mirror-repeat only where needed", and the cutter measured that "all five reach once".
- button.dock R2.5c take 1: words only. The cutter measured no end rivets on it, and it is not painted again (pick 254).
- button.danger R3.1 take 3: JR11 still shows (one "yes" at both sizes, "vertical joins" about 62 and 95 px from the ends). It stays landed, and its status moves from not judged to fault (root, PAB-REDRAW-18b). Two calls are granted by a way not yet tried (R3.1c, pick 260); none is painted yet.
- field.text: the row field.text.field now points to `redraw/field.text.field_c2.png`, cut 2 of R3.19 take 3 (the outside alpha cleared; the tint on the edge's own pixels left and counted on the row). Its status is fault: JR11 reads its mirrored lay showing at 2088 x 394 and 969 x 394 px. **The old file `redraw/field.text.field.png` (landing 3) stays on main and no row points to it any more, until root removes it.** A lay by another way goes to JR12.
- button.disabled R3.3 take 3: new, as `redraw/button.disabled.plate.png` (fault). JR11 reads it clear at 1002 x 102 and 1566 x 156 px; the cutter's measured band and end-rail faults are on the row. The 970 x 90 px use keeps R3.3 take 2's route, and take 2 is not landed.
- icon.hits_taken RI.28a: new, as `redraw/icon.stat.hits_taken.png` (33 x 36 px, the cracked shield, cut to the one-colour stat set raster), not judged: a fixed piece with no blind reading. RI.28b, the struck heart, stays a draft (Project Planner proposal, 8:15 AM MT).
- card.frame.cosmetic frames 3, 4 and 5 (no row changed: these frames have no redraw row; their revision-2 rows are unchanged). JR11 read their take 3 (call 3's new rails) and it shows. On each card that shows (all four of frame_3 and of frame_4, three of four of frame_5), one reader names a step join 40 to 60 px from the corners on the rails call 3 painted; on frame_3 a second reader is unsure ("cross-line under corner studs"); nobody names studs (no "rivet or blotch" answer). Take 3 is not landed, and what is on main stays. Lays by way 3 (take 2 whole with its corners, the rails from its own row medians) go to JR12 (STATED by root, PAB-REDRAW-18; ledger pass 9).
- frame_3 (JR11-002 594 x 624 px (New LR rails once; take 2 corners and the other two sides held.): join shows, rivet or blotch does not show; join: yes "left and right rails, sharp step joins 40 px from corners"; JR11-024 962 x 734 px (New LR rails once; take 2 corners and the other two sides held.): join shows, rivet or blotch does not show; join: yes "left and right rails, step joins 50 px from corners", unsure "left and right rails: cross-line under corner studs, about 52 px down"; JR11-025 969 x 754 px (New LR rails once; take 2 corners and the other two sides held.): join shows, rivet or blotch does not show; join: yes "left and right rails, step joins 55 px from corners", unsure "left and right rails: cross-line under corner studs, about 57 px down"; JR11-034 1698 x 303 px (New LR rails once; take 2 corners and the other two sides held.): join shows, rivet or blotch does not show; join: yes "left and right rails, step joins 55 px from corners", unsure "left and right rails: cross-line under corner studs, about 57 px down").
- frame_4 (JR11-008 594 x 624 px (New TB rails once; take 2 corners and the other two sides held.): join shows, rivet or blotch does not show; join: yes "top and bottom rails, sharp step joins 45 px from corners"; JR11-013 969 x 754 px (New TB rails once; take 2 corners and the other two sides held.): join shows, rivet or blotch does not show; join: yes "top and bottom rails, step joins 60 px from corners"; JR11-023 962 x 734 px (New TB rails once; take 2 corners and the other two sides held.): join shows, rivet or blotch does not show; join: yes "top and bottom rails, step joins 55 px from corners"; JR11-029 1698 x 303 px (New TB rails once; take 2 corners and the other two sides held.): join shows, rivet or blotch does not show; join: yes "top and bottom rails, step joins 60 px from corners").
- frame_5 (JR11-001 969 x 754 px (New TB rails once; take 2 corners and the other two sides held.): join does not show, rivet or blotch does not show; JR11-009 962 x 734 px (New TB rails once; take 2 corners and the other two sides held.): join shows, rivet or blotch does not show; join: yes "top and bottom rails, step joins 55 px from corners"; JR11-030 594 x 624 px (New TB rails once; take 2 corners and the other two sides held.): join shows, rivet or blotch does not show; join: yes "top and bottom rails, step joins 45 px from corners"; JR11-033 1698 x 303 px (New TB rails once; take 2 corners and the other two sides held.): join shows, rivet or blotch does not show; join: yes "top and bottom rails, step joins 55 px from corners").

MEASURED in this revision's kit_parts_status.json: 128 redraw rows; passed 0, fault 5, not judged 123.

## Revision 8: the sixth redraw landing (`redraw/`, landing 6, on main at c44d981)

Prepared by painter_ab (PAB-REDRAW-19) for root, from JR12 (r6/kit/redraw/ledger_in/JR12-cards-sizes.tsv, sha256 3f1cb3f2871ce802, JR12-RESULT-states.tsv, sha256 829e4eea406fcadc, and JR12-words-to-measure.tsv, sha256 687b20f323c168a3; JR12 scored, all three seats count on both questions (STATED by root, PAB-REDRAW-19)). Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look. Bins follow the ledger's rule from the cutter's tests, not the readings.

- card.frame.cosmetic frame_3 RA1.3L take 2 (lay B): new, as `redraw/card.frame.cosmetic.frame_3_t2.png` (fault).
- card.frame.cosmetic frame_4 RA1.4L take 2 (lay B): new, as `redraw/card.frame.cosmetic.frame_4_t2.png` (fault).
- card.frame.cosmetic frame_5 RA1.5L take 2 (lay B): new, as `redraw/card.frame.cosmetic.frame_5_t2.png` (fault).
- button.disabled R3.3 take 2: new, as `redraw/button.disabled.run970_t2.webp` (not judged), for the 970 x 90 px use only, laid by G22 way 3 as read clear in JR10 (JR10-022). Take 3 (`redraw/button.disabled.plate.png`) keeps 1566 x 156 and 1002 x 102 px. The two share no name.
- field.text.field (cut 2 of R3.19 take 3): words only. Laid by way 3 it read without a join or a mark at 2088 x 394 and 969 x 394 px in JR12; its bin stays fault (likeness).
- JR12 read lay A (the call-3 rails) of all three frames showing on all four cards; lay A does not land.

MEASURED in this revision's kit_parts_status.json: 132 redraw rows; passed 0, fault 8, not judged 124.

## Revision 9: the seventh redraw landing (`redraw/`, landing 7, on main at 34871fe)

Prepared by painter_ab (PAB-REDRAW-21) for root, from JR13 and JR14 (STATED by root, PAB-REDRAW-21; files in r6/kit/redraw/ledger_in/). Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look. Bins follow the ledger's rule from the cutter's tests, not the readings.

- frame.page RT5a, the hybrid: new, as `redraw/frame.page.corners_t2.png` (the four corner blocks, from take 2) and `redraw/frame.page.rails_t1.png` (the four rails, from take 1), laid together; not judged. JR13: clear at 1920 x 1080 and 2048 x 1536 px; take 2 alone shows its joins at both and is the fallback. The readers' flecks above the top rail are with the cutter to measure (pick 289); this piece may be replaced.
- card.frame.cosmetic frame_4: lay B2 replaces lay B (JR13 clear on all four cards); `redraw/card.frame.cosmetic.frame_4_t2.png` is the same bytes, so only its recipe and words change; still fault by the cutter's band measure.
- button.danger R3.1c take 1: new, as `redraw/button.danger.plate_c_t1.webp` (fault: T4 local bevel 4.45/4.80 dE; end rivet boxes 56x57/57x57 px against the 47 px guide). JR13 clear on all four cards; the second call is not spent.
- plate.row.normal R1.12n take 3 by way 3: new, as `redraw/plate.row.normal_t3.webp` (fault: the cutter's T4 on the rails as painted). JR14 clear at all five uses; T3 held by Project Planner's measure; the fourth call is not made.
- plinth R3.32 take 1 at its painted size: new, as `redraw/plinth.turning_t1.webp`, 1712 x 414 px (not judged). Foot line UNKNOWN until the cutter measures it (pick 290). Take 2 (the four-point star) replaces it only if it holds the six checks.
- header.bar: words only; JR14 read take 6 showing at all four uses by way 3 and as painted at 1179 x 216 px; take 3 stays shown with its fault.

MEASURED in this revision's kit_parts_status.json: 137 redraw rows; passed 0, fault 10, not judged 127.

## Revision 10: the eighth redraw landing (`redraw/`, landing 8, on main at ed9c602)

Prepared by painter_ab (PAB-REDRAW-22) for root, from the cutter's measures (r6/kit/redraw/ledger_in/). Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look. Bins follow the ledger's rule from the cutter's tests, not the readings.

- frame.page RT5a, the hybrid: final as filed. Both pictures (`redraw/frame.page.corners_t2.png`, `redraw/frame.page.rails_t1.png`) go from not judged to fault: an outer rail-edge fault, the readers' flecks being a dark purple tint in the rail's own first row (1920 x 1080 px: 30 tinted and 42 darker px over art x 844 to 1144; 2048 x 1536 px: 9 px near x 949); 0 px removed.
- header.bar: words only; nothing lands and no further lay is coming; the cutter's answer to pick 288 and the step measures at x 54 and 1125 are on the row.
- plinth R3.32: the foot line is 0.308 H (pick 290; 127.4 px on take 1); take 1 stays the piece (pick 292). Take 2 (the star) lands beside it as `redraw/plinth.turning_t2.webp`, fault (T2 corner spread 6 against 4 RGB; one 3 px alpha-zero hole inside the rear stone contour; changed outside the centre mark).
- button.danger plate_c_t1 and plate.row normal_t3: the readers' words measured by the cutter are on the rows (weak broad shading, no hard seam; weak upright grain; the "brown band" is the bottom rail's own median rows).
- field.text: the old `redraw/field.text.field.png` is still on main with no row; removals are left to Project Planner.

MEASURED in this revision's kit_parts_status.json: 138 redraw rows; passed 0, fault 13, not judged 125.

## Revision 11: the ninth redraw landing (`redraw/`, landing 9)

Prepared by painter_ab (PAB-REDRAW-24) for root. Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look. Bins follow the ledger's rule from the cutter's tests, not the readings.

- plinth R3.32 take 3: new, as `redraw/plinth.turning_t3.webp`, fault: ground and cut checks hold, but the picture changed outside the star box. No further star call; take 1 stays the piece; the star goes on Brandon's stand-in list with take 3 named as the look (pick 295).
- card.frame.evolved R1.4c take 5: new, as `redraw/card.frame.evolved.frame_t5`, the shown take, fault (band 57/57/55/56 px against 50; sharp cap-to-rail colour changes). JR15: binding clear at all seven uses, strict not judged at all seven; two of three readers name a darker block or collar on the side rails at five uses (the cutter is measuring it).
- card.frame.evolved R1.4c take 6: new, as `redraw/card.frame.evolved.frame_t6`, fault (one opaque key-hue pixel, an outright T2 fail; near-shoulder T4 peaks). The revision-2 row card.frame.evolved.frame (K20) is not changed.
- header.bar: words only; Project Planner's four widest boxes and his words; take 3 stays as landed with its fault, no further call.

MEASURED in this revision's kit_parts_status.json: 141 redraw rows; passed 0, fault 16, not judged 125.

## Revision 12: the tenth redraw landing (`redraw/`, landing 10)

Prepared by painter_ab (PAB-REDRAW-25) for root. Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look. Bins follow the ledger's rule from the cutter's tests, not the readings.

- icon.stat, entry RI.8: six more stat icons, each a fixed piece, not judged, as the four of landing 3: `redraw/icon.stat.heart.png` (RI.8ag take 1, 36x33), `redraw/icon.stat.blue_gem.png` (RI.8b take 1, 36x36), `redraw/icon.stat.horseshoe.png` (RI.8b take 1, 36x36), `redraw/icon.stat.pouch.png` (RI.8b take 1, 33x36), `redraw/icon.stat.sun_ring.png` (RI.8b take 1, 36x33), `redraw/icon.stat.magnet.png` (RI.8bg take 1, 35x36). The cutter's T6 passes on all six; the cutter lists no fault on these takes.
- field.text: the old `redraw/field.text.field.png` (landing 3, no row pointed to it) is taken out of main; `redraw/field.text.field_c2.png` stays the piece (Project Planner, 10:41 AM MT; root, PAB-REDRAW-25).

MEASURED in this revision's kit_parts_status.json: 147 redraw rows; passed 0, fault 16, not judged 131.

## Revision 13: the twelfth redraw landing (`redraw/`, landing 12)

Prepared by painter_ab (PAB-REDRAW-27) for root. Landing 11 carried report files only, so this revision sits on revision 12. Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look. Every new row is not judged (picks 296, 308, 311, 313, 327); the cutter's status and words are on each row as he wrote them.

- icon.achievement, entry RI.26: eight of the nine emblems, each a fixed piece: `redraw/icon.achievement.dawnbringer.png` (RI.26a take 1, 228x228), `redraw/icon.achievement.rider_of_every_beast.png` (RI.26a take 1, 228x228), `redraw/icon.achievement.unbroken_oath.png` (RI.26a take 1, 228x228), `redraw/icon.achievement.forge_master.png` (RI.26b take 1, 228x228), `redraw/icon.achievement.bound_in_union.png` (RI.26b take 1, 228x228), `redraw/icon.achievement.unscathed.png` (RI.26b take 1, 228x228), `redraw/icon.achievement.all_six_ablaze.png` (RI.26c take 1, 228x228), `redraw/icon.achievement.slayer_of_hosts.png` (RI.26c take 1, 228x228). keeper_of_the_bestiary waits for landing 13 (JR17 read rows like text lines on it; take 2 is cut and is read in JR18; picks 323 to 325).
- icon.element, entry RI.25: all six element marks: `redraw/icon.element.storm.png` (RI.25a take 1, 186x186), `redraw/icon.element.steel.png` (RI.25a take 1, 186x186), `redraw/icon.element.frost.png` (RI.25b take 1, 186x186), `redraw/icon.element.holy.png` (RI.25b take 1, 186x186), `redraw/icon.element.blight.png` (RI.25b take 1, 186x186), `redraw/icon.element.fire.png` (RI.25a take 2, 186x186). Fire is take 2, with the cutter's two tiny islands written as its fault; JR18 reads it (pick 327).
- slot.hud, entry O9: `redraw/slot.hud.slot.png` (RO9 take 1, 220x220), beside the revision-2 part slot, which is not changed. Its rim is a look question for Project Planner and Brandon (pick 311).
- icon.lesson.mouse, entry O7: `redraw/icon.lesson.mouse.lit.png` (RO7 take 1, 78x114), `redraw/icon.lesson.mouse.unlit.png` (RO7b take 1, 78x114). The unlit is its own paint under lit's alpha byte for byte (pick 307, 313).
- The cutter's letter check fires on the ordered models themselves, so its tokens judge nothing on these illustrations (pick 314); JR17 read 15 of its 16 real cards clear, and every JR17 card here is clear.

MEASURED in this revision's kit_parts_status.json: 164 redraw rows; passed 0, fault 16, not judged 148.

## Revision 14: the thirteenth redraw landing (`redraw/`, landing 13)

Prepared by painter_ab (PAB-REDRAW-28) for root. This revision sits on revision 13 (landing 12). Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look. Each bin is set from the cutter's tests by painter_ab's standing bin rule (pick 241), not by a blind reading; the cutter's status and words are on each row as he wrote them.

- The four long pieces JR19 read: `redraw/bar.boss.dread.png` (R3.25 take 3, 1875x152, not judged); `redraw/plate.boss_name.png` (R3.5 take 2, the edge way, 1809x159, not judged); `redraw/flourish.rule.png` (RO5 take 2, the edge way, 1185x72, not judged); `redraw/ribbon.card.png` (RO6 take 2, 555x108, fault). JR19: each "does not show" (plate.boss_name by two counting readers after the set-aside, three without it, "not judged" the strict way); each reads clear of a step or break across the run, or where it meets an end, at the size it is drawn. Clear is not "passed" and not an approval.
- `redraw/toggle.track.off.png` (RO3 take 2, the exact-alpha edge way, 273x117, not judged), beside `redraw/toggle.track.on.png` (R3.8 take 3, landing 3), with the on alpha byte for byte. Not in a blind reading.
- `redraw/icon.achievement.keeper_of_the_bestiary.png` (RI.26c take 2, 228x228, not judged): the ninth emblem. JR18 read take 2 clear of writing (Q1 no / no / no). Take 1 stays in the record with its JR17 fault and does not land.
- `redraw/panel.parchment.ornament.corner.png` (R3.33 take 1, the cutter's second cut, 216x162, not judged) replaces the 72x54 file of landing 3 at the same path (Project Planner's Ask 2: "Ask 2: taken. My side loads the 216 by 162 px ornament at landing 13 into the same box.").
- Words changed, picture unchanged: `redraw/icon.element.fire.png` now carries JR18 (JR18-002, Q1 no / no / no = clear) and the cutter's answer on its two islands (his job 2 mail).

MEASURED in this revision's kit_parts_status.json: 170 redraw rows; passed 0, fault 17, not judged 153.

## Revision 15: the fourteenth redraw landing (`redraw/`, landing 14)

Prepared by painter_ab (PAB-REDRAW-29) for root. This revision sits on revision 14 (landing 13). Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look. The bin is set from the cutter's tests by painter_ab's standing bin rule (pick 241); the cutter's readings and words are on the row as he wrote them.

- `redraw/slot.hud.final.png` (ASK5 take 1, 220x220, not judged): the HUD slot with the gold rim, as Take B lays it, made by code by look_developer_b from `redraw/slot.hud.slot.png` (RO9 take 1); no model call, no raw. Alpha unchanged; 6,644 px of RGB changed, all within 8.0 px of the outer contour. It stands beside `redraw/slot.hud.slot.png`, which is not changed. Project Planner's side loads it as slot.hud.final (Ask 5, P2C-179 (g), 4:33 PM MT). Not in a blind reading.
- The rim's colour, two readings side by side, no line set: look_developer_b's rim median RGB 246, 188, 62 beside card.frame.evolved's rail 249, 192, 65; the cutter's 244 / 186 / 59.5 beside 243 / 178 / 54, 7.45 dE.

MEASURED in this revision's kit_parts_status.json: 171 redraw rows; passed 0, fault 17, not judged 154.

## Revision 16: the fifteenth redraw landing (`redraw/`, Redraw Mend 1, landing 15)

Prepared by painter_ab (PAB-REDRAW-31) for root. This revision sits on revision 15 (landing 14). Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look.

Two pictures are replaced at their own paths by their mended bytes, on Project Planner's ruling P2C-186 (g) (his working pick, not Brandon's; root's pick 377). By code: pixels carrying the key's tint (alpha above 0 and B - G at least 10, or B - G at least -5 with R - G at least 60; it flags 0 px of each piece's own opaque body) on one edge line were cleared to (0, 0, 0, 0); nothing was painted; 0 px differ outside that line (MEASURED). Take and bin are unchanged.

- `redraw/button.iron.normal.png` (R2.2c take 2, not judged, 1500x156): row 0 (the top row of pixels, above the rim's light line), 1,448 px cleared. Was sha256 `4109f0d869da535539822290bcddf481ac2e54e823ef8efe9ac951f796b98a65`, 354,334 B, md5 `3d1e51d9bc3e7092298124dea6f88ec5`; now sha256 `b233528e28d3d8fcab14ba7bdf4a2e23fe2f403ce92be0bf1c4bf48e56d2c708`, 337,800 B, md5 `7120cce221aa0deb20b6f4d26ff8bd52`.
- `redraw/button.small.gold.normal.png` (RA2g take 3, not judged, 1278x192): column 0 (the left column of pixels), 42 px cleared. Was sha256 `be0b1f2b9ee3d2b7f773e2397c964b5592a17ff7dd38506b2d07e486cff88ef3`, 196,149 B, md5 `f09b7e32e39c77886a33dd562f75e1af`; now sha256 `d4fec92dd4714945e9408370e619a146716167002bced0cbaefe657c8e927d2f`, 195,868 B, md5 `8b9d838f9c2dd8716cde4c8e6b210494`.
- Other pixels with the key's tint on these two pictures (other edges, and the soft contour within) are named in the record, not changed.

MEASURED in this revision's kit_parts_status.json: 171 redraw rows; passed 0, fault 17, not judged 154.

## Revision 17: the sixteenth landing (`parts/` and `redraw/`, Redraw Mend 2, landing 16)

Prepared by painter_ab (PAB-REDRAW-32) for root. This revision sits on revision 16 (landing 15). Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look.

42 pictures are replaced at their own paths by their mended bytes (22 directly under `parts/`, 20 under `redraw/`), on Project Planner's word of 5:50 PM MT, Dec 1 (his, not Brandon's). By code, Mend 1's rule, line by line: on each line position read as the key's line (painter_cd's PCD32 scan and its eye sort; on the two Mend 1 buttons also his 8x stretches, PCD33), pixels carrying the key's tint were cleared to (0, 0, 0, 0); nothing was painted; 0 px differ outside those lines on every picture (MEASURED). WebP files are written lossless with exact pixels and checked by decoding. Where a picture's control failed, only the pixels the scan itself counted were cleared; the record names them. Takes and bins are unchanged. The cutter's readings on these rows were taken on the pre-mend files and are not taken again.

| file | lines | px cleared | was sha256 | now sha256 |
|---|---|---|---|---|
| `banner.danger.banner.webp` | 1 | 817 | `1d0633d22fca2146b165d06e3eb9092dc78b154372b5b520cda6bec583657c5e` | `14dcd88c5bc7140ecfacc7ad51b9b5148d280c01767ce91fc4b8852642822705` |
| `bar.xp.track.track.webp` | 1 | 14 | `36526639b459a41f36f995e6482bc0267dcb1fdf2e703d50be7070bda8a31ea4` | `444a33da10f41bb4986805b95e95fb7b547ddf281c16ae5476e7737940d2569b` |
| `button.iconbox.normal.webp` | 2 | 25 | `6f0b486ae7c1dd3383b27ea903bbc86256305574ae6ccbed5aec7646073dd501` | `16ee69533ef8175d5266e3eeffb224034ca00fce11f3b373dc75cac08a6fb3c2` |
| `button.iron.normal.webp` | 2 | 58 | `1cf5e170e375a1c9aee777b117f776dde0bc12042db2238f551e36bbeddbc4eb` | `5e27f9d87b3e5744ac585708b69f9bf1918986f2314726541dfec157937cdbd4` |
| `cap.dpad.cap.webp` | 1 | 69 | `6a313bd8ab75cb91ea41de47cfb2159da2f1cd9be687106b86a21890ef9794cc` | `3812a160e897fb1c39485999af2bff5050b6f4e54b7ee591998d0876ee78e4ed` |
| `card.frame.cosmetic.frame_5.webp` | 2 | 292 | `a568cd2d31e526500274150b835196c58e249e38e32d39aaefb4492639be535f` | `9cb026f834518b84a62182c2c08fdc4564076ee56946d7d43c70fffaf70cfa48` |
| `card.frame.cosmetic.frame_6.webp` | 1 | 409 | `a41aeee479566689257540866e33537ad395423db0966777214e3ba870d8052c` | `185b513262f07fbe8e8d80ab5b89bd38155fbc2562c5c30c3346ccfb7fe50670` |
| `chip.selected.webp` | 2 | 117 | `e6e55b6856965fb6628a1aa622e8d63851b72ae3db1c850f874129399b181e3c` | `a54151188ab5c788dfd8ec9df6ef89ac750f526a41ada540bccf6b9640e34df2` |
| `chip.unselected.webp` | 2 | 250 | `e3dc1ac86d09e6333b78459046b812d88b13d6e9da39bbfdd943d753eda4afcc` | `6edb89fc195f798c77550ddc33e21461f1f189df06f3680a9dd34c85fbc35a3b` |
| `node.current.webp` | 1 | 5 | `cdec8778425f4defb25512cd493035356a3f429c068722f6fc24a944e523d895` | `e9625a89de3423acc7c5f38c86bb3637f27502188ba1cf5efef58c99b12c0b01` |
| `panel.crest.crest.webp` | 1 | 7 | `39889ef12f05532c655d46a4e78e96a5b1453d22bd125cfe034874ce877cff34` | `8dbc04ef0c4344801e8dd45de892055d50d8b0a7971c1c7244a9ead76591ae7c` |
| `panel.frame.frame.webp` | 2 | 66 | `800870d36798207664b24ed19325b48827e7609364b4f2fa659773159558071e` | `cd916398007f19a315fabf406e53eadab5325bcd17e2acf999906d15eb730eb4` |
| `path.dash.travelled.webp` | 2 | 62 | `098a52ef16bf5efdf175723db983967608d8efc14f4e0b4a028ab657dbf787c1` | `ec2c32a87838f07b464b4de9b3c32f9cc92e6f6171fe96c374226345cb923636` |
| `plate.row.row.webp` | 1 | 127 | `da85c6606bee5c4a7ac763efb241ccfebc0a558276cb6c1201cecfdeefe150e1` | `2ec468732f93f798ad7d3038410b5655927209c8f7a89c5e422693b6ef3ccbfd` |
| `redraw/button.danger.plate_c_t1.webp` | 1 | 34 | `7218bada099ad279137fbbe4f25aff79972ee32b9edab264bfdc9849defc0400` | `221c702ec2537985cf1495fef69a78d19a7bc0d2c343eb46001fb096e00cae4c` |
| `redraw/button.disabled.plate.png` | 1 | 1,833 | `d5101fbbc0cd0385d4cd19aa501530818e735eafaba40ba97985cce715983708` | `3c78cd04c482f17cbefb78cfbf9e2fa8c52ee9ed50ef5a2a85209805eb911967` |
| `redraw/button.iron.normal.png` | 32 | 92 | `b233528e28d3d8fcab14ba7bdf4a2e23fe2f403ce92be0bf1c4bf48e56d2c708` | `9acd947bcb0532a92c39308e99556d072651a5ece47b437f731eca2133b97cef` |
| `redraw/button.small.gold.normal.png` | 45 | 121 | `d4fec92dd4714945e9408370e619a146716167002bced0cbaefe657c8e927d2f` | `ba0c3849094d76dc6973c161c7766429f338e52f95edfdbd247cfce6d5f55fd3` |
| `redraw/card.frame.cosmetic.frame_3_t2.png` | 2 | 36 | `7d9df6deebbb585a56973415c53569039a796d1b7af66175a65866d7e9000b84` | `b75ec4b578770568f8ec51e14cf3df3908ade3e6ef1152ebdc1378bd61583bfd` |
| `redraw/card.frame.cosmetic.frame_4_t2.png` | 1 | 48 | `a18af841a203f51efd90cad2a381e3a65d43a1ecbcc67db11f44e613757d0490` | `623dd681fc0bbec9d56c37da3383af0569b01aabb1b701c948a7032884c4bcab` |
| `redraw/card.frame.cosmetic.frame_5_t2.png` | 10 | 2,681 | `d72465a4859967d0e46acc484139b68401b486c96b8506ab184da4eb72f36929` | `a3b14af19138e9fa39d8e2db0ddca21c7121d00039abdec00de07c6fdb479868` |
| `redraw/card.frame.evolved.frame_t6.webp` | 2 | 10 | `502e6238f9c824baf28cfacd2c2d1fdf21a48d5cd344cb920a7b50fb6b63d33d` | `5708babb759336c98eb60942622dca8c3da9df6daf55379eb334dc2ae0d112f0` |
| `redraw/card.frame.gold.frame.png` | 1 | 906 | `f0198cf0f6e0240d2b02a28167e54ab2bcb7da65375addac11e1f6664c2b9a5c` | `ba3c92d051d8bea770a6ef17a914c819e99374b48df195a3e9ce57d312a5b909` |
| `redraw/field.text.field_c2.png` | 1 | 589 | `d629f29aff2d015a8243310ef42e78ed3dc1b26f243e619a72a1762ede111a5c` | `ec422cda272c7a6e253f19f822b37f4f7fe082fc406cb204bdd9ac8bd2445f8c` |
| `redraw/flourish.rule.png` | 1 | 12 | `e076940f1d3b9c19a60c0f20abad0ce09593dcbd093810925d6f01ffbfe97866` | `9f37b7acd7b304aef25de678b865581228f6e035f63884c22c47d21b67036178` |
| `redraw/frame.page.rails_t1.png` | 1 | 7 | `2c0a62016acc92b8bbe1f2e846b7fd71b63d01483705e27badc99531d97d146b` | `cbf717edc41f1a799496e678ec78d407ec605cc347b688e17c1b98f51a5809d7` |
| `redraw/header.bar.bar.png` | 1 | 103 | `576f6fe68fb7dac6367354c5d60b1b977e13cf80c2a0fb2ad647f229bbaded14` | `935e9721b8c35f8ae847fbf0db3f363d71b920a7768747b6c2eb148d07715bc4` |
| `redraw/pennant.victory.pennant.png` | 1 | 231 | `23b1977223fbeec3861ab3143fa00bdc6640e9232be5a7ec861a18f722c4e85d` | `f6907144736e76d2e7ce73d73e48d66fedd215ff9055f2e24dd6b6e405d42fc2` |
| `redraw/plaque.land.plaque.png` | 1 | 1,763 | `971cfa35b307b1e6388ea53ed306b1fa57f9cdf80de7029b55b736d58351e1ab` | `3753e3b7278de523d41bc53cd42e414482dece6aa625ad11b338d0b22bd09c88` |
| `redraw/plate.row.normal_t3.webp` | 3 | 326 | `d5c35eb609ea7d7985f164027c014563080648ce1220c3b9a79b2c8dca6668bb` | `bb3be6ee0fd92c0d2a76f1b8d8cc5607c017b1eca527d69fcb31036930fbf2ef` |
| `redraw/plinth.turning_t1.webp` | 5 | 116 | `52d41899e2b4cc6b7cc384898a75a2f41d0756c8e4eb445b00595ff694fc1c63` | `e93043d4f3bc4af2180baeb906a741619f1ee53f564e806e7e5ca1b500c0f8c0` |
| `redraw/plinth.turning_t2.webp` | 4 | 389 | `9e48059c77b40f3d43da8643b54a363554a8ad0391b86f6b0fe96fba452b42c3` | `62ded60d4d0eb930cde8bc208278f718c8bb94aa7b72ab19a636083142c08701` |
| `redraw/plinth.turning_t3.webp` | 4 | 104 | `78d1b141eb682137cf6fb0d22cbf02d224105f7df1ab19a83da30b11978a3d11` | `2fe8fa37c6895329e6b13d9107c3d61877d53eee26516af574b31bd71dfaa957` |
| `redraw/tab.selected.png` | 1 | 266 | `b71025ea63e20fb83ee7b38d1fee1311974d9a05805d2899bbbea8b7daffb0c9` | `0c61bd142bcf059dc37ac3168003cf3f1b4cf75f4fd0d29b925079ce38027419` |
| `ribbon.caption.ribbon.webp` | 1 | 112 | `2a56c11ae15d4efbebf11db2620c22c93d0a3cd9e0b8ead38e3353a6b32d2abe` | `be5515eea13eea7b0659eec40820be68c6933aba9fac16cb8d0f688e0cbe67ee` |
| `scroll.thumb.webp` | 1 | 27 | `6ecb7645f40250b31fffeaaaf562181af8139196dd13719868e2ef63c6b5638a` | `28b7eafdddcd103178125fec9055fcf3a56d83f5964b6953eb6e9c614efc9ee2` |
| `seal.seal.webp` | 2 | 12 | `58ba890842cf2c7926d616138636bb907e77f90e9fc330b208eab08cf52aee11` | `a4402ebcd9e9f78eac60b4613c7d92dc0b5d64b874dc96175cabe4a986e0b9db` |
| `slot.slot.webp` | 1 | 9 | `44f5924cd1373abadc17f5ffe8c2c020f9ac97bcca2531430fc90182ccc5e377` | `761e4095010dc740593d5155ebef27d0142c72ef42ba9d34b036de296337cc6d` |
| `stepper.plate.plate.webp` | 1 | 12 | `05f59867065f240d45335c3e6fdc2da213be85527bdcfca3f73279adbab83d62` | `1054c9b164ead04d46a65a64a2550d1817d2e2e9e75ddc21109fbd637cd9acb0` |
| `tooltip.plate.webp` | 1 | 7 | `69255fefebdb01e2360eafffee7b2f95e61216377f0d4289d8762dc671965b79` | `95f0fb3de9920641a9f0d1bbf9dd2a15abde40efa20b13528b375e96c2791b80` |
| `tooltip.pointer.webp` | 1 | 46 | `ef15ee4a0123ffebfef3c78b71803403e47af8ae61cf223740ce7a8c7f9fd968` | `fbc7bac744b9188f503a513ea7bc07e2b76dfe8bc183623d923f24c779600f6f` |
| `well.art.well.webp` | 1 | 92 | `fb1abdcc0fb2c394d770246331b0361d169ea65fd5694b947c7c0db8b10af6f7` | `9b0638f9b556a049d1c24cf54fb14efb7a003592bd81b1319aa4e4d1e9ea2dba` |

MEASURED in this revision's kit_parts_status.json: 171 redraw rows; passed 0, fault 17, not judged 154.

## Revision 18: Redraw Mend 3 (`redraw/plaque.land.plaque.png`)

Prepared by painter_ab (PAB-REDRAW-40) for root. This revision sits on revision 17 (landing 16). Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look.

One picture is replaced at its own path by its mended bytes, on root's pick 430 (2:23 AM MT, Wed Dec 2): `redraw/plaque.land.plaque.png`. Mend 2 (landing 16) cleared line F083 (row 0) of the key's tint and left 93 px of alpha over 0 there in 16 broken runs (Mend 2's class S; mean luma 33.5), which show as small dark dashes on the gold top rim (Project Planner's Mail 29, 2:13 AM MT, Dec 2; MEASURED by root). By code, on row 0 only, every px of alpha over 0 was cleared to (0, 0, 0, 0); nothing was painted; size 1927 x 681 and mode RGBA unchanged; 0 px differ in rows 1 to 680 and row 0 holds 0 px of alpha over 0 (MEASURED, by decoding the written file). Take and bin unchanged (R3.18 take 3, not judged); measured_on_sha256 unchanged: the cutter's readings on this row were taken on the file before the mends, as in pick 377. Whether the top wants a dark line painted back is a question of look and is not opened here (pick 430).

| file | lines | px cleared | was sha256 | now sha256 |
|---|---|---|---|---|
| `redraw/plaque.land.plaque.png` | 1 | 93 | `3753e3b7278de523d41bc53cd42e414482dece6aa625ad11b338d0b22bd09c88` | `41c361a3127f6fc35588d858ed9925bc1a2848862b090889fb946b779f7bbe43` |

MEASURED in this revision's kit_parts_status.json: 171 redraw rows; passed 0, fault 17, not judged 154.

## Revision 19: landing 23, Redraw Mend 4 (`redraw/card.frame.gold.frame.png`)

Prepared by painter_ab (PAB77) for root. This revision sits on revision 18. Root's working picks and Project Planner's proposals; nothing here is Brandon's rule or an approval. A status is not an approval. Only Brandon approves a look. Root named this landing Redraw Mend 4 (PAB78); the name Redraw Mend 3 stays with revision 18, the land plaque.

Edge mend only. One picture is replaced at its own path, on root's working pick after the cutter's proposal: `redraw/card.frame.gold.frame.png` takes the bytes of the cutter's take A of KBA-REDRAW-62 ("Rouge lite Game - K07 Gold Frame - Edge Take A - Clear Top Row.png"). Mend 2 (landing 16) left 265 ink px on row 0, 236 of them in 78 runs on the top run (Project Planner's composer read, his Mail 31, point 11; MEASURED by root and by painter_ab's survey PAB76). Take A sets row 0 to (0, 0, 0, 0): 266 px change (the 265 ink px and 1 px of alpha 0 with RGB (0, 0, 1)); nothing is painted; size 1191 x 531, mode RGBA and the slice 39, 38, 39, 37 are unchanged; 0 px differ in rows 1 to 530 (MEASURED, by decoding). Take B (Cut Top Row, 1191 x 530) is kept as a filed take in the drafts. Take and bin unchanged (R1.3c take 1, not judged); measured_on_sha256 unchanged, as in pick 377.

| file | lines | px changed | was sha256 | now sha256 |
|---|---|---|---|---|
| `redraw/card.frame.gold.frame.png` | 1 | 266 | `ba3c92d051d8bea770a6ef17a914c819e99374b48df195a3e9ce57d312a5b909` | `f16b41cfe2e845dd564148a0aa14234409b1fbf64ff48b5aae2b39c8f27949bd` |

MEASURED in this revision's kit_parts_status.json: 171 redraw rows; passed 0, fault 17, not judged 154.

## Revision 20: landing 25, Edge Mend 1 (18 pictures, 22 outside lines)

Prepared by painter_ab (PAB79) for root. This revision sits on revision 19. Root's working picks; nothing here is Brandon's rule or an approval. A status is not an approval, a count is not an approval, and only Brandon approves a look.

Edge mend only. Eighteen pictures are replaced at their own paths by the cutter's Edge Take A of KBA-REDRAW-63 (knight_builder_a), the bytes as they lie in his two stored zips: 14 under `parts/` and 4 under `parts/redraw/`. Each take sets only the listed outside lines to (0, 0, 0, 0); nothing is painted; size and mode are unchanged; 0 px differ off those lines (MEASURED by decoding, by root's table ROOT-EDGE63-TAKES-CHECK.tsv and again by painter_ab's read PAB79-TAKES-READ.tsv, 80 rows, 0 disagree). The first line exposed by each clear passes the unchanged REDRAW-62 test (MEASURED by the cutter and by root): a count, not a verdict on any look. Take names, bins and counts stay as they are, and measured_on_sha256 is unchanged, as in pick 377 and landing 23. The three inner lines the finder listed stay not judged.

Two stopped takes do not land and are kept in the drafts as evidence: `redraw/banner.red.banner.png` (top) and `redraw/panel.parchment.ornament.corner.png` (left), whose first exposed line faults on the same test. Those two pieces keep their earlier bytes here.

Join read, from data only (PAB79-JOIN-READ.tsv): of the 22 cleared sides, 0 are laid flush against another piece or a repeat (join), 17 are free and 5 are UNKNOWN, so no take is held. Held is not a fault, and nothing is judged by this read. The UNKNOWN sides:

- `badge.iron.webp` top: references/kit/KIT-PARTS.md:99; references/kit/kit_parts.json:2505
- `badge.iron.webp` left: references/kit/KIT-PARTS.md:99; references/kit/kit_parts.json:2505
- `bar.groove.track.track.webp` top: references/kit/KIT-PARTS.md:79; references/kit/KIT-PARTS.md:192
- `redraw/bar.boss.track.track.png` bottom: references/kit/parts/kit_parts_status.json:4443; references/kit/KIT-PARTS.md:76
- `redraw/plinth.turning_t2.webp` top: references/kit/parts/kit_parts_status.json:4575; references/kit/parts/kit_parts_status.json:4557

| file | outside lines cleared | px changed | was sha256 | now sha256 |
|---|---|---|---|---|
| `badge.iron.webp` | top, left | 246 | `7a572d7082374fb525220a21a104ff14de8408bc9016c466f8a0871b8e08c26d` | `8ad30a7a47f2759a37846b7b9d1cab49a6033099304054c8c4d5f181ae90ece9` |
| `bar.groove.track.track.webp` | top | 37 | `9ccd5d3274a2935cb40f15d6f8ce0c4354811589d528a710725eaabe5ffb0b6c` | `eac3b811f92bfab57540d6cb8dce3f209f7b0bd55da8d0ebf5f16d4a8d8ce5a3` |
| `bar.health.track.track.webp` | top | 38 | `e3a3a73dae2e79ecab81573d11c1247e49e1b7692ea52ac7f5928cbd7261311d` | `cd30e34e20c729a816dfd71c95a2cfea907a365621c1cad48aa9cadf15d0d610` |
| `bar.xp.track.track.webp` | top | 204 | `444a33da10f41bb4986805b95e95fb7b547ddf281c16ae5476e7737940d2569b` | `c621b8b4bfdb8467f842f5c436514595be2743e9fd07588a2f76148a2006d1f3` |
| `button.small.gold.normal.webp` | bottom | 130 | `fb4abf7b03dffa34cb3938b08379e5229c59a4c3c5792bae69c7db3f73ab9fe0` | `630c6045f69da0a779fb45eb09e9e4e6cdab7932582cfe9e6967ae51f3aa3ebc` |
| `button.small.iron.normal.webp` | top | 36 | `b77d0deafc967b7d1bd6fa450071e42bfeb940d55312a15eac85a32f883355fa` | `8cd538137eb9182e666cae3106eb61faf14c01731c7637c50771731646599383` |
| `cap.bumper.cap.webp` | top, right | 120 | `aab5d46b7fcd4aa8fce4b9414d94d673ee755d50dc1961ebe1e8dd0fd66b7117` | `5968f801a6dea6cf2780caa1af1e49aad4610b6c6ed735310f135e3b5a66976b` |
| `card.frame.cosmetic.frame_2.webp` | left | 61 | `5335d880178c653d0e8db9109441f50e800b8ff22885b0e390c920ea6a19b02f` | `1caaf65ae610ed4342ef80b5ebd45a4ab63f44bd4ca58a786b6553088bcdbe87` |
| `card.frame.cosmetic.frame_4.webp` | top | 47 | `13646e6d51ff9e78fb43baed45f7ccb4134f6e189d51df0ef094b4ea45baea50` | `1fbe602c5f610f231c44037a652bd787696d73431be52f9c2b842901c97475e9` |
| `chip.selected.webp` | top | 451 | `a54151188ab5c788dfd8ec9df6ef89ac750f526a41ada540bccf6b9640e34df2` | `213fc74e78a336b9b93ca9171406f0109428e6d3bdc019176fae5cddc63e8ccc` |
| `field.text.field.webp` | top, right | 143 | `6097ac99bcd51c3d58fcc26400be2dca04a57dc87afac012f84f154f60fd28fc` | `f41a1d2a5b50478a01f631579b226a88a60d7eec48e2725728d7844daef14d88` |
| `key.wide.cap.webp` | top | 190 | `5f641ace99263a407721b33687f8931b2d88d2d04a963b5bd66f9fd72ba56df1` | `1c8633e2071ea71b0e77283c257e726381bb4d2a970e76261e82a47db77995cf` |
| `redraw/bar.boss.track.track.png` | bottom | 494 | `0f9a2f9eaede7982c3e2a2f59570e644fa69781b83c994a42e04533dbba0d014` | `43a6c26b76bb40e6351c451f73b636985180ee54a18decb309d612c808a68b28` |
| `redraw/button.disabled.plate.png` | top | 161 | `3c78cd04c482f17cbefb78cfbf9e2fa8c52ee9ed50ef5a2a85209805eb911967` | `31058c18c4f3c3f1f7cfd482acd5d8e34deb849d010e41b3c999eeb167c517f7` |
| `redraw/card.frame.cosmetic.frame_5_t2.png` | right | 18 | `a3b14af19138e9fa39d8e2db0ddca21c7121d00039abdec00de07c6fdb479868` | `a16cd59086d5bfd1b7508ea14bb3e5ae019bcb8380a14209981b61a60115f36d` |
| `redraw/plinth.turning_t2.webp` | top | 42 | `62ded60d4d0eb930cde8bc208278f718c8bb94aa7b72ab19a636083142c08701` | `d96dcef74f467fb6b19c172ff359a874b0022c108e76b177c567458945e93a38` |
| `ribbon.caption.ribbon.webp` | top, right | 217 | `be5515eea13eea7b0659eec40820be68c6933aba9fac16cb8d0f688e0cbe67ee` | `63d341104d97e7635ef4760090099de300953b75725729cf066580dde7d47ce2` |
| `stepper.plate.plate.webp` | top | 251 | `1054c9b164ead04d46a65a64a2550d1817d2e2e9e75ddc21109fbd637cd9acb0` | `aabca1620604f6f91e14cb9f9abc5146c66e505fc798b83e6f22d6df516f7b93` |

MEASURED in this revision's kit_parts_status.json: parts fault 31; parts not judged 14; parts passed 41; redraw_parts fault 17; redraw_parts not judged 154 (the same as revision 19).

## Revision 21: landing 28, one redraw piece (`redraw/icon.packs.png`)

Prepared by painter_ab (PAB92) for root. This revision sits on revision 20. Root's working picks; nothing here is Brandon's rule or an approval. A status is not an approval, a count is not an approval, and only Brandon approves a look.

Brandon's two words, 'Take B' (the reference chat, stamped 7:00 PM MT, Dec 2), pick the PACKS door icon and approve no picture. Nothing goes under `references/approved/`, and the piece is `not judged`: not passed, not fault.

One piece lands beside the others under `references/kit/parts/redraw/` and replaces nothing, as the twenty pieces of part `icon` landed in the third redraw landing (revision 5, landing 3, commit 27fe086d). Revision 20's rows stand as written.

Where the cut comes from: the fitted cut of Take B of ASK6A (the tied bundle; painted by look_developer_a, cut by knight_builder_a), byte for byte: 33,688 bytes, 135 x 132 px, sha256 `56e941b9fa4dff2210b2926278dc76916be21ef1563bbb3c67659e940059f1b0` (MEASURED). Its source is `r6/kit/redraw/inbox/x_kba_ASK6A_icon_packs_cut/Rouge lite Game - Round 7 Kit Icon Packs Take B Tied Bundle Cut - 135x132.png`, the same bytes as the draft on main at `references/drafts/round-7/kit/looks/icon-packs-takes/Rouge lite Game - Round 7 Kit Icon Packs Take B Tied Bundle Cut - 135x132.png` (MEASURED: the same git blob id). The cutter's reading of this cut is line 77 of `Icon Packs cutter readings.tsv` (sha256 `d5a91b58fd9f6edecff98762bd4ff88cbfbc2a2fdc4458d577cf5f61f6944fb5`).

The rows: part `icon`, piece `packs`, under `redraw_parts` in `kit_parts_measured.json` and in `kit_parts_status.json`, and one row each in the two TSVs with variant `redraw`. `slice_kind` is `fixed` and `filed_size` is `135x132`, as the other icons' rows have them. No other row changes. `references/kit/kit_parts.json` and `references/kit/KIT-PARTS.md` are not touched: none of their 64 parts is an icon.

| file | take | slices | status |
|---|---|---|---|
| `redraw/icon.packs.png` | ASK6A take B | none: a fixed piece | not judged |

MEASURED in this revision's kit_parts_status.json: parts fault 31; parts not judged 14; parts passed 41; redraw_parts fault 17; redraw_parts not judged 155 (revision 20 plus one redraw piece not judged).
