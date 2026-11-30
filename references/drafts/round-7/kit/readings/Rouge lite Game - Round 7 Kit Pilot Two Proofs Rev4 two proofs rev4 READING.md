# Rouge lite Game, Round 7 kit pilot: the two extra proofs with rev 4 parts (knight_builder_b)

Labels: MEASURED (by a script named here, or by me on a named picture at full size), STATED (a file says it), UNKNOWN.

## What was run

- Parts: knight_builder_a's rev 4 parts, unchanged: button.iron.webp (K13b t2), floor.iron.webp (K04 t1), panel.frame.webp (K01 t2). They are lossless WebP, and their SHA-256 matches the tar. MEASURED.
- Tool: Planner's `research/round7/compose/compose.py` (sha256 97004efc...) and `parts_json.py` (d6fc6ca4...), repo at bb4d28f after `git pull`. The pull did not change the compose folder. MEASURED.
- Runs, named in every file:
  - `repo-tool_`: the repo's compose.py, unchanged.
  - `kbb-lossless_`: my copy, `tool_kbb/compose/compose.py`. It has one change (see `record/kbb_compose_lossless.diff`): the floor tile is saved as lossless PNG instead of JPEG q93. Planner's files were not edited.
- Figures used, printed in `record/log/02_kbb_set_rev4_corners.out`:
  - button.iron caps 79/79, run 1827, via `--caps button.iron=79,79`.
  - panel.frame slice left 88, top 87, right 88, bottom 104. These are rev 4's own slice exports (TL/TR 88×87, BL/BR 88×104).
  - `--slice` takes one number, so parts_json was run with 88 and I then wrote rev 4's four sides into parts.json. compose.py's frame code reads all four sides. MEASURED.
- One input change, mine: the repo's rules.json lists a stand-in for `tab.selected`. That part is not in a three-part folder, so the unchanged tool stops with exit 2 ("stand_ins: tab.selected is not in parts.json"). Both runs use `layouts/kbb_rules_no_tab_standin.json`, which drops only that line (`record/log/kbb_rules_change.diff`). It does not touch button.iron, the floor or the frame. MEASURED.
- Layouts:
  - Way 2: my own layouts, button.iron and button.iron.way2 on a flat grey ground (#6e6e6e). The sideways phone is 272×52 pt, giving 816×156 px; the computer is 560×73 px. The tool's measures give boxes of exactly these sizes. MEASURED.
  - Way 4: Planner's `kit_pilot/panel_ipad.json` (720×640 pt, giving 1440×1280 px) and `panel_computer.json` (1100×900 px), unchanged.
- Every proof is PNG at full size, 1 picture px to 1 screen px. MEASURED.

## Commands and exit codes (full output in `record/log/`)

| # | command | exit |
|---|---|---|
| 1 | `python3 parts_json.py parts_rev4 --kit references/kit/kit_parts.json --caps button.iron=79,79 --slice panel.frame=88` | 0 |
| 2 | my script: write rev 4 slice 88/87/88/104 into parts.json and print the figures | 0 |
| 3 | repo `compose.py` (4 layouts) `--parts parts_rev4 --rules kbb_rules_no_tab_standin.json --format png` (first try without `--rules`: exit 2, the tab.selected stand-in) | 0, PASS 4/4 |
| 4 | `tool_kbb/compose/compose.py`, same arguments | 0, PASS 4/4 |
| 5 | `meas/kbb_way2_read.py` (tone, grain, rim) | 0 |
| 6 | `meas/kbb_frame_truth.py` (frame mirror lines from the tool's geometry, checked on the picture) | 0 |
| 7 | `meas/kbb_floor_mirror.py` | 0 |
| 8 | `meas/kbb_make_packets.py` (the cards, panels and keys; seed 20261130) | 0 |
| 9 | DIAGNOSTIC: my copy with slice 115/102/117/104 (`record/DIAG_parts.json`) | 0 |
| 10 | `meas/kbb_outer_edge.py` (bumps in the frame's outer edge) | 0 |

## Repo run against the lossless run (MEASURED)

| picture | px that differ | max difference |
|---|---|---|
| way 2, phone | 69,972 (way 2 face only) | 22 levels |
| way 2, computer | 22,005 | 10 levels |
| panel, iPad | 1.59 M | 14 levels |
| panel, computer | 0.87 M | 10 levels |

The floor is the only thing that differs.

## Way 2, my reading at full size

The two can be told apart at both sizes. MEASURED by script; seen by me at 1:1.

- Tone does not give it away. The face means are 0.83 dE76 apart on the phone and 0.88–0.94 on the computer, in both runs (own run L 25.9; way 2 L 25.1). That is under 1 dE.
- Grain size gives it away. The own run is hammered iron with large mottled cells, blue-grey highlights and rust flecks. The way 2 face is a finer leather-crackle with thin warm veins and much less large-scale mottle.
  - The difference-of-Gaussian L std (`meas/kbb_way2_read.json`) shows this. At the 4–8 and 8–16 px bands, the phone reads own 0.71/0.72 against way 2 0.52/0.44, and the computer reads own 0.76/0.67 against 0.41/0.43. Way 2 has 30–45% less energy at cell size.
  - On the phone, way 2 has more energy at 1–2 px (1.19 against 0.96). The floor is painted at 2 px per pt and drawn at 3 px per pt, so it is enlarged 1.5 times. The tool's note says it took "453 by 69 px" of floor for a 680×105 px face.
- The rim and caps do not differ. Every row outside the face, and every cap column, differs by 0 levels between the two plates. MEASURED.
- There is a join at the caps. On the phone, a straight vertical line shows where the cap's own face meets the floor face. The L step across the left join is 4.5 for way 2 against 2.05 for the own run. It is seen at 1:1 (`record/my_view_crops/view_zoom_sideways_phone_816x156px.png`). On the computer the step is 1.5–1.6 against 1.27, and I do not see a line at 1:1.
- The run does not matter: repo and lossless read the same within 0.1 on every figure above.

Way 2 is therefore not proved by my eye. The packet is for blind readers to settle it.

## Way 4, my reading at full size

A repeat can be seen. MEASURED.

- The frame rails are mirrored where the tool's geometry says. The mirror finder hits each line within 1 px (`meas/kbb_frame_truth.json`).
  - iPad: top and bottom at column 1024; left and right at row 768/769.
  - Computer: top and bottom at columns 706 and 1214; left and right at rows 390 and 683.
- Top and bottom rails: a raised peak or notch in the outer edge sits on every mirror line. iPad top 1010–1037, iPad bottom 1001–1046, computer top 699–711 and 1208–1219, computer bottom 697–714 and 1205–1223 (`meas/kbb_outer_edge.json`). These are plain to see at 1:1.
- Left and right rails: on the computer there is a chevron bump on the left rail at row 683 (`my_view_crops/v_comp_left_seams4x.png`). At row 390 and on the iPad side rails I see no peak at 1:1, only the mirrored grain. The edge script is noisy on the side rails, so that part is UNKNOWN by script.
- Cause, MEASURED on the panel.frame silhouette: the corner blocks stand taller than the rail. Their outer step ends at x 108 (top left), 108 (top right), 115 (bottom left) and 117 (bottom right), and at y 102 (top) and about 100 (bottom).
  - Rev 4's corners of 88/87 are taken at the inner-hole bevel. So 20–29 px of the corner's step lies inside the run, and the tool mirrors it into a peak.
  - DIAGNOSTIC, not a proof and not a retake: with a slice of 115/102/117/104 the peaks are gone (`diagnostic/`). The band is then drawn thinner, because the tool sets the scale from the top slice.
- The floor inside is mirrored as well: iPad row 1180, an exact fold (score 0.000), and computer row 818 (1.25 against a median of 3.4). The dry run showed the iPad fold as a matched vein pattern at 1:1. No floor column mirror was found. The 40 px nearest the inner edge was not searched: UNKNOWN.

## The packets (in the tar; the keys are kept apart)

- Packet A, 12 cards. For each size, 6 cards of three plates X/Y/Z, cut 1:1 from the proofs, on the same flat ground.
  - A seeded shuffle (20261130) picks the run (3 repo, 3 lossless), the odd way (3 each) and the odd place.
  - The two same-way plates on a card are pixel-identical copies, because there is one plate of each way per proof.
  - The card files differ in byte size by kind. Readers are told to judge by eye only.
- Packet B: Panel1 (iPad) and Panel2 (computer), from the lossless run, with a 40 px green margin and a px ruler on top and left. Nothing else is marked.
- Each packet has READ-ME-FIRST.md (one page, plain words, no method) and ANSWER-FORM.md.
- Keys: KEY-PacketA-Plates.json and KEY-PacketB-Panels.json. Places are in reader-ruler px plus the crop origin. Each key carries a PROPOSAL scoring line:
  - A: 5 or more of 6 right means told apart; 3–4 is a tie.
  - B: within 15 px is a hit; 15–30 px is a tie.
