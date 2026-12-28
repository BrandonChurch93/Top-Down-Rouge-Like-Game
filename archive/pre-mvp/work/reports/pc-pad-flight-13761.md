# PC 150% Xbox pick: grant and submitted picture

On 3222d457783495a40f46f15c8c4177f73c93eb40 the right weapon was granted once on each hand, but neither hand submitted the bright travelling item. The same sealed test passed after the presentation change, including the stationary Reduce Motion alternative.

## Route and boundary

`tests/app/pc-pad-flight-13761.test.ts` (18,335 bytes, Git 5e751c42c410d41aa0f2837277c5eab4736676db, SHA256 5ee2c2de856bffd275d87d0b9aa47a8b1daced5dd299928368a5cec5beaef718) runs the clock-driven app at 960×540, DPR 1, fine pointer, no touch, 150% text. The Gamepad API supplies a connected standard Xbox Wireless Controller in slot 0 with four neutral axes and 17 buttons. The app polls it, owns the input, moves focus, handles lift and advances the earned ride. No keyboard or pointer events stood in for buttons. The test substitutes the platform, graphics/scene and asset boundaries and records composed pages at renderer submission. It does not prove hardware, GPU pixels, browser behaviour or disk persistence.

A starts the ride. On hand one, Right then neutral reaches Blight Curse at card:1; on hand two Thunder Bell is card:0. Each pick uses A down, held, then neutral. Nothing is granted on hold. At all 24 choice steps the clock, gate, picks, equipment, charges and lesson credits stay put. The following HUD advances both clocks once and records exactly one new pick at the frozen gate, one rank-one weapon, no relic and a filled destination pip. Both pre- and post-change runs passed those checks.

## Red and green

Before the change, 32/32 full-motion C8–23 submissions lacked the second picture despite the motion state. All 48 calm choice frames lacked the receiving stroke. Three lit cards showed six New labels, keyboard caps remained, and neither expected lesson was credited. Both cases reached both HUDs before failing their accumulated presentation assertions.

After the change the source stays fixed. Full motion shows no second picture on C0–7; each C8–23 rectangle follows smoothstep from the held art to the next HUD art, with full alpha, no darkening, contain fit, safe bounds and paint order checked. Coordinates below are x, y, width, height in backing pixels.

| Pick | Tick / gate | Held and C8 | C14 copy | C23 and first HUD |
| --- | --- | --- | --- | --- |
| Blight Curse → W2 | 555 / 580 | 341,192.5,52.25,50 | 239.272,147.972,44.418,42.96 | 52,66,30,30 |
| Thunder Bell → W3 | 1331 / 1379 | 33.75,192.5,52.25,50 | 53.902,147.972,44.418,42.96 | 91,66,30,30 |

Reduce Motion instead fades the source in place with no travelling copy and a stationary gold destination stroke for all 24 steps per pick. Both modes keep the twelve slots in their HUD positions from rest, one New per lit face, and X/LB/Y/RB in the tool controls with round/bumper glyphs. The first-card lesson and then the tools lesson appear at rest and are credited in order by the existing UI and in-memory account on handoff.

## Scope and controls

The live handPortico call in `src/app/game.ts` passes the existing Xbox owner's eligibility. An empty waiting-source set is expected before a press and after lift removes it; the source check excludes competing holds, not proof of the previous input. Ownership separately requires a live solo Xbox sample, controller device and Xbox prompts. Loss, mixed contacts, keyboard ownership, hidden or stale surfaces and a competing porch block this route. This is a current-device test, not historical provenance.

`src/app/hand-portico.ts` restricts the reading to the half-scale full block and fresh eligible hands, reuses the existing caption proof and checks the native HUD rack. `src/ui/binders/g2/hand-guild.ts` fits legends on detached hosts. `src/ui/binders/g2/hand-arcade-wide.ts` shares the existing departure computation, including pulse compensation. No input handler, hit region, grant, timing, simulation, save format or snapshot was changed.

Adjacent controls cover held and wrong-face buttons, concurrent quick/confirm, idle and dead-zone input, loss with keys and attached-device rows. The integrated set covers keyboard, pointer and touch paths. The new cases do not switch devices, remap controls or connect a second pad mid-flight. Exclusion of those situations is by code inspection, not direct exercise of every transition.

## Checks

An incomplete test draft failed type checking (exit 1, 34,568 ms, stdout SHA256 caf5adec206dc7f00408a9be4e449a19eca03390c4a9871d029155bb1892c074: unused declarations, missing caps/rings and implicit parameters). No ride was run on that draft. After test-only completion and production verification, the sealed pre-change type check passed in 34,602 ms. Post-change type check passed in 34,855 ms. Both successful type checks had empty streams. Plan checks returned the same 336-byte output, SHA256 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725.

Stock Vitest, separate single-worker runs without file parallelism or filesystem module cache, Node 20.20.2. The red run had assertion diagnostics only. All passing runs had empty stderr; all four runs had zero pending, todo, as-marked or snapshot updates. No retries.

| Group | Files | Passed / total | Exit | ms | Native JSON SHA256 |
| --- | ---: | ---: | ---: | ---: | --- |
| Untouched production | 1 | 0/2 | 1 | 15933 | e76d28fbf4d3b0fd3d221dd914f874c7e80141be43e0b91854b947a87acffb76 |
| Same sealed test after fix | 1 | 2/2 | 0 | 16202 | ab57f44d89c36f36a1c3fbbd38a1caed99f5399fbab5495b1d3af32c40c5716e |
| Related | 4 | 25/25 | 0 | 12160 | 9998adb8f5b1a4cdf7f3f240aa2ccd07014c07aa73a7a85594a22ec9611810aa |
| Integrated 13720 | 23 | 64/64 | 0 | 286524 | eda9993e5ba41e81066dc8ab56b0f41173475ed6f49f575260232ad45d3ea08b |

Related files, disjoint from the integrated group:

- `tests/app/quick-pad-lift.test.ts` (15)
- `tests/app/controller-used.test.ts` (3)
- `tests/app/controller-lost-live-keys-11946.test.ts` (5)
- `tests/app/controller-rows-by-attached.test.ts` (2)
