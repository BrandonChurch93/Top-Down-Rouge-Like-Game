# PC first-hand lesson focus · Y2518

Base: trial/level-up-2491 at `1a360d08042768823facba2a2c460b707217a6ca`, tree `14cdaf7adf204079922eb1b73778197ff0dd753a`. The supplied 900-restored view and pinned UI3-1 reference were inspected. The reported restored Blight Curse problem reproduces on every first-deal card with keyboard and controller focus. The background, not the charges lettering, was under the stroke.

## Change

In `src/ui/binders/level_up.ts`, retain the result of lowerHandForLesson. Where a negative shift already seats the computer hand against the lower lesson at native Text, reserve offset + gold + dark + rounded clear foot (3 + 3 + 1 + 2). Move the row together before animation, after settling real tags, and seat those tags one combined stroke deeper on the rim. This applies on both carried and presenter paths, independently of input, selection, or focus. Neither host, the shared focus painter, tools, nor files of authored layout change.

At 1920×1080, rectangles below use exclusive far edges:

- Knight's Lance, Blight Curse and Troll's Heart: x 254.5 / 731.5 / 1208.5, all 457×421, draw = hit. All three y 403–824 → 394–815, plain or focused. No movement of tool tops at y888.
- Upper lesson 266–319 and lower 824–877 unchanged. Tags 385–421 → 380–416; upper air 66 → 61 (minimum 60.5). Nearest name 429.5 → 420.5; 4.5 units clear. No resized text. Normal and held presenter logs compared exactly for both lesson boxes, control ids/hits/draws/enabled/unseen, and text string/y/height/size after accounting for 8 tags moving 5, 18 ordinary or 21 held face lines moving 9 and 15 stationary lines in each.
- Gold bottom rows 827–829 → 818–820; dark row 830 → 821. Outer edge 831 → 822 gives 2 clear rows instead of 7 rows of overlap. Measured using ringOn, the painter's centre/half-width and adjacent dark-width arithmetic, and whole-pixel lesson boxes. Not a raster readback.

## Evidence

Session command ids, local lockfile install 53296, stock Vitest with --maxWorkers=1:

- RED 22925 carried, 87404 loaded presenter: all three choices × keys/controller gave −7. Temporary comparison probes (including 57130) removed. Full serialized composed page arrays, plain and every card focus, matched SHA-256 before/after for 11 other cells (wide 125/150, iPad, upright and sideways phones 100/125/150). Only wide 100 changed. This comparison preserves existing other-window behavior; it does not certify all other layouts defect-free.
- `tests/app/first-hand-lesson-windows.test.ts`: no assertion removed. Inserted a wide 1 H1 expectation after original line 881, preserving old shift-only 385/824, replacing only those resulting expectations with 380/815 for original lines 1588–1590. Exact 61/9 room, minimum 60.5, unchanged plates, three native draw/hit pairs and tag tops checked. RED 81089 on base: expected 394, got 403 twice (draw and hit). Reverse check 93313 using untouched old test against fix failed exactly at 1588, 380 vs 385. Restored the stronger test, no epsilon changes.
- GREEN 84725 targeted comparison 15 tests. While expanding `tests/ui/hand-focus-clearance.test.ts`, 97656 found that control.over holds rim pieces, not face text. 32696 exposed an incorrect probe assumption that pick steps draw both lessons. Per existing H13 and the baseline, a pick caption temporarily replaces them. Final checks use visible page items, require each name, face bounds, rim tags, exact caption/plate states, stable positions through Hold/Banish and held Lance, all four tool focuses, both mouse modes and both focus devices. GREEN 73216, 3/3.
- STOP 21873: direct tsc --noEmit was terminated by the resource guard at 4,272,787,456 B effective RAM; exit 1, zero diagnostic bytes, no type verdict. Process group drained; no surviving compiler or Node; headroom recovered to 7,192,244,224 B, pins and work intact. Lead authorized only the affected serial run; no compiler retry. Full typecheck outstanding on a higher-memory host (package test uses --singleThreaded).
- GREEN 12268: 467/467 in 17 files, 190.66 s. Minimum free disk/shm/effective RAM 17,893,703,680 / 4,171,915,264 / 6,501,146,624 B and 27,936 PIDs. Files under tests/ui: hand-focus-clearance, hand-lesson-geometry, binders/first-hand-lesson, binders/hand-parts. Under tests/app: first-hand-lesson-windows, first-hand-lesson, first-hand-lesson-strip, first-hand-lesson-chain, first-hand-pick-step-caption, hand-focus, held-tag, controller-lost-focus-returns, hand-frame, turn-keeps-hand-focus, focus-ring, hand-tool-values, banish-over-own-hand. All .test.ts; no timeout or skip edits.

## Handoff

Presentation only. No simulation, data, replay schema, save, choice, focus routing or animation timing edits; no replay migration indicated. No replay run, full suite, game build, browser capture, deployment, QA or release claim. Lead to check the actual restored frame after controller loss, motion and fixed margins on the built page. The node checks cover geometry and the separate focus-return path, not physical reconnection or rendered pixels.
