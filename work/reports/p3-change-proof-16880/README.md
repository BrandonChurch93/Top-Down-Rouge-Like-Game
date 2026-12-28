# Crimson Oath, first evolution choice

[Joined native comparison](joined.png) — before above, candidate below. Both panels are the game's own 1920 × 1080 frames. Decoded RGBA of the 1920 × 2160 sheet equals the two original buffers concatenated byte for byte. No paint, resampling, captions or replacement UI.

## Play and capture

Use the committed `replays/la1-1-all-seed-0.json`, LA1.1, seed 0, all permanent upgrades, Greatsword and Destrier. Native wide computer, default text, interface on, flashing on, no diagnostics, device scale 1. Stop at step 14085 (234.75 s of replay steps, world tick 13744), immediately before applying the first chestChoice input. Both runs reached `evolve_fuse_choice/choice_one_evolution` with the chest overlay, hash `239538a6d60fd26d`, and 47 checkpoints matched. No simulation, replay or art edits.

For each revision, run `node node_modules/vite/bin/vite.js build` then run the accompanying capture.mjs from the repository root with the script in this same relative folder. It uses the official protected launch and writeWindow with anyWindow false. In-product Linux sandbox, Chromium 159.0.8154.6, SwiftShader. In this folder run `convert before.png after.png -append -strip joined.png`. Only the joined sheet is tracked.

## What changed

Exactly 1,831 pixels differ. The three bands below account for every change, coordinates zero-based inclusive within each native frame. The first is the thin paired arms with a small diamond below the name; the other two are plain gold separators.

| Mark | x | y | Changed pixels |
| --- | --- | --- | ---: |
| Under Crimson Oath | 800–1120 | 649–653 | 599 |
| After the cost | 798–1122 | 722–723 | 616 |
| After the effect | 798–1122 | 835–836 | 616 |

The bright glyph rows (R > 160 and G > 110 within x661–1259, y580–859; excluding the three mark bands) are 592–632 for Crimson Oath, 677–701 for “Uses Greatsword at rank 5. Whetstone stays.” and 752–779 for “Every third cut is a full circle.” The marks leave 16 and 23 clear rows on either side of the first, 20 and 28 on either side of the second, and 55 after the effect before the last. At native size the full wording reads clearly without overlap; the small diamond and fine rules are subtle. The weapon rays, title, button and surrounding gameplay are unchanged. N5 allows a title ornament only when both word and rule fit the plate; this wide plate carries the word without an extra title rule. This does not demonstrate a title ornament on another shape, fusion or scrolling.

## Revisions and SHA-256

- Before commit: `1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf`; PNG `3fa7ad8fdd9f329d24e2561261a1497fe54dd9d25977d716e4ee5c8b7667cc38`.
- Candidate commit: `4d0306ee7080238e12777984034b5032e8d17c6a`; PNG `bc98d25e791b92d129df97b1854305ee7b8cc22026ab8f4d7ab59cdefb1ded8f`.
- Replay: `2f4ade79330ec4829197d1102351661f75dbe4dc175de08a9882121aa082d108`.
- Joined PNG: `57ed5fa70dca5c87d845b7404a4456da955181ed164315cab9d3c48efab6e0a7`.
