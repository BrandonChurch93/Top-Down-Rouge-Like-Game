# Keep mouse aim when a Level Up click is rejected

On a non-touch computer with Mouse control set to Face, the left-button release can be the only event giving the final pointer position. Releasing over another card or empty space correctly chose nothing, but the game discarded that position too. The fault was the rejected release, not a fresh move, an accepted pick or a held steering key. A held move to the same destination before release already worked.

## Reproduce and observe

At 960 × 540, DPR 1, earn Blight Curse on the first hand and reach the second at tick 1331. Hold A, press the left card at (241.5, 256.35), then release without an intervening move on the right card at (718.5, 382.65) or blank space at (957, 537). Choose Thunder Bell with a fresh press and release of Digit1.

- With the mouse already aiming, leave it still. Before the fix, the HUD and replay pointed left (−989, −146) instead of right. Afterward they point to (934, 357) or (889, 457), respectively. The first new Greatsword wind-up at tick 1338 and live strike at 1345 changed from −2.209629 radians to 1.151424 or 1.261120.
- With no prior mouse travel on the live field, repeat the release coordinates in a stationary move on return. Before the fix that echo woke aim at tick 1333 and logged Face at gate 1398. Afterward the mouse stays silent through impact and the sword follows the rider (3.926991 radians).

Neither build awarded a rejected click. All 24 choice steps held tick 1331. Gate 1397 recorded one new pick and steering (−1000, 0); tick 1332 showed Bell in W3. No duplicate pick appeared through impact.

## Change and limits

In src/app/game.ts move the existing ten-line Face sample from trial lines 3823–3832 to just after the hit lookup at 3817, before testing card acceptance. Keep the matching pointer, real left release, pressed core and same deal requirements. Only a primary tracked mouse with no buttons down, a current non-touch computer view, Face enabled, no controller-loss or cancellation recovery, and a finite in-window point can update the stored position. This records no live travel. The card, dense layout, glass and flight checks still govern selection and departure.

Only the aim sent back into play and hence the recorded direction and attack can change here. No simulation rules, game data, save or replay formats changed. Both mouse states passed outside-release, pointer-cancel and held-move controls. The 50 adjacent cases cover accepted releases and edges, held-key repeats, dense and fractional layouts, Xbox, reroll and device switches. Off and Steer are excluded by the guard, not directly exercised by this rejection test. These are synthetic app events and simulation observations, not hardware, browser pixels, a full suite or a separate mixed-switch patch.

## Retained evidence

Trial c92bc8b2b2809fb5e1967fa37c359dc0c219c6fd, tree 9521e6dc1c7a245f47196f152c1f0f0957cfe987. The unchanged tests/app/aim-cancel-inside-13796.test.ts has SHA-256 3b714e9d7a7bcb72afcee93f9fe010ce2d755c43b925edbf8ac5d1945cc1df87. The resulting src/app/game.ts has SHA-256 18b88ffa48acc913998a21fae63eda3c4954439c137ab54e8d4615435b9d7505. The full-index source diff is 2508 bytes, SHA-256 fa98436a883b528088cccc2bd581eeb66eff12f30fe86664157dcaf9230d237a.

| Native run | Passed / failed | Exit | Seconds | JSON SHA-256 |
| --- | ---: | ---: | ---: | --- |
| Before | 6 / 4 | 1 | 37.766 | b677dc4744b5e7021e053f412024289d47bad4ff2844e93f1fffd37c31b2e3e7 |
| After | 10 / 0 | 0 | 37.921 | 1d713bb86134f7a72f5be784a92f9ad46dbc8e82ce99a649dafe3bc71f3351b8 |
| Controls, ten files | 50 / 0 | 0 | 379.558 | a38aeb68e327ffa0a0b4f19740e59cdeca4321c9e103b09865c46ba06b4983fa |

No skips, todo or as-marked cases. Plan-values passed in 0.090 s (336 bytes, SHA-256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725). TypeScript --noEmit --singleThreaded passed in 34.382 s with both streams empty.
