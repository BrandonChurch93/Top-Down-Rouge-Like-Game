# PC125 mouse pick with an unused controller

On base `5c08d1902d38d550bb2c45664156f826575e6aa1`, a connected but idle pad suppressed the mouse pick cue without changing the award. The local change in `src/app/game.ts` (+74/−17) separates the mouse picture from controller ownership. It retains ordinary hit, release, action and projection checks, including the regular pad poll’s retirement of pending dense hits. No simulation, timing, layout, data or replay changes.

Only the existing dense PC125 route from keys can use this exception. One standard pad must be observed before the run and stay in the same slot with the same ID, zero axes and untouched, unpressed zero-value buttons. Activity, loss, a replacement, or another pad ends eligibility for the run. A later key cannot create the picture.

## Evidence

The harness follows `pc-dense-mouse-14040` and the controller boundary used by `pc-pad-cue-14193`. It records submitted compositions at 960×540, DPR 2, 125% text: Digit2 on hand one, then primary mouse down at (183, 327), five held frames and release without movement on hand two. An earlier probe incorrectly froze the gate during the hold. The regression checks gates 1374 at rest, 1375–1379 held, 1379 throughout C0–23, and 1380 at grant on this route.

- Before: both tests in `tests/app/pc-idle-pad-pick-14288.test.ts` failed only on presentation. The simulated neutral Xbox lost the extra bell on C8–23, including landing, and the fixed gold outline on C0–23 in reduced motion.
- After: both traces matched the no-pad controls. The prior card remained, charges stayed unchanged, and one new pick at gate 1379 granted the bell on world tick 1332, immediately after tick 1331.
- `tests/app/pc-idle-pad-break-14287.test.ts` added 30 controls across both motion settings. Right-stick movement, button touch, ID swap, absence, disconnect/reconnect and a second pad during hold prevented the cue. At C12 they cut it without revival. Earlier stick drift and mid-run attachment prevented it; late Shift preserved it.

Plan and full type checks passed. One focused post-change run passed 32/32 in 100,455 ms, with no skips, expected failures or timeouts. These are simulated inputs and submitted artwork, not physical hardware or browser pixels. An unreported same-ID, same-slot swap between polls is indistinguishable. Other layouts and the full suite were not run.

## SHA-256

- Game: `a85888f61dc5613c82a3009b494de3a6e00a3dd38fe6022e061049d5a7e13233`
- Comparison: `7cc2d216abaff746d4c5965612d9b97f4b211ee626f08e4e4a9bb7f2d4456862`
- Controls: `8b2e621e5822ea7703c012f5fe81e21c2de3b1fc3d6a663a668da09a1934eb0b`
- Before, native JSON (5,062 bytes): `babdb54c9fe0b90e77079533bf4d329c079dd91a12a0fb3447f32f26400f03ab`
- After, native JSON (8,125 bytes): `9cdbdb0029c6470cc3132af9d75e9d2f5b9619fdda97b45b1524f6196ce77e66`
