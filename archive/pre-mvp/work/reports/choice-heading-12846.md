# Level Up: retiring the decorated heading

On the first earned Lance pick, the letters faded but the dark plate, both sprigs, seal and star stayed visible for 12 submissions without a title. With the correction, none of those five pieces outlasted the letters in any of the three cases.

## Scope

Base: `e4256c40a7934cc3875f65fdb1735c29bb8650a7`. The final choice already has a light for the words (P9 in `src/app/hand-moment/stage.ts`). In `src/ui/binders/hand-parts.ts`, only a named choice with the decorated title word applies that light to its sibling plate and crest. Each keeps its existing opacity as a multiplier. The sprigs and seal inherit the crest's light once. The roots stay in the layout at zero opacity.

This leaves the entrance drop, rest, swaps and queued hands alone (addendum 037, rules 11–14). Generated headings own their own fade. No new timing, input, award, flight or layout rule is involved.

## Evidence

`tests/app/choice-heading-12846.test.ts` follows the slide-choice tablet test's external host. Touch events set 150% text in Settings on a 1024 × 768 tablet at DPR 1, start the ride (seed 20261202), slide off Reroll, then tap the Lance. No hand state is injected and no cap reader runs. Only renderer submissions supply the composed items. The check distinguishes the heading seal from the level badge, compares the letters to the scheduled fade and all five pieces to their rest opacity times that fade, and checks one award on return to the HUD.

The initial test assumed every submission after release advanced the pick. Both steady drives exposed the defect, but the triplet drive stopped on a repeated rest. The corrected test explicitly requires that complete rest at gate 658, world tick 621. Its SHA-256 remained `2deb7066826836b4d25b4a8159c427be3d5b65c5dad23763b652705f98d840d1` from the pre-fix run through the final check.

| Drive | Before: mismatched / empty submissions | After |
| --- | ---: | ---: |
| 16.667 ms, full motion | 11 / 12 | 0 / 0 |
| 16.667 ms, reduced motion | 11 / 12 | 0 / 0 |
| 17/17/16 ms, full motion | 12 / 12 | 0 / 0 |

Each steady drive covered steps 0–23. The triplet drive submitted steps 1, 2, 2, 4, 5, 5, 7, 8, 8, 10, 11, 11, 13, 14, 14, 16, 17, 17, 19, 20, 20, 22, 23, 23. Repeated steps count as separate submissions, not extra simulated steps.

## Checks and limits

Node 20.20.2, Vitest 5.1.2, one worker. The frozen regression failed only on the heading in all three cases (16.435 s). The first correction passed all three (16.327 s), but the existing import guard rejected a type-only dependency (70 passed, one failed, one todo; 45.064 s). A local optional name field removed that dependency without changing runtime logic or tests.

The final regression passed 3/3 (16.309 s). The same six neighboring files passed 71 cases (45.570 s): hand-words, hand-parts, hand-title-motion, hand-moment/stage, tablet-slide-choice-12783 and tablet-entrance-12784. The existing stage todo about built word boxes remains open. Plan values matched (0.064 s); TypeScript 7.0.2 passed with no emit, single-threaded (33.306 s).

These checks cover submitted compositions, not browser pixels or physical hardware. Chain coverage is from the existing schedule test, not a second earned tablet hand. No full suite or production build was run.
