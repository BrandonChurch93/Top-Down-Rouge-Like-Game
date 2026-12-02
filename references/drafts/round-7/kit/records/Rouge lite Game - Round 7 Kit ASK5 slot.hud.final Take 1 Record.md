# ASK 5 Record — slot.hud.final Take 1 (LDB-REDRAW-31)

Date: 2026-12-01 16:46 MST (MEASURED via TZ=America/Boise date)
Author: Look Developer B
Order: LDB-REDRAW-31 (Project Planner Ask 5, ruling P2C-179 (g), root working pick 367)
Disk free at hand-in: 4.1G of 25G on / (84% used, MEASURED)

## Inputs Verified

Both files matched the order's byte counts and hashes verbatim before use (MEASURED):

1. `slot.hud.slot.png` — 50,656 B, 220 x 220 px RGBA PNG, sha256 `afc7ab2bc94275b2480d9fa9d144bcf3fda686cf61cd96ff0f4a7d5ef886db76`
2. `card.frame.evolved.frame_t5.webp` — 243,314 B, 2046 x 602 px RGBA WebP, sha256 `12d45277d1eb2ce43a6b4d4a21002e5236b35137ee7c8b08d9abc4a409465c06`

## Outputs Delivered

All files are well below the 3,400,000 B cap (MEASURED):

- `slot.hud.final_t1.png` — 48,588 B, 220 x 220 px RGBA PNG, sha256 `5371d60bab211571cc37baf8ec062d25f73466d077f98ba7adccadf70324fb71`
- `Rouge lite Game - Round 7 Kit Slot Hud Final Take 1 Beside Slot Hud - 1096x397.png` — 83,997 B, 1096 x 397 px RGB PNG, sha256 `f3da51ab281270a693fd2471a3c193d89f4cbac8f46dd9d147ae2a667ad53e73`
- `make_slot_hud_final.py` — 8,665 B, sha256 `cc9f9065e2ec0ed06d496fc1b2fdee0f3429211502985be3246c9aea3f713114`

## Method As Run (Pick 367, Zero Model Calls)

- Model calls made: 0 (MEASURED).
- Verified directly against `r7/LDB_REDRAW_30/work/icons/slot_hud_gold_rim_v3.png`: Take B's rim in ASK 3 was laid by this exact code, and pixel-for-pixel comparison between `slot.hud.final_t1.png` and ASK 3's Take B slot yields 0 differing pixels (MEASURED).
- Exact numbers used in `make_slot_hud_final.py`:
  - Inside mask: `alpha > 20` on `slot.hud.slot.png`.
  - Padded outer-contour distance map: pad `inside` by 1 False pixel on all 4 sides, run `scipy.ndimage.distance_transform_edt`, slice `[1:-1, 1:-1]` so straight outer edges touching the 220 x 220 image bounds have `dist_edge = 1.0`.
  - Rim band: `inside & (dist_edge <= 8.5)`.
  - Inner blend weight: `rim_w = clip((8.5 - dist_edge) / 1.8, 0.0, 1.0) * inside` (1.0 for `dist_edge <= 6.7`, linear transition from 6.7 to 8.5 px, 0.0 for `dist_edge > 8.5` or `alpha <= 20`).
  - Source luminance: `slum = 0.299 * R + 0.587 * G + 0.114 * B`, normalized as `t_norm = clip((slum - 8.0) / 190.0, 0.0, 1.0)`.
  - Piecewise-linear gold RGB ramp matched to `card.frame.evolved.frame_t5.webp`:
    - `t = 0.00 -> RGB(14, 8, 3)`
    - `t = 0.08 -> RGB(78, 46, 11)`
    - `t = 0.20 -> RGB(174, 114, 26)`
    - `t = 0.42 -> RGB(232, 168, 44)`
    - `t = 0.62 -> RGB(249, 193, 66)`
    - `t = 0.84 -> RGB(253, 219, 128)`
    - `t = 1.00 -> RGB(255, 243, 194)`
  - Output RGB: `round(src_rgb * (1 - rim_w) + gold_rgb * rim_w)` inside the rim band; output alpha copied verbatim from `slot.hud.slot.png` at every pixel.

## Checks 4a to 4e (Measured on Reloaded `slot.hud.final_t1.png`)

- 4a (220 x 220 px, RGBA, PNG): PASS — 220 x 220 px, mode RGBA, format PNG (MEASURED).
- 4b (alpha equal to file 1 at every pixel): PASS — 0 pixels differ in alpha out of 48,400 pixels (MEASURED).
- 4c (outside rim band RGB equal to file 1 at every pixel): PASS — rim band is `alpha > 20 and padded dist_edge <= 8.5 px` (6,664 pixels total; 32 outer corner AA pixels with `1 <= alpha <= 20` are outside the band and unchanged). Pixels differing in RGB outside the rim band: 0 (MEASURED). Pixels differing in RGB inside the rim band: 6,644 (MEASURED).
- 4d (rim median RGB over 1.5..6.2 px from outer contour, luma > 50, beside file 2 rail median): PASS — `slot.hud.final_t1.png` rim median RGB `(246, 188, 62)` over 3,665 pixels, beside `card.frame.evolved.frame_t5.webp` straight gold rail median RGB `(249, 192, 65)` over 17,661 pixels (top and bottom 55 px bands, x = 500..1550, alpha >= 220, R > 120, G > 80, G - B > 30, R - G < 95) (MEASURED).
- 4e (no red heart vial anywhere, G21; no word and no number): PASS — visually inspected `slot.hud.final_t1.png` and proof view; zero vials, zero words, zero numbers (MEASURED).

## Faults Logged

- None on Take 1 (0 faults found in automated checks and visual inspection at 220 px and 73 px on both grounds, MEASURED).

## Working Picks Where Brief Was Silent

- Proof view dark ground RGB(24, 20, 18) and warm parchment ground RGB(236, 222, 192): picked to match Dusk Knight's painted dark panel interior and warm parchment card surfaces so rim contrast is checked on both real kit tones.
- Proof view layout (1096 x 397 px, left panel dark / right panel parchment, file 1 on left and Take 1 on right in each panel, 220 px top row and 73 px bottom row, 8 px dark divider, no text labels): picked so both sizes read cleanly side by side with zero added text or numbers.
