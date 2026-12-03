// The proof stills and clips of the marks (Q6), from the game's own page with the painters registered.
//   node src/world/marks/dev/still.mjs --replay <file> --steps 5850,7400 [--window wide|ipad|phoneUpright|phoneSideways|all]
//        [--clip <seconds>] [--stand-ins | --painted | --bare | --plan-look | --crimson-edge | --field] [--interface off] [--out <dir>]
// The page is the game's page (index.html), served by the pinned Vite from the source with one module put
// before the app's: src/world/marks/dev/install.ts, which registers the painters. With --stand-ins nothing is
// put there, and the picture is the scene's own stand-ins: the pair to hold a mark against. With --painted
// install-painted.ts is put there instead: it calls the world's door, which loads the level's packs: the
// marks on the painted floor (public/assets/ must hold the packs: Q1's). With --bare install-bare.ts is put
// there: the painted floor with no mark at all, the floor of the contrast screen (screen.py). With --plan-look install-plan.ts: the
// painted floor and the marks as the plan words them, the lower half of the ruled pair.
// The replay is played by the capture's own tool (tools/views.mjs, writeWindow): each still is the page at a
// step of the replay, its state held against the rules played headless. A replay of another data set is
// refused there as everywhere. The files go to out/work/marks-paint/ (git ignores it) unless --out names a place.
import { relative } from 'node:path';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';
import { windowNames, windowsAsked } from '../../../../tools/lib/game-page.mjs';
import { isRefusal, openRules, readReplay } from '../../../../tools/lib/replay-run.mjs';
import { headlessHashes, writeWindow } from '../../../../tools/views.mjs';

const a = args();
const cfg = config();
if (typeof a.replay !== 'string' || typeof a.steps !== 'string') {
  console.error('marks still: --replay <file> --steps <n,n,...> are needed');
  process.exit(1);
}
const steps = String(a.steps).split(',').map(Number);
const named = a.window === undefined ? [windowNames(cfg)[0]] : String(a.window).split(',');
const asked = named.includes('all') ? windowNames(cfg) : named;
const clip = a.clip === undefined ? null : Number(a.clip);
const out = typeof a.out === 'string' ? a.out : 'out/work/marks-paint';
const standIns = a['stand-ins'] !== undefined;
const painted = a.painted !== undefined;
const INSTALL = '/src/world/marks/dev/install.ts';
const PAINTED = '/src/world/marks/dev/install-painted.ts';
const bare = a.bare !== undefined;
const planLook = a['plan-look'] !== undefined;
const PLAN = '/src/world/marks/dev/install-plan.ts';
const BARE = '/src/world/marks/dev/install-bare.ts';
// --crimson-edge: install-crimson.ts, the painted floor and the look in use with the approved crimson edge.
const crimson = a['crimson-edge'] !== undefined;
const CRIMSON = '/src/world/marks/dev/install-crimson.ts';
// --field: install-field.ts, the painted floor, the marks and the field's painted numbers, on a trial pack.
const field = a.field !== undefined;
const FIELD = '/src/world/marks/dev/install-field.ts';

const rules = await openRules();
let code = 1;
try {
  let found = readReplay(a.replay);
  found = { path: relative(at('.'), found.path), replay: found.replay };
  try {
    rules.sim.refuseReplay(found.replay, rules.data);
  } catch (e) {
    console.error(`marks still: FAIL  ${a.replay}: ${isRefusal(e) ? `REFUSED (${e.name}): ` : ''}${e.message}`);
    process.exit(1);
  }
  const hz = rules.data.stepHz;
  const server = await createServer({
    configFile: at('vite.config.ts'), root: ROOT, logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
    cacheDir: at('out/work/marks-paint/.vite'),
    plugins: standIns ? [] : [{
      name: 'marks-dev-install',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => html.replace('<script type="module" src="/src/app/main.ts">',
          `<script type="module" src="${bare ? BARE : planLook ? PLAN : crimson ? CRIMSON : field ? FIELD : painted ? PAINTED : INSTALL}"></script>\n    <script type="module" src="/src/app/main.ts">`),
      },
    }],
  });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  const launched = await launch({ gpu: Boolean(a.gpu) });
  const headless = headlessHashes(rules);
  const results = [];
  try {
    for (const window of windowsAsked(asked, cfg)) {
      const common = { replay: found, anyWindow: true, diagnostic: 'none', interface: a.interface !== 'off' };
      const jobs = [];
      for (const step of steps) {
        const stem = `marks-s${step}-${window.name}${standIns ? '-standins' : bare ? '-bare' : planLook ? '-planlook' : crimson ? '-crimson' : field ? '-field' : painted ? '-painted' : ''}${a.interface === 'off' ? '-plain' : ''}`;
        if (clip === null) jobs.push({ ...common, file: `${stem}.png`, entry: { name: `${stem}.png`, kind: 'still', view: { tick: step, clock: 'step', window: window.name } } });
        else jobs.push({ ...common, file: `${stem}-${clip}s.mp4`, entry: { name: `${stem}-${clip}s.mp4`, kind: 'clip', view: { tick: step, clock: 'step', window: window.name, lengthSeconds: clip } } });
      }
      results.push(...await writeWindow(launched.browser, base, window, jobs, hz, hz, out, false, headless));
    }
  } finally {
    await launched.browser.close();
    await server.close();
  }
  for (const r of results) {
    if (r.fault) console.log(`marks still: FAIL  ${r.name} (${r.window}): ${r.fault}`);
    else console.log(`marks still: ${r.kind} ${r.file}: ${r.width} x ${r.height}, sha256 ${r.sha256.slice(0, 12)}; step ${r.step ?? `${r.firstStep} to ${r.lastStep}`}, ${r.stateEqual === 'headless' ? `state ${r.stateHash} equal to the rules played headless` : `${r.checkpointsMet ?? '?'} checkpoints met`}`);
  }
  code = results.length > 0 && results.every((r) => !r.fault) ? 0 : 1;
} finally {
  await rules.close();
}
process.exit(code);
