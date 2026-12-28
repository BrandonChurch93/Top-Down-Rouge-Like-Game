# First landscape Level Up: native opening

On b5246711b6a0bf78eb56fcccab97e060a16edfcd the clock-driven first touch deal at 852 × 393 CSS, DPR 3, raw insets zero, text 100%, stacked all three rims at x=342 and omitted the equipment rack at gate equality. The next picture put the cards in three columns and restored twelve slots. This change uses the fitted entrance geometry before unlock without changing the touchable layout, inspection text, choice animation, timing, or data (037, 038, 044, 057).

## Scope and admission

The shared native predicate checks actual device and layout, first-run hand, lesson identity, input class and text size. It does not turn on unit-scale inspection. The route starts only from an installed battlefield in the same ride, layout, window and input/surface context. Installation is not proof of a render. The route can reuse a current pose on a repeated lookup; changing pose or moving from fitted entrance to rest requires a matching visible render of the preceding fitted pose. A cold ordinary entrance cannot convert mid-rise and keeps its own old path to rest.

A passive native picture has no enabled visible target. It checks the sealed page and source around rendering without submitting lesson credit. The next picture must still match the hand, source, layout, gate, lesson epoch, page, input and surface. The rest must earn its own submission and press.

## Test-first evidence

The new test drives the live app clock with the renderer, paint, scene and world boundary used by sideways-entry-13602. It observes composed submissions, not pixels, physical hardware or production browser performance.

- 519e3e9c: first red, 4/4 failed. This included a wrong test assumption that ordinary controls had no enabled flags. Not evidence that the game accepted an early press.
- bfd9ce44: separate test correction before source. The legacy DPR 2 and raw left inset 1 pt cases check the actual flags against card and tool visibility, tap before the gate and reach rest with no pick. Both passed. Only the two native cases failed: E47 full and E23 reduced, gate 562 = inputFrom, x=342/342/342, zero slots, seven active flags; rest at 563 had x=214/426/638 and twelve slots.
- 5c1a33ab: source pair. The same four cases passed. Every native E0–47 and E0–23 submission checks the lit columns, XP track, twelve HUD boxes against play, inertness and absence of lesson-pair or persisted credit. At equality the three visible frames match the next rest exactly; slot centers x=30/60/90/120/150/180 at y=73/105 CSS. Seven targets at rest, then a fresh touch began choice 0. This is not a choice-flight or award check.

## Local checks

Node 20.20.2, Vitest 5.1.2, one worker, stock reporters, no file parallelism or FS module cache. SHA-256 prefixes below. No skipped, todo, expected-failure or as-marked cases, no timeouts. Existing controls (file stem, count, input digest) under tests/app:

- hand-transept-route 4 f9077197: cold, hidden, wrong, mixed, touch and rotation.
- hand-transept-geometry 1 99b27762 and hand-transept-key 3 75bc410b: fitted geometry, touch/pen to keyboard.
- hand-entrance-room 5 7cca442a, sideways-entry-13602 2 1feaba39, landscape-ink-13367 1 0f090600: room, 125% and unit-scale controls.

| Command | Exit | ms | stdout bytes/hash | stderr bytes/hash | JSON bytes/hash |
|---|---:|---:|---|---|---|
| First test d8dd5e14 | 1 | 13424 | 891 abf66219 | 2393 5c8ddd97 | 4291 bdb93c9b |
| Corrected test b1a2cd13 | 1 | 13818 | 3517 c8aa467c | 6749 5e830cc8 | 2206 aeef9eb9 |
| plan-values --check | 0 | 71 | 336 450833f3 | empty | — |
| tsc --noEmit --singleThreaded | 0 | 34803 | empty | empty | — |
| Corrected test unchanged, 4 passed | 0 | 14276 | 3435 50663091 | empty | 1573 280769e9 |
| Existing controls, 16 passed | 0 | 34531 | 24342 956f4d0a | empty | 6338 d579f275 |

Assertion membership digest (JSON order, basename + space + title + LF): ea127d76 for each new-test run and d1bd4f41 for the controls. No full-suite, visual quality, other device or production-release claim.
