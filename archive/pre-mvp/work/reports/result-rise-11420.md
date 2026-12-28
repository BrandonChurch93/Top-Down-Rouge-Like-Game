# Defeat's first submitted picture after a late turn

Base: trial/phase2-11349, a3ee283bd1662ef77101db977fbd28f7bca0c8e7, tree a5055ed4dee407ac257a2aea5bda3d4364f47b7f. Private fix and focused checks only.

## Failure and ruling

The run opens Defeat on time, but the page can still be showing an inert HUD. Before this change the core spent the rise during that wait. On the first submission with Defeat's own page, the panel and ground could already be whole.

Addendum 012 rule 4 counts the step of Fall as the first of the death moment. Addendum 043 rules 1–10 count the drawing from the first picture on which the result stands. The fitted old HUD is not that picture. Neither an asynchronous layout arriving nor a key looking up controls constitutes a submission. O1928 is different: the result has already stood rising and is being left. It must wait whole, not stay half risen or resume from zero.

On the base, core.ts:3304–08 continues calling riseStep while game.ts:1564 can still return stale and :2243–55 can submit the old page. The family can change directly after death; the HUD does not imply a warm Defeat. The layout request and cache are per path (src/ui/layouts.ts). Even a held defeat_standard can still lack the deeds and won strips (src/ui/binders/results.ts, bindEnded). The late turn in turn-cold-result-11312 drains requests with draw before stepping again; the core-only results-rise test has no loader.

## Repair

The live page records the ended state weakly after submitting a matching non-stale Defeat or Victory with the field and interface present. The core keeps the drawing at step zero until then. Once started it counts normally. This does not delay the logical screen, sinceEnd, the death gate, settlement, focus, presses or sound. The existing whole-on-wait rule is untouched. No new setting or saved field. A core counting without that page signal keeps its old timing; driven pictures still stand at rest.

## Evidence

The new test uses the clock host pattern of turn-cold-result-11312, in-memory save, purchased revive, lethal HP fixture, guarded Fall tap and the real layout map. The turn is from 1024×768 to 852×393 at sinceEnd 106; Defeat opens at 107. At 100% and reduced-motion 125%, the destination request stays blocked for 21 and 12 further steps respectively. Enter cannot act on the waiting HUD. After release another live tick still shows the HUD while the two strips load. A key lookup precedes the next frame. No draw drains that interval. Each frame must produce one screen submit.

First fixture run: 0/3, exit 1. All three assertions saw a fitted HUD instead of native Defeat because only the primary file had been awaited. Not defect evidence. The new fixture then explicitly awaited both real strips and checked the intervening HUD; the warm case preloads all three. No existing test changed.

Matching red and green: tests/app/viewport/result-rise-11420.test.ts, SHA256 40ef2bdd99b1e6172691a631e3e7d52e4a124ea1be1fc18775e7783db8d88f2d.

- Red: 1/3, exit 1. Both cold submissions at +0 gave panel and dim [1, 1] instead of [0, 0]. Warm 150% passed, including a first-picture Main tap and three whole waiting submissions.
- Green: 3/3, exit 0. Every submitted share through rest and one step beyond matched the cubic curve: ordinary dim full at +15 and panel at +18; quiet both at +9 without movement. Main placement followed its drawing, keyboard focus was live on cold results, Fall advanced the gate once, and Main left one ride recorded and none active.

Stock serial Vitest groups, in argument order (paths under tests, suffix .test.ts):

- app/viewport/turn-result-11297 5, app/viewport/turn-cold-result-11312 6: 11/11.
- app/results-rise 11, app/results 9, app/end-run-main 3, app/settled-fact 6, app/death-moment 6, app/revive-guard-look 4, ui/binders/results-rise 5: 44/44.

Both controls exited 0. Total after repair 58/58; no skips, todos or marked exceptions. Node 20.20.2 plan-values --check exited 0 (336 bytes, SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725); tsc --noEmit --singleThreaded exited 0 with both streams empty.

Limits: the test reads composed items at visible root submissions with renderer, kit and world stand-ins, not GPU pixels or proof of display to a human. It assumes a stable ended state per ride. The same clock serves Victory, covered by core and binder controls, not a cold live Victory route. No claim about hidden tabs, context loss, a second turn between lookup and submit, mid-rise settings changes, a full suite, build, browser or device.
