# Sideways phone: choosing with the steering thumb still down

On trial 34fa042dc4be7d4768dabfda72448a49eb9ffd36 the first earned deal was correct and the award was correct. The picture between them changed layouts. Releasing both thumbs instead of just the aiming thumb after the same ride eliminated the jump.

## Reproduction

The test drives createAppGame with an empty memory save, the ordinary Title Ride control, public display settings and touch pointer events. The window and backing are 852×393, DPR 1, 125% text. The app chose seed 20261202. At T517 press (183,312), move at T518 to (167,312); at T520 press (649,310), move at T521 to (728,310). The rider steers (−221,0) left while the sword faces right. At G=T537 the live cut and first offer coincide: Lance, Blight, Troll’s Heart; Lance already open.

Keep both down for 60 frames. The visible cards center at (214,426,638) along y=220.75 with three New marks, FIRST_CARD and CARD_TOOLS. Lift only aim at G570, wait four frames, then press the enabled Lance with a fresh secondary contact at (214,221). Lift after one frame at G575. Neither the aim lift nor the new down spends anything. Reduced motion reaches the same tap lift at G599.

## What changed

The fitted submission check rejected a steering contact twice: tabletThumbs includes rides(), which reads the same pointer the separate stick guard required to be null. No fitted rest reached portraitDeparture. The ordinary choice then used its own list and gear positions.

The display path in src/app/game.ts now remembers the rider and offer of a visible two-thumb first entrance at 125% sideways. Aim must be gone. A resting selection must be a different pending tap on the open enabled card; with no tap, only the rider may remain. The existing non-thumb veto is shared, not removed from tablet commands. The original release, native geometry, hand identity, lesson, card, surface and destination checks still decide eligibility. No change to hand-portrait-choice.ts, input ownership, timing, aim or combat.

## Submitted frames and controls

- Before: C0–23 stacked rows and detail (397,82,228,287), gear on y=12. Full motion had six New marks through C8 then two. The traveler appeared C8–22 only, ending 89.39 px from the next HUD center. Reduced motion marked the wrong slot at (121.5,12), size 36.
- After: both keep the 6+6 rack at y=59/91 and the original sword. Full motion shows three New marks then one; the bright copy runs C8–23 from (128,148,52,52) to (48,61,24,24), zero gap. Reduced motion fades in place with no traveler and a stationary W2 ring at (46,59,28,28) throughout.
- C0–23 hold T537, no pick, no tool spend and neither lesson credited. First HUD G576 (calm G600), T538: one position-0 pick at the lift gate, Lance rank 1 in W2, one pip, both lessons credited. Old right cut survives; no stale aim, Lance initially left. Fresh right aim turns Lance at T540 (live T544), sword T546/553. Aim lifts T554, committed cut stays right; subsequent sword T595/603 and Lance T628/634 face left. Steering persists through T640.
- Mixed control: after the same rest, a mouse move to (830,200) immediately before the fresh touch prevents the carry for all 24 steps. The ordinary rail and duplicated labels remain on this excluded route; its single award still seats in W2. This is a routing check, not approval of that layout.

## Verification and limits

Each pass ran plan-values --check and full TypeScript --noEmit --singleThreaded cleanly, then one stock single-worker Vitest invocation. The identical three-case sideways-thumbs-13700 test plus unchanged landscape-fit-13594 (20) and landscape-wide-13561 (4) went from 25/27 (only held and held calm failed) to 27/27. The separate additive mixed check ran only sideways-thumbs-13700, 4/4. No skips, todo, marked cases or timeouts.

These are submitted composition records at the renderer boundary with graphics, assets and browser services substituted. They are not pixel, physical hardware, trusted-event or real-time measurements. The new held route covers the first open Lance, not other hands, sizes, choices or devices.
