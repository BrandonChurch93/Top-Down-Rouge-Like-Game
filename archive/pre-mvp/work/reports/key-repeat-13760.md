# A held ride key repeated during a Level Up click

On trial 3222d457783495a40f46f15c8c4177f73c93eb40 a repeated KeyA could erase the flying Blight Curse even though the mouse still chose it. A repeat between press and lift lost all 16 extra pictures (choice steps 8–23). A repeat just before the draw of step 10 left the first two and lost the last 14. Both failures occurred at 125% and 150%. The replay still recorded one pick and the first combat HUD still showed the weapon in W2.

## Change

In src/app/game.ts, onKeyDown called retireFlight before its repeat return, clearing both the pending mouse press's departure and a departure already underway. Keep that existing picture only for an unmodified repeat of the already recorded sole steer, testing membership before galleryKeys.add. Reuse steeringOnly: first hand, nonzero steering, no hand action and no fitted mouse source. A repeat never creates a departure. All other key handling, contact and lift checks, hit areas, selection, grant and replay rules are unchanged. See addendum 037 rules 10–12 and addendum 065 rules 3–4.

## Reproduction and evidence

tests/app/key-repeat-13760.test.ts starts a fresh clock-driven app at 960 × 540, DPR 1, mouse Face, full motion. Ride with Enter, earn hand one at simulation tick 555, wait for rest, press and hold KeyA, move to Blight and use the first left click without an empty primer. Dispatch another keydown of that same held code with repeat true during the press, at choice step 10, or both. The 125% combined case moves from (374,230) to (592,402) through three held moves, staying on card 1.

The six corrected runs show one source on steps 0–7 and source plus one bright copy on 8–23. The test checks the submitted copy's eased position and size against the held portrait and first HUD, including the last frame at (52,66), 30 × 30. Through all 24 steps the clock, picks, gear, lesson credit and empty destination pip stay unchanged. One award follows. At 150%, the next earned hand at simulation tick 1331 delivers Thunder Bell to W3 at (91,66), 30 × 30. An unheld mouse choice shows its full path; holding A again on that second hand does not gain the first hand's flight. Both grant Bell once.

At 125%, a foreign repeat, a repeat after release, Shift or Ctrl do not preserve the extra settled copy. A canceled pointer followed by repeat and lift picks nothing. A fresh non-repeat changes device to keys: its own keyboard artwork still completes, not a second grant. These are synthetic events through the app listeners and submitted composition at the renderer boundary, not browser key timing, pixels or hardware evidence. The test substitutes the same graphics and asset boundaries as 13704, not a hand, selection or simulated award.

## Separate stock runs

Official Node 20.20.2 and npm 10.8.2, sparse T5768 checkout, scripts disabled for installation. Vitest 5.1.2 issued its engine warning at installation. Tests ran offline with one worker and no file parallelism. The table gives each native JSON report's SHA-256. All runs had zero skipped, todo or as-marked cases.

| Group | Files | Passed / failed | Exit | Seconds | Report |
| --- | ---: | ---: | ---: | ---: | --- |
| Initial test, unchanged product | 1 | 5 / 7 | 1 | 29.688 | b55f5578a4a4579ef74c5c0705d28d84915f1a7602ccb8add7059611b7c91b6b |
| Corrected test, unchanged product | 1 | 6 / 6 | 1 | 29.502 | b1a6f8bd71a005418acbeb35bf7f095983e99c7574bb354edca1111e7c67c84a |
| Same corrected test, changed product | 1 | 12 / 0 | 0 | 29.351 | e2b1a64ca173742547e3c7f0eee8ba2f2d2b4021ca703c24fe1310f5266387bf |
| Related stock | 2 | 9 / 0 | 0 | 17.081 | 91bf806553aecc19204e22d4f9f7b7124faec8e6f567b53baf66c9a5d6c90dbb |
| All integrated tests on trial 13720 | 23 | 64 / 0 | 0 | 280.109 | dcb3cdf49aad3c36125f8366a770c64320c8bb3838471988ab6b2d26c9ed1a4a |

The initial seventh failure was a mistaken expectation of no seated copy after a fresh keydown. Only that case's expectation changed, to check the keyboard path through all 24 steps. The six repeat cases did not change. The related group was tests/app/held-key-steers-after-a-hand.test.ts and tests/app/aim-parked-step-12219.test.ts. All three green runs had empty stderr. The plan-values check passed (336 bytes, SHA-256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725); TypeScript 7.0.2 --noEmit --singleThreaded passed with both streams empty.
