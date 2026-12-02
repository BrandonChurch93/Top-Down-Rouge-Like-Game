# Rouge lite Game - Round 7 Kit Icon Packs Four Doors Record

Order: LDB-REDRAW-32 (STATED by /root).
Date and time: 2026-12-01 17:44 MST (MEASURED via TZ=America/Boise date).
Method: Pure code layout only using Python and Pillow; zero painting, zero generator calls, zero retouching of any piece, no red heart vial anywhere (MEASURED).

## Working Picks (where the order left a choice)

- Door height: 168 px (56 pt at 3 px to the pt), matching /root's suggested working pick and exceeding the 132 px (44 pt) minimum (MEASURED).
- Canvas height: 228 px (168 px doors plus 30 px top and bottom margin on the dark ground RGB(24, 20, 18) used under the final forms and slot proof pictures) (MEASURED).
- Door width and row width: 237 px (79 pt) per door with 24 px (8 pt) gaps, giving a 1020 px (340 pt) row centered inside the 1029 px (343 pt) band at x = 79..1099 on the 1179 px canvas (MEASURED).
- Door lettering face, size, and color: Linux Libertine O Bold (LinLibertine_RB.otf) at 32 px in quiet gold RGB(184, 146, 82) (luma 150.1) with a 1 px drop shadow RGB(8, 6, 4) alpha 200, chosen so one serif face holds crisp legibility at both 1179 px and 393 px while staying dimmer than the bright values of all six icons (MEASURED).
- Icon alignment inside the common box: centered both ways inside the 58 x 42 px common box, with a 16 px gap above the caps label so the 81 px icon-and-word stack centers inside the plate's 134 px dark face (MEASURED).
- Plate straight-middle cut: kept 148 px from the left and 89 px from the right of the 778 x 168 px uniformly scaled plate (removing x = 148..689, width 541 px), chosen as the straight-middle cut pair keeping both 46 px chamfered end caps whole with the lowest join-column RGB step (MEASURED).
- Resampling filter: PIL Image.Resampling.LANCZOS for all downscaling (plate, icons, and the 393 px small row); PIL Image.Resampling.NEAREST for the 4x magnifications on the sheet so pixel structure stays unblurred (MEASURED).

## Geometry and Placement (all MEASURED in px on the 1179 x 228 canvas)

- Canvas: 1179 x 228 px, RGB, dark ground RGB(24, 20, 18).
- Row bounds: x = 79..1099 (width 1020 px, left margin 79 px, right margin 80 px), y = 30..198 (height 168 px, top/bottom margins 30 px).
- Door gap: 24 px between adjacent doors.
- Door 1 (STORE): door box [79, 30, 316, 198] (237 x 168 px); common icon box [168, 73, 226, 115] (58 x 42 px); icon drawn [168, 73, 226, 115] (58 x 42 px); word drawn [146, 131, 249, 154] (103 x 23 px).
- Door 2 (STABLE): door box [340, 30, 577, 198] (237 x 168 px); common icon box [429, 73, 487, 115] (58 x 42 px); icon drawn [436, 73, 480, 115] (44 x 42 px); word drawn [399, 131, 517, 154] (118 x 23 px).
- Door 3 (CODEX): door box [601, 30, 838, 198] (237 x 168 px); common icon box [690, 73, 748, 115] (58 x 42 px); icon drawn [690, 76, 748, 112] (58 x 36 px); word drawn [663, 131, 775, 154] (112 x 23 px).
- Door 4 (PACKS) Take A Saddle Pack: door box [862, 30, 1099, 198] (237 x 168 px); common icon box [951, 73, 1009, 115] (58 x 42 px); icon drawn [958, 73, 1002, 115] (44 x 42 px); word drawn [929, 131, 1032, 153] (103 x 22 px).
- Door 4 (PACKS) Take B Tied Bundle: door box [862, 30, 1099, 198] (237 x 168 px); common icon box [951, 73, 1009, 115] (58 x 42 px); icon drawn [958, 73, 1001, 115] (43 x 42 px); word drawn [929, 131, 1032, 153] (103 x 22 px).
- Door 4 (PACKS) Take C Card Fan: door box [862, 30, 1099, 198] (237 x 168 px); common icon box [951, 73, 1009, 115] (58 x 42 px); icon drawn [951, 74, 1009, 114] (58 x 40 px); word drawn [929, 131, 1032, 153] (103 x 22 px).

## Icons Drawn Sizes, Scale Factors, and Luminance (all MEASURED)

All icons were fitted down-only into 58 x 42 px using PIL Image.Resampling.LANCZOS; nothing was scaled up; all three PACKS takes were scaled directly from their raw-scale cuts. Door word RGB(184, 146, 82) has luma 150.1, below the p90 bright value of every icon.

- STORE (icon.coin_stack.png): raw 58 x 42 px -> drawn 58 x 42 px (scale 1.000000, untouched); opaque pixel luma p50 157.0, p90 211.5, max 248.8.
- STABLE (icon.horse.gold.png): raw 123 x 117 px -> drawn 44 x 42 px (scale 0.358974); opaque pixel luma p50 147.2, p90 192.7, max 246.7.
- CODEX (icon.book.png): raw 141 x 88 px -> drawn 58 x 36 px (scale 0.411348); opaque pixel luma p50 196.6, p90 242.0, max 253.6.
- PACKS Take A Saddle Pack (raw cut): raw 878 x 835 px -> drawn 44 x 42 px (scale 0.050299); opaque pixel luma p50 108.5, p90 185.6, max 246.8.
- PACKS Take B Tied Bundle (raw cut): raw 805 x 786 px -> drawn 43 x 42 px (scale 0.053435); opaque pixel luma p50 178.9, p90 233.3, max 250.3.
- PACKS Take C Card Fan (raw cut): raw 970 x 667 px -> drawn 58 x 40 px (scale 0.059794); opaque pixel luma p50 223.5, p90 233.6, max 253.6.

## Plate Scaling, Cut Coordinates, and Seam Check (all MEASURED)

- Source plate: button.dock.normal.png, 1112 x 240 px RGBA.
- Uniform downscale to door height 168 px: factor 0.700000 -> 778 x 168 px (zero stretching).
- Whole chamfered bevel end caps at 168 px height: 46 px on the left (x = 0..45) and 46 px on the right (x = 732..777).
- Kept segments: left x = [0, 148) (width 148 px) and right x = [689, 778) (width 89 px), assembled into 237 x 168 px with join at x = 148 on the door.
- Straight middle removed by cutting: x = [148, 689) on the 778 x 168 px scaled plate (width 541 px removed).
- Seam finding: because button.dock.normal.png has a slight natural lighting gradient along its top and bottom bronze bevel rails, the straight-middle join at x = 148 shows a faint vertical tone step on the top and bottom bevel rails at 4x magnification (full-height column MAD 2.194 RGB, p95 9.0 RGB, rail max 29.0 RGB, versus uncut straight-middle adjacent-column MAD 0.834 RGB and max 16.0 RGB); the dark center face shows no noticeable seam. Per the rules, nothing was painted over it, and the exact join is shown at 4x at the bottom of the comparison sheet.

## Comparison Sheet Details (all MEASURED)

- Sheet size: 1259 x 2736 px RGB PNG, 582,533 bytes (well under 3,400,000 bytes, so no JPEG copy was needed).
- Contains three stacked bands labelled in plain words: "Take A, saddle pack", "Take B, tied bundle", and "Take C, card fan" (Linux Libertine O Semibold 30 px; notes in Linux Libertine O Regular 20 px).
- Each band shows: the 1179 x 228 px four-door row, the same row scaled down by LANCZOS to 393 x 76 px (1 px to the pt), the piece alone at the cutter's fitted size on the dark ground (139x132, 135x132, 141x97), and the fitted piece at 4x using NEAREST (556x528, 540x528, 564x388).
- Bottom strip shows 4x NEAREST crops (224 x 96 px each) of the plate join at x = 148 across the top rail, center face, and bottom rail.

## Working View (not an approval; only Brandon approves a look)

Take C (card fan) reads best in the fourth door at both 1179 px and 393 px because its 58 x 40 px silhouette fills the common box cleanly beside CODEX, stays legible at 1 px to the pt, and directly signals card packs rather than luggage or a gift parcel (STATED working view).

## What Could Not Be Done

Everything requested in LDB-REDRAW-32 was completed; the only imperfection is the faint tone step on the top and bottom bronze bevel rails of button.dock.normal.png where the straight middle was cut out, which was left unpainted and shown at 4x as ordered (MEASURED).

## Input Files (all MEASURED)

| File | Size (px) | Bytes | SHA-256 |
| --- | --- | --- | --- |
| button.dock.normal.png | 1112x240 | 298,206 | 388094166ca67fbb9cead947d8cac08387008c0d5fb8884ed74ed93ef5c6e594 |
| icon.coin_stack.png | 58x42 | 5,935 | 7db52b738c735f054670448107614cb1de0e27496185e673964424998dda211d |
| icon.horse.gold.png | 123x117 | 23,929 | b413dbe5cd72d3c01aa3c0d2e4e9d6058227c34a261efe5802057b8028268402 |
| icon.book.png | 141x88 | 24,764 | d4a5194444169af87b5680535733fa5b907b55a4469630353b9faa9c225e4fb4 |
| Rouge lite Game - Round 7 Kit Icon Packs Take A Saddle Pack Cut At Raw Scale - 878x835.png | 878x835 | 751,482 | 5565d9ce3e1083a5453d0e5977e73955738c87d0aa053fd7a6da6ba549b80a9b |
| Rouge lite Game - Round 7 Kit Icon Packs Take B Tied Bundle Cut At Raw Scale - 805x786.png | 805x786 | 703,602 | 70e4fb640499787f6976e50dcc6f752a9e24804cf2236b492ff12eb2d5267150 |
| Rouge lite Game - Round 7 Kit Icon Packs Take C Card Fan Cut At Raw Scale - 970x667.png | 970x667 | 563,289 | 4e9bf8e3a8ab5027de6d4758448a20b3ff8a86768d38e5053446d9943d515c1c |
| Rouge lite Game - Round 7 Kit Icon Packs Take A Saddle Pack Cut - 139x132.png | 139x132 | 31,588 | 94cbd370dc091cd0239c6523c18e0a78ef7802155ecf8ff5790e33ca3c50d44b |
| Rouge lite Game - Round 7 Kit Icon Packs Take B Tied Bundle Cut - 135x132.png | 135x132 | 33,688 | 56e941b9fa4dff2210b2926278dc76916be21ef1563bbb3c67659e940059f1b0 |
| Rouge lite Game - Round 7 Kit Icon Packs Take C Card Fan Cut - 141x97.png | 141x97 | 20,388 | 2a39ead937ab3e5db23becd1e002d6ebc41f5de3cf7ab71282d3f303deca0c76 |

## Output Files (all MEASURED)

| File | Size (px) | Bytes | SHA-256 |
| --- | --- | --- | --- |
| Rouge lite Game - Round 7 Kit Icon Packs Take A Saddle Pack Four Doors Upright Phone - 1179x228.png | 1179x228 | 81,183 | 5f4eac77b0f442f881cac0edcbd4c8de8006dabc270587d8eef38801364cc26d |
| Rouge lite Game - Round 7 Kit Icon Packs Take B Tied Bundle Four Doors Upright Phone - 1179x228.png | 1179x228 | 81,606 | c3b669bd7f094fa53a6386d91a772d5701d86bf3248705e977cab04118f52e5d |
| Rouge lite Game - Round 7 Kit Icon Packs Take C Card Fan Four Doors Upright Phone - 1179x228.png | 1179x228 | 81,093 | 05a1ea0ddae4aa857df3f1c47e07ca4550e9569fef295a42691eae7161e52b6e |
| Rouge lite Game - Round 7 Kit Icon Packs Three Takes In The Fourth Door Sheet - 1259x2736.png | 1259x2736 | 582,533 | 5f04e410a66ca1569066b1151559363c6b3d5127b59c728fd5cf41b1b79eaafa |
| Rouge lite Game - Round 7 Kit Icon Packs Four Doors Tool.py | script | 20,541 | 8c81dba5f63dcddf80b913724bdeb7a55568561c956df64822636b99dbd2b84f |
| Rouge lite Game - Round 7 Kit Icon Packs Four Doors Record.md | markdown | see hand-in | see hand-in |
