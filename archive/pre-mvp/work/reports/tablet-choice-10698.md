# Carry the first tablet hand through a weapon pick

On the first Level 2 hand, a tap on Lance changed the layout before the cards had begun to move. The charged tools jumped inboard, each face acquired a second New and both lessons vanished. The pick itself was right.

## Grounds and picks

Addendum 037, rules 2(h), 4, 6 and 12, keeps the face, top-edge tags, distinct new pip and lit build rows while the choice plays. The chosen card pulses, the others fall away and the icon flies to its slot. Addenda 038 and 044 govern the layout and breathing pip. Screen 15 of `game-plan/SCREENS-run.md`, lines 899 and 907, keeps both lessons on the first hand through close on iPad at Text 125%. Addenda 055–057 do not change a tablet tap, move the readouts or import the sideways phone layout here.

Keep a copy of the fitted body only from a submission that actually returned. Remove the lesson receipt depths from the copy. For a matching full-motion weapon pick, apply the existing timing to these faces and tools. Limit the fall and compress the pulse to fit above the lower lesson, keeping the contents still inside the pulsing frame. Fade the heading plate and level pill with the words. Keep the live HUD and the existing flight and arrival checks. A different binding does not borrow this body.

## What the test saw

One unchanged case in `tests/app/tablet-choice-10698.test.ts` failed on 705cf9a0 and passed after the change to `src/ui/binders/g2/hand-tracery.ts`. Each run used stock Vitest, one file and one worker, with no skips, todos or marked failures. The case drives the app's touch listeners and clock with a test event host and external rendering sinks. It records the submitted compositions at rest, all 24 Choice steps and the first live HUD.

The ride used seed 20261202, iPad 1024 × 768 at scale 1, Text 125%, normal motion, flashing on and the 0.35 s input delay. A fresh tap hit the first card at rest. There was no early touch.

- Before: three New tags became six at steps 0–8 and two on Lance alone at 9–23. Neither lesson remained. At full light the four tool centres moved from x 76.5, 160.5, 863.5, 947.5 to 386, 470, 554, 638.
- After: step 0 matched the resting faces and Lance picture. Each visible face kept a single New on the rim and five pips including one filled star. Both lesson plates and lines stayed put. The tools faded in their original places, at 4/9 light on step 5 and gone with the other two cards at 9. The least measured gap between a card frame and the lower plate exceeded 4 points.
- Both: the field and gate held at 621 and 642. The icon flew on steps 8–22 and arrived at 23 without an early rank award. At 622 and 643 there was one pick of position 0 at gate 642, credit for both lessons and one rank-1 Lance in weapon slot 2. Cards taken rose from zero to one. Reroll, Banish, Hold and redraw stayed at 1, 1, 1 and 0.

No game data, rules, input, timing, charge or save code changed. The recorded actions, clocks, credit, gear, schedule and flight agreed across both runs. This is not a replay comparison or a visual verdict. Other picks, paid redraws, interruptions, reduced motion, other windows, browser pixels and physical devices were not tested here.
