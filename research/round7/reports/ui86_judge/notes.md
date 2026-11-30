# ui86_judge: notes (question 7 of the reference chat's seven)

Written Nov 30, 2026, about 12:15 AM MT. Read-only on tdr_r6, tdr and r6_drafts. No web reading was done (not got to); this is a rule of method, not of look.

## (a) The UI86 entries and the lines that disagree

Command: `cd /home/user/workspace/tdr_r6 && python3 research/round6/tools/entry.py UI86`; detail in `references/ROUND6-screens-run.md` lines 1344-1350 (UI86-1), 1420, 1496, 1572 (not in ROUND6-screens-menus.md: the entry's own `file` field says `ROUND6-screens-run.md`); data in `references/ROUND6-ENTRIES.json`.

- MEASURED: four entries, UI86-1 to UI86-4, each "follows UI54-N m3: Land rule / Sand Ridges", way `by code`, pictures to draw 0. The four are word for word the same but for the device and the Test's px numbers.
- The lines that disagree, inside the one entry:
  1. Change: "Replace the oversized tan bracket with a 1.50×0.45 L version aligned crosswise to the carrier's attack; no danger red."
  2. Keep: "Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks". The Round 5 bracket is an unobscured mark, and it is painted into the ground. Read by the letter, Keep says leave it and leave the ground.
  3. Way: `by code`. Prompt line 72: "by code: no call to the picture generator." LR95 (LEAD-RULINGS.md line 152) lets code lay a mark as an overlay only "where the true mark ... covers the mark as drawn". A smaller mark cannot cover a larger one (numbers in b), so a by-code replace must also take old paint off the sand, which the entry never says how to do.
  The Keep line is a block line shared by all 28 moment entries of UI86 (same words on m1 to m7 of every shape); it was not written for m3. That is the cause.
- Where the note about leftovers comes from. MEASURED by grep (`rg -i "leftover|left over|painted over"`): 0 hits in the UI86 entries, 0 in ROUND6-*.md and ROUND6-ENTRIES.json, 0 in LEAD-RULINGS.md, 0 in prompts/08-round-6-the-fixes.md, and in SHEETS-PLAN.md only line 180 (a Round 1 pickup row, not section 11). It is none of the four places asked about. It is the reference chat's own root's working pick, made on the strips and written in its README: line 111 (AT93: "Leftovers of the old drawn lane are shown, not painted over"), line 313 (AT180-3: "Root ruling: a leftover is shown, not painted over. This goes to Project Planner with the AT180-2 gap."), and line 42 (UI66). In that README "root" is the reference chat's lead, not Project Planner (line 450: "/root's floor-join working pick"). So question 7 is the run's own strip habit meeting a screen entry whose Change needs the opposite.
- UNKNOWN: the exact words of question 7 in the 11:50 PM mail (not on disk for me).

## (b) The Round 5 picture and the Round 6 result

Round 5 clean originals written with `clean_copy.py UI54-N /tmp/dk_clean/UI54-N --width 0`. Opened: `r5_m3_all.jpg` (all four shapes), `r5_bracket_crops.jpg` (2x crops), `r5_UI54-3_m3_full.jpg` (upright phone, whole), `tight_UI54-N.png` (mask checks).

- What the bracket is (MEASURED, looked): on the LA4 sand floor, two pale tan stone end caps shaped like [ and ], facing each other, with a strip of combed sand between them. It is painted as part of the ground, lit and shaded like it. It stands next to a large Gnoll; on the computer, iPad and sideways shapes it is clear of every body; on the upright phone it lies just under the large Gnoll's feet (a few px of gap). The ribbon reads "Ride around the sand ridge. Use it to block bolts."
- Size of the old bracket (MEASURED, rough: pale-stone mask R>195, G>160, B>100 in a tight box; about ±10 px), against the entry's 1.50×0.45 L:
  | shape | clean size | px per L (scaled from the Test) | old bracket | 1.50×0.45 L is |
  |---|---|---|---|---|
  | UI54-1 computer | 1717×916 | 71.5 | about 92×49 px = 1.3×0.7 L, upright | 107×32 px |
  | UI54-4 sideways | 1844×853 | 69.5 | about 98×49 px = 1.4×0.7 L, upright | 104×31 px |
  | UI54-2 iPad | 1448×1086 | 69.6 | about 102 px long = 1.5 L, lying across at a slant | 104×31 px |
  | UI54-3 upright phone | 852×1846 | 69.7 | about 171 to 185 px long = 2.5 to 2.7 L, slanted | 104×31 px |
  So the old bracket is too wide on all four (about 0.7 L against 0.45) and far too long only on the upright phone. The evidence line's "approximately 1.6 L" fits none of the four exactly. On no shape does a 1.50×0.45 L mark cover the old one: old stone and combed sand would stick out on every shape, most on the phone.
- The Round 6 result: UNKNOWN. MEASURED: the pushed snapshot (e11161a) has no UI86 moment. `clean/` has no file with UI86 in its name, `prompts/` has none, `LANDED.json` has no UI86 picture, and README has only the four label lines 493 to 496. I cannot say what was removed or whether it reads at phone size. When it lands, check: (1) old-bracket pixels outside the new mark; (2) the patch seam on the sand, whose wind ripples run through the old bracket, so a careless patch shows as a smooth blot; (3) at 1179 px wide the new mark is 145×43 px (48×14 pt), tan on orange sand beside tan paving of the same colour. In Round 5 the phone bracket is findable mostly because it is 2.5 L long; at 1.5 L it may sink into the paving. That is a reading risk to measure, not a finding.

## (c) Other entries with the same pattern

Command: over ROUND6-ENTRIES.json, way `by code`, Change matching remove|delete|erase|replace|take out|paint out|strip the|drop the, and Keep matching leftover|leave|left as|stays|intact|untouched|floor pixels|all unobscured marks|unchanged. MEASURED: 13 entries. (Across all ways, Change-removes with leave/stays wording: 8, of them 5 by code.)

| Entry | Change against Keep | What the run did (its README) |
|---|---|---|
| UI86-1 to -4 m3 (4) | Replace the bracket; Keep all unobscured marks | Not in the snapshot. STATED by the lead: follows the Change, by code, on a copy |
| AT160-2, AT164-2, AT166-2 (3) | "Replace the red threads / hairline fan"; Keep "Leave all body poses, props and floor pixels intact on the art originals" | Did not touch the originals. Made a separate 12 L proof plate; all PASS (lines 170, 179, 184; 671, 677, 680: "named held arts are unaltered and shown separately") |
| AT158-1 | "Replace the gold strike line"; Keep "Leave the close pose art intact" | Separate 16 L arena plate, PASS (line 669) |
| AT95-1 | "Remove it at Recovery" (the fan); Keep unchanged shield and hands | By code, PASS, "zero overflow/outside changes"; a "legacy fading fan" is retained (line 534) |
| UI61-1 to -4 m1 (4) | "If the old outline is baked in, replace only its action facing"; Keep "the untouched battle frame" | No UI61 line in the README at this snapshot. UNKNOWN |

Leftovers the run does show today (README, not found by the grep above because their entries do not word it so):
- AT93-2 m1-m5 and AT93-4 m1-m5 (line 105, 111): the old lane WAS removed by code outside the new lane, with floor copied from sibling moments, feathered 3 px, bodies masked with a 3 px margin. What is left: 388 to 499 px on AT93-2 ("mostly the floor's own pink flowers") and 129 to 411 px on AT93-4 ("thin pieces of the old outline next to Vane and, on m5, beside the blade"). PASS.
- AT161-3 (lines 299, 673): 55 old pixels, all inside the protected body/shrine region; kept, logged, PASS with a plate.
- AT180-2, AT180-3 (lines 313, 705): 144 of 1,595 and 382 old pixels; donor floor failed the run's 6/255 seam gate, so the original is kept whole and a plate carries the true mark.
- UI66 (line 42): the off picture has "the old marks removed by inpainting; its leftover outer glow is Round 5's and is left."
So the run's real practice is already: take the old mark off by code where clean floor can be had, never touch a body, and name what is left. UI86 differs only in that it has no sibling frame with the same floor (m1 to m7 are seven lands), so the patch must come from the same picture.
Not opened by me: AT93-4 m5, AT95-1, UI66. Their leftovers are STATED from the README.

## (d) README "Edits that needed a redraw" (lines 742 to 756)

Twelve lines: UI75-1 m1 to m6 take 1 (computer) and UI75-2 m1 to m6 take 1 (iPad). Store, layout B, follows UI40-1 and UI40-2.

- The list's way: `edit`, one picture each. Change: "Keep the split scene; align the fixed detail/action block below the preview across all tabs and put the selected item's name next to Buy; enlarge any undersized controls or text without moving the split."
- Does the edit change the frame's shape? MEASURED: no. Round 5 clean UI40-1 m1 to m6 are 1671 or 1672 by 941, Round 6 UI75-1 are 1671 or 1672 by 941; UI40-2 and UI75-2 are all 1448 by 1086. So by the letter of section 11 ("A change to a picture's shape, size or framing is always drawn again") these are not shape errors.
- They are still an error of the list, of another kind: one Change asks for the same block in the same place on six pictures and for larger controls. Six separate edits cannot hold six pictures pixel-equal. That is a re-layout, and section 11 has no word for it.
- What the run did (STATED, `prompts/UI75-1_m1_t1.txt`): "Draw again"; m2 drawn first, then "m1/m3-m6 anchored to UI75-1_m2_t1.webp for pixel-locked header, tabs, and BUY dock." MEASURED in LANDED.json: all 12 pass on take 1 and are shown. This was the right call.
- Looked at (`ui40_vs_ui75_m1.jpg`): UI75-1 m1 and UI75-2 m1 keep the Round 5 look; the iPad tabs are taller with two-line names. On both, "Pyre Nova" still sits above the blurb, not beside BUY. Whether that meets "the selected item's name next to Buy" is for the lead to look at; it passed the run's test.
- Proposed line for section 11 (add after the four ways): "An edit that moves, resizes or aligns the same control on more than one picture of a tile is drawn again: one picture is drawn first and the others are anchored to it."

## Recommended rule (exact words)

LR222 (proposal of Project Planner). The Change wins, and no picture shows the old thing beside the new.
1. Where an entry's Change names a thing to remove or replace, the Change wins over a general Keep line and over any note to leave leftovers. A Keep line covers only what the Change does not name.
2. The finished picture must not show the old thing and the new thing together. The Round 5 original is never overwritten; the work is on a copy.
3. Ways, in this order. (i) If the new mark covers the old one whole, lay it by code as an overlay (LR95). (ii) If not, and the old thing lies on open floor clear of every body, shadow and control, take it off by code and patch the floor from the same picture or a sibling moment. It passes when no pixel of the old thing is left outside the new mark and the patch's edge is within 6 of 255 of the floor around it (the run's own seam gate, README AT180). (iii) If (ii) fails or the old thing touches a body, shadow or control, the entry becomes an edit: the generator paints the floor back, joined by code inside a mask (the run's working pick on AT161 to AT173). (iv) On an attack strip only, where none of these works, the moment stays a pose reference with its old mark, its caption gains `mark not to scale, see plate`, and the true mark goes on a plate beside it (LR95).
4. A leftover may be shown only under (iv) or inside a body's 3 px margin. It is counted and written on the tile, not only in the README.

What it changes: the Keep line of UI86-1 to -4 m3 gains "except the old bracket, which goes"; the way of those four stays by code with (ii), and turns to edit only if the seam gate fails (most likely on UI86-3, where the old bracket is longest and nearest a body). It confirms what the run did on AT93, AT158, AT160, AT161, AT164, AT166, AT180. Tiles touched by the same ruling: 13 entries by grep, plus the 5 leftover cases above.

Does any picture go back? None on this evidence. UI86 m3 (four pictures) cannot be judged: not in the snapshot. The 12 UI75 pictures stand. AT93-4 m5 (411 old px beside the blade) is the one leftover worth a look at game size; not opened.

The case against: taking paint off rippled sand by code can leave a blot worse than a ghost bracket; and "the Change wins" would be wrong where a Keep line was written on purpose for that very thing (none found among the 13: every Keep here is a block line or guards a body).
