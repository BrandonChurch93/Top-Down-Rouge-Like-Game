# Rouge lite Game: Round 6, the fixes

Brandon approved Project Planner's nine recommendations as a whole on Nov 29, 2026. The individual changes, tests and order are Project Planner's proposals, not Brandon's rules or individual picks. These are working references. No Round 5 or approved file is replaced.

## Files

- `clean/Rouge lite Game - Round 6 <PIC> - Clean - <W>x<H>.webp`: unstamped original. Later takes append `take <N>`; uncoded plates start with `Plate after <code>`.
- `prompts/<PIC>_t<N>.txt`: exact generator words or the exact by-code procedure. Earlier takes stay archived when the picture has a terminal verdict.
- `LANDED.json`: manifest of reviewed takes. `shown: true` identifies the take passed or shown with a fault. The note decides which moments are used. `reference: false` flags an inspection-only take when the earlier reference was retained. Use `take6.py CODE FOLDER` on a current checkout.

## Counts

MEASURED from the landing and desk records. A completed entry can have no new picture, one picture or several. A picture counts once in the landing totals by its selected take, including by-code derivatives. An explicit build-only test is noted but not run in this round.

| Group | Entries done / listed | Tiles complete / listed | Pictures landed | Faults shown | Archived takes |
|---|---:|---:|---:|---:|---:|
| 1 Made by code | 43 / 50 | 42 / 50 | 79 | 0 | 90 |
| 2 The bodies | 105 / 124 | 104 / 123 | 112 | 35 | 166 |
| 3 The attack strips | 150 / 390 | 80 / 259 | 164 | 9 | 199 |
| 4 The screens | 55 / 278 | 16 / 104 | 67 | 9 | 84 |

| Way | Entries done | Pictures landed |
|---|---:|---:|
| draw again | 92 | 116 |
| edit | 85 | 83 |
| add moment | 7 | 9 |
| by code | 169 | 211 |
| unknown | 0 | 3 |

## Working picks, not approvals

- UI65: Combined Round 5 UI30-X_m2 (unblocked central rider & meadow arena, exact 16:9 1672x941 on computer) with UI30-X_m1 / UI30-X_m3 (FALLEN / CONTROLLER LOST iron modals and 0/150 / 120/150 HUD) so the moved panel has zero overlap with the central rider or crimson ground danger circle.
- UI65: On computer, iPad, and sideways phone the panel sits on the clear right side; on upright phone (852x1846) the panel sits below the central rider in the lower third.
- UI68: NEW badge on STORE in all four moments: an unseen Store item exists in each (on the early menu every item is unseen; Save A and the later saves have not opened the Store in the plan's fixtures). Source: SCREENS-menus.md Main menu rows 83 and 98 (NEW badge), rows 111 and 126.
- UI68: Moment 3 'Longest survived —': the early-menu fixture (LR102) ended a ride on Borderland Keep Level 1, so the plan shows the line (menu.main.longest, 'left off until a run on that level has ended'), but no checked sample gives its clock; the Round 5 06:39 belongs to seed 21329 and is not this save. A dash per LR102; the tile should carry the label 'Layout fixture: values not modelled' laid by the pipeline.
- UI68: Lock tips on the iPad, upright phone and sideways phone (m3) sit in one dark iron panel under the bottom row, two lines led by a padlock, Stable's tip first: at 16 pt the tips are wider than their buttons. The computer keeps its Round 5 tips under each button (its entry changes nothing there).
- UI81: Exact-box plaque masking via kept script r6/code/UI81_plaque_mask.py: full-frame generate_image edits drift MAD 9-17/255 outside the plaque box, so generated HIGHDAWN TERRACE lettering is composited strictly inside each entry's allowed pixel box onto the Round 5 UI46 clean original (outside-box MAD 1.52-2.67/255 <= 4/255). Both raw _t1 and masked _c_t1 are delivered.
- UI84: UI84-1..4_m1 produced by code (r6/code/UI84_m1_make.py): removes the false lockout line 'Knight's Lance can no longer be fused this run.' inside the dark card interior without altering any other pixel.
- UI84: Mutation cut-out reference sheets r6/code/UI84_cutouts_land.png and r6/code/UI84_cutouts_portrait.png combine MU6-6 take 2 (Radiant Glory halo & wings) and MU5-3 (Ironclad steel barding & mail) into one input to stay well within the 5-image limit.
- UI84: UI84-3_m2 drawn again at true upright phone shape 852x1846 (0.4615) using UI52-3_m1 take 2 (852x1846) as primary canvas reference.
- FX11: Sizes are read with the edge pixels counted, so a mask may read 1 to 2 px over its card's number (the entries of FX12-2 and FX12-3 allow 1 px); root's working pick is to hold every mark to that, not Brandon's.
- FX11: The third moment of FX12-1, -2, -3, -5 and -6 is named Late (90%), not At release as in Round 5, because the plan's tool draws the 90% state there.
- FX12: Sizes are read with the edge pixels counted, so a mask may read 1 to 2 px over its card's number (the entries of FX12-2 and FX12-3 allow 1 px); root's working pick is to hold every mark to that, not Brandon's.
- FX12: The third moment of FX12-1, -2, -3, -5 and -6 is named Late (90%), not At release as in Round 5, because the plan's tool draws the 90% state there.
- EN105: EN105-1: the scale for the width test is the whole cut-out at 1.35 L across; the root legs that lie over the mound count as worm body, and the soil is the dark earth and its ink in the lowest 45% of the figure.
- EN105: EN105-1 and EN105-2: the LR202 rim is laid on the full-size cut-out at widths scaled from game size (EN105-1 width 1391 px = 130 px: gold 21, dark 11; EN105-2 height 1433 px = 130 px: gold 22, dark 11), only on empty canvas, so no body pixel changes.
- EN105: EN105-1: the rim stops where the worm meets the soil; the mound and loose clods carry none.
- EN105: EN105-2: the rim goes round skin, hair and robes, not round the fine silver strands or the floating hoop, so they read silver, not gold, at game size.
- EN105: EN105-2: hoop luminance is read as CIELAB L*/100 (0.657); relative luminance Y is 0.419.
- EN105: EN105-2: the hoop floats just above her head; it is not in her hands. The Change's 'held aloft' is read as raised above her.
- EN105: EN105-2: the Keep's 'veiled ... pale mask' is read as her pale face and the scarf cowl at her neck, as EN43-4 draws them; no separate mask is drawn.
- EN107: EN107-1: /root cleared EN95-1_t1 (passed) and Round 5 MO15-1 as the measuring mount; MO16-1 missed its shape test and is not used. The coat-only boxes and coat6.py are /root’s working measure, not a Planner ruling.
- EN110: STATED desk retake; both takes kept, no third.
- EN112: STATED desk retake; both takes kept, no third.
- EN113: STATED desk retake; both takes kept, no third.
- EN120: EN120-1: stronger_cue_check.py set up by r6/code/kbb_cue.py: each sprite scaled to its long side (148 px at 80 px/L, 178 px at 96.4 px/L for 1.85 L), bottom-centre on one anchor, floor the LA4 crop passed in, cue mask = the author's boxes of the named part in the stronger cut-out's pixels (in the command). Masks: r6/tests/boxes/cue_EN120-1/.
- EN121: EN121-2: stronger_cue_check.py set up by r6/code/kbb_cue.py: each sprite scaled to its long side (148 px at 80 px/L, 178 px at 96.4 px/L for 1.85 L), bottom-centre on one anchor, floor the LA4 crop passed in, cue mask = the author's boxes of the named part in the stronger cut-out's pixels (in the command). Masks: r6/tests/boxes/cue_EN121-2/.
- EN122: EN122-1: stronger_cue_check.py set up by r6/code/kbb_cue.py: each sprite scaled to its long side (148 px at 80 px/L, 178 px at 96.4 px/L for 1.85 L), bottom-centre on one anchor, floor the LA5 crop passed in, cue mask = the author's boxes of the named part in the stronger cut-out's pixels (in the command). Masks: r6/tests/boxes/cue_EN122-1/.
- EN122: EN122-3: stronger_cue_check.py set up by r6/code/kbb_cue.py: each sprite scaled to its long side (148 px at 80 px/L, 178 px at 96.4 px/L for 1.85 L), bottom-centre on one anchor, floor the LA5 crop passed in, cue mask = the author's boxes of the named part in the stronger cut-out's pixels (in the command). Masks: r6/tests/boxes/cue_EN122-3/.
- EN126: STATED by author only: t2 targeted the written body cue faults; both takes retained and selection stays with the desk.
- EN127: STATED by author only: t2 targeted the written body cue faults; both takes retained and selection stays with the desk.
- EN128: EN128-1: stronger_cue_check.py set up by r6/code/kbb_cue.py: each sprite scaled to its long side (148 px at 80 px/L, 178 px at 96.4 px/L for 1.85 L), bottom-centre on one anchor, floor the LA8 crop passed in, cue mask = the author's boxes of the named part in the stronger cut-out's pixels (in the command). Masks: r6/tests/boxes/cue_EN128-1/.
- EN128: EN128-2: stronger_cue_check.py set up by r6/code/kbb_cue.py: each sprite scaled to its long side (148 px at 80 px/L, 178 px at 96.4 px/L for 1.85 L), bottom-centre on one anchor, floor the LA8 crop passed in, cue mask = the author's boxes of the named part in the stronger cut-out's pixels (in the command). Masks: r6/tests/boxes/cue_EN128-2/.
- EN128: EN128-3: stronger_cue_check.py set up by r6/code/kbb_cue.py: each sprite scaled to its long side (148 px at 80 px/L, 178 px at 96.4 px/L for 1.85 L), bottom-centre on one anchor, floor the LA8 crop passed in, cue mask = the author's boxes of the named part in the stronger cut-out's pixels (in the command). Masks: r6/tests/boxes/cue_EN128-3/.
- EN129: EN129-1: stronger_cue_check.py set up by r6/code/kbb_cue.py: each sprite scaled to its long side (148 px at 80 px/L, 178 px at 96.4 px/L for 1.85 L), bottom-centre on one anchor, floor the LA8 crop passed in, cue mask = the author's boxes of the named part in the stronger cut-out's pixels (in the command). Masks: r6/tests/boxes/cue_EN129-1/.
- EN131: EN131-3: /root cleared EN95-1_t1 (passed) and Round 5 MO15-1 as the measuring mount; MO16-1 missed its shape test and is not used. The coat-only boxes and coat6.py are /root’s working measure, not a Planner ruling.
- EN131: EN131-3: desk used coat6.py with the original EN79-5 coat mask fit to the kept silhouette (0.952 IoU); 3.10:1 from the broader coat and 3.11:1 from stag_coat.py. The more localized boxes remain in the test record and are not the desk verdict.
- EN143: EN143-1: FLOOR for tougher_check.py is the LA8 crop passed in (LA8@500,250,1170,700 of the Round 4 LA8 clean).
- LB10: LB10: 1:1 frame, the shape of the LB2 back views.
- AT93: AT93-4 m4a, m4b, m5a and AT93-3 m5-m8 are drawn with no mark on the ground: the lane (AT93-4) and the root ring (AT93-3) are by-code entries, so the generator was told to leave the floor bare where Round 5 painted them (CONTRACT section 2: a generated picture never gets a mark painted by the generator where the entry says by code).
- AT93: AT93-4 strike times: the card's Strike 0.30 s split evenly over its four phrases at 0.075 s each, from 1.05 s (the end of the 1.05 s tell), as the entry says; m5 (tip extends) is key 3 of 4 at 1.20-1.275 s.
- AT93: AT93-3 m5-m8: the four rest poses differ only a little (look right, weight back, one slow step in place, upright again), all drawn from m4 so camera, floor and body hold.
- AT93: AT93-1 m6: the Cone drawn faint by the generator (the entry's Change names a faint cone and no by-code entry lays it).
- AT106: STATED working code take: AT106-1 plate t2 restores all four independent rings; both takes kept.
- AT112: AT112-2: Fallback specified by entry: the existing bright hot arc lies in the new translucent core and would still be visible through it. Keep original bodies as pose references.
- AT112: AT112-3: Fallback specified by entry: the original rings are about 55 px across, wholly in the interior of the larger broken rim, so they remain visible through an overlay. Ground geometry only; all original bodies remain pose references.
- AT112: AT112-2: lead working pick, not Brandon’s: use one projected pale cue-width stroke from the tip to rim, angular bearing 40% or 60% measured from the falchion-side edge. Ground scale 156 px/L from ~210 px Captain crown-to-sole / 1.35 L in the entry; .61 squash from the inherited floor ellipse. Rev2 cone mask, ground6 projection, entry-defined motion.
- AT122: AT122-2: the tested quantity is the lane ratio. The local 184 px/L working raster calibration at 1100 wide came from the inherited lane length, not a body measurement. Keep the independently measurable ratio separate from that calibration.
- AT123: AT123-1: 118 px tail to muzzle at 450-wide from AT32-2 m1 / 1.85 L; squash .61 from the inherited paired round endpoints on fibre-textured ground. The old fork is not traced as valid series; first upper, then banking middle, then third right endpoint.
- AT124: AT124-1: exterior lip width measured across its chord, not as a radial band. Centre and 142 px radius from the m1 dashed lock at 550 px wide. At this same width, separately measured helmet crown to footing on m3 (~115 px) and m4 (~121 px), divided by 1.85 L to get 62.16 and 65.41 px/L.
- AT125: MEASURED m3 named R5 proof radius/body = 0.6781; same footprint on R6 m3 = 0.6486; target 0.6486.
- AT125: AT125-2: lead working picks, not Brandon’s. FX13-5 neutral segments without pennants, no moving countdown; crown-to-sole estimates divided by 1.85 L. Fixed radius for both keys from m2; see independent R5 proof.
- AT125: AT125-2: cue-not-in-tool. FX13-5 fixture fixes the radius at 3 L and the radius-adjustable aura-pennant shape still adds two pennants. Authored short segments only, 6 px graphite and 3 px off-white inward at 96.4 px/L, no core fill.
- AT126: AT126-1: 122 px from rear coil to projecting mouth in the tell/first old reach at 450-wide / 1.85 L; same mire arena .61 squash from ellipse calibration. Authored alternation follows right/down, back across, right/down in the named m1.
- AT126: AT126-2: AT35-3 m1: approximately 94 px crown to the nearer planted foot at 450-wide / 1.85 L; squash .61 from the visible R5 projected floor ring. The shield sights right, so the open rear is 180° in ground space.
- AT127: STATED 1.60 L body length from Giant Dune Scorpion card; raster scale 446.215/445.948 px/L from manually tagged width. Eight axes evenly bevelled in the world plane, and the projected west spokes are occluded by the unchanged torso.
- AT130: Author's working pick only: t2 has better retirement of the old mark; both takes kept, final selection by desk.
- AT131: Author's working pick only: t2 has better retirement of the old mark; both takes kept, final selection by desk.
- AT141: AT141-1 test plate: left front runs across the full 1.8 L width; its 20 px axial display depth is a legibility choice only, not a gameplay measurement. Two static test views, not frames.
- AT142: AT142-2: 1280 px across the card's 16 L arena; squash .55 for the readable floor projection and locked rightward open bearing. The strip's painted body/camera do not change; the entry orders the mark plate.
- AT143: AT143-3: Locked fluke origins from only named AT53-4 m1; scale 49.5 px/L at 450-wide from traced projected 5 L wake after allowing for .61 mire ground squash, using the same Mire camera calibration as G4. EN60-1 named body-look check only; no painted body was added. R5 m2 was viewed for diagnosis only, not used as compositing input.
- AT143: AT143-1: 1280 px across the card's 16 L arena; squash .55 for the readable floor projection and locked rightward open bearing. The strip's painted body/camera do not change; the entry orders the mark plate.
- AT144: AT144-1: mark projected onto the strip's ground: px per L 80.0, squash 0.55; 16 L arena ruler on the land floor; unchanged pose originals. The plate is the replacement mark layer, not a substitute redirected body.
- AT148: AT148-1: mark projected onto the strip's ground: px per L 80.0, squash 0.55; 16 L arena ruler on the land floor; unchanged pose originals. The plate is the replacement mark layer, not a substitute redirected body.
- AT149: AT149-2: 1280 px across the card's 16 L arena; squash .55 for the readable floor projection and locked rightward open bearing. The strip's painted body/camera do not change; the entry orders the mark plate.
- AT149: AT149-1: mark projected onto the strip's ground: px per L 80.0, squash 0.55; 16 L arena ruler on the land floor; unchanged pose originals. The plate is the replacement mark layer, not a substitute redirected body.
- AT150: AT150-1: mark projected onto the strip's ground: px per L 80.0, squash 0.55; 12.5 L current ring (the Phase III rim) on the land floor; unchanged pose originals. The plate is the replacement mark layer, not a substitute redirected body.
- AT160: AT160-3: Lead approved using the kept AT70-3 m2 ring for the bulb-center comparison on the same floor and camera. Report image-space distance and elliptical ring radii, no invented tolerance.
- AT160: AT160-1: mark projected onto the strip's ground: px per L 96, squash 0.59; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately. Second bearing chosen 41° to preserve same directional bend.
- AT160: AT160-2: mark projected onto the strip's ground: px per L 96, squash 0.59; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately. Rider distance 5.35 L and nearest separate ±16.36° openings are proof choices, not canon rider/range restrictions.
- AT161: Painted back by the generator, joined by code inside the mask over the Round 5 picture (root's working pick: the generator takes no mask)
- AT161: AT161-2: Muster Line 4-state plan-coordinate plate, 96.4 px/L (squash 1). In reading order: lock, filled at 1.2 s, mid-march, far-wall fade. Round 5 art originals unchanged: battle pose strip is not composited into this plate. Roster sizes 0.55 L Fodder, 0.70 L Light, 1.05 L for 1.4x Heavy; the sole aisle follows the mounted knight.
- AT161: AT161-1: mark projected onto the strip's ground: px per L 96, squash 0.59; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately. R5 m2 screen bearing re-projected to the calibrated floor; nearest equivalent legal lower-right landing.
- AT162: AT162-1: mark projected onto the strip's ground: px per L 96, squash 0.59; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately. Second bearing chosen 41° to preserve same directional bend.
- AT162: AT162-2: mark projected onto the strip's ground: px per L 96, squash 0.59; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately. Rider distance 5.35 L and nearest separate ±16.36° openings are proof choices, not canon rider/range restrictions.
- AT163: AT163-1: mark projected onto the strip's ground: px per L 96, squash 0.59; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately. R5 m2 screen bearing re-projected to the calibrated floor; nearest equivalent legal lower-right landing.
- AT164: AT164-2: mark projected onto the strip's ground: px per L 96, squash 0.59; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately. Rider distance 5.35 L and nearest separate ±16.36° openings are proof choices, not canon rider/range restrictions.
- AT164: AT164-1: mark projected onto the strip's ground: px per L 96, squash 0.59; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately. Second bearing chosen 41° to preserve same directional bend.
- AT165: Painted back by the generator, joined by code inside the mask over the Round 5 picture (root's working pick: the generator takes no mask)
- AT165: AT165-2: Muster Line 4-state plan-coordinate plate, 96.4 px/L (squash 1). In reading order: lock, filled at 1.2 s, mid-march, far-wall fade. Round 5 art originals unchanged: battle pose strip is not composited into this plate. Roster sizes 0.55 L Fodder, 0.70 L Light, 1.05 L for 1.4x Heavy; the sole aisle follows the mounted knight.
- AT165: AT165-1: mark projected onto the strip's ground: px per L 96, squash 0.59; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately. R5 m2 screen bearing re-projected to the calibrated floor; nearest equivalent legal lower-right landing.
- AT166: AT166-2: mark projected onto the strip's ground: px per L 96, squash 0.59; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately. Rider distance 5.35 L and nearest separate ±16.36° openings are proof choices, not canon rider/range restrictions.
- AT166: AT166-1: mark projected onto the strip's ground: px per L 96, squash 0.59; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately. Second bearing chosen 41° to preserve same directional bend.
- AT167: Painted back by the generator, joined by code inside the mask over the Round 5 picture (root's working pick: the generator takes no mask)
- AT167: AT167-2: Muster Line 4-state plan-coordinate plate, 96.4 px/L (squash 1). In reading order: lock, filled at 1.2 s, mid-march, far-wall fade. Round 5 art originals unchanged: battle pose strip is not composited into this plate. Roster sizes 0.55 L Fodder, 0.70 L Light, 1.05 L for 1.4x Heavy; the sole aisle follows the mounted knight.
- AT167: AT167-1: mark projected onto the strip's ground: px per L 96, squash 0.59; 12 L ring from ENEMIES-bosses.md, Section 1 (boss_arena_radius_L 6). Lock positions are a floor-proof working pick; named held arts are unaltered and shown separately. R5 m2 screen bearing re-projected to the calibrated floor; nearest equivalent legal lower-right landing.
- AT180: AT180-1: Passes desk-passed AT180-1 takes 1 without body alteration, including two gold rims. Scale measured from crown to sole / 1.35 L, .61 squash from the installed rings at feet. Pale released cone geometry with 80% crescent at tell and a clipped edge cue on strike.
- AT180: AT180-5: Symmetric flank proof, 80 px/L and squash 1 as the plate explicitly calls for an 80 px diameter: two 80 px pools at x±160 px, same locked size in both phases, no body change.
- AT180: AT180-2: Root's working pick: mark projected onto the strip's ground: px per L 207.4, squash 0.4773; median vertical/horizontal diagonal of three square LA1 pavers (excluding the inherited mark), 30 degrees from the first ground lash's horizontal reference axis. 664×114 px assumes no foreshortening. Chain pinned above the overlay. Same-strip recovery is the sole floor donor, only if ring match is within 6/255.
- AT181: AT181-1: Entry gives screen-space minimum-area rectangle; use 1:1 screen calibration so directly stated pixel lengths and widths govern. Actual old red mask and coverage measured separately. Overlays do not overwrite actors, props, chains or sandy wake.
- PL-LB2-2: PL-LB2-2: body ruler rows 16-1126 marked by the author on the alpha of LB10-1: antler tip (row 16) to the planted right boot (last row 1125); the roots below are not the ruler. KN1 from r4/refs/cut/KN1-1.png (the rounds mode takes the Round 3 KN1 clean from Git; both come out 165x91).
- PL-LB6-3: PL-LB6-3: body ruler rows 16-1010 marked by the author on the alpha of LB11-1: crown top (row 16) to the boots (last row 1009); the lance tip and the censer are not the ruler. KN1 from r4/refs/cut/KN1-1.png (the rounds mode takes the Round 3 KN1 clean from Git; both come out 165x91).
- PL-LB8-1: PL-LB8-1: body ruler rows 145-1296 marked by the author on the alpha of LB12-1: helm top (row 145, the first body row under the two halo rings at rows 11-137) to the boots (last row 1295); halo, wings and spear are not the ruler. KN1 from r4/refs/cut/KN1-1.png (the rounds mode takes the Round 3 KN1 clean from Git; both come out 165x91).
- PL-PR7: STATED: Display main floor sizes at 96.4 px/L, using the approved central floor patch unchanged at the placed object and reflecting only the distant vertical outer padding of the extended phone proof.
- PL-PR8: STATED: native 96.4 px/L. 0.55 vertical projection for the rail base axis and floor circle. The silhouettes and core tag placements are not collider shapes.
- PL-PR11: STATED scale 96.4 px/L, original floor and cut-out sources.
- PL-PR11: STATED desk retake: preserve the 96 px block and re-register only the existing crack paint.
- PL-PR13: STATED: Display main floor sizes at 96.4 px/L, using the approved central floor patch unchanged at the placed object and reflecting only the distant vertical outer padding of the extended phone proof.
- PL-PR16: STATED 96.4 px/L, vertical ground projection 0.55 for this phone mark proof, reversal arms 35° off the reflected continuation on either side.
- PL-PR18: STATED scale 96.4 px/L, original floor and cut-out sources.

## Plan gaps

- UI55: UI55-1: the entry's test (1) asks every PNG export to be opaque, but an Android adaptive monochrome layer is read by its alpha. Given opaque white on black; the build makes the alpha from it. Source: game-plan/SCREENS-menus.md, ### UI9-4: chosen app icon.
- UI55: UI55-1: the web manifest maskable and any entries are separate files, as LR159 asks, but the same pixels: the master already keeps helmet, visor, eye slit and clasp inside r 0.40 W, so no separate safe-zone scale was needed. Source: LR159.
- UI67: UI67-3 m1 and m2: the generator returned 794x1981 and drew the gear at y 65 to 190, above the y 130 band; both are cropped by code to rows 40 to 1762 instead (the bottom 219 rows are plain grass, std 8.0 and 7.3), so the gear stays whole. Source: r6/CONTRACT.md section 6, upright phone.
- UI67: UI67-3 m3: the generator drew the layout 1742 px tall (seal top y 171 to MAIN MENU frame y 1913) with the gear above it, so no 1722-row band holds all of it. By code (r6/code/UI67-3_m3_c_t2.py) the crop takes rows 181 to 1903 (the seal loses 10 px of its top rim, the MAIN MENU frame 10 px of its bottom rim) and lays the gear, cut from the same picture, enlarged 1.12x, into the crop's top right at y 11 to 110; it sits inside a real phone's status-bar strip. Take 1 of this by-code picture (gear moved unscaled, frame 49.5 x 45.0 pt) failed its own touch measure before delivery and is kept (CONTRACT section 9). A retake of UI67-3_m3 is the desk's call.
- UI67: UI67-4 m2 to m4: the drawn UI67-4 m1 is passed in beside the entry's pictures so the four moments keep one scene; the entry does not name it. Source: r6/tools/RUNNER6.md (later moments with moment 1 passed in).
- UI67: UI67-2 m4 and UI67-4 m4: the Pause button is MEASURED, not placed to the pixel of the Round 6 tables (SCREENS-run.md, Pause button, corrected (Round 6)): iPad drawn x 1331 to 1422, y 50 to 144 at 1448 wide (1883 to 2011, 71 to 204 at 2048; table 1932 to 2028, 74 to 170); sideways drawn x 1660 to 1796, y 56 to 195 at 1844 wide (2301 to 2489, 78 to 270 at 2556; table 2261 to 2405, 70 to 214). Both clear 48 x 48 pt.
- UI67: UI67-3 m4 waits for the Round 6 upright HUD UI56-1 (root's mail); it is sent when drawn.
- UI68: Neither kit (UI17-1, UI47-1) has a NEW badge part; the NEW badge of UI10-3 (Round 4, r6/refs/UI10-3_store_new.png, cut from r6/refs/UI10-3.png) is passed in instead, its chest icon not copied.
- UI68: The entries' 'UI33-1 Store coin, Stable horse head and Codex book icons' is passed as one cut of the UI33-1 m1 bottom row (r6/refs/UI33-1_row_icons.png, x 38 to 768, y 822 to 905).
- UI68: UI68-1 m1 and m4: the generator returned 1717x916 (1.874), not 1672x941, and re-laid the edit (the Resume card in m1 is larger than in UI33-1 m1, the column taller); LR125 has no computer shape test, but the Keep overlay check will show the change. MEASURED, not corrected by code.
- UI68: UI68-3 m1: retained, not shown: crop revision 1 of drawn take 1 (bottom frames clipped); crop revision 2 of drawn take 1 (moved the bar and patched sky, with seams); crop revision 3 of drawn take 1 (stretched and mirrored, not a pure crop). Root's crop ruling permits only removing original rows or columns; the desk measured the control span above the largest legal pure crop. One drawn retake.
- UI68: UI68-4 m2 to m4: the drawn UI68-4 m1 is passed in so the four moments keep one scene; the entry names only UI33-1 m1, so each later moment passes its own UI33-1 moment for its words. m1's measured row and gear were under the floor, so the m2 to m4 prompts ask again for the sizes (147 px of 1179).
- UI68: UI68-3 m1 'Build slots carry no frame of their own' is read as the icons sitting on the card's gold face with their pips, no square slot box; two empty relic places are therefore not drawn.
- FX11: references/ROUND6-marks.md, FX11-1: the Change asks both to double-edge the shot's visible tail and to remove the tail behind it; the tool's streak is kept.
- FX12: references/ROUND6-marks.md, FX12-4: the Test's first safe key is not among the three states the tool draws; it is proved empty by code and no picture of it exists.
- FX13: research/round6/tools/mark_paint.py: FX9-2 to FX9-6 are drawn the same at all three stages and FX9-1 stage 2 equals stage 3; the grain movement of FX13-3 and the arrival motion of FX13-4 are not drawn.
- FX13: research/round6/tools/mark_paint.py proof: LA4 sand is not among its floors, though FX13-3's Test asks for it; root measured it with the tool's own functions.
- FX14: research/round6/tools/mark_paint.py: FX10-2 and FX10-3 are drawn the same at all three stages.
- EN95: research/round6/tools/stag_coat.py coat_mask selects white fur only (L* >45 and Lab chroma <22). MEASURED: it selects only 1.5% of this recoloured body and reports 2.71:1; root reports only 0.1% selected when the named command is run on the tool's own reference recolour. STATED root's working pick, not Brandon's rule: use the same five formulas on fitted EN13-5 hide or marked anatomical regions pending Project Planner ruling.
- EN98: STATED: Lossless EN98-2 delivery is needed for the entry's exact decoded RGBA test; the ordinary WebP quality-92 encoder changes off-mask colours.
- EN102: EN102-1/2 (ROUND6-bodies.md): 'same floor and plate layout' - the plate is the LA8 floor at 1050 px wide with the body at its centre, as Round 5; the words band of the Round 5 plate is not drawn into the picture, since captions and labels are laid by the pipeline (CONTRACT section 2).
- EN107: EN107-1: references/ROUND6-bodies.md, EN107-1, names stag_coat.py, whose L*>45/chroma<22 mask does not isolate the colored hide. Its unmodified output and the working coat-only mask output are both retained.
- EN114: EN114/EN115 Tests (ROUND6-bodies.md): the core body sizes in L are measured apart from the weapon, banner or wings; no repo tool splits them, so the box of the whole figure is given and the split is left to a reviewer's box (UNKNOWN).
- EN114: EN114/EN115 floor: 'LA6 floor (0.35)': body_value.py on the Round 3 LA6 clean floor prints floor_grey 0.342.
- EN131: EN131-3: references/ROUND6-bodies.md, EN131-3, names stag_coat.py, whose L*>45/chroma<22 mask does not isolate the colored hide. Its unmodified output and the working coat-only mask output are both retained.
- MO16: MEASURED: MO16 edit clears the 91 px outline thresholds but returns 0.3995 at 76 px versus MO4-1, below 0.400. The entry bars another generator take; MO15-1 remains the mount reference. MEASURED: the whole-rig danger check also flags both this take and the original KN1 rig; the Keep line requires the original cape. No pigment was changed by code.
- LB12: LB12-1 Test (ROUND6-bodies.md, LB12-1): 'outline overlap with EN41-1, plain, at most 0.65' - outline_overlap.py prints plain 0.65 and mirrored 0.70; read 'plain' as the unmirrored score.
- SC9: SC9-1: the proof plate is the repo tool's own output (13 gem tiles, as drawn above, with edge below); the tool writes JPEG, saved as PNG in r6/gen.
- AT93: AT93-4 lane (ROUND6-strips-AT1-AT29.md, AT93-4 entry 1) is laid by code on m1-m5 only; the three new strike keys m4a, m4b, m5a sit inside that span but no entry lays the lane on them. They are drawn bare; I will lay the same lane on them by code in PILOT-CODE unless told otherwise.
- AT93: AT93-1 m6 danger_check (LR184): 0.260% inside the body box, all on the Boar Raider's red scarf and sash, which is the EN1-1 design itself (the Round 3 cut-out measures 0.971%, Round 5 m5 0.249%). EN1 is a body Brandon passed as drawn (LR184 clause c): not redrawn for it; measured when the build cuts its sprites. No recolour made here because the entry's Keep line keeps the colours.
- AT125: plan gap: entry 1 names AT34-2 m3_t2 as the base, entry 2 draws that m3 again; the circle is laid on the Round 6 m3
- AT135: AT135-1: the three lanes are laid at the card's 2.25 L each, chained along the painted bearings from the body (each from the end of the last, card G2); the Round 5 path ran longer (about 2.6, 1.9 and 3.3 L at this px per L), so its far end is now plain floor.
- AT135: AT135-1: cue per SHEETS-PLAN (FX6-2, chevrons); LR217 reads the G2 words 'each fills in 0.9 s' as way B (FX6-3); the entry's Change asks for the same chevrons as Round 5, so chevrons are laid.
- AT135: AT135-1: progress from the card's timing: lanes 0.45 s apart, 0.9 s each; m1 at 0.90 s (1.0, 0.5, 0.0), m2 mid pounce 1 at 1.05 s (1.0, 0.67, 0.17).
- AT135: AT135-2: the lane runs from the painted start to the near edge of the ring at the painted centre, so its length is not the card's 4.8 L (5.19 L); the Test checks width and ring size only.
- AT135: AT135-2: cue per SHEETS-PLAN (FX6-3 lane and the end Landing ring); the entry's 'same ... chevrons' has no chevrons to keep on G3 (Round 5 drew fills), so the FX6-3 sweep and FX6-7 fill are laid.
- AT135: AT135-2: progress from the card's timing: m1 mid tell 0.5 for both; m2 impact, ring only, 1.0.
- AT135: AT135-2: the end ring touches no frame edge at 168 px per L.
- AT135: AT135-1 entry 2: m2a at 1.50 s shows lane 3 filling at 0.67 beside the live lane 2, as the card G2 timeline gives (lane 3 shows at 0.90 s, fills to 1.80 s); the entry's 'only the lane being leapt is live' is read as one full, hurting lane.
- AT140: AT140-1: the three lanes are laid at the card's 2.25 L each, chained along the painted bearings from the body (each from the end of the last, card G2); the Round 5 path ran longer (about 2.6, 1.9 and 3.3 L at this px per L), so its far end is now plain floor.
- AT140: AT140-1: cue per SHEETS-PLAN (FX6-2, chevrons); LR217 reads the G2 words 'each fills in 0.9 s' as way B (FX6-3); the entry's Change asks for the same chevrons as Round 5, so chevrons are laid.
- AT140: AT140-1: progress from the card's timing: lanes 0.45 s apart, 0.9 s each; m1 at 0.90 s (1.0, 0.5, 0.0), m2 mid pounce 1 at 1.05 s (1.0, 0.67, 0.17).
- AT140: AT140-2: the lane runs from the painted start to the near edge of the ring at the painted centre, so its length is not the card's 4.8 L (7.94 L); the Test checks width and ring size only.
- AT140: AT140-2: cue per SHEETS-PLAN (FX6-3 lane and the end Landing ring); the entry's 'same ... chevrons' has no chevrons to keep on G3 (Round 5 drew fills), so the FX6-3 sweep and FX6-7 fill are laid.
- AT140: AT140-2: progress from the card's timing: m1 mid tell 0.5 for both; m2 impact, ring only, 1.0.
- AT140: AT140-1 entry 2: m2a at 1.50 s shows lane 3 filling at 0.67 beside the live lane 2, as the card G2 timeline gives (lane 3 shows at 0.90 s, fills to 1.80 s); the entry's 'only the lane being leapt is live' is read as one full, hurting lane.
- AT141: AT141-1: references/ROUND6-strips-AT30-AT69.md, AT141-1, names a code plate in Test that no entry orders. Lead authorized AT141-1_plate1 as a test companion using the W1 card numbers, after lay6.py arrives.
- AT160: AT160-3: references/ROUND6-strips-AT70-AT92.md, AT160-3, refers to a mark plate in Test without naming or ordering it.
- AT161: Plan gap for the exact-pixel edit: generate_image cannot take an edit mask. Root working pick JOIN to Project Planner.
- AT165: Plan gap for the exact-pixel edit: generate_image cannot take an edit mask. Root working pick JOIN to Project Planner.
- AT167: Plan gap for the exact-pixel edit: generate_image cannot take an edit mask. Root working pick JOIN to Project Planner.
- AT178: AT178-3: the entry's Change puts the second pillar down in m3 (K3), the card's Death keys put 'the other stone comes down gently' at K5. Drawn as the entry says.
- AT180: AT180-2: ENEMIES-elites.md, Chain-Collar Lash, Changes: Cross-Snap. Use card ground angle and ground aspect ratio. Old plan cause used screen-space ratio on foreshortened floor. Old sizes and match/leftover counts are in tests.
- PL-PR8: MEASURED: the old birch art at the specified 2.50 L height has an approximately 110 px planter lip versus 96 px target; preserve art rather than warp pot separately. Secondary discrepancy retained.
- PL-PR11: STATED: keep the old painted crack; test finds it physically shorter than its table envelope.
- PL-PR16: The 0.18 L narrow projected warning cannot hold a two-sided 6 px dark plus 3 px pale edge; no approved separate recipe.
- AT132-1 follows AT41-1, G1 Warcry Rally. research/round6/caption-times.md omits m2 where Round 5's notes have no time; the shared G1 card (game-plan/ENEMIES-bosses.md, Card G1: Warcry Rally) supplies Strike 0.5 s. The table prints Recovery 0.50 s for m3, while the shared card and the Giant Frost Draugr card (game-plan/boss-cards/LA5-frostpeak-pass.md) both give recovery as 0.6 s. Per the Round 6 entry's exact caption test, m3 prints the table as written. Reported to /root.

## Faults shown at terminal review

- UI76-4_m1 take 2: fails-test: Back 41.5 pt and mutation rows 46.2-47.1 pt (< 48 pt); 2 Equipped labels 13.1 pt (< 16 pt).
- UI77-1_m2 take 2: fails-test: Back 46.1 pt (< 48 pt); Fire chip text 10.3 pt. Shape 0.4615 & Revealed/Fusions/recipes pass.
- UI77-2_m2 take 1: fails-test: Header/sub-tab controls 37.9-46.2 pt (< 48 pt); Revealed line 14.5 pt (< 16 pt).
- UI78-3_m1 take 2: fails-test: Back/land chips 46.1 pt (< 48 pt); header count 15.8 pt (< 16 pt). Shape 0.4615 & tabs >= 52 pt pass.
- UI78-4_m1 take 2: fails-test: Back/tabs 44.3 pt and land chips 41.5 pt (< 48 pt). Shape 2.1667 & text >= 19.1 pt pass.
- UI79-3_m1 take 1: fails-test: Shape 934x1684 (0.5546) fails upright phone 0.461 +/- 0.005; Rider task 10.8 pt (< 13 pt).
- UI79-4_m1 take 1: fails-test: Back arrow 46.2 pt (< 48 pt); '0 of 250,000' 13.8 pt (< 14 pt).
- UI82-1_m1_c take 2: fails-test: Greatsword (9.2 pt) and Grimoire (10.3 pt) captions fail floor. Shape 0.4611 & all controls (BACK 51.5 pt, RESUME/ABANDON >= 74 pt) pass.
- UI82-1_m2_c take 1: fails-test: BACK button height 40.6 pt (< 48 pt).
- EN96-1 take 2: fails-test: 20.0 px dark support (minimum 23), up from 14.5; take 2 is the better terminal take. Four feet, three caps and the taller-than-wide profile are intact; no near-danger pixels.
- EN99-1 take 2: fails-test: MEASURED: T2 improves stone placement and adds separate stone, but its face spans only .427 of body length versus passage .76–.86. Better t2 with written fault; no t3.
- EN100-1 take 2: fails-test: Take 2 is the better II: Phase I overlap is now 0.51 (≤0.72), the split and lift are measurable, and core parts stay. It still overlaps old III at 0.77 (>0.64); the inferred ground drift is 4.17 px (>4). New Phase III must be compared to this selected II.
- EN100-2 take 2: fails-test: MEASURED: T2 passes both outline limits and the 10×12 glass patch. Crown/base after torso registration still drifts 8.45–11.69 px, beyond 4. Better t2 with written fault; no t3.
- EN101-1 take 2: fails-test: Terminal fault; better take 2. The two-pixel opening leaves no enclosed floor pixel, although the width ratio and outline IoU now pass.
- EN102-3 take 2: fails-test: MEASURED: t2 helm tips sweep further rearward but stop inside the shoulder's rear contour. Gold sun, blade and body profile retained; width:height 1.51, IoU .900 and zero danger pass. Better t2; terminal.
- EN104-1 take 1: fails-test: Upper halo has five detached arcs, not three; join or redraw it as exactly three broadly equal arcs with transparent gaps. Lower halo remains closed and body overlap 0.95 passes.
- EN106-1 take 2: fails-test: body_value.py body_grey = 0.384 (< 0.40 limit); oblique/discontinuous bowstring fit still fails <= 3 px.
- EN106-2 take 2: fails-test: body_value.py on LA2: body_grey 0.479 (< 0.50) and camo_de12_pct 17.4% (> 10%).
- EN108-1 take 2: fails-test: Swept-back wing projection does not substantiate 2.30-2.50 L wingspan around 1.50-1.70 L torso.
- EN109-1 take 2: fails-test: body_value.py on LA3: body_grey 0.318 (< 0.40), camo_de12_pct 13.5% (> 10%); nominal hook 2.156 L (< 2.20 L).
- EN110-1 take 2: fails-test: Sphere remains above the planted feet by 56 px on the tagged 640 px view; no shared ground contact reads. Take 2 is better because span/sphere 2.17 is now within 2.10–2.30 and hind legs brace clearly against a distinct smoking ball.
- EN110-2 take 1: fails-test: Relative silhouette non-overlap is only 0.365 versus the Desert Roc-Chick (minimum 0.45). Give the adult a more distinct spread and stance without losing its primaries, crown and drum.
- EN112-1 take 1: fails-test: The upper bowstring is visible but the lower half is still missing between drawing hand and the lower ice horn (much more than the 2 px limit). Add the continuous taut lower string. Grey 0.240 and floor camouflage 3.4% pass.
- EN113-1 take 2: fails-test: Take 2 is better: clearer longer core and both painted cues, with silhouette XOR 0.503, grey 0.271 and camo 3.9% all within limits. The core is still too short relative to the wings: tagged generous height 330/633 gives 1.30 L at 2.50 L wingspan, below 1.50 L.
- EN114-3 take 2: fails-test: Terminal fault; better take 2: brighter clean read and more substantial torso, but even generous snout-to-tail-root endpoints give ~1.36 L at a 2.50 L wing span (<1.50).
- EN116-1 take 1: fails-test: Outline overlap with Phase II is 0.71 (max 0.64); Phase I 0.69 passes. Compress mantle and deepen the crouch while keeping the three-plus crown blades and low staff heel.
- EN122-1 take 2: fails-test: MEASURED: t2 raises the club and improves clearance. Roots and continuous chain are visible. The nearer/right horn cluster pinches into the club underside; not a clear 2×6 channel for both clusters. Terminal, better t2.
- EN126-2 take 1: fails-test: MEASURED: Rear profile and hair touch. No continuous 2×5 floor space. Upper diagonals read briefly, but the lower path collapses into dark silhouette and cannot be separated continuously. Move rear mask slightly aft and separate two strings by ≥2 px for ≥8 px away from anchor; keep the original pose.
- EN127-2 take 2: fails-test: MEASURED: T2 has true 7×8 px box-to-tail gap and visible sag. On-saddle coffer and continuous saddle-to-box chain are not verified. Better t2; no t3.
- EN129-1 take 2: fails-test: MEASURED: t2 enlarges the outer ring and opens its crescent, with no head halo; four distinct ring paths and two new tabs are not independently traceable where the diagonal rings cross. Terminal, better t2.
- EN136-2 take 2: fails-test: pair_grey_pct 33.7% < 34.6% (improved from 27.5% in t1; floor 80.4%, shot 627 vs 316, danger 0.004% all pass). Take 2 is better; closed after 1 retake.
- EN140-4 take 1: fails-test: MEASURED fault, Test #1. Widen or darken the load-bearing part of the basket until the amber-floor median support measures at least 23 px, up from 19. Keep the four hooks and the existing palette split.
- EN144-2 take 2: fails-test: MEASURED: t2 part 0.007, added 0.146, lost 0.133. Four raised back spikes clear the fur. Retake still fails the outline Test; better t2, terminal.
- EN144-3 take 2: fails-test: MEASURED: t2 part 0.006, added 0.171, lost 0.181. Both forked wand prongs visible. Retake still fails the outline Test; better t2, terminal.
- EN145-1 take 2: fails-test: MEASURED: t2 part 0.024, added 0.206, lost 0.206. Rear-pointing gold horn projects off the shell. Retake still fails the outline Test; better t2, terminal.
- EN145-2 take 2: fails-test: MEASURED: t2 part 0.003, added 0.137, lost 0.115. Ivory four-axis staff head and retained red palm orb. Retake still fails the outline Test; better t2, terminal.
- EN145-3 take 2: fails-test: MEASURED: t2 part 0.029, added 0.134, lost 0.281. Tall spread of ice spikes visible above axe and head. Retake still fails the outline Test; better t2, terminal.
- EN145-4 take 2: fails-test: MEASURED: t2 part 0.002, added 0.271, lost 0.079. Two crescent blades visible on the staff head. Retake still fails the outline Test; better t2, terminal.
- EN145-5 take 2: fails-test: MEASURED: t2 part 0.023, added 0.167, lost 0.082. Two chimneys clearly spaced with separate vents. Retake still fails the outline Test; better t2, terminal.
- EN146-1 take 2: fails-test: MEASURED: t2 part 0.024, added 0.272, lost 0.195. Two hooked chain loops extend outside the hips. Retake still fails the outline Test; better t2, terminal.
- EN146-3 take 2: fails-test: MEASURED: t2 part 0.029, added 0.206, lost 0.242. Enlarged star head present; gold foot-rim plate is a separate code entry. Retake still fails the outline Test; better t2, terminal.
- EN146-4 take 2: fails-test: MEASURED: t2 part 0.000, added 0.051, lost 0.007. Retake adds a clearly separate lower staff bell, though it overlaps the silhouette enough for zero qualifying part. Retake still fails the outline Test; better t2, terminal.
- MO16-1 take 1: fails-test: mount_proof.py check-shape measured 76px MO4-1 1-IoU = 0.3995 (< 0.400 limit). Per entry 1, no extra generator retry; MO15-1 stays.
- LB10-2 take 1: fails-test: MEASURED: antler base reaches the mantle above the highest shoulder plate (≈0.17–0.18 H versus ≈0.20 H). Lower the antler base below that line. Blade centre ≈0.71 H and exposed shorn shoulder pass. Height screen +31.13%; 5% authored scale UNKNOWN and not a fault.
- AT156-2_m3 take 2: Visible veil hem remains joined at the jewel; separate plane ends do not read.
- AT162-3_m1 take 1: fails-test: Common-centre test fails: cage base (m1), burst centre (m2), and debris centre (m3) drift 50.3 px, 57.0 px, and 5.0 px from the locked floor centre instead of matching one fixed dot.
- AT162-3_m2 take 2: fails-test: m2_t2 burst centre is 23.41 px from locked floor centre (improved from 57.0 px in t1; 0 intact cages). Take 2 is better; closed after 1 retake.
- AT165-2_m1 take 2: fails-test: 1,678 legacy danger-window pixels remain under protected weapon/body/shadow edge where JOIN mask stopped per Ruling JOIN item 2 (floor inside mask 0 danger, outside MAE 0.0, 8 px seam ring 0.0, no floor seam at 200%).
- AT165-2_m2 take 2: fails-test: 301 legacy danger-window pixels remain under protected weapon/body/shadow edge where JOIN mask stopped per Ruling JOIN item 2 (floor inside mask 0 danger, outside MAE 0.0, 8 px seam ring 0.0, no floor seam at 200%).
- AT167-2_m1 take 2: fails-test: 417 legacy danger-window pixels remain under protected mammoth trunk/body/shadow edge where JOIN mask stopped per Ruling JOIN item 2 (floor inside mask 0 danger, outside MAE 0.0, 8 px seam ring 0.0, no floor seam at 200%).
- AT167-2_m2 take 2: fails-test: 285 legacy danger-window pixels remain under protected mammoth feet/body/shadow edge where JOIN mask stopped per Ruling JOIN item 2 (floor inside mask 0 danger, outside MAE 0.0, 8 px seam ring 0.0, no floor seam at 200%).
- AT171-1_m1a take 1: fails-test: MEASURED: Restore original floor/camera to border MAD ≤9/255 (13.503 now). Keep the swept-wing first-dive pose and pale perpendicular outline; add the separate active NW–SE leading mark.
- AT171-1_m3 take 2: Border 14.711/255 exceeds 9/255.

## Work done by code

- UI60-1 #1 (moments): Pass on UI60-1_m1_c_t1: ratio 0.4611, rows 0..1722 pixel-exact, top HUD intact.
- UI63-1 #1 (label): Layout fixture: values not modelled (LR102)
- UI63-2 #1 (label): Layout fixture: values not modelled (LR102)
- UI63-3 #2 (label): Layout fixture: values not modelled (LR102)
- UI63-4 #1 (label): Layout fixture: values not modelled (LR102)
- UI83-1 #1 (moments): Pass on UI83-1_m1_t2: Guarded 487.1, Phase 2 of 3 1161.0, 15.8-15.9 pt, 101/9.7 px clear.
- UI83-1 #2 (moments): Pass on UI83-1_m2_t1: Level clear centred 824.1, 15.8 pt, 9.7 px clear, no phase tag.
- UI84-1 #1 (moments): PASS (UI84-1_m1_t1): false lockout line removed cleanly.
- UI84-2 #1 (moments): PASS (UI84-2_m1_t1): false lockout line removed cleanly.
- UI84-3 #1 (moments): PASS (UI84-3_m1_t1): false lockout line removed cleanly.
- UI84-4 #1 (moments): PASS (UI84-4_m1_t1): false lockout line removed cleanly.
- UI86-1 #8 (label): Layout fixture: values not modelled (LR102)
- UI86-2 #8 (label): Layout fixture: values not modelled (LR102)
- UI86-3 #8 (label): Layout fixture: values not modelled (LR102)
- UI86-4 #8 (label): Layout fixture: values not modelled (LR102)
- FX11-1 #1 (moments): Pass on FX11-1_c_t1.
- FX11-2 #1 (moments): Pass on FX11-2_c_t1.
- FX11-3 #1 (moments): Pass on FX11-3_c_t1.
- FX11-4 #1 (moments): Pass on FX11-4_c_t1.
- FX11-5 #1 (moments): Pass on FX11-5_c_t1.
- FX11-6 #1 (moments): Pass on FX11-6_c_t1.
- FX11-7 #1 (moments): Pass on FX11-7_c_t1.
- FX11-8 #1 (moments): Pass on FX11-8_c_t1.
- FX11-9 #1 (moments): Pass on FX11-9_c_t1.
- FX12-1 #1 (moments): Pass on FX12-1_m1_c_t1, FX12-1_m2_c_t1, FX12-1_m3_c_t1.
- FX12-2 #1 (moments): Pass on FX12-2_m1_c_t1, FX12-2_m2_c_t1, FX12-2_m3_c_t1.
- FX12-3 #1 (moments): Pass on FX12-3_m1_c_t1, FX12-3_m2_c_t1, FX12-3_m3_c_t1.
- FX12-4 #1 (moments): Pass on FX12-4_m1_c_t1, FX12-4_m2_c_t1, FX12-4_m3_c_t1.
- FX12-5 #1 (moments): Pass on FX12-5_m1_c_t1, FX12-5_m2_c_t1, FX12-5_m3_c_t1.
- FX12-6 #1 (moments): Pass on FX12-6_m1_c_t1, FX12-6_m2_c_t1, FX12-6_m3_c_t1.
- FX13-1 #1 (moments): Pass on FX13-1_m1_c_t1, FX13-1_m2_c_t1, FX13-1_m3_c_t1.
- FX13-2 #1 (moments): Pass on FX13-2_m1_c_t1, FX13-2_m2_c_t1, FX13-2_m3_c_t1.
- FX13-4 #1 (moments): Pass on FX13-4_m1_c_t1, FX13-4_m2_c_t1, FX13-4_m3_c_t1.
- FX13-5 #1 (moments): Pass on FX13-5_m1_c_t1, FX13-5_m2_c_t1, FX13-5_m3_c_t1.
- FX13-6 #1 (moments): Pass on FX13-6_m1_c_t1, FX13-6_m2_c_t1, FX13-6_m3_c_t1.
- FX14-1 #1 (moments): Pass on FX14-1_m1_c_t1, FX14-1_m2_c_t1, FX14-1_m3_c_t1.
- FX14-2 #1 (moments): Pass on FX14-2_m1_c_t1, FX14-2_m2_c_t1, FX14-2_m3_c_t1.
- FX14-3 #1 (moments): Pass on FX14-3_m1_c_t1, FX14-3_m2_c_t1, FX14-3_m3_c_t1.
- FX15-1 #1 (moments): Pass on FX15-1_c_t1.
- FX15-2 #1 (moments): Pass on FX15-2_c_t1.
- EN98-1 #1 (moments): Take 2 corrects the panel caption collision; 108/130 px prior to the two-pixel gold and one-pixel dark rim, both uniformly resized from the original cut-outs.
- EN98-2 #1 (moments): Delivered WebP checked directly: 0/671,618 source and 0/15,095 at 178 px. Exactly 126 matched pixels repaired; alpha and every off-mask RGBA pixel identical. The recomputed lossless repair equals the delivered decoded RGBA.
- EN102-1 #1 (moments): MEASURED: 75×108 px and 91×130 px at the two official plate scales.
- EN102-2 #1 (moments): MEASURED: 108×106 px and 130×128 px at the two official plate scales.
- MO16-1 #2 (moments): MEASURED: accepted Round 5 MO15-1 baseline, not the failed edit, is shown on MO16-1_c_t2; pale floor worst-case p10 6.03/5.47/5.84 and all 648 selected-mode mount/position samples meet 3.0:1 in the eight-floor matrix. The separate MO16-1_plate1_t1 reports six sites; clearance measurements are not baseline mutation approval.
- SC9-1 #1 (moments): MEASURED: all 13 gem-edge rings clear 3:1 on LA8; worst 3.39:1, median 7.10:1 versus 1.39:1 as drawn.
- AT104-1 #1 (moments): MEASURED: Three ring radii each 1.3952 L at 96.4 px/L, within 3% of 1.4 L, with no clipping or overflow.
- AT104-2 #1 (moments): MEASURED: Lane 7.002 × 1.006 L and end ring radius 1.997 L, all within 3%. The plate contains no independent keg cut-out; original strip remains the pose reference.
- AT105-1 #1 (moments): MEASURED: 12.002 × 1.795 L wall-to-wall lane, danger palette; four tells 0/33/67/100%, and live leading mask 1.795 × 1.795 L.
- AT106-1 #1 (moments): MEASURED: T2 shows four separate grey dashed loops, none centred on Warchief; guard steps into the right loop. No danger-mask pixels in any loop. T1 lost two closed loops to occlusion.
- AT107-1 #1 (moments): MEASURED: Five equal Landing rings of radius 0.5965 L behind the body, countdown keys 0/50/100% and five final striped patches.
- AT107-3 #1 (moments): MEASURED: Single rectangular four-corner danger mask 5.000 × 1.4004 L, 0/50/100% tells and active stop. Preserved strip remains the tusk pose reference.
- AT108-1 #1 (moments): MEASURED: all ten rendered midline widths 0.24890–0.24897 L, within 0.25 ±5%; 120° across twelve slots, slots 5 and 8 empty with neutral rim markers beyond the danger footprint; independently replayed four tells from 0 to 100%, MAD 2.119/255 vs clean.
- AT108-4 #2 (plate): MEASURED: 1157 px inner ring, 116 px row, 193 px clear aisle, six guards and two wall contacts in all four states. Zero prohibited danger on the mark and flattened plate after excluding the unchanged KN1-1 rider by alpha (root’s ruling). Inherited rider: 60 near-danger pixels in fade, zero exact #CD2449; rider stays.
- AT109-1 #1 (moments): MEASURED: Rear cone reach 3.014 L, sampled opening 120.027°, fixed footprint and 0/50/100% tell keys with separate swing.
- AT110-1 #1 (moments): MEASURED: 16 L arena; rear cone reach 2.607 L and sampled opening 115.477°, five pale crescent keys 0–100% and separate strike.
- AT110-2 #1 (moments): MEASURED: 16 L arena; each arm 7.002 × 0.799 L, ≈2.0 L central gap. Mirrored outward sweep with iron teeth, 0–100% across four tell keys, separate live strike.
- AT110-3 #1 (moments): MEASURED: 16 L arena; 5.000 × 1.504 L charge lane, two visible pale chevron components in each of five tell keys 0–100%; separate 0.902 L stop.
- AT110-4 #1 (moments): MEASURED: 16 L arena; far-side cone reach 2.513 L and sampled opening 144.924°, four 0–100% key fills with a reverse-sweeping crescent and separate strike.
- AT122-1 #1 (moments): PASS: Bare-Wing Volley static plate (60 px/L): 960 px arena, 110 px owl centered, six 15-16 px bolts to wall, 0 danger px in approach wedge; restsOn EN106-2_t2 recorded.
- AT122-2 #1 (moments): PASS: Static lane overlays (rev1 motion none): ratios 2.864/2.877 vs 2.88, p10 >= 3.72, 100% paired, 0 overflow, paw ticks preserved.
- AT123-1 #1 (moments): PASS: 3 connected Charge lanes (w/l 0.574-0.580) then live 3rd only, 155.916 px/L squash 0.61, p10>=3.48, paired>=99.0%, 0 overflow, body protected.
- AT124-1 #1 (moments): PASS: Neutral Bellside Sinkhole static overlays locked to m1 dashed centre: 2.284/2.171 L, lip 1.558/1.565 L, p10 >= 3.60, 100% paired, 0 overflow.
- AT124-2 #1 (moments): PASS: Pocket ring static overlays: radius 1.399/1.400 L, p10 >= 3.50, 100% paired, 0 overflow, body cleanly preserved.
- AT125-1 #1 (moments): PASS: Cone 2.40 L / 70 deg + harmless dashed tasting rim 3.20 L, p10 >= 3.61, 99.98%+ paired, 0 overflow, needle protected.
- AT125-2 #1 (moments): PASS: Green caged ship lantern attached to boathook on both keys; 2 guards and both bell stands preserved; EN109-1_t2 recorded with closed faults.
- AT125-3 #1 (moments): Pass on AT125-3_m1_c_t1 and AT125-3_m2_c_t1 (0 cyan gem px, ring 0.914/1.086 L).
- AT126-1 #1 (moments): PASS: 3 connected Charge lanes (w/l 0.577) then live 3rd only, 161.201 px/L squash 0.61, p10>=3.50, paired>=99.1%, 0 overflow, body protected.
- AT126-2 #1 (moments): PASS: G4 ring inner 0.99 L / outer 4.01 L, fixed 90 deg rear gap (0 px inside central 88 deg), 124.204 px/L squash 0.61, p10>=3.46, paired 99.9%, 0 overflow.
- AT127-1 #1 (moments): MEASURED: stinger tags (953,416) and (952,416) coincide with newly laid-mask hubs; eight spokes on the full footprint, clipped by frame and occluded behind the boss. Both takes share this geometry; t1 is the working take.
- AT127-1 #2 (moments): MEASURED on the built page: Eight Bolt lines are 5.00 L long and 0.25 L wide and continue past this frame; the build draws the full footprint.
- AT127-1 #3 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT127-2 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT127-3 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT128-1 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT128-2 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT128-3 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT129-1 #1 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT129-2 #3 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT129-3 #1 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT130-1 #2 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT130-2 #1 (moments): MEASURED: 2.30×0.18 L branch prep at both wall-hit points, ±35° after undoing squash. Both supplied takes match the geometry; t2 reduces the distracting old strokes. The boss silhouette occludes part of one branch.
- AT130-2 #2 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT130-3 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT131-1 #1 (moments): MEASURED: both takes carry a 90° jaw-anchored cone, radius 3.00 L before the right-frame crop. Raster paired sides corroborate the angle; the endcap is outside the delivered frame. T2 reduces old floor marks.
- AT131-1 #2 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT131-2 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT131-3 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT132-1 #1 (captions): Printed 2 timed keys from research/round6/caption-times.md (LR97, LR108). The G1 Warcry Rally card supplies the unlisted strike key.
- AT132-2 #3 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT132-3 #2 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT135-1 #1 (moments): MEASURED: independent ground6 replay at 183.78 px/L and 0.58 squash: lane width 1.305–1.306 L; lane length 2.253–2.253 L; no frame clipping or overflow. Clean replay MAD 0.983 / 0.812/255.
- AT135-2 #1 (moments): MEASURED: independent ground6 replay at 168 px/L and 0.58 squash: lane width 1.899–1.899 L; ring diameter (both inverse axes) 4–3.992 L; no frame clipping or overflow. Clean replay MAD 1.098 / 0.927/255. Tell lane is 5.185 L versus the 4.80 L Change dimension (+8.0%); the named Test targets width and ring size.
- AT136-1 #2 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT136-2 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT136-3 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT137-1 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT137-2 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT137-3 #1 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT138-1 #1 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT138-2 #2 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT138-3 #2 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT138-4 #1 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT140-1 #1 (moments): MEASURED: independent ground6 replay at 149.73 px/L and 0.58 squash: lane width 1.309–1.309 L; lane length 2.257–2.257 L; no frame clipping or overflow. Clean replay MAD 1.452 / 1.485/255.
- AT140-2 #1 (moments): MEASURED: independent ground6 replay at 115 px/L and 0.58 squash: lane width 1.904–1.904 L; ring diameter (both inverse axes) 4–3.988 L; no frame clipping or overflow. Clean replay MAD 1.663 / 1.374/255.
- AT142-2 #1 (moments): PASS (AT142-2_plate1_t1): 16 L Crown in the Oak proof: two 0.8x4.8 L branches at 45 deg, 0.65 L knot, 0.70 L simultaneous fronts, 1.702 L clear notch (0 intrusion), p10>=3.34 paired 100%.
- AT143-3 #1 (moments): PASS: Two 0.66 L fronts on 1.16 L lanes from named fluke origins, 0 active red fill between, neutral tracks, 121.0 px/L squash 0.61, p10>=3.64, paired>=99.1%.
- AT148-1 #1 (moments): PASS (AT148-1_plate1_t1): LA5 proof at 0.00 s: single danger-edged 6.50x0.75 L beam at start edge of 80 deg fan, icy blue strictly inside beam, 0 live fill outside, p10>=4.06 paired 100%.
- AT149-1 #1 (moments): PASS (AT149-1_plate1_t1): Glass Faults proof: connected 90 deg elbow (0.886/0.887 L widths, 4.00/3.98 L lengths, 2,880 shared px), tell + both live at 0.12 s + clear recovery + F2 1.30 s hold, p10>=4.87 paired 100%.
- AT149-2 #1 (moments): PASS (AT149-2_plate1_t1): 16 L Avalanche Gate proof: 120 deg footprint, fixed 36 deg gate, 6.0->3.2 L, 0.70 L fronts at onset/halfway/cutoff, 0 live px outside/in gate, p10>=4.49 paired 100%.
- AT150-1 #1 (moments): PASS (AT150-1_plate1_t1): Crown of Rime proof: 12.5 L Phase III rim, 75 deg wedge, 1.8/4.05/6.25 L radii, 0 refuge/wedge live px, ordered tell/outer/neither/inner/m4-off, p10>=5.42 paired 100%.
- AT154-1 #2 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT154-2 #2 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT154-3 #2 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT154-4 #1 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT155-1 #2 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT155-2 #1 (moments): MEASURED: warning and live masks each 92,354 px and 5.975 × 1.006 L at 163 px/L, squat 0.60; ghost overlap 0; no clipping/overflow. Live begins at the real mirror and reads behind preserved glass; neutral shatter only in recovery. STATED times: live at 0.00 s, clear at 1.25 s.
- AT155-2 #3 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT155-3 #2 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT156-1 #4 (captions): Printed 4 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT156-2 #2 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT156-3 #1 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT160-2 #1 (moments): PASS (AT160-2_plate1_t1): M4 Bolt Wall 12 L proof: 10/12 at 0.25 L over 120 deg, 1.832/1.810 L clear gaps at 5.35 L, 10 releases, grey p10 3.45.
- AT161-2 #2 (plate): PASS (AT161-2_plate1_t1): W4 proof: 1157 px ring, 116 px row, 193 px aisle, 6 regular guards, both ends touch wall, state 3 0 danger behind, state 4 0 flattened excluding rider/floor, wall p10>=4.10 paired 100%.
- AT164-2 #1 (moments): PASS (AT164-2_plate1_t1): LA4 M4 Bolt Wall 12 L proof: 10/12 at 0.25 L over 120 deg, 1.808 L both gaps at 5.35 L, 10 simultaneous tips, grey p10 5.21 paired 99.9%.
- AT165-2 #2 (plate): PASS (AT165-2_plate1_t1): W4 proof: 1157 px ring, 116 px row, 193 px aisle, 6 alternating guards, both ends touch wall, state 3 0 danger behind, state 4 0 flattened excluding rider/floor, wall p10>=3.65 paired 100%.
- AT166-2 #1 (moments): PASS (AT166-2_plate1_t1): LA5 M4 Bolt Wall 12 L proof: 10/12 at 0.25 L over 120 deg, 1.808 L both gaps at 5.35 L, 10 frosty pale-blue shafts, grey p10 4.18 paired 99.9%.
- AT167-2 #2 (plate): PASS (AT167-2_plate1_t1): W4 proof: 1157 px ring, 116 px row, 193 px aisle, 6 Huskarls, both ends touch wall, state 3 0 danger behind, state 4 0 flattened excluding rider/floor, wall p10>=3.60 paired 100%.
- AT170-1 #3 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT170-2 #1 (moments): MEASURED: replayed PNG vs delivered lossless WebP has zero differing RGB pixels. Live panel has 32,729 exact #CD2449 pixels inside its Bolt union, 0 outside; warning has 0. Ten occupied 0.25 L Bolt slots over 120°, 5 and 8 empty at the rim; outer mask 480.3–481.4 px at the 480 px ring wall.
- AT170-2 #2 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT170-3 #1 (moments): MEASURED: lossless clean is pixel-identical to the independent PNG replay; 235,377 exact #CD2449 pixels are inside the live ring, 0 outside and in every warning panel. Radius 280 px at 80 px/L; Duchess 148 px; direct lossless pale inner-rim components count 3/2/1.
- AT170-3 #3 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT171-1 #3 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT171-2 #2 (plate): MEASURED: 1157 px inner ring, 116 px row, 193 px clear aisle, six guards and two wall contacts in all four states. Zero prohibited danger on the mark and flattened plate after excluding the unchanged KN1-1 rider by alpha (root’s ruling). Inherited rider: 62 near-danger pixels in fade, zero exact #CD2449; rider stays.
- AT171-2 #3 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT171-3 #1 (moments): MEASURED: replayed PNG vs delivered lossless WebP has zero differing RGB pixels. Live panel has 54,004 exact #CD2449 pixels inside the drawn cone, 0 outside; all three warnings contain 0. Nominal 120° and 240 px at 80 px/L, sampled raster span 119.686° and 241.35 px, body 148 px and outside the rear cone.
- AT171-3 #3 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT174-1 #1 (captions): Printed 15 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT174-2 #1 (captions): Printed 15 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT174-3 #2 (captions): Printed 15 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT175-1 #2 (captions): Printed 15 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT175-2 #1 (captions): Printed 15 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT175-3 #1 (captions): Printed 15 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT176-1 #1 (captions): Printed 14 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT176-2 #1 (captions): Printed 14 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT176-3 #1 (captions): Printed 14 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT177-1 #1 (captions): Printed 3 timed keys from research/round6/caption-times.md (LR97, LR108).
- AT180-1 #2 (moments): PASS (m1_c/m2_c_t1): 1.90/1.91 L, 70.9/71.3 deg, 0.799 sweep, actor/rim untouched (paired-reach).
- AT180-2 #1 (moments): PASS (AT180-2_plate1_t1): Measured ground proof plate per root ruling: 3.201x0.559 L (ratio 5.724), 30 deg ground / 15.41 deg screen at 0.4773 squash, 207.4 px/L. Kept AT90-2 m1/m2 donor-ring refusal (26.10/29.73 MAE > 6, 144/1,595 old paint px uncovered) logged on tile.
- AT180-5 #1 (moments): PASS (AT180-5_plate1_t1): Two locks x+-160, 80x80 px in both states, no shrink, p10 3.34-3.41, paired 100%, 0 danger on troll.
- AT181-1 #1 (moments): PASS (m1_c/m2_c_t1): 467x175 & 466x175 px (ratios 2.669/2.663), 0 old-map px outside widened overlay, no clipping, scarab & sand wake untouched, p10>=4.30, paired>=98.8%.
- PL-LB7-2 #1 (record): MEASURED: LB7-2 = Rouge lite Game - Round 5 LB7-2 take 2 - Clean - 1254x1254.webp. Take 1 is not used.
- PL-EN42-1 #1 (plate): MEASURED: lossless t2 WebP is pixel-identical to the independently reproduced 212 px body / 165×91 KN1 greyscale PNG; zero RGB channel skew.
- PL-EN42-2 #1 (plate): MEASURED: lossless t2 WebP is pixel-identical to the independently reproduced 212 px body / 165×91 KN1 greyscale PNG; zero RGB channel skew.
- PL-LB2-2 #1 (plate): MEASURED: lossless t2 WebP is pixel-identical to the independently reproduced 212 px body / 165×91 KN1 greyscale PNG; zero RGB channel skew.
- PL-LB3-1 #1 (plate): MEASURED: lossless t2 WebP is pixel-identical to the independently reproduced 212 px body / 165×91 KN1 greyscale PNG; zero RGB channel skew.
- PL-LB4-1 #1 (plate): MEASURED: lossless t2 WebP is pixel-identical to the independently reproduced 212 px body / 165×91 KN1 greyscale PNG; zero RGB channel skew.
- PL-LB5-2 #1 (plate): MEASURED: lossless t2 WebP is pixel-identical to the independently reproduced 212 px body / 165×91 KN1 greyscale PNG; zero RGB channel skew.
- PL-LB6-3 #1 (plate): MEASURED: lossless t2 WebP is pixel-identical to the independently reproduced 212 px body / 165×91 KN1 greyscale PNG; zero RGB channel skew.
- PL-LB7-2-take-2 #1 (plate): MEASURED: lossless t2 WebP is pixel-identical to the independently reproduced 212 px body / 165×91 KN1 greyscale PNG; zero RGB channel skew.
- PL-LB8-1 #1 (plate): MEASURED: lossless t2 WebP is pixel-identical to the independently reproduced 212 px body / 165×91 KN1 greyscale PNG; zero RGB channel skew.
- PL-PR7 #1 (plate): Six 1179×2556 views, recomputed exact primary extents 82/43/125/193/193/48 px and zero danger on each source. Native label-free crop keeps all six neutral.
- PL-PR8 #1 (plate): MEASURED: primaries and all three inlay components pass. Secondary legacy planter lip ~110 px vs 96 nominal, not the entry’s primary dimension.
- PL-PR10 #1 (plate): Recomputed 268 px standard and 77×10 px bar, zero near-danger on all 766 bar pixels. The bar and standard are separable at native no-label size.
- PL-PR11 #1 (plate): MEASURED: retake t2 passes; native block width 96 px, source crack resurfaced at 58.24 px, paint at endpoints, zero near-danger; four other source panel pixels are unchanged in both lossless rebuilds.
- PL-PR13 #1 (plate): Two 34×34 px reserve states, 12 px gap. Shared source scan returns zero near-danger pixels for both. The plate shows a comparison, not a gameplay count.
- PL-PR16 #1 (plate): MEASURED: all four named and sorted; sizes and angle pass, neutral danger 0. Narrow mark edge diagnostic p10 5.49/5.50, 10.87 px projected, paired ~0.10; root ruled no extra gate, no glow or widening.
- PL-PR18 #1 (plate): MEASURED: neutral 309 px projected haze, 116 px silk, and separate visible danger sample; source neutral cut-outs contain no reserved danger.

## Edits that needed a redraw

- None recorded at this snapshot.

## Landing warnings

- None recorded at this snapshot.

## Generator calls

MEASURED from 6 received log files: 253 logged jobs, 252 succeeded, 1 failed; 254 attempts, 2 failed attempts. Unreceived logs are UNKNOWN. A timed-out or empty call is not a take. No audio was generated.
- EN145-2 take 2: no reason filed (gen_knight_builder_b.jsonl).
