# First tablet Reroll: recovering the display after an ignored touch

Base: `455f202c32d0de92225bb8252f3d69f29c4f7943`. The mixed 125% tablet route lost the first hand's display identity in two cases. The unchanged 11-case guard test passed nine on that base. Both failures doubled the New labels and lost the separate moving weapon cue.

## What changed

- A touch during the paid replacement's settle phase arrived before a ready reader existed. Interrupting that contact discarded the paid deal's identity. Keep only that identity across a single primary touch on one card while the same gate stays closed, the controls match and neither rest nor tap exists. A move or interruption clears the temporary check.
- The check concerns the original landing, not the physical lift position. The display observer does not receive lift coordinates. It cannot supply a tap to the input path, which still checks the actual release against the held control.
- A canceled Reroll had a replacement record rather than a card row. Allow the existing cancellation check to keep the unchanged hand's identity after a verified submitted tool press. Discard the canceled departure; a subsequent spend needs a fresh press on a newly submitted ready frame.

No change to pricing, eligibility, lesson credit, timing, hit geometry or input handling. This is not a change to later hand entrances.

## Evidence

The sealed test is `tests/app/tablet-first-guard-12129.test.ts` (19,473 bytes, SHA-256 `5cb2da3bef7bfca05fd5038d77259dd3ad01a35dd0972aec4607afb965eea689`). With the correction all 11 passed, including these 0.50-second routes:

- Paid at 655; early touch at 683 (settle step 15) before input at 685. Only the fresh pick at 688 counted. HUD at 689.
- Canceled at 655; no action and one Reroll left through 689. Fresh spend at 690, input at 720, pick at 723, HUD at 724.

Both kept one New per exposed fresh card, the moving cue, a bright weapon-two landing at [62, 108, 36, 36] and only FIRST_CARD credited.

Plan and TypeScript checks passed. Targeted Vitest: 107 passed, none skipped or marked. Stock groups: C12 9, C4 3, C11 8, N1 6, H8 4, HM 9, hand-marginalia 27, lift557/gable/turnstile 25 and tablet refits 5; sealed guard 11.

The stock checks cover slides, overlapping fingers, hidden frames, canceled and stale operations, rotation and refits. They do not simulate a different lift coordinate without a move on the specific 683 trace. This was a source-level run, not a browser or device capture.
