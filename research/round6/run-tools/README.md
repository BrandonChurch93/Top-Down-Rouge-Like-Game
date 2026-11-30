# Round 6 run tools and records

From the repository root, set `T=research/round6/run-tools`. Use Python 3; image tooling also needs Pillow and NumPy, and coat checks need scikit-image. No pictures are included here. The reviewed clean pictures and prompts are in `references/drafts/round-6/`; the blind records, sweep measurements, and the landing/assignment snapshots are in this folder.

## Read or replay

- `python3 -B "$T/take6.py" AT172-1 ./scratch/takes`: copy the selected clean images; add `--inspection` for file-only evidence.
- `python3 -B "$T/groupstat6.py" --json`: count completed entries, selected pictures, faults, and kept-control measurements from the included snapshot.
- `python3 -B "$T/openwhy6.py"`: classify the open entries in the included landing snapshot; optional `--desk` filters the filed desk.
- `python3 -B "$T/crop6.py" SOURCE CODE_c_t1 Y0 Y1 [X0 X1]`: crop a picture and write a new image and procedure in a separate scratch workspace; set `R6_ROOT` to that workspace first.
- `python3 -B "$T/lay6.py" --help`: lay a measured mark or supplied mask on a picture; use scratch inputs and outputs.
- `python3 -B "$T/ground6.py" --help`: lay a ground mark using the registered ground scale and contour.
- `python3 -B "$T/place6.py"`: compare floor after masking both pictures' bodies, shadows and marks; reads the restored Round 6 inputs.
- `python3 -B "$T/coat6.py" --help`: run the Round 6 coat-only measurements and correction options.
- `python3 -B "$T/rulings/stag_coat.py" --help`: use the corrected stag coat test under LR224.
- `python3 -B "$T/rulings/mount_proof.py" --help`: use the corrected mount outline test; exit 2 on an outline tie.
- `python3 -B "$T/rulings/six_place.py" --help`: measure the six registered outline places; the matching windows are in `rulings/six_windows.json`.
- `python3 -B research/round6/tools/cap_height.py --help`: measure text cap height; used with the annotated boxes in `sweep/boxes/`.
- `python3 -B "$T/sweep/sweeplist.py"`: snapshot generator for the follow-on list; the resulting list and annotation instructions are in `sweep/SWEEP-LIST.md` and `sweep/HOWTO.md`.

## Round 6 workspace scripts

These scripts are preserved for replay with the original Round 6 working layout and inputs. They are not provisioners of that layout from a bare game checkout. Run from the restored workspace root as documented here, using an isolated copy and never using `references/approved/` for output. Create a scratch workspace for any command that writes.

- `python3 -B "$T/assign6.py"`: derive the per-tile and sheet-owner assignment lists.
- `python3 -B "$T/backlink6.py"`: prepare the Round 5 review's Round 6 backlink; only for a copy of the review workspace.
- `python3 -B "$T/blind_board6.py"`: prepare blind comparisons and private keys; the archived JSON records preserve the reader prompts, keys, and replies without boards.
- `python3 -B "$T/boxes6.py" CODE_t1 --picture INPUT`: apply touch/shape/text review boxes and save the marked result.
- `python3 -B "$T/clean6.py"`: convert generated PNGs into clean takes without overwriting existing takes.
- `python3 -B "$T/deliver6.py" --help`: build stamped JPGs from checked page data, including archival finals.
- `python3 -B "$T/diskscan6.py"`: inspect working disk use before unpacking or building.
- `python3 -B "$T/jobs_pack6.py"`: prepare a Round 6 assignment or asset pack.
- `python3 -B "$T/mkspec6.py"`: derive the structured tile and entry specification from the round text.
- `python3 -B "$T/montage6.py"`: lay out a scratch comparison or contact montage.
- `python3 -B "$T/page6.py" --help`: inspect the review page builder; the full run uses `pipeline6.py`.
- `python3 -B "$T/pipeline6.py" --budget`: forecast the file count; other modes land records and assets in the configured workspace.
- `python3 -B "$T/predeploy6.py" --site PATH`: check the local file manifest and image links without deploying.
- `python3 -B "$T/sendpack6.py"`: create an author handoff from explicitly identified takes.
- `python3 -B "$T/setup6.py"`: restore the helper inputs in the working layout, not in an approved archive.
- `python3 -B "$T/sweep6.py" --json`: derive the separate Round 5 screen list to sweep.
- `python3 -B "$T/sweepbox6.py" CODE`: measures an individual sweep box file; see the sweep HOWTO for the working paths.
- `python3 -B "$T/sweephand6.py"`: prepare the sweep's annotation handout.
- `python3 -B "$T/test_pipeline6.py"`: run dependency/landing unit tests on synthetic fixtures.
- `python3 -B "$T/unpack6.py" PACK.tar`: unpack into the isolated working copy; verify a second unpack reports no additions, updates, or refusals before removal.
- `python3 -B "$T/waiting6.py"`: report entries awaiting a delivered or reviewed take.
- `common5.py`, `common6.py`, `art5.py`, `land6.py`, `report6.py`: imported helpers for the tools above; not independent commands.

See `RUNNER6.md` for the round workflow and `AUTHOR-TOOLS.md` for Horse A and Look A. Author packages are unpacked into separate named directories under `authors/`; only code and text records are copied, not original tars or images. Knight A's tool and usage guide is `authors/A_run_tools_knight_builder_a_D0038/r6/tmp/D0038_knight_a/A_README.md`; Knight B's is `authors/kbb-to-pcd-runtools/kbb-runtools/TOOLS.md`; Horse B's is `authors/hb_D0038_item_a/r6/outbox/hb_item_a_tools.md`.

### Look B

These are author scripts for replay with the original workspace inputs. From the restored repository/workspace root, use `L="$T/authors/run_tools_look_developer_b/look_developer_b_tools"` and run `python3 -B "$L/<script>"` from the isolated working copy. Keep the layout the scripts expect; a bare checkout does not contain their working images.

- `UI56-1_check.py`: measures upright-phone HUD geometry against the entry limits.
- `UI60-1_crop.py`: crops the Round 5 upright screen to the UI60-1 ratio.
- `UI75_ref_boards.py`: makes store armour, dye and weapon reference boards from existing cuts.
- `UI79_board.py`: builds the nine achievement rewards into a reference board.
- `UI81_plaque_mask.py`: composites only the allowed world-map plaque lettering box.
- `UI83-1_build.py`: builds the upright live-lord underbar plates over the existing meadow.
- `UI84_m1_fix.py`: inspects and repairs the bottom-frame coordinates for UI84.
- `UI84_m1_make.py`: erases the false lockout line and orphan divider inside the dark box.
- `cut_ui56_hud.py`: cuts all eleven existing HUD elements into a transparent 1179 by 2556 layer.
- `make_final_t2_guides.py`: prepares eight guides for touch and type corrections on UI63, UI70 and UI73.
- `make_t2_guides.py`: prepares two UI61 phone guides and checks the UI64 modal dimensions.
- `make_ui61_and_guides.py`: builds the Pause/Build focus views by code and their supporting guides.
- `make_ui63_bycode.py`: builds the 62% fill and 1/3 label views and the UI63 guide.
- `make_ui64_m2.py`: builds the two-line weapon banner and checks the Pause-button height.
- `make_ui67_m4_guide.py`: builds the original Reduce Motion guide over the Borderland Keep meadow.
- `make_ui67_m4_t2_guide.py`: builds the wide-margin Reduce Motion guide for a safe crop.
- `make_ui70_guides.py`: composites the two phone World Map guides from the retained World Map art.
- `make_ui73_guides.py`: extracts canonical mount and weapon cutouts for four Save A/B guides.
- `measure_and_pack_final_t2.py`: measures and packages the eight final touch/type retakes.
- `measure_wave2.py`: measures the sixteen wave-two screens and checks the two World Map backgrounds.
- `pack_all_five.py`: records the corrected outfitters' text boxes and packages the five screen families.

### Follow-up tools

The tools below are archived under `$T/follow-up`. Use their original Round 6 workspace layout and a scratch copy. From that root, call `python3 -B <script> [arguments]` (or `bash` for `.sh`); these are replay tools, not instructions to write into the game checkout.

- `B8/kbb_arena.py`: shared arena raster geometry and guided mark-laying.
- `B8/kbb_arena_b8.py`: renders the true-circle B8 arena revisions by tile.
- `B8/kbb_b8_proof.py`: compares earlier, dummy and revised plates for arena roundness and text size.
- `B8/kbb_b8_table.py`: formats the recorded B8 readings and captions.
- `C1/plate/C1_knight_marks.py`: composes the C1 mount and ground-mark cells and records contrast.
- `C1/plate/C1_assemble.py`: assembles the measured plate, the reader pages and the private key.
- `C1/plate/C1_diag.py`: classifies the C1 contour shortfalls and the contributing areas.
- `C1/diagnostic/C1_knight_marks.py`: reruns cell contrasts with the diagnostic companion edge.
- `C1/diagnostic/C1_assemble.py`: assembles the diagnostic companion boards.
- `C1/diagnostic/C1_closelook.py`: extracts the close comparisons for LA8 failures.
- `C1/diagnostic/C1_rerun.sh`: runs the author’s companion diagnostic sequence.
- `C1/score/score_c1_blind.py`: scores blind reader replies against the key; use the exact wording and replies in `C1/blind/`.
- `C2/c2_game_danger_knight.py`: measures danger-colour share at final cut size on the recorded cut-outs.
- `Ground/pair/layout.py`: records the enemy, knight, prop and pickup placement and sizes for the comparison.
- `Ground/pair/compose.py`: composites the two phone views using the shared positions and the specified floor and mark.
- `Ground/pair/board.py`: combines the two phone views and the close crops into one comparison board.
- `Ground/pair/tilt_floor.py`: repeats and joins painted floor bands for the tilted comparison.
- `Ground/pair/tilt_floor_scaled.py`: records the discarded trial at body scale.
- `Ground/pair/swap_floor.sh`: re-renders the flat view with a named replacement floor.
- `Ground/D1-floors/take-1/readings/mkguide.py`: de-tilts the earlier floor into the flat guide.
- `Ground/D1-floors/take-1/readings/floortest.py`: measures the slab sides, joints, repeat seams and colour.
- `Ground/D1-floors/take-1/readings/maskjoin.py`: blends only the seam band of a generated floor.
- `Ground/D1-floors/take-1/readings/dummy.py`: makes code controls for the floor tests.
- `Ground/D1-floors/take-1/readings/prove.py`: runs the first floor-test proofs against positive and negative controls.
- `Ground/D1-floors/take-1/readings/prove_masked.py`: runs the same proofs using the floor-only mask.
- `Ground/D1-floors/take-4/readings/floortest.py` and `maskjoin.py`: take-4 copies of the measured floor and seam tools.
- `Ground/D1-floors/take-4/readings/mkdummies.py`: makes antialiased controls for the corrected angle measurement.
- `Ground/D1-floors/take-4/readings/sharptest.py`: compares floor sharpness with the LA1 painted reference at the same slab scale.
