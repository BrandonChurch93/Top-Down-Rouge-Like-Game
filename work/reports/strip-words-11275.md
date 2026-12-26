# Strip words · Y11275 / Y11332

The three ordinary failures in `tests/world/kit/ui_kit.lay.test.ts` are resolved. The unchanged stock file still exits 1: the complete (w) rule now passes, but is registered with it.fails. No existing test, fixture, skip, measurement, tolerance, layout, gameplay, asset or saved data changed. This is not a green stock handoff or visual approval.

## Changes and limits

- Upgrades, upright phone gold pair: the measured price includes trailing tracking. Move both boxes together by half the trailing spacing (96 × 0.02 / 2 = 0.96 px), only for the one-pixel case and with room for the full icon and price. BUY/coin/280 moves from x325..851 to x326..852; capitals-only gaps 167/169 become 168/168.
- Level Up pale phone pills: a rounded 13.446 px descender can paint 14 rows. On even-height, unturned single-line pills with an existing lift, only if the raster face is one clear row short using that full reserve, extend the plate one pixel up and one down. Keep size, baseline, centre, and common line. Measured clearances change by more than one because the reader measures the resampled face, not box edges. The tag control checks bound layout boxes, not every final painted neighbour.
- Chest, unturned one-line tall ribbon at unit scale: compare a saturated row's body and lit-face middle on the half-row grid. The unrounded face centre 610.049 versus body 610 had discarded the second allowed lift row. The two summary words now share baseline y627 instead of y628; the lift cap remains two. No shrink or ribbon extension.
- Dedicated regression `tests/world/kit/ui_kit.strip-words-11275.test.ts`: KIT 53's BUY comparison previously omitted Text 125/150. Draw standard words and wordless stills, require BUY across all windows and sizes, both phone kinds at 150, and both wide summary names across sizes without waiting-list exemptions. Other hand cells are diagnostics, not a claim that (v) is cured.

## Painted readings

The 42 rows below pair native console readings from the two dedicated runs. Width is inclusive x extent in pixels, unchanged throughout. Gaps are L/R for BUY; otherwise over capital / under reserved tail, negative for overrun. Same means the entire diagnostic was identical, not a full-screen pixel comparison. Moments: upgrades/first_defeat_buy, level_up/hand_standard (kind), chest/chest_summary_no_redraw (name).

| Window | Text | Ink | Width | Before | After |
|---|---:|---|---:|---:|---:|
| wide | 100 | BUY | 260 | 64/66 | same |
| ipad | 100 | BUY | 417 | 142/143 | same |
| phoneUpright | 100 | BUY | 527 | 136/139 | 137/138 |
| phoneSideways | 100 | BUY | 296 | 55/56 | same |
| wide | 125 | BUY | 260 | 43/45 | same |
| ipad | 125 | BUY | 417 | 142/143 | same |
| phoneUpright | 125 | BUY | 527 | 136/139 | 137/138 |
| phoneSideways | 125 | BUY | 296 | 55/56 | same |
| wide | 150 | BUY | 260 | 58/59 | same |
| ipad | 150 | BUY | 417 | 142/143 | same |
| phoneUpright | 150 | BUY | 527 | 136/139 | 137/138 |
| phoneSideways | 150 | BUY | 296 | 55/56 | same |
| wide | 100 | Greatsword kind | 61 | 1/−1 | same |
| wide | 100 | Knight's Lance kind | 60 | 1/−1 | same |
| ipad | 100 | Greatsword kind | 75 | 4/0 | same |
| ipad | 100 | Knight's Lance kind | 74 | 3/0 | same |
| phoneUpright | 100 | Greatsword kind | 85 | 6/1 | same |
| phoneUpright | 100 | Knight's Lance kind | 83 | 6/1 | same |
| phoneSideways | 100 | Greatsword kind | 85 | 6/1 | same |
| phoneSideways | 100 | Knight's Lance kind | 83 | 6/1 | same |
| wide | 125 | Greatsword kind | 77 | 2/−2 | same |
| wide | 125 | Knight's Lance kind | 75 | 2/−2 | same |
| ipad | 125 | Greatsword kind | 93 | 4/−1 | same |
| ipad | 125 | Knight's Lance kind | 117 | 5/−1 | same |
| phoneUpright | 125 | Greatsword kind | 105 | 9/0 | same |
| phoneUpright | 125 | Knight's Lance kind | 103 | 9/0 | same |
| phoneSideways | 125 | Greatsword kind | 105 | 8/1 | same |
| phoneSideways | 125 | Knight's Lance kind | 103 | 8/1 | same |
| wide | 150 | Greatsword kind | 93 | 4/−3 | same |
| wide | 150 | Knight's Lance kind | 90 | 4/−3 | same |
| ipad | 150 | Greatsword kind | 114 | 7/−2 | same |
| ipad | 150 | Knight's Lance kind | 109 | 6/−2 | same |
| phoneUpright | 150 | Greatsword kind | 127 | 9/1 | 10/3 |
| phoneUpright | 150 | Knight's Lance kind | 124 | 9/1 | 10/3 |
| phoneSideways | 150 | Greatsword kind | 127 | 9/1 | 10/3 |
| phoneSideways | 150 | Knight's Lance kind | 124 | 9/1 | 10/3 |
| wide | 100 | Greatsword name | 231 | 11/2 | same |
| wide | 100 | Knight's Lance name | 294 | 11/2 | same |
| wide | 125 | Greatsword name | 273 | 13/4 | same |
| wide | 125 | Knight's Lance name | 346 | 12/4 | same |
| wide | 150 | Greatsword name | 314 | 13/2 | 12/3 |
| wide | 150 | Knight's Lance name | 397 | 13/1 | 12/3 |

## Native evidence

Serial, fresh private stages, protected stock CPU Chromium for the drawing turns. Each selection below used the pinned Node with the Check11260 environment, fresh HOME/TMPDIR/XDG/npm cache, npm offline, single-worker limits; no compiler, standalone browser, retry or publication.

```
timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/.bin/vitest run "$@" --maxWorkers=1 --no-file-parallelism --fsModuleCache=false --reporter=default --reporter=json --outputFile.json="$STAGE/result.json" --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
```

1. r8PqiQG: original ui_kit.lay.test.ts, 35 ordinary pass / 3 fail / 0 skip / 0 todo / 11 expected (b,d,f,t,p,q,n,u,v,w,g). Failures at :401 e, :420 waiting set v, :440 plain w.
2. zAqTvz5: dedicated file alone, original source in independent copy, 3 failures: three BUY readings, four phone kinds and one wide Lance.
3. gOkXo61: identical dedicated file after source change, 3 passes.
4. lu8goEU: unchanged ui_kit.lay.test.ts after source change, 38 ordinary / 1 fail / 0 skip / 0 todo / 10 expected (b,d,f,t,p,q,n,u,v,g). Native JSON counts expected failures among passes (46→48).
5. cBIBoNk: tests/ui/{pair-on-plate,caps-on-plates,like-plates-line,tall-kinds,element-pill-clear-of-tags,element-pill-fits}.test.ts and tests/world/kit/ui_kit.lot_O1921.test.ts together. Respectively 2,23,2,10,14,13,5 passed. One existing skip: caps-on-plates:556 fading plate part-edges.py check, Python import PIL gate. No failure, todo or expected failure. 482 pairs judged, farthest 1.0 px; zero split like groups, zero needless lifts and zero short tails judged on not-too-low plates.

UTC 2026-12-26; each block identifies stage, duration, exit, then SHA256 seals.

```
r8PqiQG 10:56:51.371 - 11:01:26.162 (274791 ms) exit 1
7e82427f75e4811f92def9a547950149ba10be1fad9a62267777c16ade94de1f  stdout
47c41957524e08c9e17bb816c53eb4c1cae95825e3c7665a2040907de5fd6dfa  stderr
20f104b294e4e6474fe4e7e13cce2d5061359715a9cdaa00b24c5fe1b8f4bf44  result.json
46758b08414b4fce1a3d4cf1d6f18d6a7492d853854f1c1c4b0d33b776922680  result.json.as-marked.json
zAqTvz5 11:02:06.196 - 11:03:43.716 (97520 ms) exit 1
930c3d7f3c969da595648fe3d12710edbba19961b1fbd9d21e9122f262411535  stdout
2c8b80c82023b0fcf8f54ef79c1a4b85303f2b163bed03c7fbb67e7064b6d572  stderr
35c94f217e69c28240b85a0c18d81c374c2b00ca41a7e973e302b06950338159  result.json
318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1  result.json.as-marked.json
gOkXo61 11:05:09.166 - 11:06:46.425 (97259 ms) exit 0
c26e121204a23d56e9a8a91f5ec74492ac86edc9c2af7ab80a31ef1db9198e4f  stdout
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  stderr
59f5466c0c114fe577d355f672cad09c21af6a9c4bdbfa0e8a748f806a371bdf  result.json
318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1  result.json.as-marked.json
lu8goEU 11:06:52.733 - 11:11:28.181 (275448 ms) exit 1
c517abd67b02b64ba4573afe024e8d950c66c6e3fc5d10e57738f29efb01ed41  stdout
8fcc31310209dd8a8cccc8b3b577776c3e34dd077b6e52d7e2ff2165c542e4cc  stderr
9d909257beaf9fc259e1b306f5b3d53edc54df3083b29893d6ad9096bf4e6883  result.json
b35d7ae9fff7ea273002d582079b522f8107b17d4f11ad2757e66e380889c387  result.json.as-marked.json
cBIBoNk 11:11:39.852 - 11:13:17.256 (97404 ms) exit 0
95dbbefad827ef34c039e8434c8aacc6be5a180e7391a50598b842c2c6b50069  stdout
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  stderr
1402d2b295075853df5d77ecf44357a2c118964caddc052f0b90da09565212cc  result.json
318be916033f7e81fb2cfaced6c5a7604aedb7cb08b394c2706c82e5fa19d4b1  result.json.as-marked.json
```

## Exact remaining boundary

Original lay test blob d8609eed76dd2def6dd53768dae01c000ca929e3, 46155 bytes, SHA256 dbd32bd12d53d8aa4c9d3cca59bffcc3eb389609029e20aa859709e7faf7314b. Patched run testResults[0].assertionResults[36] failed with “Error: Expect test to fail” at runTest run.zBhXlcZQ.js:4050:49. It is the (w) full rule :393–401, not the separate plate assertion. The exact title is generated from lay_measure.mjs:803 and TODAY.w :193. The 48-cell measurement [35] and separate plate guard [46] passed, both calling drawn.said(). The measured cells cannot be missing or nonfinite (:294–303, :382–390). The same cached measure feeds :401, which requires the labels of all !holds cells to equal []. Thus the unexpected pass means all 48 held, not an early return after draw failure. CHEST_NAMES covers peak_one, peak_three, summary_no_redraw and overflow, Text 100 and 150, including only the specified ribboned cases. No individual margin log for the complete 48 is implied.

Proposed separately, not applied: insert 'w' between 's' and 'x' in CURED at :263. Only the (w) rule becomes ordinary, retaining the same matcher and the stronger drawn.said() path. Its historical AT_FAULT record becomes inactive per :272. This leaves (e) ordinary and (v) waiting with its guard. Projected 46160 bytes, blob 9b3a8e6b6ab1d1676ae50a05dea1531307588871, SHA256 412fd1e758ef56de9227f9593b9363e3e4be53fbee3c0b1e997aedf887e25b79. Requires separate authority and a new verification turn.

## Integrity

Trial cc92963b210c35e3a17351b0b626ef07694c287d; Boot10807 profile. Post-run byte and executable checks: 16921 tracked files, original 454342322 bytes, isolated tracked 454344719 bytes. No staged delta. The physical copy's unrefreshed diff stat reported same-size binary entries; direct Git blob recomputation on every selected path and optional-locks-off status established no asset change. Index listing SHA256 5c6ddb048058af206ac67b31c2f101a98a1491504cf89fe9ebb395d65aa63000 in both. Final resource check 10608 MiB effective, 80678 MiB disk.

- src/ui/strip-words.ts: 54f1d8715434e6a3f285812eb5b36934c01e04d5 → b7b246d824614066b43e08b9c045c0a99cad4dd4, 198808 bytes, SHA256 e9369b84067bca3b15e4640233a24d427a979e7b741339c260dab507d54240b5.
- New regression: c635eb3fc87106a449d8dc4df6e19f4925f08fa4, 3559 bytes, SHA256 db809f503e26659f5b900b69f1d54026ba663eb69f6702017d042c08c5826108. This report is the only other new file.
- Node 20.20.2 SHA256 6295488653f0d93b0a157841746fef7e72cc4328cfb60c4bbe0ca2668a836ffd. npm 10.8.2, Vitest 5.1.2. Lock b88af435931a0ee8758056a0f7cb3e5c627cab3d298ed520b4a43ab7a784bbc1; hidden lock 8407bce7ca5898c12ca39c9fd3fdb74a37d9383052ab86ec809cd4f69ab2df0f. Sorted dependency checksum list excluding Vite caches fc71814a9049f565492b961ed0b1baabfe7a5757f79f9c467bf537a98da6e2d0, seven bin symlinks.

## Final verification after promotion

This supersedes the pending status above. The source repair alone made (w) pass unexpectedly under it.fails. The only subsequent test change added 'w' to CURED at tests/world/kit/ui_kit.lay.test.ts:263, exactly the projected blob above. No matcher, cell, threshold or waiting-list entry changed.

The same serial command above ran the lay file, dedicated file and seven adjacent files separately in those three selections. All exited 0 with empty stderr. Native JSON SHA256:

- Lay, 282958 ms: f77885a73f50b187807fd32e3b06b667da361461f6ae49a3cebdac01765c02b8. All three (w) checks passed, including the 48-cell rule. Of 49 native passes, 39 were ordinary and 10 failed as marked (b,d,f,t,p,q,n,u,v,g). Keep those ten expected, not cured or skipped; the waiting-cell guard remains mandatory. No skips or todos.
- Dedicated, 98175 ms: c837439e9828ddee8dc8f704df2f1ac24a75a38f3a33cbf13ecb75813415210d. All three passed.
- Adjacent, 98034 ms: 88585c0864ccfabf75220cab20a2366119ce09ed84ac26e44dd371186941e71f. 69 passed; the same Pillow-dependent check skipped.
