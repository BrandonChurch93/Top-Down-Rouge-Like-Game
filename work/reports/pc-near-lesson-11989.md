# Large keyboard lessons at the edge of a centred deal

At Text 150, the first keyboard deal can teach the first card even when the centred hand is offset by up to one device pixel per side. Tools waits for the second hand and requires the first lesson to have been seen.

## Failure first

On 11949 (48547dc6), the new pc-near-lesson-11989 test failed at 960×542, 992×559, 992×560 and 994×558. Both hands were earned, but neither instruction was visible at first rest, next rest or while holding Digit2. Both closes left the lesson records empty. The three outside controls passed.

## Change and boundary

Only the geometry guard in hand-portico.ts changed. Compare the unrounded spare width or height against two pixels total, then require the actual block to match the canonical scale and rounded centre. A 964×541 window rounds to a one-pixel offset but exceeds it before rounding, so it stays out.

The existing keyboard, mixed-contact, rest, deal, safe-area, zero-inset, DPR 1 and half-to-below-full scale checks remain. The first projection still has priority. No new input, movement, timing, receipt or award logic was added.

## Evidence

The same seven cases passed after the change. With seed 20261215 and an earned mixed deal, each admitted size showed one legible instruction on a clear plate at all three samples: FIRST on hand 1, TOOLS on hand 2. The three card targets and four tool targets stayed safe and stable. Each Digit2 release produced one pick in position 1. Across each 24-step choice the card count and lesson marks stayed unchanged. After close, both live and saved records held only FIRST, then both lessons. At 960×543, 995×558 and 964×541 the first hand closed without a plate or lesson credit.

The 11858 layout check now tests 992×559, 992×560 and 994×558 alongside 992×558 on both hands. It checks full 23.25 px type, both studs, title and tool clearance, unchanged controls against the ordinary presenter and credit after submission and close. Deferral checks cover 992×561, 964×541 and 995×558 plus the original inset, DPR 2 and mixed-input cases.

Plan values and full single-threaded TypeScript no-emit passed. Serial Vitest: 11989 (7), 11858 (10), 11846 (1), 11862 (12), 11835 (3), 11944 (7), 11949 (6), 11571 (22), hand-credit-stage (32) and 11694 (6). All 106 passed with no skips, marked exceptions or retries.

These checks cover layout and submitted pages, not a browser or full release gate. The separate entrance-badge change is not included. At 960×542 Text 150 and 962×540 Text 125 the last rise still showed six New labels before three at rest.
