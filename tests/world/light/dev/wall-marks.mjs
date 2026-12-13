// WHICH DANGER MARKS OF A STORED RIDE REACH A WALL OF THE MAP (the keeper's row O3094; the scene builder's word
// of Dec 11, 2026, 4:45 AM MT). The ride is played whole on the light's dev page (source served, no built site)
// and the page's own reading `wallMarks` is written down: a tool for finding a step to draw, held by no test.
//   node tests/world/light/dev/wall-marks.mjs --ride replays/la1-5-all-seed-0.json --window wide [--out <file>]
// It draws nothing and types no number of the game.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { createServer } from 'vite';
import { overlay, overlayFacts } from '../../floors/dev/overlay.mjs';
import { args, at, config } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`wall marks: there is no window "${name}" in config/showcase.json`); process.exit(1); }
if (typeof a.ride !== 'string') { console.error('wall marks: --ride <file> is needed'); process.exit(1); }
const RIDE = JSON.parse(readFileSync(at(a.ride), 'utf8'));
const OUT = typeof a.out === 'string' ? a.out : `out/work/floors/wall-marks/${basename(a.ride, '.json')}-${name}.json`;
/** --overlay <folder>: another's head's src/ served over this tree's (tests/world/floors/dev/overlay.mjs). */
const OVERLAY = typeof a.overlay === 'string' ? a.overlay : undefined;
const server = await createServer({
  configFile: false, root: at('.'), logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['tests/world/light/dev/light.html'] },
  cacheDir: at('out/work/light/.vite'),
  plugins: overlay(OVERLAY),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version } = await launch({ gpu: false });
const { width, height } = cfg.windows[name];
try {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  await page.goto(`${base}/tests/world/light/dev/light.html`);
  await page.waitForFunction(() => Boolean(window.lightDev), null, { timeout: 120000 });
  const start = await page.evaluate((f) => window.lightDev.startRide(f), RIDE);
  // the whole ride: past its last input the run is played on until it ends or the bound of this tool is met
  const last = RIDE.inputs.reduce((m, i) => Math.max(m, i.tick), 0);
  const got = await page.evaluate((t) => window.lightDev.wallMarks(t), last + 1);
  const end = await page.evaluate((t) => window.lightDev.rideTo(t, 0), last + 1);
  const said = { made: `node tests/world/light/dev/wall-marks.mjs ${process.argv.slice(2).join(' ')}`, browser: version, ride: a.ride, window: name, width, height, level: start.level, view: start.view, playedToStep: end.tick, ended: end.end, label: 'A reading of the page, STATED: held by no test.', ...got, pageSaid: errors };
  mkdirSync(dirname(at(OUT)), { recursive: true });
  writeFileSync(at(OUT), `${JSON.stringify(said, null, 1)}\n`);
  console.log(`wall marks: ${a.ride}, ${name}: ${got.marks} marks, ${got.rows.length} rows of a mark at a bound, ${new Set(got.rows.filter((r) => r.clip === null).map((r) => r.id)).size} marks without the walls' clip; ${OUT}`);
} finally {
  await browser.close();
  await server.close();
}
