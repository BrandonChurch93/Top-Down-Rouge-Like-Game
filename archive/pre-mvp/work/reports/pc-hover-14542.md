# Y14542 · PC Level Up mouse preview

The first hand kept showing Lance with a keyboard ring while the free mouse crossed Blight and Heart. The old move path recorded the point and reported mouse rest, but tellHandFocus always used focus.peek until a press changed lastDevice. This also explains why a later, mouse-owned hand could already follow the cursor. The keyboard's landing is correct; it is the strip and the ring that need a different presentation.

## Scope

Only src/app/game.ts changes at runtime. A changed, primary, unmodified, buttons-up mouse move on a submitted, unlocked computer pick rest can borrow the strip, including help from a disabled tool. The next focus telling uses the existing topmost visible hit. The ring is omitted while previewing, without moving the focus, changing the followed control, or issuing an intent. A gap, exit or new key returns the reading to the keyboard. Enter still lands on the keyboard's card. A press takes the normal pointer path.

The admission checks the submitted deal, ordinary live surface, pointer and command exclusions, and existing silent-pad exception. The reading rechecks the same hand, operation, layout, text size, turns and target. Duplicate points cannot start it. Entrance, held moves, stale fits, mixed contact, active controller, prompts and interruptions are not sources of a new preview. No change to device arbitration, aim, input delay, bindings, grant, replay, art or tuning. Existing pointer-owned hands retain their own behavior after a press, including cancellation.

## Evidence

Physical T5768 checkout of 9d4eb29f6f251ed5f1da9197b41df14830aa5a68, tree 6b73f0f94ee91b08b4ce11be77aed82163cc6c2a. The pre-edit check covered all 54 named refs, 99 integrated and four final pins, 59 and three respectively on disk, 16,636 selected files and 355,771,454 bytes. Node 20.20.2, npm 10.8.2, offline after install. The commands use the packet's single-worker Vitest invocation with default, JSON and as-marked reporters, no file parallelism, no filesystem module cache, no name filters and no retries.

Red commit 79b47ac58f0e63e404b3f7b81c1e6075f0fdada2 adds only tests/app/pc-hover-14542.test.ts. Its 12,101 bytes (SHA256 c1efb50e552da82b0973861031ed6fa512aee31b65e40a7c6ecb427416cac1fc) were unchanged for green. Ten failures were assertions: the keyboard ring and card 0 remained rather than the requested reading, including on the spent reroll. The active-pad control passed. After the fix the same eleven cases passed.

The fixture earns H1 at 960 × 540 CSS, DPR 2. At 125% it covers full and reduced motion with no pad and a simulated idle standard Xbox. It checks submitted text (named card and New in the strip, one New and name per face), unchanged card bounds and hits, the 2-gap-3-gap-2 sweep, leave, tool help, no clock advance or replay pick from preview, and a single Blight grant after all 24 choice steps. Additional routes cover entry, stationary and held samples, active pad, spent tool, cancellation, and keyboard retake followed by Enter at 100%, 125% and 150%. The latter checks an independent saved landing while another card is previewed.

These are game-loop and submitted composition checks with renderer, art and scene boundaries substituted, not browser pixels, physical devices or a claim about every scale or hand. Window leave is dispatched in the new test; the existing document-element leave path also retires the preview. The 100% and 150% checks cover focus, ring, geometry, choice and grant, not the complete 125% text matrix. Reflow, controller loss and prompt rejection rely on the guards and neighboring coverage, not a separate browser walk. Earlier Y14527 evidence remains separate.

## Command receipts

Elapsed times are wall seconds. SHA256 values identify the unedited local logs; empty streams have SHA256 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855. The empty as-marked file has SHA256 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1.

- Red: exit 1, 23.666 s. JSON 1bfd6be4e95340f48693da9e40c61808e7e11fb83d119c6ed62c824f47696058; stdout 27dae09a306aa5cb5e494b8d31b330825ab65aa23127415f281dbbda6004b7b6; stderr 49654bdb6be4ed798f7cceb2554651b53fec5f43f15fa90404dd8e620f611c28.
- Plan values --check: exit 0, 0.098 s, 336 bytes stdout 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725, empty stderr. TypeScript --noEmit --singleThreaded: exit 0, 32.774 s, both streams empty.
- Green: exit 0, 25.298 s. JSON 8aa299d0e7295a0b6e57e4a4010a3857f7fc27157401bc7b76dfa9b62a857894; stdout 3a6cb2fcf8ae36bff69b6b291686af24c4965ec005f0087d3c653ceec8eef7c3; empty stderr.
- PC neighbors: exit 0, 213.064 s. All 45 passed: pc-repeat-entry-14442 (4), pc-125-mouse-13704 (6), pc-demand-13857 (1), pc-idle-pad-repeat-14330 (14), pc-mixed-13829 (20). JSON db497b3842f5587d0ac99799ad1d2ad696d1854f4fedda82d5a2253fd61e7b5b; stdout b716e4059d5e130bc7f825170f425094d1f885f5781e0bada6aafec8efe42aa7; empty stderr.
- Key and focus neighbors: exit 0, 84.527 s. All 76 passed: key-repeat-13760 (12), face-card-release-13584 (6), hand-focus (5), turn-keeps-hand-focus (53). JSON e0cf6ea66abc7d789b413d23324d271e0b80ccf1bd249de71768130c701f3936; stdout 3d0990f11591948db1f100384e9c9326a2fde7e4b037e84f54aefeba6f596b6b; empty stderr.

All four Vitest runs had zero marked, skipped or todo cases, no timeouts and the expected native membership. After the fix 132/132 passed across 10 files. The independent 13704 traces also show that the 125% and 150% free mouse changed the reading to card 1 with the keyboard still on card 0, while the KeyA-held controls retained card 0. The tested game.ts is 320,078 bytes, SHA256 7d17471383e0d9d880dde755bb6a267863d8f5e2bdf1704457878ef0ece95b06, blob b678ae776fe57bc29d8fc90e21faf9246bb28a36.
