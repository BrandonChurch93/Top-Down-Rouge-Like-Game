# Face at a PC card release — Y13596

The release can be the only event delivered at the new point on the same card. The card already took that point; the weapon kept the old one. This change gives Face the same valid point without treating movement under the hand as live travel.

## Contract and change

Addendum 037 rule 10 requires press and release on the same card. Addendum 065 lines 45–48 requires the current bearing each step, no waking from travel under a screen, retention of the last valid place outside and retention of direction near the knight. It does not prescribe a DOM event. The silent baseline follows the existing resumed-place reading in src/app/inputs/pointer-voice.ts.

In src/app/game.ts, after the existing press, deal, hit, hand and glass checks, remember only facePoint (client and canvas coordinates). Require the current primary mouse, buttons released, an in-window point with finite canvas coordinates, a current non-touch computer layout, Face and no controller-loss recovery. No call to wake, steer, hover or change device. No change to cancellation, choice eligibility, timing, geometry, grant, other controls or thumb logic. Undo by removing the ten added lines after the glass check.

## Measured difference

Private T5768 at 2cb94fd4f5577db65bed3489464135bb6e6b8254 plus only the Y13556 game and edge test, with the Y13584 probe unchanged. Kept the failing checkout separate. At 960×540 DPR 1, earn Blight Curse then Thunder Bell. Move to A (241.5, 256.35), frame, press A, frame, release at B (241.5, 382.65) on card 0. The control adds a held move to B just before release.

- Before: three of six failed. Direct and outside-then-reenter lifts used A (−989, −146) rather than B (−934, 357). A silent mouse woke on a stationary B echo.
- After: both lifts match the control. The 24 choice steps hold T1331. Gate 1394 records one pick then B; the first HUD at T1332/G1395 has all three weapons, zero steering and forward y +0.357035. The next Greatsword tell T1338–1344 and live sector T1345 agree at 3.5618992664 radians, not A at −2.2096291996.
- A silent pointer stays silent at T1332 and on the B echo T1333; real travel wakes it T1334. An exterior release cancels, and a keyboard pick then retains A through the strike.

## Checks and limits

PLAN passed (336 bytes, SHA-256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725). Full single-threaded no-emit TYPE passed with empty streams. One STOCK run passed all six face-card-release-13584 and three face-edge-13556 cases with exact names, no marked, skipped, todo or timed-out tests and empty stderr. JSON SHA-256 e1286cd9aace54dc2ea2121a24e6b3f4964e1cbdd580982d7dbb7f2b5af3acb4. Game SHA-256 ca6ee33b9618e2ac449e4724a5107cab8359ad1b502adc9e20edb31798f61a59.

These are delivered events through the real game and simulation with a software display boundary. No browser, hardware, mixed-input, controller recovery, Y13553 combination or full-suite claim. Private only; no publication or acceptance change.
