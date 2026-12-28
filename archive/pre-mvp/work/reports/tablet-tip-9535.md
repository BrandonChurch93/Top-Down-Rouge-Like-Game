# Tablet first-hand lessons after resize

Base: trial/phase2-9495 at 560ccb70498edcdc46aa4d414195db820fc0be62. The reported Level 2 example (T621, HP45, 18 kills) was a lead observation, not a browser result from this branch. This change has a native regression result, not clean external custody. **Run a fresh independent check from the branch before integration.**

## Reproduction and ownership

The test earns an opening hand on the real core and uses the installed presenter, submit route and composed controls. It starts at touch 1024×768, DPR 1, zero insets, changes to 1000×750, arms and cancels Hold and Banish, then returns. The old frame must expire. A waiting tap must not acquire a new pair. The test checks both instructions where due, visible text and rounded design-space control geometry, equipment count and separation, New per face, unchanged offers and charges, no pick and no small-resize pause. It uses core actions, not synthetic browser taps.

- At 100 and 125, a visible submitted Tracery frame and the current core's pair record are both required. A change of layout invalidated the contact, so falling through to ordinary or another fit changed the page. The new idle path rebinds the live presenter and fits the stock hand afresh. It checks the current safe box, actual targets, kit composition, both credit depths and the submitted page. It never installs a new Tracery contact landing or refresh. The independent ordinary page is still the fallback.
- At 100, the measured HUD replaces only the hidden build strip on the projected pair. The live armed tool form uses its own title, accounting for the difference between pinned HUD and rounded block origins. Equipment comes from the current HUD binding; the row installer compares controls and foreground before accepting. The reference and question paths remain separate.
- For the three text sizes, the live touch Hold/Banish forms may use the existing measured rim-caption check on the centred DPR 1 tablet. The secondary rank text is hidden only for a fitting New badge. At 150 the open pane repeats the selected card and must be checked separately. No new pair is due there.

No changes to stock tests, data, saves, replay, gameplay, input dispatch, the pause threshold or other families. The projection is limited to a landscape CSS-pixel tablet, the same stock source, first hand/op 1 and idle pick. This is not a general solution for rotation, other densities, a held read or a post-Banish replacement.

## Red before production

1. 0d0f64d269c574b6f8b3358220fdee6e7a74872d retained the original test. Four failures, two passes. The extra failure was a test ownership error: the unsubmitted 150 picture was correctly fitted rather than ordinary.
2. 1bb81229df8e820940680e4d11d4cea1fa868e8c corrected the negative control separately (+12/−1). A fresh idle Bay may open without a prior landing. Require its current fitted frame, open selector 0 and matching pane, four faces, four New labels, 12 slots, one unclipped first instruction wrapping over two lines, no charges instruction and no pair credit. At 100/125 the unsubmitted page must still be ordinary.
3. Corrected RedB: all three negative controls passed. Only the submitted stories failed at the aggregate comparison, line 151. There were 16 differences at 100 (including loss of the charges tip, changed layout/copy, 0/12 armed slots and repeated New), 11 at 125 (layout/copy and repeated New) and two at 150 (eight instead of four New in each armed mode). No production change preceded this result.
4. 63673853b237ffcbc0197bcca19bdffd45f3f81c is the four-file production change (+80/−24). GreenD: eight files, 27 passed, zero failed, skipped or todo. No marked tests, empty stderr. Native invocation took 32.485 s, 37.800 s with supervision. No second green run.

## Independent check

Use a fresh checkout, dependencies and output directory. Below, NODE is the absolute Node 20.20.2 binary, OUT a fresh private output directory and PWD the repository root. The native command used one worker; the two red commands selected only the first test file with separate output paths.

```sh
timeout -k 5 440 /usr/bin/nice -n 10 "$NODE" node_modules/.bin/vitest run \
  tests/ui/tablet-tip-9535.test.ts tests/ui/scaled-tablet-9490.test.ts \
  tests/ui/tablet-new-9455.test.ts tests/ui/hand-tracery-stage.test.ts \
  tests/ui/hand-cloister-stage.test.ts tests/ui/hand-cloister-route-stage.test.ts \
  tests/ui/hand-cloister-caption-stage.test.ts tests/ui/hand-filigree-stage.test.ts \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$OUT/native.json" \
  --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
```

Native JSON receipts (bytes, SHA-256):

- Red: 6022, f09db300ed37dded3bc82846cc9cfbd3664db70d5b2039640ab8a1af3024261e
- RedB: 5081, 3d968923e87999a06770dc23121adfa949a51a14b2e48dbb94fcaa4d8fbb2df4
- GreenD: 10375, 76d02be508e6ff6f3338f17980dc043da310a6f445dd4e8e207b55d048c261d0

## Exceptions and handoff

- Checkout validation stopped on an added private dependency checker; the next validator omitted the runtime proof from its expected inventory. Both refusals were retained. Later custody checks verified the inventory without replaying checkout/runtime. npm reported a Vitest engine warning. Offline graph checks found the new Tracery-to-rows import with no change to active files, cycle records or writer inventory.
- Original Red stopped after the unexpected fourth failure; its supervisor drained an adopted process with signal 9. The native result is preserved, not counted as a clean run. RedB was separately authorized with fresh private paths and prior cache signature checked.
- A private preflight attempted to enumerate a not-yet-created Green directory. The supervisor creates it only upon stage entry. The subsequent Green admission refused a matched inherited shared memory max increase of 311 before spawning any process. A replacement audit guard had a syntax error before launch. The separately compiled successor confirmed no Green outputs, another matched +310 across the idle gap, unchanged pod, leaf, local and other counters, and the approved shared headroom at audit. GreenD ran under double-bracket checks with no additional event change.
- On 2026-12-25 UTC GreenD finished six quiet observations at 21:25:17.438. At 21:25:22.987 I accidentally overwrote an earlier private post.py while adding a helper of the same name. The precommit custody check refused before Git ran. The old 2769-byte helper is unavailable; its retained SHA-256 is 67c400960a8275e0a1c84fde2e59e252f25812cf2cfbc4148e737b745cbbc46f. The replacement is 858 bytes, SHA-256 3e13f417faa6845cd54a8856f07041a156ba3be054612b3378ee88d0cff91191. This was the sole difference among 41 private custody entries. The offline comparison separately matched the project source, Git metadata, runtime, dependencies, cache, native receipts and logs. No restoration or test replay. Authorization to publish the exact patch accepted only this documented discrepancy.

The independent team still needs to check the branch natively and verify the physical touch route, both lesson lines, border margins, readouts, equipped art and ranks, single labels, cancellation, fresh taps and the larger-resize pause boundary in browser. No browser, full suite, build, typecheck or integration result is claimed here.
