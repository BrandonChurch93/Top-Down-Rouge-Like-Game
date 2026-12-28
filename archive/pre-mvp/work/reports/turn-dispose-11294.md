# Retiring a fitted page during startup · Y11294b

Fresh trial/phase2-11260 at cc92963b210c35e3a17351b0b626ef07694c287d, tree c1c79fa7a74bee1781b47f2fcacd2bbba9d8943d, single parent eab91384cc54ffa10319c3ab81037a6267963349. T5768 selected 16,476 files / 353,446,485 bytes. This is a private candidate, not a release.

## Reproduction

The four new cases ran first against unchanged game.ts. They use the real createStage, Pixi initialization and destruction, context watch, forms, app and resize listeners. The test substitutes GPU systems, external assets, scene, painter, browser events and frame scheduling. In the driven case, it delays the real load of the iPad unreadable plate requested by tendForms during the first paint, after the initial wait. No test modifies game internals to force a state.

- Layout drain: fit, render, scene and painter destruction, renderer closed while watched, reset, another render, reset. The second render followed disposal when the layout arrived.
- Driven kit wait: no first render, but the watch still prevented the canvas loss event after disposal. The live clock case also reached the old core's contextLost. The loss inside renderer destruction checks order, not just eventual detachment. A second destroy reached Pixi again and threw on its cleared runners.
- First submission failure: a throw at the renderer boundary rejected ready with the thrown error. The page then responded to resize, switching to upright, and received context loss and restoration. This demonstrates a failure path, not the frequency of actual driver failures. Ordinary failed asset loads can be handled without rejecting ready.

## Change

The stage's context watch belongs to the page, not Pixi. Mark the page dead once, detach the stage and stop that watch before releasing the scene or renderer. Unsubscribe the motion query, ignore a late context return, and stop the driven startup drain after an await if the page died. Rejected startup uses the same destroy path and rethrows. Preserve the earlier disposal guard before stage assignment and the first kit wait guard. No change to fit, bars, relay, game input, data, awards or saved rides.

The test checks for no listener activity or resize after retirement, exactly one release, no scheduled live frame, and no paint after release. The motion unsubscription and in-flight restoration guard are source-reviewed, not separately triggered assertions. This does not cancel outstanding asset requests, fix internal renderer initialization failures before a stage is returned, change arbitrary external draw calls, or address the distinct cold bars and inset timing questions. Undo the game hunks as one unit and remove the two new files to reverse.

## Evidence

Node 20.20.2, npm 10.8.2 ci with scripts disabled (expected Vitest engine warning), Vitest 5.1.2 via the Check11260 STOCK command, one worker, no file parallelism or filesystem module cache, 440 s cap per selection. All three used default, native JSON and as-marked reporters. No pending, todo, timeout or marked cases. The green selections had empty stderr.

| Selection | Exit | Ordinary passed / total | Elapsed ns | Native JSON bytes and SHA256 |
|---|---:|---:|---:|---|
| turn-dispose-11294 stock | 1 | 0/4 | 9205178994 | 8308 · 1a1d1ae3a2a4e90bab4dea2bfd3f1625e59d3e3d2e8b6e5a5ce421f341fc9b66 |
| Identical test, repaired | 0 | 4/4 | 8338742025 | 1626 · 488756966180a1376e317ad82a97644476ef3d73e0247749d113bb01cd098dfe |
| Controls | 0 | 78/78 | 71932837805 | 32158 · 8a41ee36024874ba05a9c2b3b99df195c32f036875f133da9d6303248281ecf4 |

Controls by file: first-fit-11227 6, turn-exit-11212 4, turn-retry-11220 2, turn-input-11211 6, turn-shade-11226 3, turn-11169 3, tablet-turn-invalidation-11180 6, turn-ground-11173 3, context 10, forms 16 and controller-lost-free-mouse 19. Native result order, relative path TAB fullName LF SHA256: 34a8f070ebd831d106805fd97dcd1490c7344f6106cab35659222da3bd50c150.

| Selection | stdout SHA256 | stderr SHA256 |
|---|---|---|
| Red | 5f1a4788d5d42052ac7127657866d62ec6ee630f709545a68f2c84cc1e71dcfe | 824d678470553fa54feb9074286b12720a21dc7f29e1692ada9b38ee0b790870 |
| Green | 88d78ea4540cc0393703a1057316eece3d9f668ba9b3775f8e4d1ed3546d9a8e | e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 |
| Controls | edae53a78da5ce6863a18ef50d3953de131308a26c4e599fc7d3d37dacc514b4 | e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 |

As-marked SHA256 each: 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1. Index be4f312966a7255acc47da40cadcd5f493bcecf5f099dccfe64de5cd589bc0b1 unchanged. All other tracked bytes and modes, lockfiles, runtime, 5481 dependency files and 7 links matched. No existing test edits, staging, compiler, build, browser, GPU, device, full-suite or publication claim.

| File | Bytes | Git blob | SHA256 |
|---|---:|---|---|
| src/app/game.ts before | 279645 | ace000826133ea0aa4d930c01bb9f1f1b1ca411b | 95c51f222ba546564fa44a8690ad1971843769151211463ae84ab8af25ae52f2 |
| src/app/game.ts after | 280196 | 73a75686d91049daff1ae57d89382b7808b20d44 | 7a4f2506585e32a6216901c8bc6cfe3e3af181feb61136a2146d4d419fc63cc7 |
| tests/app/viewport/turn-dispose-11294.test.ts | 7199 | 475faa036298aaf2da07cc1868493c00115ce39f | f645de2448994e8c40e97c6b983c6bef0282c695c59129d0407c77c270f8786c |
