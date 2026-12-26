# Text 150%: keep the second keyboard pick still under Reduce Motion

Tested on the isolated 13373 checkout (5af265d38b833e5d2cac055858ef5f028f544491) with the five 13377 files and the exact 13425 Portico prerequisite. The latter changes the 13377 Portico blob 2bf5a2755f5ced13886869f645d6a1688b595b30 to 2ed24b5f944585f79b4a0269e69da6af54f84c50. This is not a test of a subsequent integration tree.

## Decision

The default-size fix alone did not admit the 150% return. Even after permitting the calm choice stroke, the large-hand guard still expected normal flashing. In src/app/core.ts, flashingWord() presents stored On as Reduced while Reduce Motion is active. Portico now checks that specific pairing on the calm second-hand transition only. Stored Reduced and Off are outside this repair and were not tested as equivalent. No setting is written. Full motion retains its existing effective-flash check.

The same pure keyboard, single operation, full 960 × 540 DPR 1, unqueued, no-loan, distinct new rank-one weapon checks still apply. The first-card lesson must already be credited and tools must be due. Rest, focus, controls, lesson submission, clocks and grants retain their owners. Arcade checks the live calm shares for uniform light, no travel or pulse, and a destination cue only on choice. It reuses Guild's measured layer and the existing native slot cue even after the faces disappear. No Guild edit, new animation, substituted frame or hard-coded item or slot.

## Earned evidence

The unchanged tests/app/pc-return-large-calm-13420.test.ts (18,920 bytes, SHA256 a1e25f43531c94de230103567f4e3720f8b925c291fae18a2cc41c89df0df871) earned both hands without movement. On the prerequisite and the first candidate, H2 had six New labels at E6–23 and C0–8, a height jump from 131 to 312.25 on release, and no receiving stroke in 24 choices. The original, prerequisite and first-candidate RED traces were identical (211,980 bytes, SHA256 d26857e77ede849b5507a8a73f21729d495a58b07e4d7f65c9528e4952764682).

With the corrected flash guard, E6–14 fades in on the same 131 px faces as rest. H2 has three rim labels, no inner duplicates, and a separate named detail rank while held. The Bell face stays at (24, 178.682902, 297.25, 131), art at (33.75, 201.082902, 52.25, 50). C0–8 fades in place from full light to 1/9; C9–23 has no face or travelling icon. A single opaque gold stroke, width 1.5 px, marks the actual empty 36 × 36 combat plate for all 24 steps: W2 at (49, 63), W3 at (88, 63). On return each stroke is gone and the 30 × 30 icon is inset by 3 px.

All 104 observations matched the prerequisite for clock, gate, prior equipment, both six-slot rows, tool IDs and instructions. H1 and both hands' preceding HUD, rest, held and following HUD samples matched in full. Only the first-card instruction appeared at H1 rest and held, only tools at H2 rest and held. Each was credited on close. Digit2 at gate 577 granted Blight Curse once; Digit1 at 1375 granted Thunder Bell once. Following HUD (clock, gate): (556, 578), (1332, 1376). Calm GREEN trace: 216,285 bytes, SHA256 304405a06cb13ab77a3fa1fcb619aaada684c082c7663c322236ab415ba51934. The full-motion 152-observation trace was byte-identical to 13377 (301,325 bytes, SHA256 6504cb5af2de50109217286bffb59c70df3eb1f94d3a3310fd18007b75f2ca57).

## Native verification

Plan check and TypeScript 7.0.2 no-emit single-threaded passed before each version. Stock Vitest used one worker, no file parallelism or filesystem module cache. Each group ran once per listed version. JSON results:

| Version and group | Result | Bytes | SHA256 |
| --- | --- | ---: | --- |
| 13425 prerequisite, calm | 1 failed | 1315 | a15288b95b6ab349ffadc0d64c40006a9e68faae15a21919b833a3be3d5c2c01 |
| Initial guard, calm | 1 failed | 1314 | 3a65ece402b6f3f8ba00d14e6f4b42b9059ec036c0803baec8c7fdba19b12651 |
| Corrected, calm 13420 | 1 passed | 992 | 0e15c7fcd7ee976f3235f884aed7b8efb5080a12c7e9cc41cae6c0928d1a33a1 |
| Corrected, full motion 13355 | 1 passed | 989 | bff4014aa95128688a997f44fec3da39f39d493791246173aa60ab671fa1c140 |
| Corrected, ten prior PC files | 54 passed | 14578 | e34cd84e2b16c524b2fc6936f48d4cc9498d6c12925e12e69b9e1689aac9e544 |
| Corrected, hand-guild-stage | 6 passed | 2662 | ec61339be19af73f880d7414c004aaf644e1222256de17e8ce5ddfc113961ac9 |
| Corrected, hand-wide-earned-detail | 83 passed | 26239 | bedf560bd9b1c5e638bbde720748ae48c989a93c36f97cc1673eb0ae52b2858b |

All as-marked lists were empty (21 bytes, SHA256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1). No skips, todos or timeouts. These are submitted app pages and layout controls, not browser pixels, physical-device measurements, a full suite or a cap and word clearance claim.
