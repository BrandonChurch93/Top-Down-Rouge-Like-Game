# Item A: knight_builder_a run tools (no pictures)

These are the original author-side work files, with one line per tool below. Recreate the original layout in a disposable staging checkout: from the workspace root retain `r6/code`, `r6/tools`, `r5/clean`, `r6/clean`, `r6/tmp`, notes/tests and the read-only game checkout at `game/`. A script may require exact named files and MD5 pins; inspect its path constants and its referenced entries before running. This archive does not include image dependencies or picture generation. Common Python dependencies: Pillow, NumPy; some rulers require OpenCV, SciPy and scikit-image. Replace tokens such as TILE, PIC, MODE, paths and TAKE with the script's named inputs. Some scripts were one-shot author runners and write staging pictures or metadata; never rerun in a live desk/check-in tree. To cite old tool results, keep historical rev 1/2 files; do not use them for a new mark.

The C2 runner also needs the Planner's extracted `c2_bodies.tar` and `pp_direction_bundle.tar` under `r6/tmp/D0038_knight_a/` and the read-only game repo. It does not recolour. The B6 runner needs the staging inputs named in its source. Blind questions and outcomes on file are described in `A_blind_records.md`; no individual reply has been invented. Sweep boxes are the latest 14 delivered by this author, including the corrected UI49 four. Shared set/how-to and sweep helper are attributed to painter_ab. These historical sweep readings use the scope in force when run; LR223 supersedes it for new touch decisions.

## Shared prerequisites and reference helpers

- `r6/tools/coat6.py`: Shared prompt construction helper; import from the job author tools in the original `r6` layout.
- `r6/tools/crop6.py`: Shared named crop helper; inspect its usage header and use only the named source crop.
- `r6/tools/take6.py`: Shared render-take registration; use the header's CLI in the scrupulously separated workspace, not to regenerate anything.
- `r6/tools/lay6.py`: Shared rev 3 raster tool; call via its CLI (see header) or import from the wrappers below; required MD5 `fbc5b674f33fd13621bfd99b89ca615a`.
- `r6/tools/ground6.py`: Shared ground projection for lay6 rev 3; callers provide the ground calibration and read back inverse placement; import or run via the header.
- `r6/tmp/sweep_knight_a/r6/tools/sweepbox6.py`: painter_ab's supplied touch and text runner; in the reconstructed staging layout run `R6_ROOT=<sweep-root> python3 -B r6/tools/sweepbox6.py PIC --no-merge`.
- `r6/tmp/sweep_knight_a/game/research/round6/tools/cap_height.py`: The supplied shared text-height tool in the sweep staging tree; sweepbox6 calls this script. Run its header's CLI when debugging one line.
- `r6/code/EN100-1_t2_landmarks.json`: Hand-tagged input data, not a script. Used for repeatable EN100-1 landmarks.

## Author scripts
- `r6/code/AT106-1_entry_marks.py`: Static W1 plate: four independent walk-in marks, no combat timing. Run or usage: `python3 -B r6/code/AT106-1_entry_marks.py`.
- `r6/code/AT108_m7_knight.py`: One written-fault supplement: m7, second lane fully outlined at p=0. Run or usage: `python3 -B r6/code/AT108_m7_knight.py`.
- `r6/code/AT127-1_rehub.py`: Move the eight existing floor lines to the painted stinger tip, no body writing. Run or usage: `python3 -B r6/code/AT127-1_rehub.py [TAKE]`.
- `r6/code/AT129_AT132_retake_knight.py`: Record the four written ordered-lane retakes; do not change their pixels. Run or usage: `python3 -B r6/code/AT129_AT132_retake_knight.py AT129-2 AT132-2`.
- `r6/code/AT136-1_lee_knight.py`: Native LA7 comparison of the card's 1.5 L shelter, independent of any draw. Run or usage: `python3 -B r6/code/AT136-1_lee_knight.py`.
- `r6/code/AT156-1_projected_lead_knight.py`: Lay the first G8 front on the desk-passed two-hand lead; never covers actors. Run or usage: `python3 -B r6/code/AT156-1_projected_lead_knight.py`.
- `r6/code/AT156_m4_ruler_knight.py`: Compare the grounded main rosette train on the same 700-pixel camera view. Run or usage: `python3 -B r6/code/AT156_m4_ruler_knight.py`.
- `r6/code/AT170-1_draw_report_knight.py`: Measure Twin Charge body candidates; no art or new hazard drawn. Run or usage: `python3 -B r6/code/AT170-1_draw_report_knight.py [MODE]`.
- `r6/code/AT170-1_floor_inputs_knight.py`: Prepare one body-free locked backdrop and one small named ACE style detail. Run or usage: `python3 -B r6/code/AT170-1_floor_inputs_knight.py`.
- `r6/code/AT170-1_m2a_join_knight.py`: One authorized Twin Charge border join; no scaling or synthesized body pixels. Run or usage: `python3 -B r6/code/AT170-1_m2a_join_knight.py`.
- `r6/code/AT170-1_projected_charges_knight.py`: Twin Charge: exact colour only inside the projected warning/strike masks. Run or usage: `python3 -B r6/code/AT170-1_projected_charges_knight.py`.
- `r6/code/AT170-3_pose_ruler.py`: Tag bonnet top and low hem separately from shadows at the desk scale. Run or usage: `python3 -B r6/code/AT170-3_pose_ruler.py`.
- `r6/code/AT171-1_lane_D0038.py`: B6, LR226: measure the t1 moth; lay only its live front with lay6 rev 3. Run or usage: `python3 -B r6/code/AT171-1_lane_D0038.py`.
- `r6/code/AT_plate_geometry.py`: Registered static footprints for Keep and Glade by-code plates. Run or usage: imported by plate wrappers.
- `r6/code/AT_plates_delivery_knight.py`: Round 6 measured plate delivery metadata. No art writes. Run or usage: `python3 -B r6/code/AT_plates_delivery_knight.py TILE [TILE ...]`.
- `r6/code/AT_plates_rev2_knight.py`: Native plate state comparisons on the authored LA1/LA7 floor. Run or usage: `python3 -B r6/code/AT_plates_rev2_knight.py TILE [--exact-live] [--written-fault]`.
- `r6/code/EN100-1_anchors.py`: Tag/measure knockback and body landmarks on the existing EN100-1 take. Run or usage: `python3 -B r6/code/EN100-1_anchors.py [TAKE]`.
- `r6/code/EN110_and_frost_rulers.py`: Reproduce hand-tagged projected landmarks; plain annotated copies only. Run or usage: `python3 -B r6/code/EN110_and_frost_rulers.py`.
- `r6/code/EN111-1_border.py`: Measure the cut-out's decoded alpha boundary/padding. Run or usage: `python3 -B r6/code/EN111-1_border.py CUTOUT`.
- `r6/code/EN126-1_pair.py`: Common-anchor stronger-form reviewer pairs; no edits to clean art. Run or usage: `python3 -B r6/code/EN126-1_pair.py [TAKE] [ANCHOR_JSON]`.
- `r6/code/EN126-1_t2_ruler_knight.py`: Retake face tags, alpha-gutter and exact palette diagnostics. Run or usage: `python3 -B r6/code/EN126-1_t2_ruler_knight.py`.
- `r6/code/EN126-2_cue_rulers.py`: Cue endpoint review on left cell of the shared 148 px color comparison. Run or usage: `python3 -B r6/code/EN126-2_cue_rulers.py`.
- `r6/code/EN126-2_pair.py`: Make the EN126-2 common-anchor reviewer pair from named existing alpha cut-outs. Run or usage: `python3 -B r6/code/EN126-2_pair.py PIC [TAKE]`.
- `r6/code/EN126_127_t2_rulers.py`: Inspect fitted native 148 px retakes on the exact shared moss crop. Run or usage: `python3 -B r6/code/EN126_127_t2_rulers.py`.
- `r6/code/EN95-1_sample.py`: Supplemental fawn hue read from hand-tagged fur polygons against moss floor. Run or usage: `python3 -B r6/code/EN95-1_sample.py`.
- `r6/code/EN96-1_inputs.py`: Stage only the named EN96-1 source inputs. Run or usage: `python3 -B r6/code/EN96-1_inputs.py`.
- `r6/code/EN98_proofs.py`: Stage elite scale/rim and Redcap clean body proofs. Run or usage: `python3 -B r6/code/EN98_proofs.py [--only-redcap | --only-elites]`.
- `r6/code/MO16-1_proof.py`: Read White Hart outline/shape and compare against the accepted baseline if requested. Run or usage: `python3 -B r6/code/MO16-1_proof.py [--accepted-baseline]`.
- `r6/code/PL-PR11_crack_fix.py`: Retake #2: re-register only the existing crack paint on the 96 px block. Run or usage: `python3 -B r6/code/PL-PR11_crack_fix.py`.
- `r6/code/PL-PR11_keep.py`: Place old PR11 cut-outs onto natively scaled Keep floor and tagged hosts. Run or usage: `python3 -B r6/code/PL-PR11_keep.py`.
- `r6/code/PL-PR16_frost.py`: Snow proof: existing neutral cue paint with separate registered geometry. Run or usage: `python3 -B r6/code/PL-PR16_frost.py`.
- `r6/code/PL-PR18_glade.py`: PR18 native proof; existing harmless paint on moss plus a mark_paint sample. Run or usage: `python3 -B r6/code/PL-PR18_glade.py`.
- `r6/code/PL-PR7_props.py`: Make registered PR7, PR10 and PR13 props boards from existing cut-outs. Run or usage: `python3 -B r6/code/PL-PR7_props.py PR7 | PR10 | PR13`.
- `r6/code/PL-PR8_terrace.py`: PR8 source cut-outs on LA8. Art scale is native 96.4 px/L. Run or usage: `python3 -B r6/code/PL-PR8_terrace.py`.
- `r6/code/W4_delivery_knight.py`: Add by-code W4 plates to sheet metadata without erasing passed edits. Run or usage: `python3 -B r6/code/W4_delivery_knight.py TILE [TILE ...]`.
- `r6/code/W4_join_audit_knight.py`: Audit already-accepted W4 t2 joins; no writes to any picture or retakes. Run or usage: `python3 -B r6/code/W4_join_audit_knight.py [--lossless]`.
- `r6/code/W4_plates_knight.py`: AT108-4 and AT171-2: two side paths, clear aisle, same-scale LA floor. Run or usage: `python3 -B r6/code/W4_plates_knight.py TILE [TILE ...]`.
- `r6/code/at104_at107_overlay_knight.py`: AT104-3 #1 and AT107-2 #1: immutable mark-only overlays on existing poses. Run or usage: `python3 -B r6/code/at104_at107_overlay_knight.py AT104-3 | AT107-2`.
- `r6/code/at177_written_geometry_knight.py`: Static retake readback; use exact retained m4 and the 1100-reference boot box. Run or usage: `python3 -B r6/code/at177_written_geometry_knight.py`.
- `r6/code/at94_handover_knight.py`: AT94 handed back after round 6. Comparators and immutable originals only. Run or usage: `python3 -B r6/code/at94_handover_knight.py OP (see dispatcher)`.
- `r6/code/at_border_written_join_knight.py`: One floor-only JOIN per desk-named strip-drift fault; no body or mark treatment. Run or usage: `python3 -B r6/code/at_border_written_join_knight.py [--audit | --record-terminal] TILE [TILE ...]`.
- `r6/code/c2_game_danger_knight.py`: Read shown passes, measure their unchanged coloured cut-outs at phone cut size. Run or usage: `python3 -B r6/code/c2_game_danger_knight.py [--proof]`.
- `r6/code/clean_exact_palette_knight.py`: Store the same immutable plate PNG losslessly under the exact-palette ruling. Run or usage: `python3 -B r6/code/clean_exact_palette_knight.py PIC [PIC ...]`.
- `r6/code/dependent_props_knight.py`: Five Round 6 prop boards assembled from the named alpha sources and entered geometry. Run or usage: `python3 -B r6/code/dependent_props_knight.py PRxx [PRxx ...]`.
- `r6/code/final_sent_ledger_knight.py`: Distinguish locally staged archives from actually transferred pictures. Run or usage: `python3 -B r6/code/final_sent_ledger_knight.py`.
- `r6/code/final_w4_retakes_knight.py`: Amend notes after desk ruled on legacy joins; record the drawn t2 review. Run or usage: `python3 -B r6/code/final_w4_retakes_knight.py`.
- `r6/code/frost_static_knight.py`: Static registered changes for AT130-2 and AT131-1. No rev1 timing. Run or usage: `python3 -B r6/code/frost_static_knight.py AT130-2 | AT131-1 [--t2]`.
- `r6/code/glade_jobs_ready.py`: Stage named dependency draws only after manifest landing; report blockers. Run or usage: `python3 -B r6/code/glade_jobs_ready.py`.
- `r6/code/glade_mark_faults_knight.py`: Desk-written Glade mark faults. Restore exact foreground, never draw bodies. Run or usage: `python3 -B r6/code/glade_mark_faults_knight.py TILE [TILE ...]`.
- `r6/code/glade_projected_knight.py`: Projected Round 6 Glade stills; physical art is kept, code only lays marks. Run or usage: `python3 -B r6/code/glade_projected_knight.py TILE [TILE ...]`.
- `r6/code/independent_projected_knight.py`: Ground re-lays for Wastes, Frostpeak and Glade strips; source poses kept. Run or usage: `python3 -B r6/code/independent_projected_knight.py TILE [TILE ...]`.
- `r6/code/last_court_knight.py`: Native mark comparators for G8 and picked AT171-1 m1a. Run or usage: `python3 -B r6/code/last_court_knight.py TILE [TILE ...]`.
- `r6/code/late_bodies_knight.py`: First-landing dependent body reports. No generator call or art edits. Run or usage: `python3 -B r6/code/late_bodies_knight.py TILE [TILE ...]`.
- `r6/code/late_body_rulers_knight.py`: Reproducible measured reports for the four written late-body retakes. Run or usage: `python3 -B r6/code/late_body_rulers_knight.py [TILE ...]`.
- `r6/code/late_strip_delivery_knight.py`: Annotate late clean draw candidates and isolate kept R5 moment IDs. Run or usage: `python3 -B r6/code/late_strip_delivery_knight.py ACTION (see dispatch predicates)`.
- `r6/code/lay6_rev1.py`: Archived shared mark renderer, historical only; do not use for new marks. Run or usage: reference only.
- `r6/code/lay6_rev2.py`: Archived shared mark renderer, historical only; do not use for new marks. Run or usage: reference only.
- `r6/code/prop_blind_faults_knight.py`: One by-code response per desk blind fault. Legacy assets and successful cells are immutable. Run or usage: `python3 -B r6/code/prop_blind_faults_knight.py PRxx | --encode-PR20`.
- `r6/code/strip_meta_knight.py`: Compile draft strip notes and transcript-linked tests; does not alter art. Run or usage: `python3 -B r6/code/strip_meta_knight.py TILE [TILE ...]`.
- `r6/code/takeover_strip_knight.py`: Round 6 takeover plates: retained Round 5 art is never touched. Run or usage: `python3 -B r6/code/takeover_strip_knight.py TILE [TILE ...]`.
- `r6/code/takeover_strip_knight_b.py`: Additional takeover plates, using the same immutable rev 3 drawing path. Run or usage: `python3 -B r6/code/takeover_strip_knight_b.py`.
- `r6/code/takeover_strip_knight_c.py`: Early attack-strip timing comparators, with original paintings untouched. Run or usage: `python3 -B r6/code/takeover_strip_knight_c.py`.
- `r6/code/takeover_strip_knight_d.py`: Group 3 strip proofs. Native legacy strip frames are never changed. Run or usage: `python3 -B r6/code/takeover_strip_knight_d.py`.
- `r6/code/ui72_knight.py`: Exact-shape staging guides for UI72 redraws; guides are never delivered as a take. Run or usage: `python3 -B r6/code/ui72_knight.py`.
- `r6/code/ui72_retakes_knight.py`: Touch-safe alignment guides only for seven written UI72 faults; not delivered as images. Run or usage: `python3 -B r6/code/ui72_retakes_knight.py`.
- `r6/code/ui72_retakes_qa_knight.py`: Read actual t2 frame edges on 400/300/680 px contacts; measure native decoded pixels. Run or usage: `python3 -B r6/code/ui72_retakes_qa_knight.py [PIC ...]`.
- `r6/code/ui72_retakes_report_knight.py`: Append authored t2 evidence without changing any existing reviewer verdict or take. Run or usage: `python3 -B r6/code/ui72_retakes_report_knight.py`.
- `r6/code/ui72_tests_knight.py`: QA of actual UI72 t1 pictures. Coordinates are author-tagged on resized readback contacts. Run or usage: `python3 -B r6/code/ui72_tests_knight.py`.
- `r6/code/ui86_code_retakes_knight.py`: Written UI86 code retakes. Rebuild from immutable Round 5; no external synthesis. Run or usage: `python3 -B r6/code/ui86_code_retakes_knight.py`.
- `r6/code/ui86_guides_knight.py`: Build exact-shape named-reference crops/guides, not UI86 takes. Run or usage: `python3 -B r6/code/ui86_guides_knight.py`.
- `r6/code/ui86_handover_qa_knight.py`: Build supporting proof and tests from immutable UI86 picture takes. Run or usage: `python3 -B r6/code/ui86_handover_qa_knight.py`.
- `r6/code/ui86_retake_guide_knight.py`: UI86 t2 alignment-only HUD guides; exactly the ten desk-named draws. Run or usage: `python3 -B r6/code/ui86_retake_guide_knight.py`.
- `r6/code/ui86_retakes_report_knight.py`: Author readback of the single written UI86 t2s; desk selection remains external. Run or usage: `python3 -B r6/code/ui86_retakes_report_knight.py`.
- `r6/code/ui86_ribbons_knight.py`: UI86 label/old scene comparators; no character or prop is painted by script. Run or usage: `python3 -B r6/code/ui86_ribbons_knight.py [SHAPE_NUMBER ...]`.
- `r6/code/w4_exact_floor_retake.py`: Written W4 lane-removal retake: original everywhere outside painted-back masks. Run or usage: `python3 -B r6/code/w4_exact_floor_retake.py TILE [--check]`.
