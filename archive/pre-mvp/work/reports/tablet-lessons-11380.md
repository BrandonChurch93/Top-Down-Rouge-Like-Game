# First-hand lessons during a paid redraw

On tree `5d51f2c09cc7689134e0635a7197977c93b093c1`, the three-file group passed 24 of 25 cases. The only failure was the 100% normal-motion earned pair in `tablet-partners-base-11253.test.ts`. The observer expected no lesson keys during the outgoing swap but received both first-card keys. The failure falls within steps 0–7; the old assertion did not print the step.

## What the test now requires

Reroll changes the offers, not the hand. For seed 20261215 on the native tablet, the opening and replacement rests at gates 494 and 517 showed the same two panels. In x, y, width, height order, the first was (114, 209, 281, 36) and the tools panel was (403, 209, 507, 36). Their text bounds were (137, 209, 235, 36) and (426, 209, 461, 36).

The test independently checks both keys and panel rectangles at the opening rest. All eight outgoing, seven incoming and eighteen settling pictures must match the opening keys, panels and text bounds exactly, as must the replacement rest. Visibility does not award credit: the recorded lesson list must contain neither key at each of those 33 positions. The later choice and credit checks remain in place.

## Scope

Only the 100% normal-motion observer changes. The six cases, offer labels, gear, input timing, replay and completion checks remain intact. Quiet 100% and both 150% routes retain their previous observations; this change does not certify uninterrupted lessons on those routes. No game code changes.
