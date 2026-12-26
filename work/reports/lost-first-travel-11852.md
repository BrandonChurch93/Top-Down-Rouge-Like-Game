# Controller lost: the first free mouse move after Escape

Y11852 fixes a silent mouse losing its first live move when Escape dismisses Controller lost between input readings. The warning's own travel must not count (I5; addendum 065, rules 3 and 4). The first new move on the uncovered field must count, even if there has not been an intervening frame.

## Boundary and change

Base: 7f0def0d9adf10ddfa0105fdb4c56f5253dfc1e8 plus the exact Y11818 two-source diff (2881 bytes, SHA256 2f6cae922c4a292f22add49933f605cb966e6048762a3c3e963c8f8de8285085). Input Git blobs: game.ts 968feb04e1f85c648421d1f98f7f6d54253252ce and pointer-voice.ts 3ab4b86fa1864399c1c18a767f241fddb71bb414.

Y11818 handles queued dismissals when a picture starts under a screen and ends live. Escape can instead clear the warning synchronously through takeIntent. By the next reading the field is already live. The spent origin was recorded, but the voice still considered itself resuming, so its first live step replaced that origin with the new point and measured zero travel.

Only src/app/game.ts:2385-2388 changes relative to Y11818. Remember whether Controller lost stood before takeIntent. If it did, the action returned screen and liveHead() now confirms a live field, call voice.liveAt(mouseClient) immediately. This fixes the origin without another device poll, aim, simulation step or input. It does not force a wake, change the threshold, replace an active bearing or bypass touch and controller silence. A failed action or return to Pause or a decision is not a live dismissal. The imported voice and frame changes are untouched.

## Reproduction and controls

The frozen tests/app/controller-lost-early-11843.test.ts uses the page's listener and steering code with a real core and supplied controller and canvas. At 1280 by 720, the silent mouse is at (960,360). Disconnect at tick 33, move to (320,360) under the warning, then Escape down and up. Both cases confirm the prior live teach_captions screen at tick 33, controllerLost false, no pause, overlay or freeze. Move freely to (960,180): 664.831 CSS pixels versus 35.556 calculated from the data's 0.5 L dead zone and the view. The target also lies outside the rider's dead zone.

- Read first: one silent live read before that move. Before and after the change, tick 34 to 35 laid side 1, x 837, y -546.
- Travel first: no read between Escape and the move. On Y11818, tick 33 to 34 laid null instead of the same bearing. This was the sole failure, line 226. With the change it laid side 1, x 837, y -546. Steering stayed zero in both cases.

The same split failed on the original tip in Y11843 after all 31 unchanged free-mouse controls passed. In Y11852 the frozen pair ran once before the change (exit 1), then once in the green group. Plan values and single-threaded no-emit type check passed. Stock Vitest: 70 passed, none skipped, todo or marked. Counts: controller-lost-free-mouse 31, pointer-voice 31, lost-release-refit-11720 6, frozen pair 2. Free-mouse lines 359-369 check that warning motion and a subsequent one-pixel move do not wake a silent mouse. Other controls cover spent dismissal contacts and echoes, refit, an awake mouse, exact dead-zone boundaries, touch and held controller silence.

Result JSON SHA256:

- Before: 58fb34ccd90e60c7898bace4121ae21fb242ffc70d2dcfa5d1cb737cbea6154f
- After: 2c905aca5fe563c9dde35a6457b1aa7284888582e80c972a2eb07d6d05aedf6d

## Limits and stop conditions

This is listener and core evidence, not browser or rendered-frame proof. Direct mouse dismissal paths are unchanged. Restart can replace the ride during a frame; whether motion during renewal should count is separate and not decided here. Stop integration on a different base, unexpected source delta, changed regression, additional red case or failure of the negative controls. Recheck rather than carrying this result to a different combination. No commit or publication.
