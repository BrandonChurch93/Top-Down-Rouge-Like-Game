# PC opening badges and large-text lessons

The keyboard deal at 992×558 now shows one New per lit fresh card during the rise and at rest. At Text 150, the first instruction appears beside the title on hand 1 and the tools instruction beside the tools on hand 2.

## Before and after

On unchanged trial 11870, live keyboard play at 992×558, DPR 1, normal motion, seed 20261202 showed six New labels on three cards late in the rise at Text 125 and 150. Both settled to three. Neither instruction appeared on the first hand at 150. The earlier 11780 entrance regression recorded eight failures and four passes in 11862. The integration runs below were not repeat baseline runs.

On the joined code, the submitted-frame test at those sizes counted 0 labels on steps 0–23, 1 on 24–28, 2 on 29–33 and 3 on 34–47, then 3 on both resting frames. The first deal offered Knight's Lance, Blight Curse and Troll's Heart. Holding Digit1 granted nothing. On release, all 24 choice frames kept the grant pending. The separate Lance was clear at full opacity on steps 8–23, near weapon slot 2 on 22 and in the next HUD's exact 31×31 box on 23. One rank-1 Lance was awarded.

At Text 150 and seed 20261215, Digit2 held the first instruction on hand 1 and the tools instruction on hand 2. Each release gave one pick and 24 choice frames. Only the first instruction was saved at the first close; both were saved at the second. The plates kept full 23.25 px type and both studs without moving the controls.

## Integration boundary

11926 adds an entrance-only badge pass after the ordinary presenter and a rest-only lesson fallback for mixed weapon and relic deals at Text 150. The first projection keeps priority. The second hand bypasses that projection. Neither change creates an input or credit owner. The existing departure, mouse priority and visible-submission checks remain in place.

11943 combines those seven paths with 11916's four-line spent-lift change and two controller tests on the same 11870 base. Removing either set of game.ts insertions reproduced the other file byte for byte.

## Checks

Node 20.20.2, plan-values check and full single-threaded TypeScript no-emit passed on each assembly. Serial Vitest 5.1.2 results below use test names relative to tests/, omitting .test.ts.

- app/pc-opening-badges-11862: 12; app/pc-large-first-lesson-11846: 1; ui/pc-large-lesson-bays-11858: 7.
- app/pc-first-labels-11835: 3; ui/pc-first-wave-11636: 4; ui/pc-first-fit-11571: 22.
- ui/pc-first-gear-9680: 4; ui/pc-live-new-9681: 5; app/hand-wide-earned-detail: 83.
- ui/hand-credit-stage: 32; ui/pc-first-pick-11694: 6; app/lost-release-live-11812: 6; app/controller-lost-early-11843: 2.
- Joined only: app/controller-lost-click-11901: 4; app/controller-lost-lift-11916: 7.

11926 passed 187 distinct assertions in 13 files. The join passed those same 187 plus 11, or 198 in 15 files. No skips, todo, marked exceptions or retries. These are targeted composition and submission checks, not a browser retest or release gate.

## Follow-up

At 961×540 Text 125, the last rise frame showed three New labels but both resting frames showed six, one rim and one inner label per card. The 962×540 Text 125 and 960×542 Text 150 gutter controls retained their ordinary double labels. The adjacent-size work in 11944 is independent and not included here.
