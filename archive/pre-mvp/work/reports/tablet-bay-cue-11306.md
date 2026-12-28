# Tablet selector equipment cue · 11306

At native 1024 × 768, DPR 1, touch and 150% text, the chosen equipment now has a visible destination in the submitted hand composition. This is a presentation-only change for the split selector list on the first earned hand and its first paid reroll. It does not award equipment, handle input, lay lessons or alter the game clock.

## Diagnosis and scope

Addendum 037 rules 6, 12 and 14 require the native gear destination, a flying icon in full motion and stationary slot light in Reduce Motion. The native 150% hand has no build strip by design. The ordinary path in `ui/binders/hand-parts.ts:451–481,580–585` cannot resolve an equipment flight without that strip. Neither the 125% fitted departure nor the uncalled all-new carried-flight helper can supply this mixed paid deal.

The two small hooks are in `src/app/hand-bay-route.ts` and `src/app/hand-filigree.ts`. The former observes the existing fitted acceptance or the ordinary visible submission and selector landing. The latter applies a cue only to an unfitted 150% tablet choice before the ordinary layout is keyed. No change to `level_up.ts`, 100/125 owners, layouts, settings, lesson credit, rules or existing tests.

In `src/app/hand-bay-cue.ts`, the displayed selector supplies the origin, never its repeated right-hand detail or a moving row. A primary touch must land on one enabled, already open selector in the current visible composition. The observer checks the source and receipt, native geometry, hand, operation, gate, charges, contact, same ride and card identities, expected pre-award rank, actual item art and equipment rows. It derives a real target from the native slot patterns bound against the current build. It uses the rank-bearing slot for an upgrade and the vacant next slot for a new item. Unrelated upgrades in the deal do not disqualify a new selection.

The choice must still match the same hand, layout, owner, schedule and current gear. Declined proofs leave the ordinary result intact. In full motion the icon is a separate overlay following the existing flight share and smoothstep, then the native inset until the hand closes. Reduce Motion adds only the gold stroke. The original page and build are not rewritten. The selector list and the legitimate open pane remain two different art instances.

## Measured

New test: `tests/app/tablet-bay-cue-11306.test.ts`. Production `createAppGame`, a clean memory save, 20261215, no steering, clock drive, synthetic touch events and a renderer sink reading actual submitted Composed objects. Stage, painter and world/scene boundaries are test doubles, not WebGL pixel evidence. The test earns the opening hand, spends a real reroll for the paid cases and observes all 24 choice steps and first HUD. The two sets are Iron Bulwark / Knight's Lance / Fletching and Longbow / Greatsword 1→2 / Lodestone.

- Before any production change: 12 expected failures, 3 controls passed. All six full-motion picks lacked the additional icon from step 8, and all six quiet picks lacked the stroke from step 0. The HUD awards themselves were already correct.
- First implementation: paid choices and controls passed but six opening tests failed before the choice. The observer had constrained Bay's stored visibility predicate to an obsolete frame. The revision leaves the original fitted surface alone and observes its accepted result instead. The final test additionally requires first-card-only credit at close.
- Final: 15/15. Each 150% full-motion pick verifies exactly one additional matching icon from the flight start, its unclipped opacity and all four interpolated coordinates through the final landing. Quiet cases check the unoccluded gold outline at every step, fixed portraits and fade-out with no flight. Slots, held rank, inventory, charges, card count, world tick and uncredited lessons remain unchanged until close. The first gameplay HUD and replay show one pick, one corresponding award and only the expected reroll. A closed-row tap, pointer cancellation and a stale lift after rotation do not award. The 125% control checks flight; 100% checks the real pick and HUD, not flight.
- Paid Longbow at gate 520: selector art (38,305,88,84), detail art (533,340,88,84), receiving second weapon frame (58,104,44,44), final icon and first HUD art (62,108,36,36). The occupied Greatsword remains in slot one. The paid upgrade targets its existing inset (14,108,36,36); the new relic targets (14,158,36,36).

## Receipts

Fresh trial/phase2-11260 `cc92963b210c35e3a17351b0b626ef07694c287d`, T5768, 16,476 selected tracked files, 353,446,485 original bytes. Node 20.20.2, npm 10.8.2, installed Vitest 5.1.2 (expected Node engine warning at install). One serial stock command per group, 440 s timeout, one worker, no file parallelism or module cache. Results below are native JSON SHA256. Each as-marked file was empty of entries; no skipped or todo cases.

| Selection | Exit | Seconds | Passed / total | Result |
|---|---:|---:|---:|---|
| Focus before change | 1 | 32 | 3 / 15 | e1fcc8495ba5f4202cc75ffa949dc3e86910ae6a9624c08241235fa6c5e8b248 |
| First implementation | 1 | 31 | 9 / 15 | d84215f640aa032826c555ce24af1d83103be04eefd0abcdd97869b12c8ec90c |
| Corrected focus | 0 | 32 | 15 / 15 | bab2eb7ca8c31906272c28a5046e408e78d1c1a99db4e96b9a8ac0ac9418a808 |
| STOCK G4: 10693, 10698, 10643, 10345, earned tools | 0 | 83 | 35 / 35 | 3b4c64c0fd640596857cfda5fbb42b512488d9fe19ddcdd6204c83afb1d636dc |
| STOCK G5: sideways, flight stage, binder flight, rest, transept | 0 | 21 | 34 / 34 | b1900b682221f6eab6e35c09d151d65520b5d3a418aa6f63dae0e2c3294734f1 |
| Partners 11188 | 0 | 28 | 10 / 10 | b07197d444a141ac0976bc3d125928aed049b19c6d8b4430cfde53c13a3d4331 |
| Mixed 11145 | 0 | 37 | 9 / 9 | d6446c27e263fcd1bf81a1f2d6e75291ce79ced313c4d31194f5e664ff3f8f94 |

The partner count check stopped the serial invocation after Vitest exited 0. Check11260 states six. The verified unchanged partner test (blob 6b7d9d1edba53f151effc12bcada214d62d7b9a3, lines 114–117) actually declares six at 125% plus Fletching at 100% and 150% in both motion modes. All ten named assertions passed. No rerun.

The lead independently confirmed the count correction before the standalone mixed run. This was a checklist correction, not a product or test change. Final selection: 103 passes in 13 files. Plan-values check exited 0 (336 bytes SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725). TypeScript 7.0.2 no-emit single-threaded exited 0 in 32 seconds, both streams empty.

## Integration boundaries

11300 shares only hand-filigree.ts. On this base 11306 occupies U3 context 1–5 and 31–36, adding four lines before 11300's reported contexts 113–120 and 131–137. The 100% path runs before unchanged(); inside unchanged() tablet fit and 125% choices retain priority over the 150% hook. 11262 edits other paths including level_up.ts before this presentation stage. Its caption guard excludes choice. No combined checkout was executed here; check combined output for rim-label recurrence in departures separately.

## Not established

No production build, browser, physical device or full suite. This does not establish pixel-level paint order, visual clearance on every route, physical timing or display cadence. The new cases exercise selector taps, not pane taps, multi-input handoff, direct long holds, post-resume continuation, different device scales, later hands, chains, fallback supplies or other screen sizes. This does not address duplicate New labels, ordinary lesson placement, the empty title surround or 100% strip behavior.
