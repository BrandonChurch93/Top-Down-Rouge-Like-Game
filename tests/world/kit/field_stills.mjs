// O238, the pair of the kit's field pictures in a run: the game's own page stilled twice at a step of a
// committed replay, first as it stands (the field's numbers and an enemy's health mark painted from the kit's
// frames `ui-kit/digit_0` to `digit_9` and the health mark's three, src/world/marks/field.ts), then with the
// shared pack answered WITHOUT those frames, so that the door's `installField` names no painter and the
// scene's stand-in digits and bar show. Nothing else differs between the two pictures: the floor, the bodies,
// the marks and the interface are the same page's.
//   node tests/world/kit/field_stills.mjs --replay replays/<file> --steps <n,n,...> [--window wide|...|all] [--bare] [--out <dir>]
// The page is the game's (index.html), served by the pinned Vite from the source; the replay is played by the
// capture's own tool (tools/views.mjs, writeWindow: each still is the page at a step, its state held against
// the rules played headless). The pattern is the marks' painter's (src/world/marks/dev/still.mjs); what is
// held back is this tool's own. Not a test; the sheet is composed from these by assets-src/ui-kit/proof_field_run.py.
// The files go to out/work/stills/kit-field/ (git ignores it) unless --out names a place. No number of the
// game is typed: the windows are the config's, the frames' names are the part's (assets-src/ui-kit/part.json).
import { readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../tools/lib.mjs';
import { launch } from '../../../tools/browser.mjs';
import { windowNames, windowsAsked } from '../../../tools/lib/game-page.mjs';
import { isRefusal, openRules, readReplay } from '../../../tools/lib/replay-run.mjs';
import { headlessHashes, writeWindow } from '../../../tools/views.mjs';

const a = args();
const cfg = config();
if (typeof a.replay !== 'string' || typeof a.steps !== 'string') {
  console.error('kit field stills: --replay <file> --steps <n,n,...> are needed');
  process.exit(1);
}
const steps = String(a.steps).split(',').map(Number);
const named = a.window === undefined ? [windowNames(cfg)[0]] : String(a.window).split(',');
const asked = named.includes('all') ? windowNames(cfg) : named;
const out = typeof a.out === 'string' ? a.out : 'out/work/stills/kit-field';
const PART = JSON.parse(readFileSync(at('assets-src/ui-kit/part.json'), 'utf8'));
const PACK_FILE = `public/assets/${PART.pack}/pack.json`;
const PACK_PATH = `/assets/${PART.pack}/pack.json`;
const OWN = `${PART.part}/`;

/** The shared pack's list without the kit's frames: every other row as it lies. */
function withoutTheKit() {
  const pack = JSON.parse(readFileSync(at(PACK_FILE), 'utf8'));
  const held = Object.keys(pack.frames).filter((name) => name.startsWith(OWN));
  for (const name of held) delete pack.frames[name];
  return { text: JSON.stringify(pack), held };
}

const rules = await openRules();
let code = 1;
try {
  let found = readReplay(a.replay);
  found = { path: relative(at('.'), found.path), replay: found.replay };
  try {
    rules.sim.refuseReplay(found.replay, rules.data);
  } catch (e) {
    console.error(`kit field stills: FAIL  ${a.replay}: ${isRefusal(e) ? `REFUSED (${e.name}): ` : ''}${e.message}`);
    process.exit(1);
  }
  const hz = rules.data.stepHz;
  const launched = await launch({ gpu: Boolean(a.gpu) });
  const headless = headlessHashes(rules);
  const results = [];
  try {
    for (const hold of [false, true]) {
      const bare = hold ? withoutTheKit() : null;
      if (bare) console.log(`kit field stills: the pack ${PART.pack} answered without ${bare.held.length} frames of the part ${PART.part}: ${bare.held.join(', ')}`);
      const server = await createServer({
        configFile: at('vite.config.ts'), root: ROOT, logLevel: 'error',
        server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
        cacheDir: at('out/work/stills/kit-field/.vite'),
        plugins: [{
          name: 'kit-field-page',
          configureServer(dev) {
            if (!bare) return;
            dev.middlewares.use((req, res, next) => {
              const path = (req.url ?? '').split('?')[0];
              if (!path.endsWith(PACK_PATH)) { next(); return; }
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(bare.text);
            });
          },
        }],
      });
      await server.listen();
      const base = `http://127.0.0.1:${server.httpServer.address().port}`;
      try {
        for (const window of windowsAsked(asked, cfg)) {
          const common = { replay: found, anyWindow: true, diagnostic: 'none', interface: true };
          // --bare: each still once more with the interface off (the same page, step and pack), so that the
          // sheet can read which pixels the interface lies over and where a figure stands whole under it.
          const jobs = steps.flatMap((step) => (a.bare ? [true, false] : [true]).map((face) => {
            const name = `field-s${step}-${window.name}-${hold ? 'standin' : 'painted'}${face ? '' : '-bare'}.png`;
            return { ...common, interface: face, file: name, entry: { name, kind: 'still', view: { tick: step, clock: 'step', window: window.name } } };
          }));
          results.push(...await writeWindow(launched.browser, base, window, jobs, hz, hz, out, false, headless));
        }
      } finally {
        await server.close();
      }
    }
  } finally {
    await launched.browser.close();
  }
  for (const r of results) {
    if (r.fault) console.log(`kit field stills: FAIL  ${r.name} (${r.window}): ${r.fault}`);
    else console.log(`kit field stills: ${r.file}: ${r.width} x ${r.height}, sha256 ${r.sha256.slice(0, 12)}; step ${r.step}, ${r.stateEqual === 'headless' ? `state ${r.stateHash} equal to the rules played headless` : `${r.checkpointsMet} checkpoints met`}`);
  }
  code = results.length > 0 && results.every((r) => !r.fault) ? 0 : 1;
} finally {
  await rules.close();
}
process.exit(code);
