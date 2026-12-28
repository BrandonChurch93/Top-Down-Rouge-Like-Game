# Tablet opening hand after refit (11817)

Base: `7f0def0d9adf10ddfa0105fdb4c56f5253dfc1e8`. The earned first hand
starts at 1024 x 768 and settles at 1000 x 750 before a fresh touch.
The repair keeps both submitted tips through the press, then uses those
card faces for the choice and sends the chosen art to the pinned HUD.

## Reproduction and scope

The supplied baseline runs used these frozen files under `tests/app/`:

- `tablet-refit-lessons-11763.test.ts`: 1/2 passed. At Text 100 DPR2
  the tools tip disappeared despite room for both. This checks idle, not selection.
- `tablet-refit-choice-11783.test.ts`: 0/2 passed. Text 125 duplicated
  New on choice, jumped on press at DPR1 and lost the flight at DPR2.
- `tablet-refit-lance-11828.test.ts`: 0/1 passed. Text 100 DPR2 switched
  to a centered rack of twelve, duplicated New, flew toward the wrong W2
  at step 22 and left no bright Lance at 23. The actual grant was correct.

Product changes, by path and original region:

- `src/ui/binders/g2/hand-tracery.ts` after line 353: admit the reference
  density only in the projection branch for a smaller full-fit block.
  The prior native landing, idle, clearance, target and pair checks still apply.
- `src/app/hand-fitted-pick.ts`: verify the fresh landscape layout, link
  the projected layout to its sealed frame and require a current, visible
  submission and primary touch on the card. Carry a detached press copy
  without lesson depths. Check the same deal, viewport, tap, offers and
  gear before using the submitted art and existing flight schedule.
- `src/app/hand-filigree.ts`: associate the sealed reflow with that proof,
  reuse the opening pulse on the submitted rows, retire both plates on lift
  and keep the live prefix. No new labels, clock, input owner or lesson credit.

No change to global `centredTablet`, Terrace, simulation, grants or tests
already on the base. A resize is not a landing. The new path does not
authorize locked input, a stale release or native unresized DPR2 selection.

## Verification

Fresh T5768 checkout, Node 20.20.2, npm 10.8.2, locked dependencies.
Both candidates passed plan-values --check and tsc --noEmit --singleThreaded.
Candidate 1 passed 2/4 on 11763 and 11783: both DPR2 failures remained.
It required identical origins. At DPR2 the safe origin is (19.53125, 62.5)
while the block rounds to (20, 63). Candidate 2 checks matching dimensions
and exact recomputed window layout, not equal origins.

Candidate 2 passed 4/4 on 11763 and 11783 and 22/22 unchanged controls:
11732 (9, including stale releases), 11750 (3), 11695 (3), 11637 (4),
11384 (1), 11385 (2). Text 125 passed at both densities through the
24 choice steps and first HUD. The separate frozen 11828 arrived after
TYPE and ran once on the same product bytes: 1/1, for 26 plus 1 ordinary
passes. No marked, skipped, todo or timed-out tests.

In 11828 both tips remained through press and neither remained on choice.
Both rows of six stayed fixed; each exposed face had one New. The bright
Lance reached (121.094, 217.629) at step 22 and (121.094, 210.938) at
23 in canvas pixels, matching the first HUD at 23 without early pips.
One pick at gate 668 granted rank-one Lance on the HUD at tick 622,
with charges unchanged and no repeat on the next frame.

Evidence is from serial stock Vitest stage submissions, not browser pixels,
physical devices or the whole suite. The separate native Text 125
Troll's Heart step-22 discrepancy in 11721 was not run or addressed here.
