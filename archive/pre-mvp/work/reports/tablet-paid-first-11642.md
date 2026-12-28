# Tablet: the first choice stays in its frame

Phase 2, Y11642, on trial/phase2-11634 at 41945c39. The first paid choice means the first earned selection on the live deal. No change to costs, input timing, award logic, game data or stored ride files.

## What failed

The existing tablet-choice-10698 control passed three cases. Four new cases in tests/app/tablet-paid-first-11637.test.ts failed on the original code. A selection already gave the right item, but the equipment row moved and the card showed an extra New label. The choice frame needs the same layout as the deal, not a second draw on top.

## What changed

In hand-terrace, preserve the verified tablet deal at press and match the chosen card and both release points before using it. In hand-filigree, keep the live prefix and stationary slot positions, let each single label follow its card and retire the two lesson plates. The selected picture travels to the matching equipment slot. The ordinary presenter and PC routes are not part of this edit.

## Evidence and limits

The author measured four passes with the same assertions that failed. Across 96 sampled poses the visible item identities and names matched. There were 12 stationary slots, three labels through step 8, then the chosen label through 23 or none for reduced motion. At step 23 the picture was 36 by 36 at the weapon (62, 108) or relic (14, 158) landing, as applicable. There was one grant at gate 669 and both lesson credits after closing.

The plan and type checks passed. Four adjacent tablet groups passed 36, 9, 72 and 63 cases, respectively, with no marked, skipped or pending cases. The 180 distinct relative-path and full-name lines have SHA256 d69d880ec4f9bb67f9f69df3337d3f580cb3c0a1d5c5167c55c9dc0720c941a3. The new test blob is 95b5f1846b71f0afbc021856684a144efa6fe362. This checks the submitted layout and award logic, not physical-device timing, production screenshots or final art quality.
