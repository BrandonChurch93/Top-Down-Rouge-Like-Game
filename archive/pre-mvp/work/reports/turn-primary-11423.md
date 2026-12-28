# Primary riding contact through a window fit

Trial a3ee283bd1662ef77101db977fbd28f7bca0c8e7, tree a5055ed4dee407ac257a2aea5bda3d4364f47b7f. Private FIX 11423, completed under the distinct fixture authorization 11433. No change to settings, input rules, simulation, second-thumb aim logic or existing tests.

## Cause and choice

In src/app/game.ts, toCanvas inverts the displayed old picture for hit tests. A 1024 by 768 picture centred on 1072 by 768 leaves 24 pixels to the left. That offset is not travel by a riding finger. A move to 182 from 170 became 158 before the next fit, even if the window returned to its original size. TouchStick.move also chases immediately, so correcting just the last point at thaw would not undo a false chase.

Keep primary movement, including the unassigned landing trail, in the original contact's device units during the bridge. Read the actual canvas rectangle and destination pixels, undoing the density ratio, not the borrowed picture placement. At fit, after retirement of large turns, convert both surviving endpoints once into the new device units without a move. The ordinary fit still sets reach. This preserves the contact on the glass, not a prescribed speed when layout scale changes.

BALANCE-feel lines 261, 270–273 and 279: the anchor chases only after a real long drag in floating mode, the dead zone and tilt use radius, and lift stops steering. Addendum 064 rules 3–6 keep primary assignment independent of aiming. LR515(c,h) and src/ui/window-rule.ts:247–250 govern fit and Pause. At unchanged CSS size and layout scale, DPR alone scales reach and both endpoints equally. Both 958 and 1000 are above full tilt: the measurement is of steering, not velocity.

## Measured first live submissions

Title to Ride through real page listeners, clock, layout and rules, with the renderer and asset boundaries of turn-thumb-11303. The renderer records the submitted Pixi Graphics circle fills, not a reconstruction from tilt. During the relay the gate advances while the world clock, layout, position and HP hold. The checks cover the first three live frames without another move. Coordinates below are canvas pixels.

| Route | Before | After |
|---|---|---|
| Floating 170,620 to 182,620 during widening, then back; also unsettled and single fit | Disc 158, steer −166 | Disc 182, steer +166 |
| Fixed at 113,640, move right 12 | Disc 101, steer −166 | Disc 125, steer +166 |
| Left 90 then right 12 from landing | False chase to 153.74, steer 0 | Origin 170, steer +166 |
| Right 130 then right 12 from landing | Origin 178.26, disc 158 | Origin 202.26, disc 182; both −280 |
| DPR 1 to 1.125, held 170 to 248 | Stick 958; rider 1000 then 958 | Origin 191.25, capped disc 272.7, both 1000 |
| Same DPR change, move during fit | Disc 140.75,649.5; first rider x −404 | Disc 204.75,697.5; x +166 |

Up and cancel remain at rest. A 1206 pixel destination correctly requests Pause and retires the old contact, including later move and lift. The 1152 pixel destination stays live.

## Attempts and scope

The first fixture (11423, 9.971 s, exit 1) had three product failures and two passes, but five routes stopped at a retained-sprite assertion. A frozen world need not reuse a particular screen texture. The separately authorized 11428 fixture checked the actual frozen world instead (10.239 s, exit 1): seven product failures, two passes and one incorrect live expectation on a 17.77% width change. Both originals and their logs are retained. No product code changed for either fixture.

11433 separates that Pause route from a 12.5% live change. Stock Vitest, one worker, file parallelism and filesystem module cache off, native JSON and as-marked reporters. Identical test bytes and names on both sides. SHA256 of tests/app/viewport/turn-primary-11423.test.ts: 0a93abdc51260f3d7d096737ec2b056aa0341a69ff236c954546f45d6e3cf8d2.

| Run | Exit | Seconds | Result | Native JSON SHA256 |
|---|---:|---:|---|---|
| 11423 | 1 | 9.971 | 2 pass, 8 fail | 48175a1310ab358695ac55291621bd65ea1cdc7a7a117990286b478e24142ca7 |
| 11428 | 1 | 10.239 | 2 pass, 8 fail | a5b8dcc50932dc7f7544bbccdc64bf4020a180259544e4844a56992f60ae2cd3 |
| 11433 before | 1 | 10.385 | 3 pass, 8 geometry or steering failures | 102e4114bea2b6b293f6e8aede464d0d94cf2c438c476a3db4e103a6d095e817 |
| 11433 after | 0 | 10.386 | 11 pass | acb1fbfe475e94e5b9578db3e281f3715c01f33540bad2c9b3fc3ca37acbbe15 |
| Adjacent | 0 | 16.863 | 93 pass | a4367b5dbe8fffc6b9abf524cafc86b8be02148e7e76632bc5cfa19751f9e77c |

Controls: turn-thumb-11303 (9), thumb-contact-11303 (7), thumb-wire (56), aim-knob-viewport (6), touch-chase (15). No skips, todos, as-marked failures or timeouts. Pinned Node 20.20.2, npm 10.8.2 with expected Vitest engine warning. Plan-values check exit 0 in 0.062 s, stdout 336 bytes SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725. TypeScript 7.0.2 noEmit singleThreaded exit 0 in 34.082 s, both streams empty.

T5768 selected 16,485 files, 353,552,433 bytes; verified trial and index, runtime, locks and dependency files. Only src/app/game.ts (+13), src/app/inputs/touch.ts (+7), the new test and this report are proposed. No browser, hardware, build, full-suite or joined-patch claim. Recheck both thumbs together after integration.
