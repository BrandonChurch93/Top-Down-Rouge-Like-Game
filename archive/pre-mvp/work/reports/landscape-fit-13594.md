# Earned sideways departure · Y13594

The fitted hand now departs from its submitted columns instead of switching to the list and pane at the decision. This is a private render-boundary result for real earned, first-operation touch offers at 852×393, DPR 1, zero insets, 125% and 150%, normal and Reduce Motion. It is not browser, GPU, pixel or look approval.

## Scope

- Baseline: T13522 `2cb94fd4f5577db65bed3489464135bb6e6b8254` plus all four Y13561 pins. The earlier test and report remain unchanged.
- `src/app/game.ts`: only showScreen submission and its current check, T13522 lines 2302–08 and 2375. Oppose mixed input; keep a submitted in-range open card, not a press, input seal or grant. No mouse handling or entrance edit.
- `src/app/hand-portrait-choice.ts`: check the one-open deal, card identities, previous weapons, twelve homes, empty destination, presented lessons and credit. Carry the chosen offer art, not the partner, through the existing boundHandFrame and arcadePickCue. The hand opening, clock, choice shares, input actions, equipment and award code did not change.
- At 125%, the first hand shows both keys and the second has both spent. Remove the spent hint with its shade. At 150%, only first-card appears initially; tools appears on the second hand. The first-hand due record includes both keys in either case, not a grant for both.
- H1: Lance, Blight or Heart; only Lance continues to H2: Censer, Bulwark or Bow. No hybrid, loan, replacement or rank-up coverage. No new eligibility for 100%/null-open, DPR 3, keyboard, mouse, mixed devices, inspection or tool modes. Those exclusions are by guard review, not a new negative test matrix. Five existing 100% controls were run.

## Red to green

`tests/app/landscape-fit-13594.test.ts` launches createAppGame with fresh in-memory saves, actual simulation and touch releases. Rendering, scene and world boot boundaries are substituted. Only the page handed to render is sampled. Five short routes per size and motion setting give 20 cases, 32 choices and 768 choice frames each side. Opening another card changes no inventory or replay input. The next lift starts C0; the choice holds both clocks, charges, credit and inventory through C23. The next combat frame has one recorded pick, one award and the occupied destination. All 32 logged rest and all 32 first-HUD records match PRE exactly.

PRE: 31/32 choices changed rack on every step. Only the 150% normal H2 Bow held. Both 125% hands showed six New at C0; 150% H1 changed column geometry even with three New. Example last-visible-copy distances to HUD: 125% Lance 89.388, Bow 100.363, Heart 342.527; 150% Lance 89.442, Censer 101.505, Heart 342.534.

POST: no extra rims or New, stable previous gear, all twelve homes above dim, no lesson plate, heading/backing/pill and counts tied to their own fades. Normal has the original art plus an opaque copy C8–23. C8 starts exactly at the source. C23 and HUD match in position and size: W2 [48,61,24,24], W3 [78,61,24,24], R1 [18,93,24,24], centers (60,73), (90,73), (30,105). Calm has one stationary gold ring and no flight on all 384 frames; cards fade in place.

## Motion review

The overhang is measured from the selected row, not inferred from item or style. Both open 150% H1 kind and name use small_gold. The kind above the well can obstruct a rising cue; H2 puts art left of type. Rounded turns with eased travel clear visible text, badges, partner pictures and occupied slots. A throw from the left lines up below the rack. No added frames or sampled offsets.

| Size | Offer | Min gap | Peak center step | Peak / direct mean | Peak side change |
| --- | --- | ---: | ---: | ---: | ---: |
| 125 | Lance | 4 | 11.845 | 1.288 | 2.796 |
| 125 | Blight | 4 | 24.735 | 1.151 | 2.796 |
| 125 | Heart | 6 | 55.151 | 1.498 | 2.796 |
| 125 | Censer | 4 | 11.604 | 1.498 | 2.796 |
| 125 | Bulwark | 4 | 29.212 | 1.498 | 2.796 |
| 125 | Bow | 4 | 37.975 | 1.145 | 2.796 |
| 150 | Lance | 2.870 | 14.301 | 1.428 | 15.400 |
| 150 | Blight | 4 | 24.898 | 1.179 | 3.794 |
| 150 | Heart | 4.5 | 45.175 | 1.146 | 3.794 |
| 150 | Censer | 4 | 9.707 | 1.190 | 3.398 |
| 150 | Bulwark | 4 | 26.899 | 1.498 | 2.796 |
| 150 | Bow | 4 | 39.951 | 1.144 | 2.796 |

Points at unit density. Gap is the largest separating axis per obstacle, minimized across visible obstacles and submitted copy samples. Direct mean is endpoint distance divided by 15. First and last strides are at most 0.381 times that mean. Before C8 the source stays fixed; launch and C23-to-HUD center/side changes are zero.

Only 150% Lance goes below 24. Safe edge x16 and Weapon x35 leave 17 points after required type clearance. The moving copy reaches x17; minimum observed clearance 2.870 at C15. Widths C8–23: 62, 60.744, 48.995, 33.595, 18.197, 15, 15, 15, 16.138, 18.537, 20.936, 23.335, 24, 24, 24, 24. First/last stride 3.814. The largest contraction is 15.400 in one step; this is specifically a visual review point, not a claim of aesthetic approval.

## Checks

Fresh unlinked private copy. Initial combined seal `0a395752d570e4a96640f73ab5b13d88c4b3c109f36ba556a07a4c8e166499b2`. Copied inode/stat exception: raw diff listed panel.crest.png, seal.png and seal.star.wax.png; each disk blob equals HEAD. No index refresh. Optional locks disabled; porcelain, full selected bytes, modes, IDs, dependency/runtime seals and unchanged retained/copied index SHA-256 `9f4ad0fed13815a715d100cf36209c5572ae0c9517bf7565843724d4ec6c210c` checked. No increase in sampled high/max/OOM counters. All heavy admissions above 8192 MiB effective RAM and 16384 MiB free disk.

Plan check and single-threaded no-emit TYPE passed on each side (55/52 ms, 31153/30627 ms). One stock group each side, seven landscape files: fit-13594, wide-13561, bow-13459, shield-13419, pick-13151, return-pick-13243, ink-13367. Same 29 unique tests; PRE 9 pass, all 20 new cases red (77217 ms); POST 29 pass (77703 ms). No pending, todo, marked or skipped cases. No pristine suite.

- PRE native JSON SHA-256: `ee7730b62c8ff91d653fab2e37d08f3ced6b4c109ed3c88752997a3082ba68bc`.
- POST native JSON SHA-256: `36c25873818e8263051e399d808b2ed10e577ee7ca22724ef77812ee69cf1739`.
