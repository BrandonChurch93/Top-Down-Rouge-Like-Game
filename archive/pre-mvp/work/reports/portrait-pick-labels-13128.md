# Y13128 · One New on each visible face through a later portrait pick

The second portrait hand correctly showed one New per offer at rest and on press. Rebinding the outgoing faces after release restored their interior rank words beside the existing rim labels. The existing 13064 regression ends at rest; the new app regression continues through the pick and first HUD submission.

## Reproduction and outcome

Base trial/phase2-13100, 38c7945d37e64c56f78b2e69e535f60fe64699f4, tree 1f2088283381dd2169208a8a084a1a37465e9151. Fresh default save, 393 × 852 upright touch, DPR 1, 100% text. Take Knight's Lance at G652, steer the 21-move orbit from 13064, release the stick on hand two. Wait through entrance and 12 more frames, press Censer at (197,316), submit the press, then release. Both runs held G1075/T1008 through all 24 choice steps.

| Submitted page | Visible offers | New before | New after |
|---|---:|---:|---:|
| Rest and press | 3 | 3 | 3 |
| Choice 0–8 | 3 | 6 | 3 |
| Choice 9–23 | 1 | 2 | 1 |
| First HUD | 0 | 0 | 0 |

The test groups positive-alpha ink by card frame and checks the printed name and kind, a single New centered on a pill crossing the rim, and global totals including any stray labels. Longbow's Mutation remains while that face is visible. Neither the equipped weapons, card count nor replay picks change during choice. The HUD returns with one additional pick at G1075, one additional card taken and one rank-1 Censer alongside Greatsword and Knight's Lance.

This is app submission evidence: the game runs with the same external renderer, world presentation and browser boundaries as 13064. It is not a browser capture, physical device test, art assessment or flight measurement.

## Scope

Only phoneCaption in src/ui/binders/level_up.ts changes. Later deals excluded every action and choice was limited to sideways 150%. Admit an ordinary later upright 100% moving pick through the existing outgoing-row validation and caption fitting. Keep all three positions even when two faces are hidden. The input gate, hand and mode checks, card identity, native layout and no-fit fallback still apply. No held, open, focused, detail, queued or slot-lit extension. No route or item test in the binder. No change to geometry, equipment, flight, Charges, art, authored inputs, simulation or input handling.

## Verification

Fresh T5768 checkout, Node 20.20.2, npm 10.8.2 ci with scripts disabled (expected Vitest engine warning), TypeScript 7.0.2 and Vitest 5.1.2. Stock Vitest used one worker, no file parallelism or filesystem module cache, default, JSON and as-marked reporters. No retries, skips, todos, expected failures, as-marked entries or timeouts.

| Stage | Exit | ms | Result |
|---|---:|---:|---|
| ci | 0 | 2172 | Installed |
| red | 1 | 13346 | Sole new case failed only duplicate counts |
| plan-values --check | 0 | 99 | 336 bytes |
| tsc --noEmit --singleThreaded | 0 | 35480 | Silent |
| green | 0 | 12879 | Same case, unchanged bytes, passed |
| adjacent | 0 | 31955 | Five files, 16 passed |

Adjacent: portrait-return-labels-13064 (1), portrait-entrance-12720 (2), portrait-rest-12602 (3), hand-new-exit (2), hand-caption-stage (8). The first four are app tests, the last is a UI test.

File seals (bytes, SHA-256, Git blob hash only):

```
level_up.ts before 140424 f2042ccea32f901f400a99303016b75be726be18f0762870fd2c35748e1a8543 3483b52132d818dc4a1bca6cb29ab2b4e00878e0
level_up.ts after 140906 ee1e54d98420a74276e5c8e474a4f49cc52acb3fe6d7c05fdc3e0d520269d870 8e1d31fc732f1f7508057e2a6222c2d1f81b2c63
tests/app/portrait-pick-labels-13128.test.ts added 10943 33420852def09aa0f3468971a7a18704bb76c8e862dd5f97741ce05eab70ea03 2fc36312f3524afe23bb25e61430d048e44a597b
```

Retained streams and reports (bytes, SHA-256):

```
ci/out 25 54733397a09314b23439867fd7994a462a01b8a4b8280d9efd8d773e58d7bdd9
ci/err 254 8fe8a837a4eb526e676c0e492a28a1bada0bcd46a0b9b1d22b5dae1f8c34eb1c
red/out 1574 b82e91d0c182bf0593e891bbac45fda9b472093619ebd88c882b09dfd5a4dbf9
red/err 1400 9ca21c89203c786113d7b6865aa940142b9168af8206208604e0f506ba7a2481
red/result.json 1265 09b8392ddb475ac93f11202ee2128f61490fdb10bcd8ac4289cd0260058e50c7
red/result.json.as-marked.json 21 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1
plan/out 336 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725
plan/err 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
tsc/out 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
tsc/err 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
green/out 1351 fdbdcc35bf15b6db855cf10167762ef97c01f73ffb5096b4143173ef9c71342d
green/err 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
green/result.json 955 66402aca988bfb41429bd96ad47a4b6f4c1fb6cbce1b4eee27ea60999943580f
green/result.json.as-marked.json 21 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1
adj/out 29238 f368d7446b802abe2a0d30b1270fd7885a365de62d99309dbe4ee00c3410c68c
adj/err 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
adj/result.json 6317 caef771a7ddf5003d2a8daf23489f1a8748e32fb6a8a9ab0c093885e7aa6c609
adj/result.json.as-marked.json 21 318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1
```
