# GUIDE-AUDIT: gate margins and layout guides for the orders not yet painted (Job 9)

By painter_ab. Started at 07:50 MT; times are read from `TZ=America/Boise date`. Nothing here edits game/ or any ORDER.md. Root rules on each Part 3 block.

Sources: M = `game/references/kit/KIT-PARTS.md` revision 3.2. J = `game/references/kit/kit_parts.json`. Line numbers follow M: and J:.

## Method

These figures are MEASURED arithmetic from M and J. Nothing is copied from an order's own table. The engine is `/dev/shm/g9/gates.py`, and its output is `/dev/shm/g9/audit.json`.

The drift model is STATED by root and MEASURED on the first takes. Each returned dimension may land from 13% under to 11% over its ask. The test moves one dimension at a time and holds the other at its ask. A gate "holds" only if it passes at both ends.

The gates:

- Short side at least 180 px (M:21, LR238 (4); M:426, G22). The asked short side must be at least 207 px to survive 13% under (180 / 0.87 = 206.9).
- Width at most the sheet width less 2 x 48 px, so the 1,576 px cap applies on 1672 (M:426 G22; M:317, 1440 on 1536; M:330, 48 px at every edge). To survive 11% over, the asked width must be at most 1419 px on 1672, 1297 px on 1536 and 832 px on 1024. Height follows the same rule against the sheet height.
- Way 0 and way 1 plates: plain run / height must be at least the ordered ratio. This is the cutter's gate as used on K30 and K09, STATED by root; it reproduces 6.644 and 8.111 from J (M:27, M:428, M:429, M:435; J run_ordered_px). An asked size has 0 margin by construction. A holding size needs height at least 207 and run/height at least 1.149 x gate, because the gate must survive height 11% over or run 13% under (1.11 / 0.87 = 1.276 if both move at once; the one-at-a-time model gives max(1.11, 1/0.87) = 1.149). End caps are scaled with the height.
- Way 2: run at least 400 px (M:430). The holding run is 460.
- Way 3: run at least max(360, 2 x height) (M:431). The holding run is at least max(414, 2.299 x height).
- Way 4 hollow borders: only the floor and the cap apply. The band thickness has no pure size gate in M (UNKNOWN).
- largest_use_px (M:428) never binds on any piece here (MEASURED).

The table's "Margin" column says how far that dimension may drift before the gate fails. "NO" means the asked size fails at 13% under or at 11% over.

## Part 1: gate margin table

### K03 (sheet the order names: 1672 x 941 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| section.strip:iron | 1576 x 182 | 1 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 182 | may shrink 1.1% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 1576 | may grow 0.0% | NO |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 182 | may grow 364.3% | yes |
|  |  |  | plain run / height >= ordered ratio (the cutter's gate) | M:429, M:435; J run_ordered_px; cutter gate as on K30 and K09 (STATED by root) | 7.857 | 1430/182 = 7.857 | height may grow 0.0%, run may shrink 0.0% | NO |
| section.strip:gold | 1576 x 182 | 1 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 182 | may shrink 1.1% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 1576 | may grow 0.0% | NO |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 182 | may grow 364.3% | yes |
|  |  |  | plain run / height >= ordered ratio (the cutter's gate) | M:429, M:435; J run_ordered_px; cutter gate as on K30 and K09 (STATED by root) | 7.857 | 1430/182 = 7.857 | height may grow 0.0%, run may shrink 0.0% | NO |
| node.badge:badge | 230 x 230 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 230 | may shrink 21.7% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 230 | may grow 585.2% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 230 | may grow 267.4% | yes |
|  |  |  | long side >= largest use on a screen | M:428; J largest_use_px | 66 | 230 | may shrink 71.3% | yes |
| bar.boss.notch:notch | 180 x 340 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 180 | may shrink 0.0% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 180 | may grow 775.6% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 340 | may grow 148.5% | yes |
|  |  |  | long side >= largest use on a screen | M:428; J largest_use_px | 78 | 340 | may shrink 77.1% | yes |
| timer.flourish:flourish | 340 x 200 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 200 | may shrink 10.0% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 340 | may grow 363.5% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 200 | may grow 322.5% | yes |
|  |  |  | long side >= largest use on a screen | M:428; J largest_use_px | 62 | 340 | may shrink 81.8% | yes |

Flagged pieces and proposals (MEASURED arithmetic):

- section.strip:iron: asked 1576 x 182. Proposal 2037 x 207, plain run 1870, end caps about 83 px. THE SHEET CANNOT HOLD IT. height 207 (180 at 13% under); run/height 9.034 >= 9.031 = gate 7.857 x 1.149 (holds the gate with height 11% over or run 13% under); end caps scaled with the height to about 83 px. Needs 2037 px but the sheet holds 1419 px at 11% over (sheet width less 96, over 1.11). Alternatives: endcap_needed: -225; sheet_width_needed: 2358; fits 16:9 1672: False; fits 2172 wide (MEASURED return on disk, K13b t3): False.
- section.strip:gold: asked 1576 x 182. Proposal 2037 x 207, plain run 1870, end caps about 83 px. THE SHEET CANNOT HOLD IT. height 207 (180 at 13% under); run/height 9.034 >= 9.031 = gate 7.857 x 1.149 (holds the gate with height 11% over or run 13% under); end caps scaled with the height to about 83 px. Needs 2037 px but the sheet holds 1419 px at 11% over (sheet width less 96, over 1.11). Alternatives: endcap_needed: -225; sheet_width_needed: 2358; fits 16:9 1672: False; fits 2172 wide (MEASURED return on disk, K13b t3): False.
- bar.boss.notch:notch: asked 180 x 340. Proposal 207 x 391. Holds on this sheet. scaled whole by 1.150 so the short side is 207 px, which holds 180 at 13% under
- timer.flourish:flourish: asked 340 x 200. Proposal 352 x 207. Holds on this sheet. scaled whole by 1.035 so the short side is 207 px, which holds 180 at 13% under

### K14 (sheet the order names: 1536 x 1024 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| button.small.iron:normal | 1440 x 240 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 240 | may shrink 25.0% | yes |
|  |  |  | width <= 1440 px (sheet 1536 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1440 | 1440 | may grow 0.0% | NO |
|  |  |  | height <= 928 px (sheet 1024 less 2 x 48) | M:330 (48 px at every edge) | 928 | 240 | may grow 286.7% | yes |
|  |  |  | plain run / height >= ordered ratio (the cutter's gate) | M:27, M:428, M:435; J run_ordered_px; cutter gate as on K30 and K09 (STATED by root) | 5.500 | 1320/240 = 5.500 | height may grow 0.0%, run may shrink 0.0% | NO |
| button.small.gold:normal | 1440 x 240 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 240 | may shrink 25.0% | yes |
|  |  |  | width <= 1440 px (sheet 1536 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1440 | 1440 | may grow 0.0% | NO |
|  |  |  | height <= 928 px (sheet 1024 less 2 x 48) | M:330 (48 px at every edge) | 928 | 240 | may grow 286.7% | yes |
|  |  |  | plain run / height >= ordered ratio (the cutter's gate) | M:27, M:428, M:435; J run_ordered_px; cutter gate as on K30 and K09 (STATED by root) | 5.500 | 1320/240 = 5.500 | height may grow 0.0%, run may shrink 0.0% | NO |
| button.iconbox:normal | 290 x 290 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 290 | may shrink 37.9% | yes |
|  |  |  | width <= 1440 px (sheet 1536 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1440 | 290 | may grow 396.6% | yes |
|  |  |  | height <= 928 px (sheet 1024 less 2 x 48) | M:330 (48 px at every edge) | 928 | 290 | may grow 220.0% | yes |
|  |  |  | long side >= largest use on a screen | M:428; J largest_use_px | 144 | 290 | may shrink 50.3% | yes |
| field.text:field | 900 x 320 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 320 | may shrink 43.8% | yes |
|  |  |  | width <= 1440 px (sheet 1536 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1440 | 900 | may grow 60.0% | yes |
|  |  |  | height <= 928 px (sheet 1024 less 2 x 48) | M:330 (48 px at every edge) | 928 | 320 | may grow 190.0% | yes |

Flagged pieces and proposals (MEASURED arithmetic):

- button.small.iron:normal: asked 1440 x 240. Proposal 1413 x 207, plain run 1309, end caps about 52 px. THE SHEET CANNOT HOLD IT. height 207 (180 at 13% under); run/height 6.324 >= 6.322 = gate 5.500 x 1.149 (holds the gate with height 11% over or run 13% under); end caps scaled with the height to about 52 px. Needs 1413 px but the sheet holds 1297 px at 11% over (sheet width less 96, over 1.11). Alternatives: endcap_needed: -6; sheet_width_needed: 1665; fits 16:9 1672: True; fits 2172 wide (MEASURED return on disk, K13b t3): True; spec gate run/height: 5.0; width at spec gate: 1294; spec gate fits this sheet: True.
- button.small.gold:normal: asked 1440 x 240. Proposal 1413 x 207, plain run 1309, end caps about 52 px. THE SHEET CANNOT HOLD IT. height 207 (180 at 13% under); run/height 6.324 >= 6.322 = gate 5.500 x 1.149 (holds the gate with height 11% over or run 13% under); end caps scaled with the height to about 52 px. Needs 1413 px but the sheet holds 1297 px at 11% over (sheet width less 96, over 1.11). Alternatives: endcap_needed: -6; sheet_width_needed: 1665; fits 16:9 1672: True; fits 2172 wide (MEASURED return on disk, K13b t3): True; spec gate run/height: 5.0; width at spec gate: 1294; spec gate fits this sheet: True.

### K02 (sheet the order names: 1672 x 941 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| divider:divider | 1080 x 180 | 3 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 180 | may shrink 0.0% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 1080 | may grow 45.9% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 180 | may grow 369.4% | yes |
|  |  |  | plain run >= max(360, 2 x height) | M:431 (way 3) | 360 | 360 | run may shrink 0.0%; height may grow 0.0% | NO |
| header.plate:plate | 1576 x 180 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 180 | may shrink 0.0% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 1576 | may grow 0.0% | NO |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 180 | may grow 369.4% | yes |
|  |  |  | plain run / height >= ordered ratio (the cutter's gate) | M:27, M:428, M:435; J run_ordered_px; cutter gate as on K30 and K09 (STATED by root) | 7.694 | 1385/180 = 7.694 | height may grow 0.0%, run may shrink 0.0% | NO |
| tooltip:plate | 760 x 320 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 320 | may shrink 43.8% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 760 | may grow 107.4% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 320 | may grow 164.1% | yes |
| tooltip:pointer | 200 x 180 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 180 | may shrink 0.0% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 200 | may grow 688.0% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 180 | may grow 369.4% | yes |
|  |  |  | long side >= largest use on a screen | M:428; J largest_use_px | 60 | 200 | may shrink 70.0% | yes |

Flagged pieces and proposals (MEASURED arithmetic):

- divider:divider: asked 1080 x 180. Proposal 1366 x 207, plain run 476, end caps about 104 px. Holds on this sheet. height 207; each side run 476 (max(360, 2 x height) at 13% under and at height 11% over); end caps about 104 px, diamond 207 px
- header.plate:plate: asked 1576 x 180. Proposal 2051 x 207, plain run 1831, end caps about 110 px. THE SHEET CANNOT HOLD IT. height 207 (180 at 13% under); run/height 8.845 >= 8.844 = gate 7.694 x 1.149 (holds the gate with height 11% over or run 13% under); end caps scaled with the height to about 110 px. Needs 2051 px but the sheet holds 1419 px at 11% over (sheet width less 96, over 1.11). Alternatives: endcap_needed: -206; sheet_width_needed: 2373; fits 16:9 1672: False; fits 2172 wide (MEASURED return on disk, K13b t3): False; spec gate run/height: 7.499; width at spec gate: 2005; spec gate fits this sheet: False.
- tooltip:pointer: asked 200 x 180. Proposal 230 x 207. Holds on this sheet. scaled whole by 1.150 so the short side is 207 px, which holds 180 at 13% under

### K17 (sheet the order names: 1536 x 1024 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| bar.boss.dread:band | 630 x 210 | 3 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 210 | may shrink 14.3% | yes |
|  |  |  | width <= 1440 px (sheet 1536 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1440 | 630 | may grow 128.6% | yes |
|  |  |  | height <= 928 px (sheet 1024 less 2 x 48) | M:330 (48 px at every edge) | 928 | 210 | may grow 341.9% | yes |
|  |  |  | plain run >= max(360, 2 x height) | M:431 (way 3) | 420 | 420 | run may shrink 0.0%; height may grow 0.0% | NO |
| bar.boss.twin:divider | 230 x 290 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 230 | may shrink 21.7% | yes |
|  |  |  | width <= 1440 px (sheet 1536 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1440 | 230 | may grow 526.1% | yes |
|  |  |  | height <= 928 px (sheet 1024 less 2 x 48) | M:330 (48 px at every edge) | 928 | 290 | may grow 220.0% | yes |
|  |  |  | long side >= largest use on a screen | M:428; J largest_use_px | 72 | 290 | may shrink 75.2% | yes |
| bar.escape.track:track | 600 x 180 | 3 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 180 | may shrink 0.0% | NO |
|  |  |  | width <= 1440 px (sheet 1536 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1440 | 600 | may grow 140.0% | yes |
|  |  |  | height <= 928 px (sheet 1024 less 2 x 48) | M:330 (48 px at every edge) | 928 | 180 | may grow 415.6% | yes |
|  |  |  | plain run >= max(360, 2 x height) | M:431 (way 3) | 360 | 366 | run may shrink 1.6%; height may grow 1.7% | NO |
| plate.row:row | 1200 x 340 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 340 | may shrink 47.1% | yes |
|  |  |  | width <= 1440 px (sheet 1536 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1440 | 1200 | may grow 20.0% | yes |
|  |  |  | height <= 928 px (sheet 1024 less 2 x 48) | M:330 (48 px at every edge) | 928 | 340 | may grow 172.9% | yes |
| key.wide:cap | 720 x 190 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 190 | may shrink 5.3% | NO |
|  |  |  | width <= 1440 px (sheet 1536 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1440 | 720 | may grow 100.0% | yes |
|  |  |  | height <= 928 px (sheet 1024 less 2 x 48) | M:330 (48 px at every edge) | 928 | 190 | may grow 388.4% | yes |
|  |  |  | plain run / height >= ordered ratio (the cutter's gate) | M:27, M:428, M:435; J run_ordered_px; cutter gate as on K30 and K09 (STATED by root) | 3.389 | 644/190 = 3.389 | height may grow 0.0%, run may shrink 0.0% | NO |

Flagged pieces and proposals (MEASURED arithmetic):

- bar.boss.dread:band: asked 630 x 210. Proposal 693 x 210, plain run 483, end caps about 105 px. Holds on this sheet. height 210; run 483 (max(360, 2 x height) at 13% under and at height 11% over); end caps about 105 px
- bar.escape.track:track: asked 600 x 180. Proposal 746 x 207, plain run 476, end caps about 135 px. Holds on this sheet. height 207; run 476 (max(360, 2 x height) at 13% under and at height 11% over); end caps about 135 px
- key.wide:cap: asked 720 x 190. Proposal 890 x 207, plain run 807, end caps about 41 px. Holds on this sheet. height 207 (180 at 13% under); run/height 3.899 >= 3.896 = gate 3.389 x 1.149 (holds the gate with height 11% over or run 13% under); end caps scaled with the height to about 41 px

### K06 (sheet the order names: 1672 x 941 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| panel.parchment.frame:frame | 720 x 720 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 720 | may shrink 75.0% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 720 | may grow 118.9% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 720 | may grow 17.4% | yes |
| card.frame.default:frame | 720 x 720 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 720 | may shrink 75.0% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 720 | may grow 118.9% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 720 | may grow 17.4% | yes |

No piece flagged: every asked size holds every gate at both ends.

### K07 (sheet the order names: 1672 x 941 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| card.frame.dark:frame | 720 x 720 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 720 | may shrink 75.0% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 720 | may grow 118.9% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 720 | may grow 17.4% | yes |
| card.frame.gold:frame | 720 x 720 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 720 | may shrink 75.0% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 720 | may grow 118.9% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 720 | may grow 17.4% | yes |

No piece flagged: every asked size holds every gate at both ends.

### K18 (sheet the order names: 1672 x 941 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| knob.round:knob | 180 x 180 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 180 | may shrink 0.0% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 180 | may grow 775.6% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 180 | may grow 369.4% | yes |
|  |  |  | long side >= largest use on a screen | M:428; J largest_use_px | 84 | 180 | may shrink 53.3% | yes |
| toggle.track:off | 390 x 204 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 204 | may shrink 11.8% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 390 | may grow 304.1% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 204 | may grow 314.2% | yes |
|  |  |  | long side >= largest use on a screen | M:428; J largest_use_px | 180 | 390 | may shrink 53.8% | yes |
| toggle.track:on | 390 x 204 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 204 | may shrink 11.8% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 390 | may grow 304.1% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 204 | may grow 314.2% | yes |
|  |  |  | long side >= largest use on a screen | M:428; J largest_use_px | 180 | 390 | may shrink 53.8% | yes |
| stepper.plate:plate | 1576 x 236 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 236 | may shrink 23.7% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 1576 | may grow 0.0% | NO |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 236 | may grow 258.1% | yes |
|  |  |  | plain run / height >= ordered ratio (the cutter's gate) | M:27, M:428, M:435; J run_ordered_px; cutter gate as on K30 and K09 (STATED by root) | 6.076 | 1434/236 = 6.076 | height may grow 0.0%, run may shrink 0.0% | NO |
| ribbon.caption:ribbon | 1300 x 300 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 300 | may shrink 40.0% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 1300 | may grow 21.2% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 300 | may grow 181.7% | yes |
| path.dash:travelled | 240 x 180 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 180 | may shrink 0.0% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 240 | may grow 556.7% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 180 | may grow 369.4% | yes |
|  |  |  | long side >= largest use on a screen | M:428; J largest_use_px | 30 | 240 | may shrink 87.5% | yes |

Flagged pieces and proposals (MEASURED arithmetic):

- knob.round:knob: asked 180 x 180. Proposal 207 x 207. Holds on this sheet. scaled whole by 1.150 so the short side is 207 px, which holds 180 at 13% under
- toggle.track:off: asked 390 x 204. Proposal 396 x 207. Holds on this sheet. scaled whole by 1.015 so the short side is 207 px, which holds 180 at 13% under
- toggle.track:on: asked 390 x 204. Proposal 396 x 207. Holds on this sheet. scaled whole by 1.015 so the short side is 207 px, which holds 180 at 13% under
- stepper.plate:plate: asked 1576 x 236. Proposal 1571 x 207, plain run 1446, end caps about 62 px. THE SHEET CANNOT HOLD IT. height 207 (180 at 13% under); run/height 6.986 >= 6.984 = gate 6.076 x 1.149 (holds the gate with height 11% over or run 13% under); end caps scaled with the height to about 62 px. Needs 1571 px but the sheet holds 1419 px at 11% over (sheet width less 96, over 1.11). Alternatives: endcap_needed: -13; sheet_width_needed: 1840; fits 16:9 1672: False; fits 2172 wide (MEASURED return on disk, K13b t3): True; spec gate run/height: 5.499; width at spec gate: 1434; spec gate fits this sheet: False.
- path.dash:travelled: asked 240 x 180. Proposal 276 x 207. Holds on this sheet. scaled whole by 1.150 so the short side is 207 px, which holds 180 at 13% under

### K19 (sheet the order names: 1672 x 941 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| ribbon.red:ribbon | 1576 x 202 | 1 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 202 | may shrink 10.9% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 1576 | may grow 0.0% | NO |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 202 | may grow 318.3% | yes |
|  |  |  | plain run / height >= ordered ratio (the cutter's gate) | M:429, M:435; J run_ordered_px; cutter gate as on K30 and K09 (STATED by root) | 6.441 | 1301/202 = 6.441 | height may grow 0.0%, run may shrink 0.0% | NO |
| banner.danger:banner | 1576 x 255 | 1 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 255 | may shrink 29.4% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 1576 | may grow 0.0% | NO |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 255 | may grow 231.4% | yes |
|  |  |  | plain run / height >= ordered ratio (the cutter's gate) | M:429, M:435; J run_ordered_px; cutter gate as on K30 and K09 (STATED by root) | 5.118 | 1305/255 = 5.118 | height may grow 0.0%, run may shrink 0.0% | NO |

Flagged pieces and proposals (MEASURED arithmetic):

- ribbon.red:ribbon: asked 1576 x 202. Proposal 1815 x 207, plain run 1533, end caps about 141 px. THE SHEET CANNOT HOLD IT. height 207 (180 at 13% under); run/height 7.406 >= 7.403 = gate 6.441 x 1.149 (holds the gate with height 11% over or run 13% under); end caps scaled with the height to about 141 px. Needs 1815 px but the sheet holds 1419 px at 11% over (sheet width less 96, over 1.11). Alternatives: endcap_needed: -57; sheet_width_needed: 2111; fits 16:9 1672: False; fits 2172 wide (MEASURED return on disk, K13b t3): True.
- banner.danger:banner: asked 1576 x 255. Proposal 1438 x 207, plain run 1218, end caps about 110 px. THE SHEET CANNOT HOLD IT. height 207 (180 at 13% under); run/height 5.884 >= 5.882 = gate 5.118 x 1.149 (holds the gate with height 11% over or run 13% under); end caps scaled with the height to about 110 px. Needs 1438 px but the sheet holds 1419 px at 11% over (sheet width less 96, over 1.11). Alternatives: endcap_needed: 101; sheet_width_needed: 1693; fits 16:9 1672: False; fits 2172 wide (MEASURED return on disk, K13b t3): True.

### K20 (sheet the order names: 1536 x 1024 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| card.frame.evolved:frame | 720 x 720 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 720 | may shrink 75.0% | yes |
|  |  |  | width <= 1440 px (sheet 1536 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1440 | 720 | may grow 100.0% | yes |
|  |  |  | height <= 928 px (sheet 1024 less 2 x 48) | M:330 (48 px at every edge) | 928 | 720 | may grow 28.9% | yes |
| seal:seal | 320 x 320 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 320 | may shrink 43.8% | yes |
|  |  |  | width <= 1440 px (sheet 1536 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1440 | 320 | may grow 350.0% | yes |
|  |  |  | height <= 928 px (sheet 1024 less 2 x 48) | M:330 (48 px at every edge) | 928 | 320 | may grow 190.0% | yes |
|  |  |  | long side >= largest use on a screen | M:428; J largest_use_px | 132 | 320 | may shrink 58.8% | yes |

No piece flagged: every asked size holds every gate at both ends.

### K21 (sheet the order names: 1672 x 941 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| card.frame.cosmetic:frame_1 | 720 x 720 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 720 | may shrink 75.0% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 720 | may grow 118.9% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 720 | may grow 17.4% | yes |
| card.frame.cosmetic:frame_2 | 720 x 720 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 720 | may shrink 75.0% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 720 | may grow 118.9% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 720 | may grow 17.4% | yes |

No piece flagged: every asked size holds every gate at both ends.

### K22 (sheet the order names: 1672 x 941 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| card.frame.cosmetic:frame_3 | 720 x 720 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 720 | may shrink 75.0% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 720 | may grow 118.9% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 720 | may grow 17.4% | yes |
| card.frame.cosmetic:frame_4 | 720 x 720 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 720 | may shrink 75.0% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 720 | may grow 118.9% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 720 | may grow 17.4% | yes |

No piece flagged: every asked size holds every gate at both ends.

### K23 (sheet the order names: 1672 x 941 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| card.frame.cosmetic:frame_5 | 720 x 720 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 720 | may shrink 75.0% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 720 | may grow 118.9% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 720 | may grow 17.4% | yes |
| card.frame.cosmetic:frame_6 | 720 x 720 | 4 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 720 | may shrink 75.0% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 720 | may grow 118.9% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 720 | may grow 17.4% | yes |

No piece flagged: every asked size holds every gate at both ends.

### K29 (sheet the order names: 1672 x 941 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| bar.groove.track:track | 540 x 180 | 3 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 180 | may shrink 0.0% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 540 | may grow 191.9% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 180 | may grow 369.4% | yes |
|  |  |  | plain run >= max(360, 2 x height) | M:431 (way 3) | 360 | 360 | run may shrink 0.0%; height may grow 0.0% | NO |
| plaque.land:plaque | 1576 x 268 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 268 | may shrink 32.8% | yes |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 1576 | may grow 0.0% | NO |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 268 | may grow 215.3% | yes |
|  |  |  | plain run / height >= ordered ratio (the cutter's gate) | M:27, M:428, M:435; J run_ordered_px; cutter gate as on K30 and K09 (STATED by root) | 5.078 | 1361/268 = 5.078 | height may grow 0.0%, run may shrink 0.0% | NO |
| bar.health.track:track | 1090 x 180 | 1 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 180 | may shrink 0.0% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 1090 | may grow 44.6% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 180 | may grow 369.4% | yes |
|  |  |  | plain run / height >= ordered ratio (the cutter's gate) | M:429, M:435; J run_ordered_px; cutter gate as on K30 and K09 (STATED by root) | 4.856 | 874/180 = 4.856 | height may grow 0.0%, run may shrink 0.0% | NO |
| plate.pointed:plate | 600 x 180 | 2 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 180 | may shrink 0.0% | NO |
|  |  |  | width <= 1576 px (sheet 1672 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 1576 | 600 | may grow 162.7% | yes |
|  |  |  | height <= 845 px (sheet 941 less 2 x 48) | M:330 (48 px at every edge) | 845 | 180 | may grow 369.4% | yes |
|  |  |  | plain run >= 400 px | M:430 (way 2) | 400 | 402 | run may shrink 0.5% | NO |

Flagged pieces and proposals (MEASURED arithmetic):

- bar.groove.track:track: asked 540 x 180. Proposal 683 x 207, plain run 476, end caps about 104 px. Holds on this sheet. height 207; run 476 (max(360, 2 x height) at 13% under and at height 11% over); end caps about 104 px
- plaque.land:plaque: asked 1576 x 268. Proposal 1376 x 207, plain run 1209, end caps about 83 px. Holds on this sheet. height 207 (180 at 13% under); run/height 5.841 >= 5.837 = gate 5.078 x 1.149 (holds the gate with height 11% over or run 13% under); end caps scaled with the height to about 83 px
- bar.health.track:track: asked 1090 x 180. Proposal 1405 x 207, plain run 1156, end caps about 124 px. Holds on this sheet. height 207 (180 at 13% under); run/height 5.585 >= 5.581 = gate 4.856 x 1.149 (holds the gate with height 11% over or run 13% under); end caps scaled with the height to about 124 px
- plate.pointed:plate: asked 600 x 180. Proposal 688 x 207, plain run 460, end caps about 114 px. Holds on this sheet. run 460 (400 at 13% under); height 207; end caps about 114 px

### K31 (sheet the order names: 1024 x 1536 px)

| Piece | Asked (W x H) | Way | Gate | Spec line | Limit | Asked value | Margin | Holds at -13% and +11% |
|---|---|---|---|---|---|---|---|---|
| ring.medallion:ring | 900 x 900 | 0 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 900 | may shrink 80.0% | yes |
|  |  |  | width <= 928 px (sheet 1024 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 928 | 900 | may grow 3.1% | NO |
|  |  |  | height <= 1440 px (sheet 1536 less 2 x 48) | M:330 (48 px at every edge) | 1440 | 900 | may grow 60.0% | yes |
|  |  |  | long side >= largest use on a screen | M:428; J largest_use_px | 480 | 900 | may shrink 46.7% | yes |
| header.bar:bar | 680 x 390 | 2 | short side >= 180 px | M:21 (LR238 (4)); M:426 (G22) | 180 | 390 | may shrink 53.8% | yes |
|  |  |  | width <= 928 px (sheet 1024 less 2 x 48) | M:426 (G22 1,576 px on 1672); M:317 (1440 on 1536); M:330 (48 px) | 928 | 680 | may grow 36.5% | yes |
|  |  |  | height <= 1440 px (sheet 1536 less 2 x 48) | M:330 (48 px at every edge) | 1440 | 390 | may grow 269.2% | yes |
|  |  |  | plain run >= 400 px | M:430 (way 2) | 400 | 407 | run may shrink 1.7% | NO |

Flagged pieces and proposals (MEASURED arithmetic):

- ring.medallion:ring: asked 900 x 900. Proposal 836 x 836. Holds on this sheet. scaled whole by 0.929 so it fits the sheet at 11% over
- header.bar:bar: asked 680 x 390. Proposal 733 x 390, plain run 460, end caps about 136 px. Holds on this sheet. run 460 (400 at 13% under); height 390; end caps about 136 px

## Part 2: layout guides (first four orders)

The tool is `r6/kit/tools/layout_guide.py`. I added the shapes frame, cutframe, ring, hexh, hexv, pointer, divider, diamondbar and vribbon. The old shapes are untouched. I also added a printed "least gap between pieces" line, which only prints and does not change the picture.

Hash check, MEASURED between 07:50 and 07:53 MT: K09_t2, K30A_t2 and K30B_t2 were regenerated with both the old tool (saved copy `/dev/shm/g9/layout_guide.orig.py`) and the new tool. All three are byte-identical to the files on disk (cmp; sha256 b76157a9..., 090c7c7b..., 677936b5...).

Every guide is flat grey (128,128,128) on flat key (255,0,255), with no letters or numerals. Each one has at least 48 px of key at every edge and between pieces, as reported by the tool.

Shape choices such as cut legs, the band of a hollow border, tip lengths and bar heights are my working picks. They are not in M unless cited. The band of every hollow border is set equal to its corner size (about 60 px). This is a working pick, and the true band is UNKNOWN.

Returned sheet sizes, MEASURED from takes on disk:

- 16:9 returns 1672 x 941 (22 takes) or 1671 x 941 (17 takes).
- 3:2 returns 1536 x 1024 (22 takes).
- 2172 x 724 appeared once (K13b take 3, 11 files), outside root's five ratios.
- No 2:3, 3:4, 4:3, 1:1 or 9:16 take is on disk, so those sizes are UNKNOWN.

| Guide | Sheet | Pieces (box x, y, w, h; shape) | Least edge / gap | Sizes used |
|---|---|---|---|---|
| K03A_t1 | 1672 x 941 | strip iron 48,192,1576,182 cutrect cut 40; strip gold 48,566,1576,182 cutrect cut 40 | 48 / 192 | Asked sizes kept: no size holds on any sheet on disk (see the flags) |
| K03B_t1 | 1672 x 941 | node.badge 221,355,230,230 circle; boss.notch 672,275,207,391 hexv tip 104; timer.flourish 1100,367,352,207 diamond | 220 / 221 | Notch and flourish use the proposed sizes |
| K14_t1 | 1672 x 941 (moved from 1536 x 1024) | small iron 129,52,1413,207 cutrect cut 36; small gold 129,311,1413,207 cutrect cut 36; iconbox 161,585,290,290 cutrect cut 45; field.text 611,570,900,320 frame band 60 | 51 / 52 | Both small plates use the proposed 1413 x 207 |
| K02_t1 | 1672 x 941 | header.plate 48,58,1576,180 cutrect cut 24; divider 152,297,1367,207 divider bar 28, tip 104, diamond 207; tooltip:plate 227,563,760,320 frame band 60; tooltip:pointer 1214,563,230,207 pointer tip 35 | 48 / 59 | Divider and pointer use the proposed sizes; header kept at its ask (it cannot hold) |
| K17A_t1 | 1536 x 1024 | plate.row 168,67,1200,340 cutframe cut 24 band 60; bar.boss.dread 421,474,693,210 rect; bar.escape.track 395,751,746,207 diamondbar bar 124, diamond 135 | 66 / 67 | Dread and escape use the proposed sizes |
| K17B_t1 | 1536 x 1024 | key.wide 139,408,890,207 cutrect cut 24; bar.boss.twin 1167,367,230,290 diamond | 139 / 138 | key.wide uses the proposed size |

Files, MEASURED sha256 (first 16 hex characters):

- `Rouge lite Game - Round 7 Kit K03A Take 1 Layout Guide - 1672x941.png`: 7497620d8ecedd47
- `Rouge lite Game - Round 7 Kit K03B Take 1 Layout Guide - 1672x941.png`: 2723a228b84aa042
- `Rouge lite Game - Round 7 Kit K14 Take 1 Layout Guide - 1672x941.png`: 878874351876ef13
- `Rouge lite Game - Round 7 Kit K02 Take 1 Layout Guide - 1672x941.png`: 96b8b09f83ed57fa
- `Rouge lite Game - Round 7 Kit K17A Take 1 Layout Guide - 1536x1024.png`: 059bc1e81c3a549b
- `Rouge lite Game - Round 7 Kit K17B Take 1 Layout Guide - 1536x1024.png`: 1148a4b46a3043ab

The spec JSON files sit beside them as `<K>_t1.json`.

Why the three splits, all MEASURED:

- K03: the proposed sizes need 182 + 182 + 391 + 4 x 48 = 947 px of height, and the sheet has 941. The notch (proposed 207 x 391) cannot sit beside a 1576 px strip.
- K14: the small plates need a 1419 px allowance and 1536 holds 1297, so the order moves to 16:9. On 16:9 everything fits on one sheet.
- K17: one sheet cannot hold the proposed sizes at the K17 ratio. On 1536 x 1024, any row with escape (746) plus dread (693) or key (890) is wider than 1536 - 144 = 1392, and four rows need 340 + 290 + 210 + 207 + 5 x 48 = 1287 px of height against 1024. On 1672 x 941, three rows need 340 + 290 + 210 + 4 x 48 = 1032 px against 941.

## Part 3: ORDER.md changes proposed (root rules; I edited no order)

`G` below stands for root's guide sentence, verbatim: "The last picture is only a layout guide: each grey shape on it marks one piece, with its exact outline, size and place. Paint each piece so that it fills its grey shape exactly, edge to edge. Paint no grey shape, slab or outline of the guide itself. Everything magenta on the guide stays plain magenta."

### K03 (r6/kit/orders/K03/ORDER.md): split into K03A and K03B

The strips are flagged: no sheet on disk holds them. They are kept at their ask, and the guide pins their exact size. The cutter gate for the strips at their ask is the one at risk. Root rules on whether to ask for a 2:1-or-wider sheet, which is UNKNOWN because the generator offers none, or to lower the ordered run.

Lines to replace:

- Line 10: "- Canvas: `1672 x 941 px`, asked fill `48%`." becomes "- Canvas: two `1672 x 941 px` pictures: K03A holds the two strips; K03B holds the badge, the notch and the flourish."
- Line 12: replace the whole line with "- Layout (PROPOSAL, painter_ab Job 9; root rules): the five pieces do not fit one sheet at holding sizes (182 + 182 + 391 + 4 x 48 = 947 px > 941). K03A and K03B each go with their own layout guide as the last picture."
- Line 14: "- K03A, Row 1: `section.strip:iron` (`1576 x 182 px`); across `48 + 1576 + 48 = 1672 px`; box x 48-1624, y 192-374."
- Line 15: "- K03A, Row 2: `section.strip:gold` (`1576 x 182 px`), directly below; across `48 + 1576 + 48 = 1672 px`; box x 48-1624, y 566-748."
- Line 16: "- K03B, one row, centred on the sheet's middle line: `node.badge:badge` (`230 x 230 px`), `bar.boss.notch:notch` (`207 x 391 px`), `timer.flourish:flourish` (`352 x 207 px`); across `221 + 230 + 221 + 207 + 221 + 352 + 220 = 1672 px`; boxes x 221-451 y 355-585, x 672-879 y 275-666, x 1100-1452 y 367-574."
- Line 17: "- Down: K03A `192 + 182 + 192 + 182 + 193 = 941 px`; K03B `275 + 391 + 275 = 941 px` for the notch (badge 355 above, flourish 367 above)."
- Line 34: "180 x 340 px (exact 9:17)" becomes "207 x 391 px (exact 9:17; Job 9, holds the 180 px floor at 13% under)".
- Line 35: "340 x 200 px (exact 17:10)" becomes "352 x 207 px (about 17:10; Job 9, holds the 180 px floor at 13% under)".
- Line 44: split into two quotations, one per sheet.
- K03A quotation: keep the sentences from "Flat front view" through the Row 2 strip and the "For each strip keep 1430 px..." sentence. Replace the gaps sentence with "Explicit gaps and margins: 192 px top margin; 48 px left and right margins; 192 px between the two strips; 193 px bottom margin. Nothing touches." Delete the Row 3 and "last two bare silhouettes" sentences. Keep the closing edge, blank-face and key sentences, then end with G.
- K03B quotation: keep "Flat front view ... One 1672 x 941 px sheet ... Every piece stands alone ...". Replace the gaps sentence with "Explicit gaps and margins: one row across the middle of the sheet; 221 px left margin, 221 px between the circle and the tall gold mark, 221 px between the tall gold mark and the wide gold ornament, 220 px right margin; each piece centred on the sheet's middle line. Nothing touches." Then add "One blank dark circular disc with thin gold trim, 230 x 230 px (exact 1:1 true circle); one standalone tall solid metallic gold vertical mark with pointed bevelled top and bottom tips, 207 x 391 px (exact 9:17 width to height); one standalone wide metallic gold filigree ornament tapering to crisp pointed tips, 352 x 207 px (about 17:10 width to height)." Keep the bare-silhouette, edge, blank-face and key sentences, then end with G.
- Pass-in table, after line 65, add for K03A: "| `K03A Take 1 Layout Guide` (Job 9; last picture) | `r6/kit/guides/Rouge lite Game - Round 7 Kit K03A Take 1 Layout Guide - 1672x941.png` | Place, outline and size of each strip only; painted on by no one. | 1672 x 941 px; sha256 7497620d8ecedd47... |". Add the same row for K03B with its file (sha256 2723a228b84aa042...). K03A is handed UI17-1 and UI62-1; K03B is handed UI17-1, UI65-1_m3 and the guide.
- Send-back name: "K03 Take 1 Raw" becomes "K03A Take 1 Raw" or "K03B Take 1 Raw".

### K14 (r6/kit/orders/K14/ORDER.md): move to 16:9

The small plates are flagged. At 1440 x 240 they fail the 1297 px allowance on 1536 and the 6.322 holding ratio. At 1413 x 207 they hold on 1672 (allowance 1419).

Lines to replace:

- Line 10: "- Canvas: `1536 x 1024 px`, asked fill `68%`." becomes "- Canvas: `1672 x 941 px` (16:9; Job 9, so the small plates hold their gates), fill 60.8% (957,082 of 1,573,352 px, MEASURED)."
- Line 12: "one `1536 x 1024 px` picture" becomes "one `1672 x 941 px` picture, handed its layout guide as the last picture,".
- Line 14: "- Row 1 (top): `button.small.iron:normal` (`1413 x 207 px`); across `129 + 1413 + 130 = 1672 px`; box x 129-1542, y 52-259."
- Line 15: "- Row 2 (middle): `button.small.gold:normal` (`1413 x 207 px`); across `129 + 1413 + 130 = 1672 px`; box x 129-1542, y 311-518."
- Line 16: "- Row 3 (bottom): `button.iconbox:normal` (`290 x 290 px`, left, centred on the row) and `field.text:field` (`900 x 320 px`, right); across `161 + 290 + 160 + 900 + 161 = 1672 px`; boxes x 161-451 y 585-875, x 611-1511 y 570-890."
- Line 17: "- Down: `52 + 207 + 52 + 207 + 52 + 320 + 51 = 941 px`."
- Lines 30 and 31: "1440 x 240 px (exact 6:1)" becomes "1413 x 207 px (about 6.83:1; Job 9)". "plain run 1320 px, each end cap about 60 px; run rule met (1.100 of widest use" becomes "plain run 1309 px, each end cap about 52 px; run rule met (1.091 of widest use, MEASURED from 1320 / 1.100 = 1200".
- Line 41, in the quotation: "On one 1536 x 1024 px sheet" becomes "On one 1672 x 941 px sheet". The gaps sentence becomes "Explicit gaps and margins: 52 px top margin; 129 px left and 130 px right margins on Rows 1 and 2; 52 px between Row 1 and Row 2; 52 px between Row 2 and Row 3; on Row 3, 161 px left margin, 160 px between the square and the hollow border, 161 px right margin; 51 px bottom margin." Both "1440 x 240 px (exact 6:1)" become "1413 x 207 px". "end caps about 60 px wide, and a 1320 px even plain middle" becomes "end caps about 52 px wide, and a 1309 px even plain middle" (in both places). End the quotation with G.
- Line 70: "K14 Take 1 Raw" needs no change.
- Pass-in table, after line 60, add: "| `K14 Take 1 Layout Guide` (Job 9; last picture) | `r6/kit/guides/Rouge lite Game - Round 7 Kit K14 Take 1 Layout Guide - 1672x941.png` | Place, outline and size of each piece only. | 1672 x 941 px; sha256 878874351876ef13... |". Line 54 "Hand in only the three linked files" becomes "Hand in the three linked files, then the layout guide last".

### K02 (r6/kit/orders/K02/ORDER.md; my own order)

The flags are header.plate (cannot hold, kept at its ask), divider (holds at 1367 x 207) and pointer (holds at 230 x 207).

Lines to replace:

- Line 3: "(2) The divider's centre diamond is 180 px wide: `90 + 360 + 180 + 360 + 90 = 1080 px`." becomes "(2) The divider's centre diamond is 207 px wide (Job 9): `104 + 476 + 207 + 476 + 104 = 1367 px`."
- Line 16: "a listed fill of `48%`. MEASURED from the four asked sizes: 757,280 of 1,573,352 px, which is 48.1%." becomes "a listed fill of `48%`. MEASURED from the four Job 9 sizes: 857,459 of 1,573,352 px, which is 54.5%."
- Line 22: "- Row 2 (middle): `divider:divider`, `1367 x 207 px`, centred. Across: `152 + 1367 + 153 = 1672 px`."
- Line 23: "- Row 3 (bottom): `tooltip:plate` (`760 x 320 px`, left) and `tooltip:pointer` (`230 x 207 px`, right, its top level with the plate's top). Across: `227 + 760 + 227 + 230 + 228 = 1672 px`."
- Line 24: "- Down: `58 (top) + 180 + 59 + 207 + 59 + 320 + 58 (bottom) = 941 px`."
- Line 25: "header plate x 48-1624, y 58-238; divider x 152-1519, y 297-504; tooltip plate x 227-987, y 563-883; pointer x 1214-1444, y 563-770."
- Line 26: rewrite the gaps to match: top 58; header to divider 59; divider to row 3 59; plate to pointer 227; bottom 58; side margins 48 (row 1), 152 and 153 (row 2), 227 and 228 (row 3).
- Line 42: "1080 x 180 px (6:1)" becomes "1367 x 207 px (Job 9)"; "end caps of about 90 px, 360 px of plain run" becomes "end caps of about 104 px, 476 px of plain run".
- Line 44: "200 x 180 px (1.11:1)" becomes "230 x 207 px (1.11:1; Job 9)".
- Line 50: "360 px long" becomes "476 px long".
- Line 64, in the quotation, the gaps become "58 px above the first piece and 48 px to its left and right; 59 px between the first and second pieces; 59 px between the second piece and the two pieces below it; 227 px between the two bottom pieces; at least 58 px below everything". Then:
- "a thin straight gold rule 1080 x 180 px; the rule itself is a flat bar about 24 px high" becomes "a thin straight gold rule 1367 x 207 px; the rule itself is a flat bar about 28 px high".
- "Each end is about 90 px long" becomes "Each end is about 104 px long".
- "180 px from point to point across and 180 px from top point to bottom point" becomes "207 px from point to point across and 207 px from top point to bottom point".
- "a plain stretch of rule 360 px long" becomes "a plain stretch of rule 476 px long".
- "a dark iron triangle 200 x 180 px" becomes "a dark iron triangle 230 x 207 px"; "Its flat top edge is 200 px wide and its point is 180 px below" becomes "Its flat top edge is 230 px wide and its point is 207 px below"; "about 30 px wide" becomes "about 35 px wide".
- End the quotation with G.
- Line 72: "180 px wide ... 360 px" becomes "207 px wide ... 476 px". Line 74: "200 px box and its point is 180 px below ... about 30 px wide" becomes "230 px box and its point is 207 px below ... about 35 px wide".
- Pass-in table, after line 86 (before the "No" row), add: "| `K02 Take 1 Layout Guide` (Job 9; last picture) | `r6/kit/guides/Rouge lite Game - Round 7 Kit K02 Take 1 Layout Guide - 1672x941.png` (outside game/) | No (file in r6/kit/guides) | Place, outline and size of each piece only. | 1672 x 941; sha256 96b8b09f83ed57fa... |".

### K17 (r6/kit/orders/K17/ORDER.md): split into K17A and K17B, both 1536 x 1024

The flags are key.wide (holds at 890 x 207), escape track (holds at 746 x 207) and dread band (holds at 693 x 210).

Lines to replace:

- Line 1: "one 1536 x 1024 px magenta sheet, retaining all five original sizes" becomes "two 1536 x 1024 px magenta sheets (Job 9): K17A holds plate.row, the dread band and the escape track; K17B holds key.wide and the twin diamond; three sizes change to hold the gates".
- Line 14: "720 x 190 px" becomes "890 x 207 px"; "644 px of own plain run" becomes "807 px of own plain run (end caps about 41 px; Job 9)".
- Line 15: "600 x 180 px" becomes "746 x 207 px"; "366 px plain run" becomes "476 px plain run (diamond ends about 135 px; Job 9)".
- Line 16: "630 x 210 px" becomes "693 x 210 px"; "420 px plain run" becomes "483 px plain run (end caps 105 px; Job 9)".
- Line 19 is replaced by: "MEASURED arithmetic (Job 9): K17A across: plate.row `168 + 1200 + 168`, dread `421 + 693 + 422`, escape `395 + 746 + 395` = 1536 px; down `67 + 340 + 67 + 210 + 67 + 207 + 66 = 1024 px`; boxes (168,67), (421,474), (395,751). K17B across `139 + 890 + 138 + 230 + 139 = 1536 px`; each piece centred on the middle line; boxes (139,408), (1167,367)."
- Line 25: split into one quotation per sheet. In each, the margins become the exact K17A or K17B gaps above. The style and shape sentences stay; K17B needs only UI17-1, so delete the "second and third pictures" sentence there. End each with G.
- Line 27 goes to K17A.
- Line 29: the key.wide clause goes to K17B with "890 x 207 px ... 807 px of plain face". The escape clause goes to K17A with "746 x 207 px ... about 135 px each ... 476 px long".
- Line 31: "630 x 210 px" becomes "693 x 210 px" and "420 px long" becomes "483 px long" (K17A). The twin-diamond sentence goes to K17B.
- Pass-in table, after line 45, add for K17A: "| Yes (last) | Layout guide K17A (Job 9): place, outline and size only. | `r6/kit/guides/Rouge lite Game - Round 7 Kit K17A Take 1 Layout Guide - 1536x1024.png` | 059bc1e81c3a549b... |". Add the same row for K17B (sha256 1148a4b46a3043ab...). K17B's pass-ins are UI17-1 and its guide.

## Part 2, continued: guides for the other ten orders

The method and tool are the same as above. I added one more optional spec field, `"key": [R,G,B]`, for the green sheets K19 and K20; the default is magenta. After that change I checked again: the three old guides (K09_t2, K30A_t2, K30B_t2) and the six first-batch guides regenerate byte-identical (cmp, MEASURED).

| Guide | Sheet, key | Pieces (box x, y, w, h; shape) | Least edge / gap | Sizes used |
|---|---|---|---|---|
| K06_t1 | 1672 x 941, magenta | parchment frame 77,110,720,720 frame band 60; card.frame.default 875,110,720,720 frame band 64 | 77 / 78 | Asked (no flags); same boxes as the order's lines 15-16 |
| K07_t1 | 1672 x 941, magenta | card.frame.dark 77,110,720,720 frame band 60; card.frame.gold 875,110,720,720 frame band 60 | 77 / 78 | Asked; same boxes as the order |
| K18_t1 | 1672 x 941, magenta | stepper.plate 48,50,1576,236 cutrect cut 40; ribbon.caption 186,335,1300,300 cutframe cut 24 band 60; knob 79,684,207,207 circle; toggle off 366,684,396,207 stadium; toggle on 841,684,396,207 stadium; path.dash 1317,684,276,207 stadium | 48 / 49 | knob, toggles and dash proposed; stepper kept at its ask (it cannot hold on 1672) |
| K19_t1 | 1672 x 941, green #00FF00 | ribbon.red 48,177,1576,202 vribbon notch 80; banner.danger 127,557,1418,207 vribbon notch 40 | 48 / 178 | ribbon kept at its ask (it cannot hold); banner at 1418 x 207 with end caps about 100 px |
| K20_t1 | 1536 x 1024, green #00FF00 | card.frame.evolved 165,152,720,720 frame band 96; seal 1051,352,320,320 circle | 152 / 166 | Asked (no flags) |
| K21_t1, K22_t1, K23_t1 | 1672 x 941, magenta | two frames, 77,110 and 875,110, 720 x 720, band 64 | 77 / 78 | Asked; the three PNGs are identical in pixels (same shapes), and only the names differ |
| K29_t1 | 1672 x 941, magenta | plaque.land 148,80,1376,207 cutrect cut 40; health.track 133,367,1405,207 hexh tip 124; groove 100,654,683,207 stadium; plate.pointed 884,654,688,207 hexh tip 114 | 80 / 80 | All four use the proposed sizes |
| K31_t1 | 1024 x 1536 (return size UNKNOWN; no 2:3 take on disk) | ring 94,103,836,836 ring band 84; header.bar 145,1043,733,390 rect | 94 / 104 | Both use the proposed sizes |

The K19 banner proposal is a shorter cap, MEASURED: caps 100 + 1218 + 100 = 1418 px, which is at most the 1419 px allowance, and run/height 1218/207 = 5.884, which is at least 5.882. The banner then holds every gate on 1672. Part 1's generic proposal kept caps at 110 (1438 px), and that version does not hold.

Working picks, not in M:

- The band of every hollow border equals its corner (K20: (720 - 528) / 2 = 96).
- The ring band is 84, which is 90 scaled by 0.929. The true band is UNKNOWN.
- The V-notch depths, tip lengths and cut legs.

Files, MEASURED sha256 (first 16 hex characters):

- K06: cc20efc74d3d2169
- K07: 59a1c75df8a353e7
- K18: 2be7eaaf6c61e8ec
- K19: 10423d47bc6358b3
- K20: 598167abaf0c3ad8
- K21, K22 and K23: cd3c5f12c886df5f
- K29: d6d9cec3e32e03a1
- K31: 7f520567d620354f

Each file is named "Rouge lite Game - Round 7 Kit <K> Take 1 Layout Guide - <W>x<H>.png", with the JSON beside it as `<K>_t1.json`.

## Part 3, continued

On the green sheets K19 and K20, root's sentence G says "magenta", but the key is green. I propose G-green for those two: the same sentence, with its last sentence changed to "Everything green on the guide stays plain green." Root rules.

### K06 and K07: guide only, no size change

- The layout lines 15-16 already give 77 / 78 / 77 and 110 / 111, which match the guide. No change.
- Line 37, the take 1 quotation: end it with G.
- After line 56, add a pass-in row: "| `K06 Take 1 Layout Guide` (Job 9; last picture) | `r6/kit/guides/Rouge lite Game - Round 7 Kit K06 Take 1 Layout Guide - 1672x941.png` | Place, outline and size of each border only. | 1672 x 941 px; sha256 cc20efc74d3d2169... |". K07 gets the same row with its own file and sha256 59a1c75df8a353e7....
- If the hand-in sentence says "only the three", it becomes "the three, then the layout guide last".

### K18 (r6/kit/orders/K18/ORDER.md)

The flags are stepper.plate (cannot hold: it needs 1571 x 207 on a 1419 allowance), knob, both toggles and path.dash.

- Line 1: "with all six original sizes" becomes "with stepper.plate and ribbon.caption at their original sizes and four small pieces enlarged to hold the 180 px floor (Job 9)".
- Line 15: "180 x 180 px" becomes "207 x 207 px".
- Lines 16 and 17: "390 x 204 px" becomes "396 x 207 px" (65:34 kept, about 1.913:1).
- Line 18: "240 x 180 px" becomes "276 x 207 px" (4:3 kept exactly).
- Line 20 is replaced by: "MEASURED fit (Job 9): top 48 + 1576 + 48 = 1672; middle 186 + 1300 + 186 = 1672; bottom 79 + 207 + 80 + 396 + 79 + 396 + 80 + 276 + 79 = 1672. Down 50 + 236 + 49 + 300 + 49 + 207 + 50 = 941. Box origins in paint order: (48,50), (186,335), (79,684), (366,684), (841,684), (1317,684)."
- Line 26: the margin and gap sentences become "50 px above the top piece and 50 px below the bottom row; 48 px left and right of the top piece; 49 px between the top and middle rows and 49 px between the middle and bottom rows; on the bottom row 79 px at the left, 80, 79 and 80 px between pieces, and 79 px at the right".
- Line 30: "180 x 180 px" becomes "207 x 207 px"; "each 390 x 204 px" becomes "each 396 x 207 px"; "240 x 180 px" becomes "276 x 207 px".
- Line 32: end the quotation with G.
- After line 45, add the pass-in row for the K18 guide (sha256 2be7eaaf6c61e8ec...).
- The stepper stays at its ask, so its gate is at risk. What would hold it: a 2172 px wide sheet (MEASURED return on disk, but not one of the five ratios), or a lower ordered run (spec gate 6.076 to about 5.4 at 1419 x 207). Root rules.

### K19 (r6/kit/orders/K19/ORDER.md), green key

- Line 1: "retaining both original sizes" becomes "the red ribbon at its original size and the red plate at 1418 x 207 px (Job 9)".
- Line 14: "1576 x 255 px" becomes "1418 x 207 px"; "1305 px of plain run" becomes "1218 px of plain run (end caps about 100 px)". Root must confirm that a 1218 px delivered run is acceptable against M:443's 1305 px, which is UNKNOWN to me as a rule.
- Line 16 is replaced by: "MEASURED fit (Job 9): ribbon 48 + 1576 + 48 = 1672; plate 127 + 1418 + 127 = 1672. Down 177 + 202 + 178 + 207 + 177 = 941. Box origins (48,177), (127,557)."
- Line 22: "At least 48 px of clean green at every canvas edge. Leave a 48 px clear vertical gap between the top cloth and the bottom plate." becomes "Leave 177 px of clean green above the cloth and below the plate, 48 px at each side of the cloth, 127 px at each side of the plate, and a 178 px clear vertical gap between them."
- Line 26: "1576 x 255 px" becomes "1418 x 207 px"; "1305 px long" becomes "1218 px long".
- Line 28: end the quotation with G-green.
- After line 40, add the pass-in row for the K19 guide (sha256 10423d47bc6358b3...).
- ribbon.red stays at its ask, so its gate is at risk. It would need a sheet at least 2111 px wide (2172 fits), or a lower ordered run. Root rules.

### K20 (r6/kit/orders/K20/ORDER.md), green key: guide only

- Line 16, "box origins `(48,48), (816,48)`, top edges aligned", becomes "box origins `(165,152), (1051,352)`, each centred on the sheet's middle line; across 165 + 720 + 166 + 320 + 165 = 1536; down 152 + 720 + 152 = 1024 (Job 9, wider gaps after K30's shrunken gaps)".
- Line 22: "Leave at least 48 px of bare green at every canvas edge. Leave a 48 px clear horizontal gap between the left border and right seal." becomes "Leave 165 px of bare green at the left and right edges and 152 px above and below the border; leave a 166 px clear horizontal gap between the left border and the right seal; centre both on the sheet's middle line."
- Line 26: end the quotation with G-green.
- After line 37, add the pass-in row for the K20 guide (sha256 598167abaf0c3ad8...).

### K21, K22 and K23: guide only

- Line 16, "origins `(92,110), (860,110)` give margins of 92 px left and right, 110 above and 111 below, with 48 px between the two pieces", becomes "origins `(77,110), (875,110)` give margins of 77 px left and right, 110 above and 111 below, with 78 px between the two pieces (Job 9)". In K21 the wording is "box origins `(92,110), (860,110)`, leaving 92 px at both sides, 48 px between", which becomes "box origins `(77,110), (875,110)`, leaving 77 px at both sides, 78 px between".
- Line 22, the margins sentence of the quotation: every "92 px" becomes "77 px", and the "48 px" between the pieces becomes "78 px".
- Line 26: end the quotation with G.
- After line 37, add the pass-in row for each order's own guide (all three sha256 cd3c5f12c886df5f...).

### K29 (r6/kit/orders/K29/ORDER.md)

All four pieces are flagged, and all four hold at the proposed sizes.

- Line 14: "- Row 1 (top): `plaque.land:plaque` (`1376 x 207 px`); horizontal `148 + 1376 + 148 = 1672 px`."
- Line 15: "- Row 2 (middle): `bar.health.track:track` (`1405 x 207 px`, centred); horizontal `133 + 1405 + 134 = 1672 px`."
- Line 16: "- Row 3 (bottom): `bar.groove.track:track` (`683 x 207 px`, left) and `plate.pointed:plate` (`688 x 207 px`, right); horizontal `100 + 683 + 101 + 688 + 100 = 1672 px`."
- Line 17: "- Vertical: `80 + 207 + 80 + 207 + 80 + 207 + 80 = 941 px`."
- Line 30: "1576 x 268 px (exact 394:67)" becomes "1376 x 207 px (Job 9)"; "plain run `1361 px`, each end cap about `107 px`" becomes "plain run `1209 px`, each end cap about `83 px`".
- Line 31: "1090 x 180 px (exact 109:18)" becomes "1405 x 207 px (Job 9)"; "run `874 px` ... about `108 px`" becomes "run `1156 px` ... about `124 px`".
- Line 32: "540 x 180 px (exact 3:1)" becomes "683 x 207 px (Job 9)"; "about `90 px` each" becomes "about `104 px` each"; "plain run `360 px`" becomes "plain run `476 px`".
- Line 33: "600 x 180 px (exact 10:3)" becomes "688 x 207 px (Job 9)"; "about `99 px` each" becomes "about `114 px` each"; "plain run `402 px`" becomes "plain run `460 px`".
- Line 42, in the quotation, the gaps become "80 px top margin; 148 px left and right margins on Row 1; 80 px between Row 1 and Row 2; 133 px left and 134 px right margins on Row 2; 80 px between Row 2 and Row 3; on Row 3, 100 px left margin, 101 px between the groove and the pointed plate, 100 px right margin; 80 px bottom margin".
- The sizes in the quotation change as follows: "1576 x 268 px ... about 107 px wide and a 1361 px" becomes "1376 x 207 px ... about 83 px wide and a 1209 px"; "1090 x 180 px ... about 108 px wide ... an 874 px" becomes "1405 x 207 px ... about 124 px wide ... an 1156 px"; "540 x 180 px ... about 90 px wide ... a 360 px" becomes "683 x 207 px ... about 104 px wide ... a 476 px"; "600 x 180 px ... about 99 px wide, and a 402 px" becomes "688 x 207 px ... about 114 px wide, and a 460 px".
- End the quotation with G.
- After line 61, add the pass-in row for the K29 guide (sha256 d6d9cec3e32e03a1...).

### K31 (r6/kit/orders/K31/ORDER.md), sheet return size UNKNOWN

- Line 14: "- Row 1 (top): `ring.medallion:ring` (`836 x 836 px`); horizontal `94 + 836 + 94 = 1024 px`."
- Line 15: "- Row 2 (bottom): `header.bar:bar` (`733 x 390 px`); horizontal `145 + 733 + 146 = 1024 px`."
- Line 16: "- Vertical: `103 + 836 + 104 + 390 + 103 = 1536 px`."
- Line 27: "900 x 900 px (exact 1:1)" becomes "836 x 836 px (exact 1:1; Job 9, holds the 1024 px width at 11% over)".
- Line 28: "680 x 390 px (exact 68:39)" becomes "733 x 390 px (Job 9)"; "about `136 px` each" stays; "plain run `407 px`" becomes "plain run `460 px`".
- Line 37, in the quotation, the gaps become "103 px top margin; 94 px left and right margins on Row 1; 104 px between Row 1 and Row 2; 145 px left and 146 px right margins on Row 2; 103 px bottom margin". "900 x 900 px" becomes "836 x 836 px"; "680 x 390 px (exact width to height 68:39)" becomes "733 x 390 px"; both "407 px" become "460 px". End the quotation with G.
- After line 56, add the pass-in row for the K31 guide (sha256 7f520567d620354f...).
- The guide is drawn at 1024 x 1536. If the generator returns a different 2:3 size, the guide should be redrawn to that size before the call (UNKNOWN until a take shows it).
