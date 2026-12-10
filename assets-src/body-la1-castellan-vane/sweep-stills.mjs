// THE GAME'S OWN STILLS OF CASTELLAN VANE'S SWEEP, Phase I: the guard he tells from, the tell's four keys and the
// strike's first key (the lead's ruling of Dec 5, 2026, 5:05 PM MT on the tell cut smaller by code: `shown by the
// games own stills of guard, tells 1 to 4 and strike on the built page, wide and upright phone at 100 and 300
// percent, not laid by script`). It drives the bodies' dev page as its owner's own lord-still.mjs does
// (src/world/bodies/dev/, read here and not changed): the real rules of his level, the seed, the game's painted
// floor and marks, the page's meeting rider kept alive, and the lord as the code lays him (src/world/bodies/lord.ts)
// from the pack the page makes of assets-src/. Nothing of the rules is touched and no picture is laid by this script.
//   node assets-src/body-la1-castellan-vane/sweep-stills.mjs --out out/work/bodies-q4/vane-cure1/<name>
//        [--seed 1] [--level LA1.10] [--windows wide,phoneUpright] [--within 1500] [--nopack]
// HOW: it rides from step to step of the fight (the page's rideToPose) and asks the page which key his painter laid
// (where().key). The latest step that shows the guard's key is stilled; at the first step that shows a key of the
// sweep's tell after a guard it rides on a tick at a time and takes a still of each new key, to the strike's first
// key, and ends. A STILL IS TAKEN AT THE KEY'S FIRST TICK AT WHICH NO HIT'S FLASH LIES ON HIM: the meeting rider
// strikes him, and for the ticks of a hit's flash the game lays his white shape over the key (the first run of this
// script stilled tell 1 white). THE PICTURE IS ASKED: the page's count of flashes (flashes()) does not count a lord
// (its second run counted none and stilled him white again), and where() hands no flag of a hit. So each still is
// decoded here and the share of wholly white px in a box over his feet is taken: the game lays the hit's flash as
// his whole shape in pure white, and his painted steel holds next to none. A still over `WHITE_SHARE` is passed
// over; each still's record says its share and how many ticks of its key were passed.
// Writes <out>/sweep-<window>-<n>-<key>.png and <out>/SWEEP.json (each still: its tick, the key laid, his place in
// px, the px a L, his facing, the key's first tick).
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';
import { pageRowOf } from '../../src/world/bodies/dev/rows.mjs';
import { decodePng } from '../../pipeline/art/lib/png.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies-q4/vane-cure1/stills';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const level = typeof a.level === 'string' ? a.level : 'LA1.10';
const within = typeof a.within === 'string' ? Number(a.within) : 1500;
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
/** The keys by their names in his part (assets-src/body-la1-castellan-vane/part.json): the sets, not numbers of the game. */
const GUARD = 'p1-guard-1';
const TELL = 'p1-v1-tell-';
const LAST = 'p1-v1-strike-1';
/** The most ticks ridden one by one from the tell's first key to the strike's: the script's own stop, no number of the game. */
const MOST_TICKS = 2000;
/** PICKS of this script: the box over his feet that is read for a flash, in L (half its breadth, its top and its bottom over the feet), and the share of wholly white px in it over which he is called flashed. */
const BOX_HALF_L = 1.2, BOX_TOP_L = 2.4, BOX_BOTTOM_L = 0.3;
const WHITE_SHARE = 0.03;

if (!a.nopack) {
  const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
  if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
}
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const stills = [];
const said = {};
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
    const row = pageRowOf(name);
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${base}/src/world/bodies/dev/index.html`);
    await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 120000 });
    await page.evaluate(() => window.bodiesDev.load());
    await page.evaluate(() => { window.bodiesDev.floorOn(); window.bodiesDev.marksOn(); });
    const hz = await page.evaluate(() => window.bodiesDev.setting('sim_step_hz'));
    await page.evaluate(([s, r, l]) => { window.bodiesDev.ride('meet'); window.bodiesDev.startRun(r, s, true, null, l); window.bodiesDev.paint('on'); }, [seed, row, level]);
    const shot = async (id) => {
      const s = await page.evaluate((i) => { const url = window.bodiesDev.png(0); return { url, at: window.bodiesDev.where(i) }; }, id);
      if (!s.at) return s;
      // the share of wholly white px in the box over his feet
      const p = decodePng(pngBytes(s.url));
      const x0 = Math.max(0, Math.round(s.at.px - BOX_HALF_L * s.at.pxPerL)), x1 = Math.min(p.width, Math.round(s.at.px + BOX_HALF_L * s.at.pxPerL));
      const y0 = Math.max(0, Math.round(s.at.py - BOX_TOP_L * s.at.pxPerL)), y1 = Math.min(p.height, Math.round(s.at.py - BOX_BOTTOM_L * s.at.pxPerL));
      let white = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * p.width + x) * 4; if (p.data[o] === 255 && p.data[o + 1] === 255 && p.data[o + 2] === 255) white++; }
      return { ...s, white: (x1 > x0 && y1 > y0) ? white / ((x1 - x0) * (y1 - y0)) : 0 };
    };
    const lit = (s) => s.white > WHITE_SHARE;
    const mine = [];
    const steps = [];
    let guard = null;
    let done = false;
    while (!done) {
      const step = await page.evaluate(([w]) => window.bodiesDev.rideToPose(w, 0), [within]);
      if (!step) break;
      let s = await shot(step.id);
      steps.push(`${step.since}:p${step.phase}-${step.pose}:${s.at?.key ?? ''}`);
      if (!s.at) continue;
      if (s.at.key === GUARD) { if (!lit(s)) guard = { ...s, tick: step.tick, first: step.tick, pose: step.pose, phase: step.phase, card: step.card }; continue; }
      if (!s.at.key.startsWith(TELL) || guard === null) continue;
      mine.push(guard);
      let tick = step.tick, key = '', first = tick, taken = true;
      for (let n = 0; n < MOST_TICKS; n++) {
        if (s.at && s.at.key !== key) {
          if (!taken) throw new Error(`${name}: every tick of ${key} from ${first} carried a hit's flash: no still of it`);
          key = s.at.key; first = tick; taken = false;
          if (!key.startsWith(TELL) && key !== LAST) break;
        }
        if (s.at && !taken && !lit(s)) {
          taken = true;
          mine.push({ ...s, tick, first, pose: s.at.state, phase: step.phase, card: step.card });
          if (key === LAST) { done = true; break; }
        }
        tick = (await page.evaluate((sec) => window.bodiesDev.rideTo(sec), (tick + 1) / hz)).tick;
        s = await shot(step.id);
      }
      if (!done) { mine.length = 0; guard = null; }      // the tell was broken off before the strike: the next one
    }
    said[name] = steps;
    mine.forEach((m, i) => {
      const file = `${OUT}/sweep-${name}-${i + 1}-${m.at.key}.png`;
      writeFileSync(at(file), pngBytes(m.url));
      stills.push({ file, window: name, width, height, capRow: row, seed, level, tick: m.tick, keyFirstTick: m.first, whiteShare: Number(m.white.toFixed(4)), pose: m.pose, phase: m.phase, card: m.card, at: m.at });
    });
    console.log(`vane sweep stills: ${name}: ${mine.length} stills: ${mine.map((m) => `${m.tick}(${m.tick - m.first} passed, white ${m.white.toFixed(3)}):${m.at.key}`).join(' ')}`);
    if (mine.length === 0) { failed = true; console.error(`vane sweep stills: ${name}: no sweep's tell after a guard was reached within ${within} s; the steps: ${steps.join(' ')}`); }
    if (errors.length) { failed = true; console.error(`vane sweep stills: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/SWEEP.json`), JSON.stringify({ browser: version, drawing, seed, level, rider: 'meet', keptAlive: true, windows: WINDOWS, steps: said, stills }, null, 2) + '\n');
  console.log(`vane sweep stills: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
