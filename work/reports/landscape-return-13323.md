# Second sideways Level Up: the submitted deal leaves intact

On trial/phase2-13282 at 3cb96e2059c8cdbeb0c1d33c3eaf37b14730f57e, a touch pick already awarded the right weapon. The drawing lost the second deal: the post-render check admitted the first sideways owner, not the ordinary second owner, and the departure renderer rejected returning sideways hands.

## Change

The visible-page check in src/app/game.ts also admits hand 2, operation 1 at sideways Text 100. The same rendered, visible pointer rest supplies the picture; choice frames keep it rather than replacing it. The input owner's transeptDeal rule is unchanged.

In src/app/hand-portrait-choice.ts the existing single-return checks now use the actual phone orientation. A sideways return needs First Card already seen and only Card Tools on the uncredited rest. Choice must carry the real second lesson with just Card Tools. The existing projector strips the lesson, limits the rejecting cards' fall against the tools, and derives the flight from the chosen picture and vacant HUD home. No new layout constants, lesson grants, input decisions, simulation changes or timing changes.

## Evidence

The original tests/app/landscape-return-pick-13243.test.ts (17,797 bytes, Git 0f99e115045dd90d01c8824dfe1badee12c9ffb2) ran unchanged before and after. Before, only the final assertion at 324:18 failed, with 20 fault groups including the rack, readings, heading, labels, route and landing. After, the fault set was empty.

At 852 × 393, scale 1, touch, Text 100, the first pick earned Lance. The second deal offered Censer, Iron Bulwark and Longbow at level 3. Its submitted rest showed one tools plate. Press left the build and inputs unchanged. Release held gate 1134 and tick 1067 through choice steps 0–23. All twelve slots remained above the dim, readings underneath, lessons retired, one New per visible face. Three faces remained through step 8; only the chosen face stood from 9. Heading, plate and pill faded together, absent from step 12.

The bright Censer traveled from [183,148.5,62,62] at 8 through [79.338,62.115,24.484,24.484] at 22 (rounded) to [78,61,24,24] at 23. The first combat frame matched that seat inside the third slot [76,59,28,28], with one new pick and one rank-one Censer. These are app render submissions with test rendering boundaries, not browser pixels or physical device evidence.

## Checks

Both plan checks matched the 336-byte baseline and both single-threaded TypeScript 7.0.2 checks exited 0 with empty streams. Node 20.20.2, Vitest 5.1.2, one worker, no file parallelism. File and test names matched the predictions; no expected failures, skips or todos.

| Stock run | Files | Passed/total | Exit | Seconds | Native JSON SHA256 |
|---|---:|---:|---:|---:|---|
| Original | 1 | 0/1 | 1 | 11.669 | b4418b0432ca485b9a9d63e8e43e9a1ec6dc578c10268b7a940d986e4c1cb343 |
| Repaired | 1 | 1/1 | 0 | 11.598 | f8c2140b6d4b20dd0330464bc8de74147bd80be48dcb09212803789fa6086c95 |
| A: landscape pick/fall, portrait return departure/gear/lesson and long press | 6 | 7/7 | 0 | 37.522 | af1293c58e27b0c52f1402d4c9678d14bcb048f1f4d4c97ea5da252a20ce55fb |
| B: New exit, sideways large and geometry, transept key/pair/route and choice panel | 7 | 32/32 | 0 | 33.460 | fbc378a9477bd61b086962258dbba567d806cd8e0f8230e6cdc2fe010c02788d |

The patched selection passed 40/40 across 14 files. This is targeted regression coverage, not a full suite or a visual sign-off.
