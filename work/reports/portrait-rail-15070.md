# Portrait first hand: keep the writing on the parchment

The first upright deal used moving cards over a stationary reading sheet.
The player should see one continuous sheet behind the effects and mount
lines as the offers rise and the two unpicked cards fall away. At rest
the sheet, lines, and controls stay in their original places.

## Decision

Adjust only the lower edge of the existing parchment after the card
projection. The entrance goes through lay-nave; the pick projects a
stored rest in hand-portrait-choice, so the latter calls the same pure
helper only for firstUpright. Neither path changes a card or a letter.
No new state, layout registration, timing, input, simulation, save,
lesson, flight or New-badge changes. No data or replays moved.

Use the largest remaining rise or fall share across all columns, even
while a later column is still dark. Multiply by the surviving light so
the backing can recede as the last card fades instead of snapping back
when the other two disappear. H1 and H2 both travel a quarter-height.
Multiplying the binder's cubic travel by (4 - 3t) gives a curve at least
as far out as the cubic on [0, 1], flat at both ends. Bound it by the
tool row and leave the existing row clearance, taken out of the rail's
spare inset. Reduce Motion has no rise left and no fall, so adds nothing.
The import goes from app to the already used layout module; a static
relative runtime import walk from that module found no app back-edge.

## Measured on trial 034c7fb0691f2ef2e9781662a6224065367d5a12

Red 6f2f235af5b6f4a2747efd4a72193a9a6ee799cd added only the regression.
On the earned 393 by 852 touch hand at 3x and Text 100, the submitted
rest sheet ended at 2014.5 physical px. Before the fix all three full
picks failed (28, 28 and 32 line/frame misses); calm Lance passed.
Halo at E24 and Blight Veins at E29 exceeded the sheet by 163.30 px.
With Lance chosen, Blight Veins exceeded it at C5–8 by 11.67, 41.87,
77.80 and 133.88 px. These are text rectangles, not glyph extents.

Green checks every submitted entrance step, first rest, and every choice
step for the three full picks and reduced Lance, then one replay pick and
one award on return to the HUD. The five effect/gain lines are matched
by their actual words when lit, with size, fit, clipping, paint order,
one backing and tool clearance checked. Across the full picks the least
bottom clearance was 29.47 px and the least gap to visible tool counts
or rims was 103.50 px. Calm gave 29.80 and 324 px respectively.
The last entrance frame and C0 match the resting sheet.

## Receipts

Node 20.20.2, npm 10.8.2 (known Vitest engine warning), T5768 selection.
Both revisions: plan-values --check exit 0, 336 bytes, SHA256
450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725;
tsc --noEmit --singleThreaded exit 0, both streams empty, 36 s each.
Stock Vitest 5.1.2, one worker, no file parallelism or FS module cache.

- Red: portrait-rail-15070 only, exit 1, 18 s, 3 failed and 1 passed.
  Native JSON SHA256 cb195d470074e0b08e63d7d7bcca2e33a22878c994c3bbc8f79a5b3f6db8d061.
- Green: same 4, portrait-deal-14919 (4), portrait-flight-new-14985 (2),
  portrait-rest-12602 (3, including 125/150 at 1x), portrait-entrance-12720
  (2), portrait-heart-calm-12607 (1). Exit 0, 53 s, empty stderr; 16 passed.
  Native JSON SHA256 e76a8c81a6d5580fdd76a9cf3fcd1f21dd24f1a77b588de5e960efbb691a4739.
- Exact paths and assertion names checked, no skips, TODOs or marked
  failures. Both as-marked reports SHA256
  318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.

The app test observes submitted geometry with stage, scene and art
boundaries substituted. Browser pixels, real-device appearance and
travelling-icon overlap with kind or mutation labels remain unverified.
