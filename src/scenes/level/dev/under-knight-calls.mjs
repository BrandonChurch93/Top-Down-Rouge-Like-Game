// THE DRAW CALLS OF A PICTURE WITH THE KNIGHT'S STEEL PULSE AND FROST BREATH LIVE, before R124 and after it
// (kit/REQUESTS.md R124; owed with it: "the draw calls of a picture with a pulse live, before against after"),
// at each window's cap, from the dev page (dev/index.html):
//   node src/scenes/level/dev/under-knight-calls.mjs [--windows wide,ipad] [--level LA1.1] [--ages 1,2,3,5] [--gpu]
// In each window named (all four where none is): the dev page's crowd at the window's own cap row (dev.ts,
// load('cap', row): every body the row lets stand, its marks kept), the game's packs entered so that the
// painters of src/world/ answer, and by hand the pulse's circle and the breath's sector at the knight as the
// rules lay them, then some ticks on (dev.ts, loadUnderKnight). It is no ride of the rules.
// Per window and age, three pictures of the same state: with neither shape; BEFORE R124, both listed over
// the knight (the list of R124 emptied on the page alone, its own way back); and as the scene lists them
// NOW, in the pass of their own under the knight. Each picture is drawn twice and the second is counted:
// the calls the engine made of the card that draw (drawElements, drawArrays and their instanced kin), counted
// on the page's own WebGL 2 context from this script. The script FAILS where the picture before and the
// picture now do not differ in a pixel of the canvas (the two states would be one picture), or where no
// painter of the world answers for a shape.
// Facts to out/work/scene/r124/CALLS.json (git ignores it).
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';
import { openRules } from '../../../../tools/lib/replay-run.mjs';
import { windowStart } from '../../../../tools/lib/judged-ride.mjs';

const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`under-knight calls: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const AGES = typeof a.ages === 'string' ? a.ages.split(',').map(Number) : [1, 2, 3, 5];
const OUT = 'out/work/scene/r124';
const PAGE = '/src/scenes/level/dev/index.html';

const rules = await openRules();
const rows = {};
try {
  for (const n of names) rows[n] = (await windowStart(rules, cfg, n)).capRow;
} finally {
  await rules.close();
}

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
  cacheDir: at('out/work/scene/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const fail = (why) => { failed = true; console.error(`under-knight calls: FAILED: ${why}`); };
const facts = { level, browser: version, drawing, ages: AGES, windows: {} };
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const row = rows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [];
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || world.faults.length) fail(`${name}: the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
    const w = { width, height, capRow: row, ages: [] };
    for (const age of AGES) {
      const got = await page.evaluate(([r, n]) => {
        const stage = document.querySelector('canvas');
        const g = stage.getContext('webgl2');
        if (!window.calls) {
          window.calls = { draws: 0 };
          for (const word of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
            const real = g[word].bind(g);
            g[word] = (...args) => { window.calls.draws++; return real(...args); };
          }
        }
        const MODES = [['none', false, true], ['before', true, false], ['now', true, true]];
        const out = { draws: {}, parts: {}, bodies: 0, hazards: 0, pulsePainted: false, breathPainted: false };
        const px = {};
        for (const [mode, shapes, under] of MODES) {
          const state = window.sceneDev.loadUnderKnight(r, n, shapes, under, 'cap');
          out.pulsePainted = state.pulsePainted; out.breathPainted = state.breathPainted;
          window.sceneDev.show(0, 'none');
          window.calls.draws = 0;
          out.parts[mode] = window.sceneDev.show(0, 'none').parts;
          out.draws[mode] = window.calls.draws;
          const data = new Uint8Array(g.drawingBufferWidth * g.drawingBufferHeight * 4);
          g.bindFramebuffer(g.FRAMEBUFFER, null);
          g.readPixels(0, 0, g.drawingBufferWidth, g.drawingBufferHeight, g.RGBA, g.UNSIGNED_BYTE, data);
          px[mode] = data;
        }
        const differ = (p, q) => { let c = 0; for (let i = 0; i < p.length; i += 4) if (p[i] !== q[i] || p[i + 1] !== q[i + 1] || p[i + 2] !== q[i + 2]) c++; return c; };
        out.pxDiffer = { noneAgainstNow: differ(px.none, px.now), beforeAgainstNow: differ(px.before, px.now) };
        // The list as the game holds it: put back.
        const back = window.sceneDev.load('cap', r, 0);
        out.bodies = back.enemies; out.hazards = back.hazards;
        return out;
      }, [row, age]);
      if (!got.pulsePainted || !got.breathPainted) fail(`${name}, age ${age}: no painter of the world answers (pulse ${got.pulsePainted}, breath ${got.breathPainted})`);
      if (got.pxDiffer.noneAgainstNow === 0) fail(`${name}, age ${age}: the picture with the shapes is the picture without`);
      w.ages.push({ age, ...got });
      w.bodies = got.bodies; w.hazards = got.hazards;
      console.log(`under-knight calls: ${name} ${width}x${height}, cap row ${row}, ${got.bodies} bodies, ${got.hazards} hazards, ${age} ticks on: draw calls neither ${got.draws.none}, BEFORE R124 ${got.draws.before}, NOW ${got.draws.now}; px before against now ${got.pxDiffer.beforeAgainstNow}, neither against now ${got.pxDiffer.noneAgainstNow}`);
    }
    // The two states are told apart at one age at the least: else the count is of one picture twice.
    if (!w.ages.some((x) => x.pxDiffer.beforeAgainstNow > 0)) fail(`${name}: before and now differ in no pixel at any age`);
    if (errors.length || outside.length) fail(`${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`);
    facts.windows[name] = w;
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}
facts.failed = failed;
writeFileSync(at(`${OUT}/CALLS.json`), JSON.stringify(facts, null, 1) + '\n');
process.exit(failed ? 1 : 0);
