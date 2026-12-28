# PC125: a fresh mouse pick after a previous press

At 125% text, a player with a connected but unused controller could miss a card, click it again and receive the weapon without seeing it travel to the HUD. With reduced motion, the destination outline was missing instead. The same problem followed a drag off the card or a mouse pick on the previous hand.

## Cause and choice

Base `fd4f5f91d40867ba74af567f13c2ded7bf31fcd4` admitted a continuously neutral pad for the mouse picture only when keys led just before the press. An ordinary mouse press changes that device to pointer even when no card is picked. The next launch therefore lost its visual exception.

In `src/app/game.ts` (+8/−3), the pointer branch now supplies the same neutral-pad proof for a fresh press by the same mouse, with no finger lead, pending touch, held mouse or other contact. It does not reuse the old press. The original device, dense-layout, modifier, hit, lift, portrait, action and projection checks still apply. Controller eligibility, focus, bindings, aim, timings, simulation, data and stored replays are unchanged.

## Test and measurements

`tests/app/pc-idle-pad-repeat-14330.test.ts` uses the submitted-page boundary from 14288 and the ordinary mouse route from 14040. At 960×540, DPR 2, it compares a neutral Xbox present before the ride with no pad. After Digit2 on hand one, the player clicks empty space at (2, 2) or drags off the bell, moves back to (183, 327), presses for five frames and releases. A separate route clicks both hands. Each motion mode also covers a second press at choice step 12 and a further press after the grant.

- Before: 8 of 14 tests failed in 67,159 ms. Only the idle-pad picture differed. On uninterrupted choices the source remained but the second bell was absent at C8–23, including landing. Reduced motion lacked the fixed gold outline at C0–23. For the C12 interruption the differences stopped at C11.
- After: the unchanged 14 tests passed in 67,074 ms. All 22 rides retained the same non-animation records. The idle-pad and no-pad submissions matched, including the C12 cutoff. Active stick, disconnection and same-device replug during the hold did not gain the picture.
- Each hand-two choice kept world tick 1331 through C23 and granted one bell at 1332. The first weapon pick remained, charges were unchanged and the next press did not duplicate the award. Grant gates were 1383 for miss and interrupt, 1384 for drag and 1381 for consecutive mouse picks.
- Unmodified controls 14287 (30), 14288 (2) and 14040 (16) passed 48/48 in 138,354 ms. No skipped, todo or marked failures. Plan check and full TypeScript 7.0.2 no-emit check passed.

The tests use synthetic input and inspect submitted artwork, not browser pixels or physical hardware. They do not certify other input combinations or the full suite.

## SHA-256

- Source after: `98f923c73f56a3c314885236a9fec1c8142cdb012c7491e92316e03b3c4e07dd`
- Regression: `cd7bec9b05b1d453724f620dc3189e854a6dc1603e7fd24984a988de0d561b9d`
- Native before: `ab2ea0b3a11530464d5d0f4c20ae4ec729e3df58a2ad59b3a42d49f9934cb038`
- Native after: `1c81c211f8a419bf4b3e7de18d245ae21dc1cab51a2310beec4ff2a74f0ba9e9`
- Native controls: `bc0113e3b9474b9f6d3346230487cdc1aeeec7b346830c536dae575f5b37d49c`
