# Y14040 — Compact PC mouse picks

MEASURED at the submitted display-list boundary: a valid first mouse lift now carries one bright copy from the held picture into the actual next HUD slot. On the original trial all eight full-motion rides missed that copy for every draw from C8 through C23. The four calm rides had no slot light. Four independent cancellations already passed. The same 16 cases pass after the change, and all 70 focused cases pass together.

## Scope and cause

Base: `trial/phase2-13950` at `40545f4e4ddb974fc2fa44befb46d013f26d87a0`, tree `4208d19c966b605bd7b6f53fd8079b1b96b25f79`. Red test `7fa92493`, product `d23309c4`, expectation migration `7d9643a2`. Authority: `kit/addenda/037-level-up-is-a-moment.md`, rules 6, 10, 12 and 14.

The ordinary mouse launch required the half-size DPR1 block, excluded the second 125% hand and required full motion. A pointer returning after an outside click could also miss the launch gate. Compact rows are a projection, not evidence of a fitted mouse landing. A keys lesson does not prove a key lift.

- `src/app/hand-mouse-flight.ts` recognizes the existing dense PC125 block and validates the single enabled submitted hit, drawn bounds, identity, bright portrait, held origin and live hand. The compact projection keeps its own rows. It appends the existing generated HUD cue only after checking the same item and source geometry, twelve slots and no prior cue. No item IDs, test coordinates or animation durations enter the fix.
- `src/app/game.ts` permits that same mouse path after a miss. The matching release must pass the normal hit, hand and submission gates, and the dense receipt is discarded if the action does not return input. A late key retires a pending mouse press but does not erase the committed compact choice. The projection still checks the live layout, hand, cards, gate, focus, contact, visibility and stale state. Other retirements are unchanged. The existing flight depth pass handles the moving copy. No change to aim, device selection, key choice, key lift, simulation, progression or input timing.
- `src/app/hand-portico.ts` prevents a second cue from a late keys reading while the compact mouse owns this picture. The existing lesson and compact row projection remain responsible for captions. Badge layout is separate work.

## Frame sheet

The clock-driven mounted app uses earned hands, keyboard Ride and the default Face route. It observes the last page passed through the renderer submission boundary, not a preview from the binder. Events are synthetic; these are not browser, trusted hardware, WebGL pixel or badge-occlusion results. The title-to-hand path uses no steering; H2 follows Digit2 Blight on H1.

The backing is 1920 × 1080 at both 1280 × 720 CSS / DPR1.5 and 960 × 540 CSS / DPR2. Each hand and density gets fresh inside, outside-then-center, cancel and calm rides. The first press has no prior pointer move. Held geometry is checked for five submits. H1 at DPR1.5 checks (244,467) inside and (244,469) outside; H2 at DPR2 checks (183,327) inside and (183,329) outside. Miss and cancel keep rest, assets, charges and replay unchanged for 32 draws. The miss route then moves to the actual card center and accepts a fresh click.

Backing-pixel rectangles below are x, y, width, height, rounded to three decimals. Both densities and both accepted full-motion routes produced identical traces per hand. C0–C7 have the source only. C8–C22 have a separate alpha-1, undarkened copy along the smoothstep between submitted origin and first occupied HUD art. At C23 the simulated flight is over but the copy is already settled. The rack keeps its original pips and position through C23. Only the following HUD has the new rank-one weapon and one new replay pick.

| Draw | H1 Lance → W2 | H2 Bell → W3 |
| --- | --- | --- |
| C8 | 97.5, 435, 104.5, 100 | 97.5, 387.5, 104.5, 100 |
| C9 | 97.583, 431.14, 103.933, 99.49 | 98.577, 384.245, 103.933, 99.49 |
| C10 | 97.816, 420.276, 102.338, 98.056 | 101.606, 375.085, 102.338, 98.056 |
| C11 | 98.176, 403.488, 99.872, 95.84 | 106.288, 360.928, 99.872, 95.84 |
| C12 | 98.64, 381.852, 96.694, 92.984 | 112.322, 342.683, 96.694, 92.984 |
| C13 | 99.185, 356.444, 92.963, 89.63 | 119.407, 321.259, 92.963, 89.63 |
| C14 | 99.788, 328.344, 88.836, 85.92 | 127.244, 297.564, 88.836, 85.92 |
| C15 | 100.425, 298.628, 84.472, 81.997 | 135.531, 272.506, 84.472, 81.997 |
| C16 | 101.075, 268.372, 80.028, 78.003 | 143.969, 246.994, 80.028, 78.003 |
| C17 | 101.712, 238.656, 75.664, 74.08 | 152.256, 221.936, 75.664, 74.08 |
| C18 | 102.315, 210.556, 71.537, 70.37 | 160.093, 198.241, 71.537, 70.37 |
| C19 | 102.86, 185.148, 67.806, 67.016 | 167.178, 176.817, 67.806, 67.016 |
| C20 | 103.324, 163.512, 64.628, 64.16 | 173.212, 158.572, 64.628, 64.16 |
| C21 | 103.684, 146.724, 62.162, 61.944 | 177.894, 144.415, 62.162, 61.944 |
| C22 | 103.917, 135.86, 60.567, 60.51 | 180.923, 135.255, 60.567, 60.51 |
| C23 | 104, 132, 60, 60 | 182, 132, 60, 60 |
| First HUD | 104, 132, 60, 60 | 182, 132, 60, 60 |

Calm: all 24 draws keep one stationary gold slot outline, without a traveler. The fading source stays at its submitted box while visible. For all twelve accepted rides the red and green traces have identical origins, destinations and original source boxes/alpha. Removing the new traveler reproduces the original source observations. The 12 parsed PC14040 records in run order, serialized as a JSON array, hash to `4450cdd14cfe2976c4ca073bfcb34bdfc1293502cb1f9024b7b6477906dfb59c` before and `9a84f5c3ecb096a08be5bca81eceb8173176e7553214ab10aeea1178c8c3e19b` after. The latter matches both green runs. Slot rings are asserted separately from this art trace.

## Controls and expectation changes

Before editing any existing tests, the fixed app failed 16 of 48 controls: twelve in 13917 (six C8–23 art-count exclusions and six C0–23 slot exclusions), four in 13829 (the pointer versus Shift comparisons called both correct sequences borrowed keyboard cues). All other cases passed. The original 13829 logs show both ordinary pointer and Shift producing exactly one extra copy at C8–23 in motion or one stationary light at C0–23 in calm.

- `tests/app/pc-pick-projection-13917.test.ts` (+5/−5): apply the single bright copy, origin, settled handoff and calm target checks to accepted mouse lifts too. Also require the visible mouse source to stay clear at the original box.
- `tests/app/pc-mixed-13829.test.ts` (+4/−3): apply the existing motion path and calm slot checks to the PC125 pointer and Shift pair. PC150 pointer cases retain their prior frame comparison and award checks. No changes to input sequences, misses, captions, eligibility, key cases, geometry, frame equality or award timing.

The expectation-only binary diff hashes to `4721347f10ef61841e982c1bbfd6d64dd3bc7d99107cab753cf0f88347482980`. The original new-spec red observations alone contradict the migrated copy and slot requirements. A supplemental migration-only native run against the old product is recorded separately below.

## Reproduction and diagnostics

The original T profile had 16,627 selected files, 355,614,768 bytes, index SHA256 `30a6f59d5ffb96eb461eff1def862f688548d8da9c52e3c46af16c891d229f42`. All 80 trial blob IDs, eight final pins and 50 selected pins matched. The working build used the prescribed Node 20.20.2 and npm 10.8.2; the Vitest 5.1.2 engine warning was present. Node seal `0606978498ac76bd3b4e82f475f7914dd1f968d5489b05f25c67ac69c0c1456f`, dependencies 5481 files + 7 links `e8ac061ea1ad27fbc9cd2285a2ab615669753f2f04daca8fcc290a49186af045`.

Each native command used a fresh output directory. Arguments below are paths under `tests/app/` with the `.test.ts` suffix: N = pc-dense-mouse-14040, P = pc-pick-projection-13917, M = pc-mixed-13829, D = pc-125-mouse-13704. Stock commands from the checkout:

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/.bin/vitest run "$@" --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$STAGE/result.json" --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
timeout 180 nice -n 10 "$NODE" tools/plan-values.mjs --check
timeout 440 nice -n 10 "$NODE" node_modules/typescript/bin/tsc --noEmit --singleThreaded
```

Plan check exit 0 in 1 s, stdout 336 bytes `450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725`, empty stderr. TypeScript exit 0 in 34 s, both streams empty. Exact file and test-title membership checked; zero skipped, todo, as-marked and timeout cases in the completed runs. Every as-marked file is 21 bytes `318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1`. Below, hashes are SHA256 in result JSON, stdout, stderr order.

- Red N: 4 pass, 12 fail, exit 1, 43 s. `0505e09c02be29e3176a3e95f60022d1fea354f9c8745cb95dabc8cf4ce5074d`, `50cb48857e9f86e37e94576fccc14ed680480c2fdae970a8224174d64f769949`, `76d069a6e87c4a807fef0cf34669eb4b550eb13644265e4fb728890cefc54308`.
- First green N: 16 pass, 0 fail, exit 0, 41 s. `d6320d6a62fff4205923460640160086e3c29e049f6de22d64242cfd7624647c`, `5bfde338f8f1434a2540c4bc4369844f5a46cba7b312e7e0fa00dd5f6e31eb90`, `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`.
- Untouched P M on the fix: 32 pass, 16 fail, exit 1, 124 s. `6a701bae5054d2ef3dda8245fed27e4c3f8d261ba2e73b16994bf4205a56a7f1`, `995e799152d93e409d56fd83ea89f13df0621a1e6b0918d98f965ddb83f755b5`, `940368b52738601e294e83b7dc93c5e71f9d6909611ec2f64702a1365d53f250`.
- Joint N P M D: 70 pass, 0 fail, exit 0, 223 s. `578de397f5e450fdcfb8e32a2a45886d0162674e6f06c17143eead538f69a982`, `6056ea88d3a1a926af45839942e5af53b1c0fd2b574bee846635e18925d00893`, `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`.

The joint run covers 16 new cases, 28 projection, 20 mixed and six native mouse controls. The measured result is limited to these routes, not all PC modes or a full suite.

### Supplemental baseline

The first isolated copy lacked Git metadata; Vite rejected 22 paths before collection (exit 1, 0 s, stderr SHA256 `6d2e32b56967c90a54d5acccf9d3cc13c202f36bb7e6cd93841a4a01fb68d503`). A local-only clone could not repack the shallow partial repository without omitted objects. No missing asset was fetched. An isolated Git directory then used a private copy of the object store and shallow marker, detached red HEAD, the exact red index with T skip bits and only the two unstaged expectation changes. A full write-tree validation cannot resolve omitted sparse objects; the tree ID, original index digest after excluding N, empty staged diff and selected bytes were checked directly. Vite saw tracked paths but required the sparse checkout flag too (18 startup faults, exit 1, 0 s, stderr `9c473276c3b4cdb5249d6be524b1c5a36f035de80b6b2b0818806acb4b84fc44`). Neither startup was an assertion result.

OPEN: no native migration-only rejection is claimed from either startup.
