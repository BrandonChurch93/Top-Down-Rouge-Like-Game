# PEF-E3 Tool Proof (E1, E3, E4, BD9)

Timestamp: 5:24 PM MT, Mon Nov 30, 2026 (clock read).

## Artifacts (MEASURED)
- Base tool (untouched): `r6/tools/mark_paint7_bd7.py` (sha256 `364a16e5e864f1c2eca44ee4c28ab95602727d37b86c3f7c63accbe63abe44f7`)
- New tool: `r6/tools/mark_paint7_e3.py` (sha256 `27db28c6edf67fdd583373efcd9870908e93903e8470dcd55b6f418626cef62d`)
- Unified diff: `r6/out/pef_e3/mark_paint7_e3.diff` (376 lines, sha256 `38ca5c7b32fe95e469e45f688204b45a46936ca420f11f4cde1a33fbce9afe28`)
- Proof script: `r6/out/pef_e3/prove_e3.py` (sha256 `a7db82e0b4521accb09ccf4fc5beea2da9c472b6f3969ac792b679558b5ae058`)
- Proof table: `r6/out/pef_e3/E3-TOOL-PROOF.tsv` (sha256 `e887de05d29a5e0a814947c0968524e813986a0d4fad98e82599c56b811279e4`)
- Proof JSON: `r6/out/pef_e3/E3-TOOL-PROOF.json`

## Settings implemented (STATED from rulings, MEASURED in tool)
- P8-E1: `bolt_lit_surround_L = 0.025` (whole px on a still, min 2 px; 2 px at 96.4, 80.0, 60.0, 40.0 px/L); `cone_arc_surround_L = 0.031` (whole px on a still, min 2 px; 3 px -> 7x7 ellipse at 96.4 px/L).
- P8-E1 neutral palette on a Bolt: painted without the dark surround (0 dark surround pixels in core, matching `364a16e5`).
- P8-E3: `bolt_tie_paint = "grouped"`, `SIM_HZ = 60.0`. Two or more Bolt tracks landing on the same 60 Hz frame paint as one group: washes (capped at 2) and rims per track, then pass 1 faint stretches, pass 2 surround round union of lit stretches minus union of lit stretches, pass 3 lit stretches. Against other marks the group stands at its landing time and at the `max(start_order)` of its tracks.
- P8-E4: crop after painting (`wall_mask` restored after painting; raw lit mask dilated before core clip so a wall-cut tip gets 0 dark cap pixels).
- BD9: `bolt_track_ghost_strength` set to 0.50 on LA1, LA2, LA3, LA4, LA6, LA7, LA8 and 0.65 on LA5 (default 0.50); BD6 table withdrawn (kept only as `BD6_GHOST_STRENGTH_WITHDRAWN` for regression proof).

## Proof results (MEASURED: 14/14 PASS)
- Regression with BD9 switched back to BD6: 63/63 non-Bolt single cases (21 fixtures x 3 stages) = 0 px diff; FX8-1 cone stages 0, 1, 2 at 96.4 px/L = 0 px diff vs fixed 7x7; 72/72 single-Bolt cases (3 fixtures x 3 stages x 8 lands) = 0 px diff; non-tie crossing Bolts (0.50 s vs 0.90 s) = 0 px diff; cone + single Bolt on same frame (both start orders) = 0 px diff.
- Neutral palette Bolt: 0 dark surround pixels in core, 0 px diff vs `364a16e5`.
- Grouped Bolt tie: 2,485 px changed inside crossing, 0 px changed outside crossing, 0 lit px darkened (vs 2,151 lit px darkened per-mark).
- Group draw order vs cone on same frame: group (`start_order` 0, 2) draws over cone (`start_order` 1; 0 lit px darkened) and under cone (`start_order` 3; 592 lit px covered); wash cap active (10,114 wash-capped px).
- Must-fail 1 (planted dark line across lit stretch via `tie_paint="per_mark"`): 2,151 lit px darkened -> REFUSED.
- Must-fail 2 (two tracks 1 frame apart at 60 Hz, frames 30 vs 31): not grouped (`bolt_tie_groups = 0`), 0 px diff vs `364a16e5`.
- P8-E4 wall-cut Bolt tip: 0 dark cap px at wall face, 22/22 pale lit px at wall face, 2 px side surround on both sides up to wall, 0 wall spill; crop-before-paint control puts 22 dark cap px.
