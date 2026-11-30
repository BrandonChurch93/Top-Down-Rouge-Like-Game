# DRY RUN, PROVISIONAL CUT. Rouge lite Game, Round 7 kit pilot compose: knight_builder_b, 03:01 MT Nov 30

Nothing here is filed as a part. Every proof file name starts with DRYRUN-. All claims are MEASURED unless marked otherwise.

## Two runs
- **A. Provisional cut** (`proofs_provisional/`). Rev 2 would not run. `kitcut7.py --controls` fails with FileNotFoundError "real K15 take 1 control requires K15_t1_raw.png", and the cut needs that run's calibration.json. Its spec also has only "K13", not K13a or K13b. So run A uses my own key cut, `meas/kbb_keycut.py`: key = median of the 16 px frame, alpha ramp at RGB distance 60 to 150, a despill step, and pieces of at least 5000 px. The logs are `meas/cut_*.json`. The cuts are panel.frame K01 t2 (1440x918, box 48,52-1488,970), button.iron K13b t2 (1985x180), button.gold K13a t2 (2024x258), floor.iron K04 whole and floor.parchment K05 whole.
- **B. Rev 3 parts, proof only** (`proofs_rev3/`). These are knight_builder_a's frozen rev 3 parts, unmodified: K01 t2 (verdict UNKNOWN, painted corners), K13b t2 (pass), K04 t1 and K05 t1 (pass). button.gold is still my provisional cut. parts_json was given `--caps button.iron=79,79 --slice panel.frame=104`.
- Rev 3 and my cut agree: the same K01 box (48,52,1488,970) and the same K13b box (1985x180). K04 is identical pixel for pixel (max difference 0).

## Exit codes
- parts_json: 0 (A and B).
- Proof 1, panel on iPad and computer: exit 0, PASS 2/2.
- Proof 2, button.iron own run beside way 2, sideways phone and computer: exit 0, PASS 2/2.
- Phone panel layouts, upright and sideways: exit 0, PASS 2/2.
- Same in B: exit 0, 6/6 PASS. Outputs are in `meas/cmd*.out`.

## End caps (parts_json against my own measure)
On iron, parts_json measures caps 62/61 (run 1862) on both my cut and the rev 3 part. In the drawn proof, 62/61 cuts the end rivets in half (`crops/prov_iron_616_*`).

My 3x ruler gives the iron silhouette chamfer ends at 48/47 and the rivet ends at about 77/75. Rev 3 gives 79/79 with run [79,1906). With `--caps 79,79` the rivets are whole (`crops/rev3_iron_616_*`).

On gold, parts_json gives 90/96. My silhouette ends are 70/70 and my rivet ends about 95/95, so the 90 on the left cuts the rivet. Gold caps stay UNKNOWN in rev 3.

The frame corner is never measured; it is the kit list's 108. Rev 3 measures corners of 86-88, with BR at 88x104, and bands of 48-49. `--slice` takes only one number for all four corners.

## Way 2 rim finder
It finds rim lines at 30 px top and 30 px bottom of 180, in both runs. On the iron run's own row profile, the last colour step is at row 27 at the top. At the bottom, the steps begin at rows 151 and 153, and the dark line and gold rim run 155-177. So 30/30 lands 2-3 px inside the inner bevel on both sides. The face is replaced only inside the rim, and the rim lines are kept. By eye at 3x, the rim, the bevel and the rivets look the same on the own run and on way 2.

## Mirror and repeat (search over 24 rows, mean difference; no-mirror control about 3.2)
Floor.iron is mirrored here:
- iPad: row 1180. The difference is 0.001, an exact mirror. The field top is at about 156, so the mirror is at 156 + 1024.
- Upright phone: row 1749 (0.11-0.12).
- Computer: row 818 (1.31).
- Sideways phone: no floor mirror (3.27).

By eye at 1:1 the iPad line shows: a Rorschach row of matching vein shapes along y 1180 (`crops/*_ipad_floor_mirror_row1180_1to1.png`). The floor tile is held as JPEG q93, so the mirror is not exact in the computer run.

The frame edge runs are mirrored at the centre of each run:
- top rail, iPad column 1024 and sideways phone column 1278 (difference 0.0);
- left rail, computer row 540 and upright phone row 1317 (0.0).

The iPad top join shows at 3x as a matched pair of rust marks and a light gap in the gold line (`crops/*_ipad_frame_top_mirror_col1024_1to1.png`). All readings are in `meas/frame_joins.json`.

## Faults of the tool, each with the command that shows it
1. The plate cap measure cuts through the end rivets: 62/61 against 79/79. Command: `python3 parts_json.py references/kit/parts_rev3 --kit references/kit/kit_parts.json`, then the iron_computer proof without `--caps`.
2. The frame corner is not measured, and `--slice` is one value for four unequal corners (86x85 to 88x104). Same command; see the panel.frame entry.
3. The floor and its mirror tile are saved as JPEG q93, so the floor is recompressed lossily (compose.py line 180, `t.save(p, quality=93)`).
4. Proofs default to lossy WebP q92 (compose.py line 605). Seam crops need `--format png`. The 1:1 crops here come from png reruns.
5. The frame note always says the edge run "is shorter than this use (W by H)", even when only one axis is shorter (compose.py line 171). On the upright phone, 291 pt across is less than the 415 pt run.
6. The edge run is mirrored about its centre with no check for marks in the run. Rev 3 reports K01 plain runs such as top [343,1316), inside the 104-1336 that compose repeats. This is UNKNOWN by eye.

## For the cutter, not the tool
The rev 3 parts carry dark opaque magenta on the silhouette: button.iron has 174 px and panel.frame 718 px with min(R,B)-G > 25, median RGB (56,5,57), alpha 255. This is under the fringe check's V >= 0.3, so it passes. It shows as a 1 px purple line at 10x on the left chamfer of the iron in the proof. My despilled cut has 0.

## Files
- `proofs_provisional/` and `proofs_rev3/`: the tool's output at full size, byte for byte, and the measures.
- `crops/`: 1:1 crops from the png reruns.
- `meas/`: command outputs, both parts.json files, cut logs and scripts.
