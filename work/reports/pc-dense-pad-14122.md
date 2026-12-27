# PC125 controller disclosure — 14122

On the earned first and second computer hands at 125%, the Xbox page used keyboard legends and showed card details without a focused reading. All eight real-loop cases failed on the unchanged product and passed with the same test after the app-only correction. The five control files passed 51/51.

## Boundary and change

- Rules: 037 §4–5 (face, detail owner, tool bindings), 055 (focus), with 064/065 aiming unchanged. The loop uses the actual app, simulated clock, input readers, saved settings, modal schedule, binding, layout and composition. Like pc-pad-flight and pc-demand it substitutes the external world, drawing and device boundaries. It checks submitted items and controls, not browser pixels, hardware, real-time latency, controller flight art, slot flashes or lesson credit.
- 960×540 DPR 2 and 1280×720 DPR 1.5, both 1920×1080 backing. Each ran full and reduced motion from Title via Xbox A only or Enter followed by Xbox navigation at the first hand. No injected deals, focus, aliases or presses on cold rest. On the mixed route the first cold and settled pages still belong to keys; controller takes over at the first movement and owns hand two.
- The existing dense branch omitted controller input, and the larger PC150 live button table is not supplied at 125%. In src/app/hand-portico.ts, use the existing dense block and live lesson identity checks, pad ownership and unmixed input. Project demandHand and padLegends on detached hosts only for verified Xbox prompts and supported bindings. Retain native on unsupported input or projection failure. No changes to shared binders, input, hit logic, simulation, timing, grants or the separate PC150 receipt.
- Real bindings: no quick picks (three null slots); reroll X, hold LB, banish Y, skip RB. Check the text, part, containment and draw order at each visible tool, not just the binding table. Reject keyboard caps and card digits on pad; the three tool charge counts are not card digits.

## Observations

On each DPR, red failures were the three final soft comparisons against empty face, detail and legend fault sets. The sizes below count unique diagnostic strings within each case, not tests or independent bugs.

| History | Motion | Face | Detail | Legends |
|---|---|---:|---:|---:|
| Xbox | full | 324 | 15 | 350 |
| Xbox | reduced | 282 | 15 | 438 |
| keys to Xbox | full | 276 | 14 | 289 |
| keys to Xbox | reduced | 240 | 14 | 318 |

- Red: on Xbox H1 cold, Lance included Holy, the mount gain and evolve line, duplicate New and no EVO mark. Settled card 0 had zero strips. Moving to Blight, then Troll’s Heart, did not restore ownership. H2 also had no strip, including on Iron Bulwark. The page carried seven key caps (1/2/3 and R/H/B/S), zero controller caps. At full-motion H2 choice 23 the last Bell still showed two New labels and a keyboard digit. Reroll help and both grants were already working.
- Green: Xbox cold has three top-edge New badges, no rank strip until focus is reported. One neutral frame later the Lance or Bell reading supplies a separate New rank. The strip moves with focus; its name, rank, element where applicable, partner, mutation and stat rows are checked against the live offer. Reroll help replaces the strip, then clears on return. Face checks include name, kind, tags, effect, rank pips, art, marked partners, line fit and safe bounds.
- A down and held leave the hand at rest. Release starts choice. Both runs inspect each step 0–23 for disclosure and legends, verify the motion schedule and frozen gear/picks/charges before the first HUD. Each run reached 16 first HUDs across eight cases, with one replay pick and one new rank-one weapon per hand (Blight Curse, then Thunder Bell), no relic grant. The new test checks chosen HUD art presence, not a trajectory or destination geometry.

## Test receipts

Each group ran once, whole files, separate fresh output directories, timeout -k 5 440, nice 10, pinned Node, stock Vitest run with --maxWorkers=1 --no-file-parallelism --fsModuleCache=false, default + JSON + tools/lib/as-marked-reporter.mjs. Native titles and file sets matched the precomputed lists. Red: 8 failed. Other rows: all passed. No skipped, todo, marked or timed-out cases. No retry.

| Group | Native | Exit | ms | JSON bytes:SHA256 | stdout bytes:SHA256 |
|---|---:|---:|---:|---|---|
| red | 8 | 1 | 34197 | 11418:e1a422ea78987c6ee154cbe69b252a616e248ef1f092e48e1a43cfb252227f4c | 137863:b4885b0e05d43863a61a1492097d3541d145b5be6e5ef384cf28ed317ddb7c4e |
| green | 8 | 0 | 34987 | 2410:bd07cb4d594e865f232869dbcffbedff14c472e0143d197a367a562a138bcbde | 121186:61feed3a65c50f069757d6078e96fcd8a22986d020b00903bbd95cec8cd9884a |
| basechecks | 3 | 0 | 22509 | 1816:113243e9451f9b9450d79fb8dfd696a8935ff1ff9f4ab496a6eecd1f5fed20db | 28398:d2355e02c56a4a35bbddd9f5a4517388974250cd78085b3f80c01cc579b42c80 |
| keys | 12 | 0 | 42632 | 3510:d6cf06e8713f2f2064cd9f685604d61ef95d5b8c9acdc2c54b640c71a20eee0b | 103838:d563de7a417d77cc8309344838b74633a07136bdc65a660b1c83a07a78b5f455 |
| mouse | 16 | 0 | 43182 | 3968:a44cb0f62ed417573f700327b9e9824f39372cc018c72dff8e779073225f9cce | 51999:fe7c02ef5784784d7afb0cd1e1a861618bdb8836aca6c669a9d1b8b99c45cd7e |
| mixed | 20 | 0 | 77641 | 4945:db661b5811375f1cfac6d4dc236119db9730e1860f9b544ca2df95aa444fff1d | 416363:d99ed0f3f7ecb79c747c4fe153a8354bb938eead7cff612cd951dde103c667af |

- red and green: tests/app/pc-dense-pad-14122.test.ts only. basechecks: pc-demand-13857 (1) and pc-pad-flight-13761 (2). keys: pc-dense-key-14039. mouse: pc-dense-mouse-14040. mixed: pc-mixed-13829. All controls are tests/app/*.test.ts.
- All six as-marked files: 21 bytes, 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1. Red stderr: assertion diagnostics, 131700 bytes, 35bc19221fafe9edfa7f4c4a6a6fb90b77a57cbc9511403d508c388f57ead34a. All other stock stderr empty.
- tools/plan-values.mjs --check: exit 0, 99 ms, stdout 336 bytes 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725, stderr empty. Full TypeScript 7.0.2 tsc --noEmit --singleThreaded: exit 0, 34125 ms, both streams empty. Empty SHA256 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855.

## Identity and proposed split

- trial/phase2-14052 at 364315873c0438dba4a13840464d65f8cfc1df45, tree e50d368a0e492d2c88dfbe207359eed186c73b87. Ordered parents 6a31bd765a0431cc2f42272908a2c6ffa8a8d671 and 3fb053dfe675c6fc7b1d1dc96ed0c92367df0dd3. Raw commit 457 bytes b4c18ef0aa2fe870287708f67b3d2e21d1035366b6142b7ff500b4b25c4d888d. Recursive tree 11380724 bytes 0f360182c7ec02d406f4af0f283477cf5d442f8c55c9be73ff4fecf6cdd0744c.
- Fresh T5768: 16629 paths, 7612 src, 5400 tests, 4632 native test files, 355645411 bytes. All 84 integrated and nine final pins checked in tree, 52 and seven respectively materialized on base. Stage/tag manifest 11d910651ab5cf29b416faf83568e9b63b5783da09c6a482d2c7d441e9c2e1db. All 41 named refs before and after testing identical, 3114 bytes 73103289d5209aa4b2609f0b9d5634e83f16d1037f485ffee2148dd3080de409.
- Fresh Node 20.20.2, npm 10.8.2, npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier. Sole engine warning: Vitest 5.1.2 does not list this pinned Node version. No guard changes. During stock and TYPE admissions at least 16528 MiB effective RAM and 31462 MiB free disk; no OOM delta.
- Proposed red commit on the base: add tests/app/pc-dense-pad-14122.test.ts only (+397/-0, 22718 bytes, Git 4408f2de4b970ca2ab791852c3ccd4c1978016c4, SHA256 530165c4c0cf0f9b235533b95c955bf41ea321c44a6987f3fde9763280fed3b7).
- Proposed green child: retain the identical test, change src/app/hand-portico.ts (+38/-2, from 80fc1db1f56bef619b29cbdae34111394af5b2c9 to 1877ee9e8cf1a15aa1086f070885001daf63ae2d, 30967 bytes, SHA256 457b01de04e8690891b4a8ff839dff4451e7d7bba60eb696d2d3c83906608c8e) and add this report. No commits made by the builder.
