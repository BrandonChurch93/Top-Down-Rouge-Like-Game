# First tablet redraw: keep the deal visible after an ignored or missed press

Base: `9fabcf3827dc873e3749671e74119d3d6425eb74`. The mixed-input 125% reference iPad route earned the first Level Up, spent Reroll at gate 655 and opened input at 685. Before the repair the ordinary control passed. Three retries lost the replacement display, not the award.

## Reproduction and repair

- Press Longbow at 683, then lift at 684 or hold through readiness and lift at 686. Both first doubled New at 684 (settle step 16), before lift. One rim label and one interior label appeared per card.
- At rest, press Longbow and lift over Iron Bulwark without a move. The first bad draw was the next rest at 689. All three routes then lacked the separate bright Longbow flight to weapon slot two on choice steps 8–23.
- A closed settle landing now keeps the existing exact deal witness for ordinary paint through settle and rest, without a ready reader while held. It creates no waiting tap. Movement and interruption still drop that witness.
- Release coordinates belong to the input path. A real choice holds the release gate. Only a later gate still at quiet rest on the same paid deal retires an unused departure and keeps its display identity. A fresh submitted reader and new press are required. No change to input handling, hit geometry, cancellation, timing, charges or lessons.

## Checks

The unchanged `tests/app/tablet-guard-retry-12183.test.ts` (16,756 bytes, SHA-256 `b824042b126ea5d58f802e7182fd52c4c61d76e9e54199a624fc6b24ef6bc18a`) ran before and after. Plan and TypeScript checks passed both times. The three visual failures became passes; the control stayed green. Recorded gates, phases, actions, charges and lesson fields matched across the two traces. No ignored or missed contact chose a card. Only the fresh pick at 688 (690 after the miss) granted Longbow once. The first HUD at 689 or 691 showed rank one at [62,108,36,36], with only FIRST_CARD credited.

After repair: 98 passed in 10 files, no skipped, todo or marked cases. Retry 4, first guards 11, second deal 3, C11 8, C12 9, HM 9, marginalia 27 and earned tools 27. Adjacent checks include canceled presses, hidden submissions, surface loss and replacement deals. The checks observe submitted compositions in the test harness, not physical device output or performance.
