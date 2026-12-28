# First Lance flight on the native tablet

At 1024 × 768 CSS pixels, DPR 2, 100% text and zero insets, the first Lance now turns **22.43°** at most between consecutive moves, down from **87.57°**. This is the full-motion touch pick into weapon slot two, not a change to the entrance or award.

## What changed

The old route shrank the picture while holding its left edge fixed, then crossed horizontally before rising again. That pulled the centre left even though it started just one point right of home. The turn into C16 was nearly square.

For a bay already within half the destination art width of home, the new route eases the centre upward. It shrinks to the inset size before the rim, leaving room for the full slot width beside the live tags. Once clear, it eases across below the HUD. The existing flight share drives both movements.

Submitted centres at C15 and C16 were (63.15, 260.73) and (74.64, 236.27) in CSS pixels. At C12 the 36 × 36 allocation spanned x = 44–80. The choice still lasts 24 ticks: flight begins at C8 and reaches the first HUD art box at C23. The check requires one pick, no early award and no clipped traveller. Reduced motion lights the slot without a flight.

## Evidence and limits

The regression checks every pair of consecutive centre moves, rejects stalls and requires a cosine of at least √½ (45° maximum turn). Before the fix, C15 → C16 failed at 0.042465; reduced motion passed. Both passed unchanged after the fix. The clean run passed 47 cases in 12 files with no skips, todos or marked cases.

The 45° guard applies to the near flight only. Unchanged DPR 1 first-deal samples peaked at 87.57° for Lance, 49.24° for Blight Curse and 47.36° for Troll’s Heart. The separate paid redraw samples for Iron Bulwark, Longbow and Spiked Flail peaked at 0°, 0° and 4.15°. These are submitted draw measurements, not browser or hardware captures. They do not establish smoothness for distant DPR 2 cards.

## Reproduction

Use Node 20.20.2 and npm 10.8.2 in a fresh checkout. For the focused Vitest command use only `tests/app/tablet-flight-14937.test.ts` at `a0c8fdd6` (red) and `c9f6fea5` (green). The full commands below check the latter. Set STAGE to a fresh absolute output directory outside the checkout for each run.

```bash
set -euo pipefail
umask 077
: "${STAGE:?Set a fresh output directory}"
npm ci --ignore-scripts --no-audit --no-fund --no-update-notifier
export npm_config_offline=true npm_config_update_notifier=false npm_config_audit=false npm_config_fund=false
node tools/plan-values.mjs --check
node node_modules/typescript/bin/tsc --noEmit --singleThreaded
files=(tests/app/tablet-{flight-14937,native-dense-11840,native-controls-11848,refit-lance-11828,paid-first-11637,flight-10814,calm-10843,relic-10915,first-single-relic-11750,pick-handoff-11721,quiet-layout-10869,gear-11300}.test.ts)
timeout -k 5 440 nice -n 10 node node_modules/.bin/vitest run "${files[@]}" \
  --maxWorkers=1 --no-file-parallelism --fsModuleCache=false \
  --reporter=default --reporter=json --outputFile.json="$STAGE/result.json" \
  --reporter="$PWD/tools/lib/as-marked-reporter.mjs"
```

The plan check passed and TypeScript 7.0.2 exited silently. SHA-256 digests identify these runs; timing fields vary on replay.

| Record | SHA-256 |
| --- | --- |
| Focused red JSON | `41c4fe414d06806ed08f765c6226540da0d1a492176f1cf1b37136cc24d769c9` |
| Focused green JSON | `2732b253b9ec7aba9636a27520d321eca2773975551e5db7f08a0bdc26ae0958` |
| Clean 47-case JSON | `375d4e4bb163840c1b8eec4b8de00a8bb6780a751c67ca439d22cd0f37b76a70` |
| Clean run stdout | `4090275214b3fbb23e1fa56917b5151cba58ed5f1f4ca29b38ec4bef549e3fe6` |
