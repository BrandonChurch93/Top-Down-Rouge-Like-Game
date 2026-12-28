# Treasure — final lock to three-card peak

Move the chest through the part of its path that would put the lid under a card during the existing final lock. Start the peak in that same box, then ease to the original composed rest position. No card, text, timing, controls, reward, summary, motion setting or saved data changed. No new part: sample chest.280–285 are built and .286–287 gone in screens_helper_2.tsv.

## Replay evidence

Each sheet reads left to right: last lock (15757), first peak (15758). Top is before, bottom after. [Upright](phoneUpright.webp) · [Wide](wide.webp) · [iPad](ipad.webp) · [Sideways](phoneSideways.webp)

| Original upright PNGs | Last lock | First peak |
|---|---|---|
| Before | [15757](before-15757.png) | [15758](before-15758.png) |
| After | [15757](after-15757.png) | [15758](after-15758.png) |

The Greatsword rank strip previously covered the top of the lid. It now clears it. The chest’s last broad gold row stays at y=2132 on both sides of the cut (before: 1979 both; last y in 1600–2219 with ≥40 pixels R>150, G>75, B<95 at x 334–843). The portrait composition’s y=2163 is the rest reference, not the first frame. The plate counts +59 to +60 in both pairs.

Base 1ac669f1, production source unchanged for the before captures (working tree marked dirty); after 55b4aa1655a4460c2ca1cbb87fca6cf1af0e0894 clean. Sample still4, LA1.1, seed 20261203, Chromium 156.0.8078.159 SwiftShader, Flashing on, interface on, no diagnostics. Used `npm run view -- --replay judged/la1-1-none-seed-20261203-phone-upright.json --tick 15758 --window all` and 15757. The upright capture is the replay’s own 1179×2556 window. Other windows check layout with the same recorded phone field, not independent device runs. All 16 stills met 45 checkpoints; world tick 15230, hashes 186bea248d62d6c8 then 3a6507e3cfb4c5fa unchanged.

The failing-first test in `tests/ui/binders/chest-peak-draw.test.ts` caught the original overlap in each shape, including upright card bottom 1683 vs lid 1550.6. It checks matching lock/peak geometry, stationary full-size cards and clearance through the draw. Build and 48 checks across nine targeted chest test files passed. No visual sign-off.
