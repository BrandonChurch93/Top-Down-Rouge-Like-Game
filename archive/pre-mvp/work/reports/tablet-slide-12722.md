# Tablet: keep the first lesson in place when a finger slides off Reroll

At 150% text size on the touch tablet layout, a quick slide off Reroll moved “Choose a weapon or relic” from two lines beside the title to one below it. The move retired the tap while the finger was still down. The presentation stopped recognizing the press even though the same hand was still open.

The Bay now keeps the lesson in place only for the same observed Reroll rest and the exact tap that slipped. A clean lift can return to the unchanged offer after the same visibility and quiet checks as a cancellation. It cannot turn the slip back into a tap. The change does not move hit targets, change charges, grant lessons, alter the game clock or touch saved data.

## Regression check

From a fresh save at 1024 × 768, device scale 1, seed 20261202, the test opens Display, increases text size twice, goes back and starts Ride. On the first hand, the finger lands at (386, 697), moves to (386, 592) after 67 ms and lifts there after 117 ms. A new finger presses the Lance at (264, 348) for 50 ms. No pointer cancellation is sent.

The test observes submitted pictures both with and without key-cap lookups. At world tick 621 the gate ticks are 642, 643, 643, 645, 646, 646, 648, 649, 649, 651, 652, 652, 654, 655, 655, 657, 658, 658. The move falls between the two pictures at 649.

- Before: both variants failed only on the lesson changing lanes. It moved on the second 649 picture and stayed below the title for the remaining ten pictures, including the fresh Lance press.
- After: both variants kept the two-line plate at (690, 117.25), size 286 × 108, for all 18 pictures.
- In both versions: one pick at gate tick 658, Lance rank 1, Greatsword rank 1, unchanged charges, only the first card lesson credited in the interface and save, then back to combat.

The plan check, full single-threaded TypeScript check and 38 focused tests across seven files passed. These include early cancellation, a slide back, a second touch, a paid Reroll and the next lesson. Both original cancellation cases retain all their assertions and timing. The new cases use the same application loop and external rendering doubles. This checks submitted layout and game outcomes, not browser pixels or physical tablet timing. A slide before a waiting tap has been observed is outside this correction.
