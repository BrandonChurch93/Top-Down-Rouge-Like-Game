# Silent mouse travel on return to the field

Base: 7f0def0d9adf10ddfa0105fdb4c56f5253dfc1e8 (11780). Addendum 065, rules 3 and 4.

## Change

The clock reads input before the frame processes a queued dismissal. The first picture back on the field could therefore show live play while the silent mouse still awaited an origin. Its first move after that picture became the origin and did not count.

In src/app/game.ts the clock retains the ground already read after steering. If that ground was not the ride and liveHead() is true after firstLive.frame returns, it hands mouseClient to voice.liveAt before returning the same frame result. No second read of the devices or second steering step.

In src/app/inputs/pointer-voice.ts, liveAt shares the existing live step's origin rule. It records the client position only for a silent mouse returning from a screen or lacking an origin, then clears the pending return. The next live step keeps the origin. This does not wake a mouse, clear an active bearing or change the distance test. No changes to pause logic, rendering, existing tests or game data.

## Observation

tests/app/lost-release-live-11812.test.ts exercises controller loss then pagehide and the reverse order. The right stick is used and released. With the mouse silent, a press at (960,360) clears Controller lost to Pause. During the refit from DPR 1 to 1.125 the mouse lifts at C=(960,180). An identical move reports C after refit. Escape returns to the field. T is the simulation tick. D is the configured dead zone projected to client pixels, 35.55555555555556 here.

In both orders the first submitted live HUD at T35 had no pointer aim. With immediate movement, 0.75D from C at T36 remained silent. On the base, 1.25D at T37 still gave no aim, nor did the new Greatsword wind-up at T67. Its live sector at T75 had direction -0.7853981633974483 radians. After the change T37 and T67 gave (868,-497); the wind-up and live sector both used -1.3054123329814944 radians.

An extra stationary live picture left 0.75D silent at T37 and gave (868,-497) at T38 in both runs. Moving 0.75D under Pause instead left only 0.5D of live travel at T37: no aim through the wind-up, direction -0.7853981633974483 at the cut. All six routes gave (891,-455) at 2.5D from C. The repaired runs kept steering neutral and recorded one background and one resume each.

## Checks

11812 on original code: lost-release-refit-11720 (6) and controller-lost-free-mouse (31) passed. The new file had 4 passes and 2 failures: loss first: immediate and pagehide first: immediate. Each failed at the first crossing and the next wind-up.

11818: plan-values --check and tsc --noEmit --singleThreaded passed. Stock Vitest passed 254 distinct tests in 17 files, none skipped, todo or marked. Names below are under tests/app with suffix .test.ts.

- lost-release-live-11812 6, lost-release-refit-11720 6, controller-lost-free-mouse 31
- pointer-voice 31, steer-rest 6
- controller-lost-freeze 7, controller-lost-held-key-thumb-click-moves-nothing 12, pause-resume-clears-old-input 40
- pagehide-alone-11628 2, pagehide-pair-11638 6
- viewport/turn-cursor-11293 12, viewport/turn-cursor-invariants-11293 4
- viewport/turn-dpr-11558 12
- pointer-upright 9, thumb-wire 56, frame-clock 8, frame-cap 6

The new test uses synthetic events, a simulated pad and window, and display and asset substitutes. It observes the app's clock, submitted pictures and simulation. No physical input timing, browser rendering, stored rides or full suite were tested.

## SHA-256

- src/app/game.ts: 0e402598720e108ad736ba1f0fe2d0ae5ad8e5e17056cce00515edb55d6a0a70
- src/app/inputs/pointer-voice.ts: 02c01f148f5061fa6278a5440d9ec2ad96e5223f760619ebaa5a3d03b35296c5
- tests/app/lost-release-live-11812.test.ts: d62a2f7edcb47a104cedc479e9657acaf4bb97000768f06293135ea534c5205a
- 254 byte-sorted relative path, space, full test name, LF records: 4c6d74fc791483ee2897d8959364e47abbb991c54b1eb61ffb4a1d514962c0bf
