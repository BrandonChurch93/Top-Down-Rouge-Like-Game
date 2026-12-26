# Landscape 150%: the open right weapon returns to W3

On 2cb94fd4f5577db65bed3489464135bb6e6b8254 the first submitted choice frame replaced the fitted table with the ordinary list. The last moving picture missed the next combat picture by 100.375 points. The inventory was right even before the fix.

## What changed

At native 852 × 393 touch, normal motion, the sideways capture in game.ts can now retain the submitted 150% right-open rest. The previous 100% branch is unchanged. The return path in hand-portrait-choice.ts checks the same live hand, matched open and chosen index, tools lesson after first-card credit, three new weapon offers, gold right face with its mount, four tools, matching twelve-slot rack, two equipped weapons, no relics and a vacant next weapon seat. The fitted table remains the source of truth. Otherwise the ordinary path remains available.

Here the picture is left of the kind, name and partner. The existing flight can depart directly instead of using the 100% turn. The binder fades the submitted hand; the shared cue owns the moving and settled copy. No change to input, award, clock, shared binder or PC layering.

## Earned observations

The test drives the app with simulated touch and captures compositions submitted to a renderer stand-in. This is not browser, pixel or hardware proof. From a fresh save, set text and motion before Ride, idle to the first deal and tap Lance. Idle to the next deal, open Longbow on the right, then tap again. Opening does not grant anything. The pick is recorded once at gate 1134 and the combat tick advances from 1067 to 1068 with one new rank and one filled pip.

- Before: the source jumped from [574,166.376,52,52] to [71,304,54.5,52]. W3 went from [76,59,28,28] to [165.5,12,36,36]. The heading moved right, counts disappeared, and the cue crossed text and prior gear. There were 15 moving samples, steps 8–22. Only faded source art remained on step 23.
- After: the rack and previous weapons stay put, the centered title, backing and pill fade together through step 11, tool counts 1/1/1/+1 XP through step 8. There are 16 opaque cue samples, steps 8–23. Minimum measured clearance 2.657 points; peak stride 52.301 against mean 34.919, easing at both ends. Step 23 equals the first HUD picture [78,61,24,24], center (90,73), gap zero.

## Unchanged is not repaired

All 184 logged observations outside the target choice and its flight summary matched between runs. The following still switch racks on choice. Normal motion still loses the moving copy on step 23:

| Text and route | First Lance to W2 | Second pick to W3 |
| --- | ---: | ---: |
| 150% normal, middle | 89.442 pt gap | Bulwark 100.936 pt gap |
| 150% normal, right | 89.442 pt gap | Longbow repaired |
| 125% normal, right | 89.388 pt gap | Longbow 100.363 pt gap |
| 150% reduced, right | 24 ring frames, no flight | 24 ring frames, no flight |

150% showed first-card then tools; 125% showed both then neither. A future test should separately require continuity for these other routes, not copy the current lesson predicate. First-hand right, second-hand left, relic or alternate equipment, mixed input, refits and other motion/size combinations are not established here.

## Verification

Fresh sparse checkout, ordered commit parents, tree, selected bytes, index, integrated pins, locks, runtime and dependencies verified. Plan check and full single-threaded typecheck passed both times. One stock group on each side: 13 integrated files plus landscape-wide-13561, 19 cases. Before: 18 passed, only the new right 150% normal case failed (four assertions). After: 19 passed. No skipped, pending, todo or marked cases. Same tests on both sides.

| Stage | Before | After |
| --- | ---: | ---: |
| Plan | 54 ms | 54 ms |
| Type | 31142 ms | 31258 ms |
| Stock | 101214 ms | 101842 ms |

Native JSON SHA-256 before: `fe1d0a0a78ddb39d02ea4751103f6edcfa5529d4dbcb7a69edec4dfe5cbe9293`. After: `d36b9dfbed03853cca7c5a51141a8fb8c86ba69cb794411930198b4090fee23c`.
