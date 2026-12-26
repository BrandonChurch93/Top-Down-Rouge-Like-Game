# First paid replacement: choosing Iron Bulwark

Base 618d1f9a827e677c32076e6854fa676fc90d5b9d. The game already equipped the weapon correctly. On release it lost the submitted replacement layout, both lessons and the flight to the HUD.

## Reproduce

Run tests/app/tablet-paid-choice-10783.test.ts. This drives real app listeners, simulation, layout and submissions with memory saves, synthetic window/clock and stubbed paint, renderer and world presentation. It measures compositions, not pixels or device performance.

- Seed 20261202, Ride, 1024 × 768 CSS, scale 1, touch, iPad 125%, normal motion, flashing on, pick mode. First earned hand at simulation tick 621, gate 642; one Reroll, Greatsword rank 1, no choice or lesson credit.
- Pointer 2 down on Reroll at gate 649, up at 650. Only reroll@650 spends the charge. Swap then settle, hand 1 op 2, inputFrom 671, rest 672: Iron Bulwark, Longbow, Spiked Flail. Reroll disabled.
- At gate 683 pointer 3 taps Bulwark (position 0). Second route first cancels pointer 4 on that card at 675, checks no pick, spend, flight or credit, then submits a frame between pointer 3 down and up (release 684).

## Submitted results

Both routes failed before the production change. The opening-deal selection record and choice route excluded op 2. The ordinary fallback showed six New labels at steps 0–8, then two at 9–23. Both lessons vanished. Tool centers jumped to x 386/470/554/638. The card icon shifted from (37,347) to (38,342.5); no flying icon arrived before combat.

The paid branch in hand-filigree is separate from op 1. In hand-terrace a fresh down must hit the latest visible protected paid rest. In hand-tracery the actual paid swap, ride, replacement array, state stamp, selection and destination must agree. A held read may preserve that contact's geometry; it does not grant another selection. No change to simulation, layout rules, data or the choice clock.

- On both fixed routes, step 0 matches the submitted rest. One New straddles each visible rim: three through 8, one from 9. Tools keep x 76.5/160.5/863.5/947.5 until gone at 9. Both lessons retain their panels and lines through 23.
- Steps 8–23 add a smoothstep flight from (37,347,88,84) to (62,108,36,36), the second weapon slot's combat icon. Minimum separating-axis gaps: 6 CSS px to visible text rectangles, 184 to lesson plates.
- Through 23 the clock stays at 621 and the release gate, with no pick recorded, credit, extra charge spent or equipment change. At 622/684 or 622/685 the first live HUD has one pick at the release gate, one card counted, both lesson credits, Greatsword unchanged and Bulwark rank 1. The arriving icon matches the HUD.

## Checks

Stock Vitest, one worker, no file parallelism, fsModuleCache=false, default/JSON/as-marked. Same test SHA256 74d20ec2848e267e648692f049215169abd846a77c9e2fa8bd7525640354a975 throughout. JSON SHA256:

- RED 2 failed, exit 1: e782ef2f86d3d83291e28d1e5dfef1c470c6e7e1e97ae8cf3b6de9b1fbc98b08
- GREEN 2 passed, exit 0: 921293dd21d10bff2f97c27eefb827a89541d4390b0d39f6703e1346ce385c38
- Controls 35 passed, exit 0: ba63a7331d7dc9f76dc4bd5777978154a077535dca36d87a233fd85a5b6ffcd6 (tablet-paid-reroll-10693, tablet-choice-10698, tablet-locked-entry-10643, tablet-entry-10345, hand-tablet-earned-tools).

No as-marked exceptions. Plan-values check passed. TYPE deferred to independent verification to preserve memory reserve; no local type verdict. These checks do not cover every alternate deal, input or tampered page.
