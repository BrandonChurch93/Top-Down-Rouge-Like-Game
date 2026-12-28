# Gloaming Glade ground, first pass

The untouched source in `original/la7.png` is the same Git blob as
`references/approved/Dusk Knight - Approved - LA7 - Land 7 the fae land - 1672x941.png`.
This is a flat floor, not the painting's camera or a new approval. No wall,
water edge, arch, tree or raised obstacle is stamped onto walkable ground.

Run `python assets-src/floor-la7/cut.py` with NumPy 2.5.5 and Pillow 13.0.0.
It checks the original SHA-256, weights overlapping grass cuts across both
wrapped axes and separates two cobble runs, two clover patches and two
white flower groups. All six overlays have zero alpha at all four borders.
Before encoding, the 768 px tile's mean absolute RGB step across the row
wrap is 8.88 vs 8.94 internally; column wrap 6.45 vs 6.28 internally (0–255).

`src/world/floors/gloaming.ts` exports `paintGloaming` for la7 / ground / LA7.
The paths persist at every quality. Quality thins the smaller cuts, and
the white flowers stay out of a locked lord ring. No gameplay RNG is used.

## Local checks before the shared pack and registration

- The repository's `pipeline/art/pack.mjs` readPart and buildPart at
  sharpest().pxPerL returned seven frames, no faults and no warnings.
- Compiled the painter and its imports with the local TypeScript compiler
  (strict, noUnusedLocals, noUnusedParameters, ES2022, CommonJS, resolveJsonModule,
  esModuleInterop, skipLibCheck). Held the seven buildPart frames through
  `src/world/sheets/pack.ts` and recorded picture calls at (0,0), 24 × 13.5 L.
  High / medium / low: 142 / 81 / 56 submissions including margins, each
  with eight base tiles and eighteen path cuts. Repeat high calls matched.
  Non-base centres in |x| < 11, |y| < 6 matched after moving to (−0.5,0.25).
  With a 20 L ring about (0,0), neither flower frame was submitted.
- `wide-floor-only.jpg` is a 1920 × 1080 CPU composite of the high calls
  with trimmed source PNGs at 80 px/L. It is NOT an in-game screenshot,
  compressed atlas test or device check. Ordinary play remains unchecked
  until the shared index and generated LA7 pack are integrated.
