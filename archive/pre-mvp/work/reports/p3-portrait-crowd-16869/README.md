# Borderland Keep · upright phone · LA1.1

MEASURED: The only peak was **94 enemies in view at step 35,200**. The two adjacent steps had 93 and 90. This result came from scanning the entire committed replay before drawing the frame, not from assuming the fixture was the peak.

![The rider surrounded by enemies at 09:07 on the upright phone](portrait.png)

## Count and fixture

The stock `traceOf` and `FINDERS.densestCrowd` scanned 39,531 states, including step zero. Of these, 38,288 had no overlay, no pause and no end. For each eligible state, `factsOf` counts an enemy if its centre lies within each half-extent of the camera plus the enemy radius on that axis. The first maximum wins ties. This counts enemies in view under the game's rule, not individually distinguishable silhouettes: partial edges, overlapping bodies and HUD coverage can affect what the eye can separate.

At 60 steps/s, 35,200 steps give 586.666… s. Rounded to milliseconds, this matches `config/showcase.json` → `units.sample.views.still1` at 586.667 s. The portrait replay uses the phone cap row, no kept-alive switch and seed 20261203. The screenshot is a stock software capture in its recorded window, not a physical phone test or a crop of a desktop picture.

## Playback evidence

- Clean build: `1ac669f1e848b70f1469d8f3e23cd1042a5eeeaf`; Node 20.20.2, Chromium 156.0.8078.48, SwiftShader. Native `phoneUpright`, interface on, flashing on, no diagnostic.
- Frame: step 35,200; world tick 34,090; wave tick 32,837 (547.283… s, HUD **09:07**); live, unfrozen, unpaused, no overlay, `hud/hud_wave`. Frame state hash `aa2ad37fe9f9ee18`.
- Browser capture: 107 checkpoints met through this frame. Separate full `checkFile` playback: 39,530 steps, 125/125 checkpoints and matching clear ending. Full trace end hash `aa929c878ccee2b0`.
- Replay SHA-256: `21451c05c0a3189549d82241ebf597bb05a875ba4deae761900f0d71dd1daf7c`.
- Original canvas PNG, unchanged: 1179 × 2556, 7,959,860 bytes, SHA-256 `c0bbb295575601dad5efe27a8804fb84525549e73b4ae8c6ee6bdf6c3de0a4fe`.

SC1 (finished view) and LA1 (land) in `references/approved/` are the visual references, not capture inputs. The frame shows broken paving, grass and rubble, with a ring of enemies around the rider and a bright strike to the lower right. The wide references' bridge and arch are not visible in this camera position. This records the primary sample, not an art approval.

## Reproduce from the clean build revision

Run from the repository root with the locked dependencies and a protected Chromium executable set in `SHOWCASE_BROWSER`. The scan uses only the stock replay modules; the fixture comparison follows selection of the maximum.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run build
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs';
import { openRules, checkFile } from './tools/lib/replay-run.mjs';
import { traceOf, keptAlive } from './tools/lib/judged-ride.mjs';
import { FINDERS } from './tools/lib/judged-find.mjs';
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const file = read('judged/la1-1-none-seed-20261203-phone-upright.json');
if (keptAlive(file)) throw Error('not a normal ride');
const rules = await openRules();
try {
  const {trace, hash} = traceOf(rules, file);
  const best = FINDERS.densestCrowd(trace);
  const eligible = trace.filter(t => t.overlay === null && !t.paused && !t.ended);
  const peak = Math.max(...eligible.map(t => t.inView));
  const peaks = eligible.filter(t => t.inView === peak).map(t => t.step);
  const fixture = read('config/showcase.json').units.sample.views.still1;
  console.log(best, hash, trace.length, eligible.length, peak, peaks, fixture.second);
  console.log(trace.slice(best.step - 1, best.step + 2).map(t => t.inView));
  const {equal, matched, checkpoints, endEqual} = checkFile(rules, file);
  console.log({equal, matched, checkpoints, endEqual});
} finally { await rules.close(); }
JS
npm run view -- --replay judged/la1-1-none-seed-20261203-phone-upright.json --tick 35200 --window phoneUpright --out out/work/Y16869
```
