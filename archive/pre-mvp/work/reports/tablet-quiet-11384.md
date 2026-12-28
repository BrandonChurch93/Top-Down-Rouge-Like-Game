# Quiet native tablet: the paid redraw keeps the two lessons and gear

The first hand remains open through a paid reroll. Screen 15 in `game-plan/SCREENS-run.md` (line 907) keeps the lessons on it, and addendum 037, rules 6 and 14, keeps the HUD rows readable and the quiet presentation steady. The opening hand already showed both lessons. Moving from the old offers to the new ones must not dismiss them or count them a second time.

## What failed

Tested an independent copy of the normal-motion tablet change, tree `1a290988af3febb0dd0f26bb70d40b32d915d315`. The new test runs `createAppGame` from the title with in-memory saves, the existing graphics and scene boundaries, a 16.667 ms frame driver and touch events on submitted controls. It observes the page passed through render, not a layout query. No offers, overlay, clocks, charges or lesson history are injected.

At 1024 × 768, scale 1, Text 100%, Reduce Motion on and flashing reduced, seed 20261215 earned Iron Bulwark, Knight's Lance and Fletching at game tick 473. The first ready rest at gate 494 showed both plates. One reroll at gate 495 produced Longbow, a Greatsword upgrade and Lodestone; the ready rest at gate 517 again showed both plates. Checking only those rests would miss the loss.

| Submitted steps | Before: lessons / slots | After: lessons / slots |
| --- | ---: | ---: |
| Outgoing swap 0–7 | 0 / 12 | 2 / 12 |
| Incoming swap 8–14 | 1 / 0 | 2 / 12 |
| Settle 0–17 | 1 / 0 | 2 / 12 |

## What changed

Filigree now admits the quiet native presentation for swap and settle only. Terrace witnesses the real enabled Reroll down on the last visible protected opening page, without granting the quiet press the animated path's extra geometry continuity. Tracery separates the native layout check from permission to animate. It reuses the same submitted pair and paid transaction checks for those locked pictures. A reroll fades the faces in place in both modes (`src/app/hand-moment/parts.ts`, swap; `src/ui/binders/hand-parts.ts`, H4).

The live presenter must still match, both lessons must be due, and the hand, offers, contact, spent charge, layout, mode and turn must agree. The outgoing pair carries no credit tokens. The fresh HUD replacement must fit after the dim and match the submitted slots. Failure leaves the ordinary picture alone. No seed, named offer, clock value or captured screen selects this path.

## Evidence and limits

`tests/app/tablet-quiet-11384.test.ts` failed first at swap step 0 and passed unchanged after the fix. It checks 15 swap and 18 settle submissions in order, both fully lit lesson lines within their plates at the original positions, both six-slot rows, and the sword and rank marks. The plate boxes are [114,209,281,36] and [403,209,507,36]; the rows start at y 104 and 154. Each redraw sample retains the submitted pair without adding either key to lessonsSeen. The test checks one spend, no pick, no slot light or flight during the redraw, and unchanged equipment and game time through the paid rest.

Serial Vitest 5.1.2 on Node 20.20.2: quiet 1/1, gear 2/2, partners 10/10 and mixed 9/9 passed. No skips, pending tests, marked results or retries. These are app submission checks, not browser or physical device measurements.

This covers the existing partner opening and mixed replacement predicates only. It does not extend the fit to other deal shapes, the quiet entrance, paid rest, choice or recovery. In particular the test checks the returned pair at paid rest, not gear there or the receiving light on a later choice. Text 125% and 150% retain their own routes.
