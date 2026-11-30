# Author tool index

Set `T=research/round6/run-tools` from the repository root. Use an isolated copy of the Round 6 workspace with the original inputs. The author scripts are not guaranteed to run in a bare checkout; many use the source layout and sibling imports. To replay, first restore the documented source paths from the author supplement, then call `python3 -B <script> [arguments]` from that working root. Review each script before running it; many write records or scratch files. Do not run them against approved or delivered images.

## Horse A

Located at `$T/authors/RUNTOOLS-hba`.

- `horse_builder_a/code/AT100-4_m8_hound.py`: AT100-4 m8 hound mask and body box (horse_builder_a), for the entry's Test on take 2 (and read again on take 1).
- `horse_builder_a/code/AT100-4_m8_test2.py`: AT100-4 m8 Test on a take, rev 2 (horse_builder_a). Body boxes from r6/code/AT100-4_m8_hound.py (JSON). Lane of a moment: red pixels
- `horse_builder_a/code/AT100-4_plate.py`: AT100-4 plate (by code, horse_builder_a): G2 Pounce Chain of the Giant Gargoyle Hound at 96.4 px per L on the LA1 floor.
- `horse_builder_a/code/AT100-4_test.py`: AT100-4 m8 test (the entry's Test, by code).
- `horse_builder_a/code/AT100-4_test2.py`: AT100-4 m8 test, rev 2 (the entry's Test, by code). Written for take 2 because rev 1's masks fail on this strip: its lane colour rule
- `horse_builder_a/code/AT101-1_lay.py`: AT101-1 overlay lays (horse_builder_a; a copy of PILOT_lay.py with job AT101-1: the lane is laid with ground6.py --squash, and
- `horse_builder_a/code/AT102-2_plate.py`: AT102-2 plate (by code, horse_builder_a): B3 Quake Stomp of the Siege-Breaker Ogre at 96.4 px per L on the LA1 floor.
- `horse_builder_a/code/AT102-3_plate.py`: AT102-3 plate (by code, horse_builder_a): B4 Twin Charge of the Siege-Breaker Ogre (stronger form) at 96.4 px per L on LA1.
- `horse_builder_a/code/AT103-1_plate.py`: AT103-1 plate (by code, horse_builder_a): M2 Tracking Burst of the Brigand Quarrelmaster at 96.4 px per L on LA1.
- `horse_builder_a/code/AT114-1_plate.py`: AT114-1 plate (by code, horse_builder_a): Sand Ridges after the Dune Scorpion's Ram, at 96.4 px per L on LA4.
- `horse_builder_a/code/AT114-3_plate.py`: AT114-3 plate 1 (by code, horse_builder_a): Shatter Shards from the Rime Javelineer's bolt stop, at 96.4 px per L on the LA5 floor.
- `horse_builder_a/code/AT115-1_plate.py`: AT115-1 plate (by code, horse_builder_a): Single Bolt of the Will-o'-Wisp at the copy's place (Fae Glamour), 96.4 px per L on LA7.
- `horse_builder_a/code/AT147-3_plate.py`: AT147-3 m3 full arena plate (by code, horse_builder_a): the Pharaoh of Dust's second gate, after key (1.70 s), at 96.4 px per L.
- `horse_builder_a/code/AT172-1_plate.py`: AT172-1 #1 plate (by code, horse_builder_a; handed over by knight_builder_b): Gold-Seam Titan, stronger, B4 Twin Charge.
- `horse_builder_a/code/AT173-2_plate.py`: AT173-2 #3 plate (by code, horse_builder_a; handed over by knight_builder_b): W4 Muster Line, the row and its mark, four states.
- `horse_builder_a/code/AT174-3_captions.py`: AT174-3 captions (by code, horse_builder_a). Writes each moment's caption line into r6/notes/AT174.json from the AT84-3 rows of
- `horse_builder_a/code/AT174-3_join.py`: AT174-3 m15 take 2, floor join by code (horse_builder_a), on the desk's pointer to /root's floor-join working pick (flags join-by-code,
- `horse_builder_a/code/AT93-1_test.py`: AT93-1 m6 test D: the cleaver head sits below the Boar Raider's shoulder line.
- `horse_builder_a/code/AT93-3_lay.py`: AT93-3 by-code: the harmless root circle (FX15-1 design, lay6 rev 3 shape root-circle) laid by ground6.py at the R5 m5 ring
- `horse_builder_a/code/AT93-3_ringcentre.py`: AT93-3: centre of the harmless broken root ring on AT1-3 m5 (Round 5 clean original), the place the FX15-1 mark is laid in m5-m8.
- `horse_builder_a/code/AT93-3_test.py`: AT93-3 m5-m8 test D: claw tips below the hip line, torso tilt within 10 degrees of AT1-3 m4.
- `horse_builder_a/code/AT93-4_keys_lay.py`: AT93-4 m4a, m4b, m5a (R6 takes, drawn with a bare floor): the V2 lane laid by code as on m5 (root ruling: the drawing entry's
- `horse_builder_a/code/AT93-4_keys_measure.py`: AT93-4 m4a/m4b/m5a t3: lay6 rev 3 edge measure on the delivered pictures over the visible edge only (as PILOT_measure.py),
- `horse_builder_a/code/AT93-4_test.py`: AT93-4 tests on the drawn entries (full-size pictures).
- `horse_builder_a/code/C1_knight_marks.py`: C1 (LR222 e): the knight on the danger marks. Made by code; no generator call.
- `horse_builder_a/code/EN105-1_rim.py`: EN105-1 by code: pad the drawn take into a clean frame and lay the LR202 elite rim round the worm body only.
- `horse_builder_a/code/EN105-1_test.py`: EN105-1 test: worm body width without the loose soil clods, against the whole cut-out's width.
- `horse_builder_a/code/EN105-2_rim.py`: EN105-2 by code: pad the drawn take and lay the LR202 elite rim round the caster's body only.
- `horse_builder_a/code/EN105-2_test.py`: EN105-2 test. usage: python3 r6/code/EN105-2_test.py PICTURE [x0 y0 x1 y1] [OVERLAY.png]
- `horse_builder_a/code/PILOT_lay.py`: PILOT-CODE lays (horse_builder_a). One line per lay; re-run once when lay6 revision 2 lands (only --motion none is used now).
- `horse_builder_a/code/PILOT_measure.py`: PILOT-CODE: lay6 rev 3 edge measure on the delivered AT93-2 / AT93-4 _c pictures, counting only the lane edge the body
- `horse_builder_a/code/PILOT_oldlane.py`: Danger-colour mask of the DRAWN (Round 5) lane on a strip moment: R > 150, R - G > 55, R - B > 15, B > 50 (the drawn pink lanes,
- `horse_builder_a/code/bodymask.py`: Body mask of a strip moment, so a mark laid by code can go UNDER the body (the body's own pixels are put back after the lay;
- `horse_builder_a/code/floorcolour.py`: Floor-colour test for a body mask (horse_builder_a): a pixel is NOT floor when its colour (RGB in 16-level bins, 2 px box blur)
- `horse_builder_a/code/grabbody.py`: Body mask by OpenCV GrabCut seeded from bodymask.py (horse_builder_a). Seeds: the difference mask eroded 3 px = sure body; the
- `horse_builder_a/code/grid.py`: Grid overlay for tests read by eye on a picture: draws lines every STEP full-size px with their coordinates on a copy.
- `horse_builder_a/code/kbb_arena.py`: knight_builder_b, Round 6: arena plates by code (no generator call).
- `horse_builder_a/code/strip_tests.py`: Shared by-code checks for horse_builder_a's Round 6 strip moments (PIL, numpy, scipy).
- `horse_builder_a/sweep/sweep_grid.py`: Overlays a measurement grid on a sweep screen for annotation.
- `horse_builder_a/sweep/sweep_show.py`: Prepares sweep screens and their marked measurement overlays for visual checks.
- `horse_builder_a/tools_hba/at93_keys.py`: Adds the AT93-4 m4a/m4b/m5a by-code lane (root ruling of 22:4x mail) to tests/AT93-4.json and notes/AT93.json.
- `horse_builder_a/tools_hba/mk_bodies.py`: horse_builder_a, Round 6 bodies: EN105-1, EN105-2 (draw again), LB9-1 (edit). Writes prompts and r6/jobs/bodies.json.
- `horse_builder_a/tools_hba/mk_bodies_records.py`: Writes the BY CODE prompts, tests and notes for EN105 and LB9 (horse_builder_a).
- `horse_builder_a/tools_hba/mk_pilot.py`: horse_builder_a, Round 6 pilot: prompts and jobs for the drawn entries of AT93-1, AT93-3, AT93-4.
- `horse_builder_a/tools_hba/mk_strips1.py`: horse_builder_a, Round 6: the drawn moments of the strips that wait for nothing. Writes prompts and r6/jobs/strips1.json, strips2.json.
- `horse_builder_a/tools_hba/notes_at93.py`: horse_builder_a: notes/AT93.json (the four pilot strips). Run again after the by-code entries land (CODE=1 marks them shown).
- `horse_builder_a/tools_hba/pair.py`: Assembles the two existing pictures for comparison.
- `horse_builder_a/tools_hba/strips_deliver.py`: horse_builder_a: notes/<SHEET>.json and tests/<TILE>.json for the 26 drawn strip moments (one take each), from the entries
- `horse_builder_a/tools_hba/tests_pilotcode.py`: Files the pilot lane-edge and body test results.

## Look A

Located at `$T/authors/run_tools_look_developer_a`.

- `badge.py`: Found-weapon badge contrast (LR126): badge.py PIC x0 y0 x1 y1 [--inner F]
- `bx.py`: Write r6/tests/boxes/<PIC_tN>.json from a compact line and run boxes6.py.
- `code/UI55-1_board.py`: UI55-1_c board by code: UI9-4 clean original (left, 1254 px) beside the new square master and every PNG export at its
- `code/UI55-1_exports.py`: UI55-1 exports by script from the square master r6/gen/UI55-1_master_t1.png (LR159; SCREENS-menus.md, ### UI9-4: chosen app icon).
- `code/UI55-1_master.py`: UI55-1 square master by code: the UI9-4 clean original inside r 490 px of (627, 627), unchanged, joined to the generated
- `code/UI55-1_test.py`: UI55-1 test (entry 1, parts 1 to 4) on the square master and every PNG export.
- `code/UI67-3_m3_c.py`: BY CODE, UI67-3_m3_c_t1 from UI67-3_m3_t1 (794x1981): the generator drew the layout 1742 px tall (seal top y 171 to MAIN MENU frame y 1913) and the gear above it (y 65 to 160),
- `code/UI67-3_m3_c_t2.py`: BY CODE, UI67-3_m3_c_t2 from UI67-3_m3_t1 (794x1981): the generator drew the layout 1742 px tall (seal top y 171 to MAIN MENU frame y 1913) and the gear above it (y 65 to 160),
- `code/UI68-1_patch_t2.py`: BY CODE, UI68-1 m1-m4 take 2 (retake after the desk's fault: off-edit drift / geometry change in take 1).
- `code/UI68-3_m1_c.py`: BY CODE, UI68-3_m1_c_t3 from UI68-3_m1_t1 (794x1981): the generator drew the layout 1738 px tall (coin plate and gear frame top y 80 to the STORE, STABLE, CODEX frames' bottom y 1818),
- `code/UI68-3_m1_c_t2.py`: BY CODE, UI68-3_m1_c_t2 from UI68-3_m1_t1 (794x1981): the generator drew the layout 1738 px tall (coin plate and gear top y 80 to the STORE, STABLE, CODEX frames' bottom y 1818),
- `code/UI70-2_boxes_t2.py`: Writes measurement boxes for the second World Map take.
- `code/UI71-12_boxes_t2.py`: Writes seal, text and control boxes for the UI71-1 and UI71-2 retakes.
- `code/UI71-4_boxes_t2.py`: Writes seal, text and control boxes for the UI71-4 retake.
- `code/UI71_retake_prompts.py`: Builds UI71 retake prompt records.
- `code/badge.py`: Found-weapon badge contrast (LR126): badge.py PIC x0 y0 x1 y1 [--inner F]
- `code/badgefind.py`: Locates the weapon badge for the contrast check.
- `code/fog_UI71_t2.py`: Runs the UI71 retake fog checks from the recorded boxes.
- `code/fogbox.py`: look_developer_a, Round 6 (root ruling on UI71): fog_check.evaluate, imported unchanged, on marked boxes.
- `code/ironde.py`: Lock plate interior against UI17-1 dark iron, CIE76 dE (UI70 entries).
- `code/ovl.py`: Draw a boxes json (controls green, text magenta) on a picture for checking. usage: ovl.py BOXJSON PICTURE OUT [scale]
- `code/seals.py`: Find the numbered route seals by colour (dark iron discs and crimson wax discs) inside a region.
- `code/sheets_tn_a.py`: look_developer_a, Round 6: tests and notes data per sheet (read by r6/tn_a.py).
- `code/sweep/mk.py`: mk.py PIC : write sw/r6/sweep/boxes/PIC.json from specs.py and run sweepbox6 --no-merge; print the result.
- `code/sweep/rows.py`: Measures the vertical placement of text rows in the screen sweep.
- `code/sweep/specs.py`: Stores the measured box definitions for the screen sweep.
- `code/sweep/stack.py`: Stacks sweep panels into a comparison image.
- `code/sweep/tiles.py`: Prepares per-tile images for the sweep.
- `code/verm.py`: DELETE SAVE fill test: verm.py PIC fx0 fy0 fx1 fy1 lx0 ly0 lx1 ly1 (--seal R,G,B | --sealbox x0 y0 x1 y1) [--light]
- `fogbox.py`: look_developer_a, Round 6 (root ruling on UI71): fog_check.evaluate, imported unchanged, on marked boxes.
- `frames6.py`: Shape frames by code for look_developer_a's Round 6 calls (pass-ins only; never shown).
- `grid6.py`: Draw a labelled coordinate grid on a picture (author's measuring aid). usage: grid6.py SRC OUT [step] [x0 y0 x1 y1] [scale]
- `grid7.py`: grid7.py SRC OUT step x0 y0 x1 y1 scale : crop, upscale, then draw grid every step source px; labels readable.
- `ironde.py`: Lock plate interior against UI17-1 dark iron, CIE76 dE (UI70 entries).
- `mk6.py`: look_developer_a, Round 6: prompts and jobs from r6/specs_a.py.
- `ovl.py`: Draw a boxes json (controls green, text magenta) on a picture for checking. usage: ovl.py BOXJSON PICTURE OUT [scale]
- `rows.py`: Text-line bands: rows.py PIC x0 x1 y0 y1 [thr] [--dark]. Rows with >=3 px brighter than thr (or darker with --dark) in the x span, grouped into runs.
- `sealat.py`: Measure one seal around a given centre: largest near-round dark (iron) or crimson blob whose box holds the centre.
- `sealedge.py`: Seal box on bright fog by scanning inward from outside along the centre row and column (3-row band median) until 3 dark px (L < thr).
- `sealhough.py`: Seal finder: OpenCV Hough circles on the blurred luma inside a region; prints the circle's bounding box (2r square).
- `seals.py`: Find the numbered route seals by colour (dark iron discs and crimson wax discs) inside a region.
- `seed.py`: Box from a seed inside a framed button: seed.py PIC x y [dark=55] [run=4] [max=400] [x2 y2 ...].
- `sheets_tn_a.py`: look_developer_a, Round 6: tests and notes data per sheet (read by r6/tn_a.py).
- `specs_a.py`: look_developer_a, Round 6: what each picture is (read by r6/mk6.py).
- `tn_a.py`: look_developer_a, Round 6: tests/<TILE>.json and notes/<SHEET>.json from r6/sheets_tn_a.py and the boxes files.
- `vedge.py`: Outer edges of a framed button along one column (or row with --h):
- `verm.py`: DELETE SAVE fill test: verm.py PIC fx0 fy0 fx1 fy1 lx0 ly0 lx1 ly1 (--seal R,G,B | --sealbox x0 y0 x1 y1) [--light]
- `vprof.py`: Print bright-edge rows (or columns) along a line: vprof.py PIC x y0 y1 [--h y x0 x1]. Rows whose luminance (mean over 5 px) exceeds the 80th pct are grouped into runs.
