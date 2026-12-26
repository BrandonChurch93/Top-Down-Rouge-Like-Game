# 052 · PC125 keyboard return choice · 13334

On the second earned hand, each visible new item now has one rim New through the pick. The separate Thunder Bell picture leaves the face and reaches the vacant third weapon slot before the award. This is a submitted-composition check, not a browser or physical-display measurement.

## Cause and choice of repair

On 3cb96e2059c8cdbeb0c1d33c3eaf37b14730f57e, entrance and rest already handled this deal. At release, hand-portico's decoration skipped a PC125 choice unless it was the opening hand. The native firstArcadePick proof in hand-arcade-wide independently required the starter alone and zero grants. The ordinary outgoing binding therefore kept both matching New words and lacked the extra glyph, although the choice clock and award worked.

PICK: admit this second outgoing deal to the existing keyboard proof, not a new animation or a change to rank formatting. For the return require PC125, one prior card, two rank-one items including a weapon, both lessons seen, no outstanding hand lesson or focus, and three new rank-one unheld item offers outside the worn set and loan. Keep the operation, input gate, chain, queue, source identity, native block, pinned rack, badge and original-card checks. Use fitOpeningRims and arcadePickCue together: no partial adoption on refusal. The existing pulse correction, flight share, vacant slot lookup and HUD art inset own the path. No seed, item, slot number or viewport-specific runtime branch.

Only src/app/hand-portico.ts and src/ui/binders/g2/hand-arcade-wide.ts changed at runtime. The first-hand checks still apply; the new eligibility does not extend to PC100, PC150, touch, mouse, controller, later hands or the rest projection. No changes to plan values, data, simulation, timing, input processing, grants, saves, rides, existing tests or snapshots. Undo by reverting these two changes together. This does not resolve any separate PC100 finding.

## Earned route and measurements

New test: tests/app/pc-return-choice-13318.test.ts. Actual app and clock, fresh in-memory saves, synthetic keyboard events, renderer/world/scene/paint boundaries replaced as in pc-return-labels-13242. Read the composition submitted to render, not a lookup or scheduled share alone. Native computer 960×540, DPR 1, 125% text, normal motion; no pointer, touch, forced deal or seed override.

- H1 T555: Digit2 chose original position 1, Blight Curse. After the fall the one drawn row was enumerated card:0, named card blight_curse. Its art and chosen position still identified Blight; presses on every outgoing card returned none. Step 23 had the separate Blight at (52,66,30,30). Replay recorded one pick at gate 579 after the choice. The first card and tools lessons were both credited before H2.
- H2 T1331: Thunder Bell, Iron Bulwark, Longbow. Zero, one, two and three New labels starting at entrance steps 0, 24, 29 and 34 respectively. Passive rest had no focus. A stale Digit2 lift did not pick; Digit1 down focused card 0 with the same three labels and no new grant. No lesson plate returned.
- Throughout choice steps 0–23, T1331 and gate 1378 held. The 12 native slots stayed pinned, with Greatsword and Blight at rank one, W3 vacant in the build and no early pip. Both slot rows had x = 10, 49, 88, 127, 166, 205; y = 63 and 103.5; each 36×36. Every visible offer retained five pip places.

| Submitted evidence | RED | GREEN |
| --- | --- | --- |
| New, steps 0–8 | 6 on 3 faces | 3 rim, 0 inner |
| New, steps 9–23 | 2 on 1 face | 1 rim, 0 inner |
| Extra opaque Bell, 8–23 | 0 of 16 steps | 16 of 16 |
| Step 23 | Source only, alpha 1/12 | Fading source plus opaque Bell at (91,66,30,30) |
| Next HUD | One rank-one Bell | Same box, one rank-one Bell |

GREEN extra Bell (x,y,w,h; rounded here only): step 8 (48.75,193.75,52.25,50), 12 (56.16,171.34,48.35,46.49), 16 (71.98,123.50,40.01,39.00), 22 (90.46,67.63,30.28,30.25). Step 23 exactly matched the next HUD artwork inside W3 (88,63,36,36). Only on return to HUD at T1332 did replay add position 0 at gate 1378, with two cards total, no relic and unchanged charges.

The 24-frame SHA256 of controls and submitted items excluding New text and extra Bell was identical: 0d3307e7204bb84c87ea0b8656a784911332541b2388d5ad61c63b739bc2b0cc. The source Bell and flight shares matched frame by frame. Detached refusal probes on the earned landing covered changed operation, queue, held offer, loan, upgrade and a reclosed input gate. They never drove the app. This is not a live blur/pause test or an exhaustive screen-size or device matrix.

## Local checks

Two earlier test preconditions stopped before product RED: the dormant H1 control was renumbered after the fall, and Digit1 down acquired focus unlike passive rest. Kept those results separate (test hashes c5b5e44b and 545676bf). Corrected the identity and focus assertions on unchanged runtime before locking the 18,010-byte test SHA256 d319fd8e6e2fd93f4c41c987b20472bca7f06aa1660011dd1e746c6c823d8f2c.

- STOCK RED: 1/1 failed only the final list of faults, 10.975 s, result SHA256 75e4442adba3cbc1afd3e460af0140dcd801b455f808e72beca8a375e0b6ffb0. All 24 duplicate counts, 16 missing-extra counts, 16 missing-bright checks, native projection and HUD match failed.
- TYPE: plan-values --check passed (336 bytes, SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725). TypeScript 7.0.2 --noEmit --singleThreaded passed in 28.693 s, empty streams.
- STOCK GREEN: identical test 1/1 passed, 11.010 s, result SHA256 5d08f1db50289ad75925bc980253479734f196b402062e43e5752bb8ca253ec6.
- Eight pre-existing tests/app/pc-*.test.ts files: 52/52 passed, 87.203 s, result SHA256 2474238358a5c25bf262eb20281afd0d8f7a5b0c45c9c47e70a55453685d91a0. Exact file and case membership checked. No expected failures, skipped, pending or todo cases. Empty stderr on both green runs.

T5768 selection, Node 20.20.2, npm 10.8.2 ci with scripts disabled (Vitest 5.1.2 engine warning), one stock worker, file parallelism and filesystem module cache disabled. Runtime, dependency installation and locks rechecked. No browser, build, replay suite, physical key event or pixel claim here.
