# Wide first-hand anchors · Y15446

At 1920 × 1080, scale 1, DPR 1, Text 100, non-touch Face, keys lesson, ordinary full motion H1 op 1, the live presenter now keeps the same twelve equipment rectangles as the combat HUD throughout the earned Blight selection. The heading drops against the same strike and rest depths; the fixed shade and level pill follow its stock light. This is submitted composition evidence, not a browser or pixel verdict.

## Cause and scope

- Base trial/phase2-15368 `9411dc481b8172f20727d7c3c1ea55da1921171d`, tree `6a58093351da56eddcb062b0886ec55753dc47d0`. T5768.rules selected 16,663 entries / 356,165,984 bytes; initial 164 + 9 Git pins, 96 + 6 selected, and 100 explicitly named refs checked. Named ref seal before and after tests: 7,696 B `5e2290551bc96bbb2f548e39c0e168f3aff659689572322fddf3e82ab23b578d`.
- Under 037 §§2, 6, 7, 11–12 and 044, the actual HUD slots and fixed backing must survive a change of frame owner. The ordinary binder already supplied live gear. The wide fit discarded it, lifting a horizontal strip at rest, while entry bypassed that fit and departure replaced the strip after release. This was not another held-down displacement.
- `src/app/hand-portico.ts` admits this entrance under the original live keys and ordinary presenter checks. The two rest paths keep the existing native slots instead of lifting the strip. `src/app/hand-mouse-flight.ts` offers the already verified wave replacement to the heading fit after the well is clear; a miss retains that departure. No new receipt or input path.
- `src/ui/binders/g2/hand-arcade-wide.ts` shares the resting fit measurements. During motion, reconstruct only the measurement frame from the original hand, due lesson plan (prior lesson for choice), and bound tag offsets. Project the heading with stock travel and light against the pinned HUD. Keep the actual cards, tools, hints, dim, draw order and flight; never project the cards or append a cue twice. Other fit callers retain the previous strip policy.
- No settings, data, simulation, clock, dependencies, hit targets, or credit rules changed. The smaller-window banner remains a negative control. The existing entrance-heading check uses a half-size window, choice-heading covers tablet, and dense reading is not this scale-1 route.

## Red to green

The frozen test commit is `590717a1e6586419f5efbf65f6bce3e85742aeea`, tree `fba1cb897226a171d15e5df17b4999fb31959c7b`. The only old assertion replaced was pc-wide-press-15324:155: exact ordered HUD rectangles and two rows of six distinct columns replace the contradictory single-row requirement. No other assertion changed.

- New pc-wide-anchors-15446: SHA-256 `c00c14d6459445e02f20f7a0d9f9c41ed4687c98a259e12de49488a49164ac59`. Strengthened pc-wide-press-15324: `176c56e9fda1e33f1a480b7e25bc507dafca69bbac85303ab3a08a58ebb06e47`.
- Red before source edits: both pick and miss caught the legacy heading at E5, then the HUD and depth change at rest. All three press routes found the first slot at x 491.75 instead of 20. Half-size fallback passed.
- Intermediate anchored: only the two depth comparisons failed at rest. Its drop calculation still included the removed crest. The correction uses the same pinned HUD measurement for the wide strike throughout.
- Green: E0–47, rest, hover, down, held, accepted release, C0–23 and first HUD, with separate miss and half-window cases. The existing press check also follows 36 held submissions, cancel, miss, the 16 moving copies, clearance, final destination, credit, and pending inputs. No failures, expected failures, skips or todos in the final 19 files / 104 cases. Independent production PAGE remains outstanding.

## Reproduction and receipts

Node 20.20.2, nice 10, fresh private stage per Vitest group. Plan: `node tools/plan-values.mjs --check` (180 s). Type: `node node_modules/typescript/bin/tsc --noEmit --singleThreaded` (440 s). Stock (440 s, kill grace 5 s): `node node_modules/.bin/vitest run <group files> --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$STAGE/result.json" --reporter="$PWD/tools/lib/as-marked-reporter.mjs"`. All six as-marked lists empty, each 21 B SHA-256 `318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1`. Below: byte counts and SHA-256, with per-file case counts.

```text
plan exit 0 0s
  .out 336 450833f39f0d81eeb97d2b0d8df4896b84e8b7823134029d8960f256021b4725
  .err 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
type exit 0 42s
  .out 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
  .err 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
red exit 1 19s
  .out 9057 df81d8fccc6f5c531f9589be03a1ed453c0149c1ab7e8dc5b39d4e8ad935777f
  .err 5224 46fd31cb1124c30f4302fbff12176f47a12cd70c095c2d1ffd23d3a10d60a4af
  result.json 3791 8483a7894b8e7f8d793672540ec6992612abda75cc01eaab0504169ccf8adf14
  Passed 1 failed 5 pending 0 todo 0
  tests/app/pc-wide-anchors-15446.test.ts 3
  tests/app/pc-wide-press-15324.test.ts 3
anchored exit 1 21s
  .out 23164 fc5e7b7940001351a3b265b16e76289875a4ba84bb66948fd2ebe1a38e301d0f
  .err 1189 2cfc4af636d4ad5eec6685ceecc904585a4df7a9b8bcd0ab8f99dbd4465f9f26
  result.json 2742 9f32bdc1e9b1c1e92aeafc5d2e2218bf07d3ba59688c4cf1ea7c27d5b63a1aa2
  Passed 4 failed 2 pending 0 todo 0
  tests/app/pc-wide-anchors-15446.test.ts 3
  tests/app/pc-wide-press-15324.test.ts 3
green exit 0 21s
  .out 23053 41bb4d246e162274d6f0dbd3b92d3b056aadb9764583cbfb1e5f2a9daef881f8
  .err 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
  result.json 2061 e52bc594835cc7a9ef2b710ff5e3709eb9e5dec18b353e0b723e36ce3c38e4e0
  Passed 6 failed 0 pending 0 todo 0
  tests/app/pc-wide-anchors-15446.test.ts 3
  tests/app/pc-wide-press-15324.test.ts 3
native exit 0 53s
  .out 240218 51092b004a05e4048dc64f029a567ade29f3afed8ae8329266910c35c4a50d3d
  .err 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
  result.json 5560 a4a6b4cca0e2a66876967d0965a11521854923ddcf7b531df62695db4d223338
  Passed 19 failed 0 pending 0 todo 0
  tests/app/pc-mouse-flight-13530.test.ts 1
  tests/app/pc-native-hold-14731.test.ts 3
  tests/app/pc-native-modes-14804.test.ts 4
  tests/app/pc-native-release-14775.test.ts 9
  tests/app/pc-native-secondary-14797.test.ts 2
arcade exit 0 58s
  .out 75426 e17cad8df6ab52956bce5a64a1206bddd23e34273312348b87e2b615b2b2a992
  .err 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
  result.json 12992 f8e6a460044be0e90267dba4e23c0054458749b015496a3a908f9e3e023ce942
  Passed 33 failed 0 pending 0 todo 0
  tests/app/choice-heading-12846.test.ts 3
  tests/app/entrance-heading-13453.test.ts 2
  tests/app/hand-porch-choice-stage.test.ts 4
  tests/app/hand-porch-stage.test.ts 2
  tests/app/pc-repeat-entry-14442.test.ts 4
  tests/app/pc-return-choice-13318.test.ts 1
  tests/ui/hand-arcade-stage.test.ts 6
  tests/ui/hand-switch.test.ts 7
  tests/ui/pc-first-gear-9680.test.ts 4
negative exit 0 92s
  .out 86396 8543472fc9ba0170ded0a8e09794dad7ebc81746767e0345be7c2c91f2a50bad
  .err 0 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
  result.json 11295 c310d0346219e6b0cde4d039f275f74e1aa0d922e5faff32023ea40e91bfcaea
  Passed 46 failed 0 pending 0 todo 0
  tests/app/pc-dense-mouse-14040.test.ts 16
  tests/app/pc-plain-reading-14656.test.ts 15
  tests/app/pc-press-feedback-14943.test.ts 15
```

Rollback: leave the local branch unselected to retain the base. If adopted later, revert the repair first and then the test commit to restore the six paths together; reverting only the repair deliberately leaves a red contract. No push or browser run in this task.
