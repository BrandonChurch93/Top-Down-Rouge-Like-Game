// THE CENSER'S CAP ON THE PIXELS (kit/addenda/022 and 049; the lead's orders of Dec 8, 2026, 11:17 AM,
// 11:31 AM, 11:41 AM and 11:57 AM MT; view.ts, SMOKE_LAYER), from the dev page (dev/index.html):
//   node src/scenes/level/dev/smoke-cap.mjs [--windows wide,ipad,phoneUpright,phoneSideways]
// In each window the dev page lays, on its demo state, a look of the Censer and another ground look, each
// by a painter of the page's own that says the word of a listed look and asks the WHOLE over the whole
// window (dev.ts, smokeProbe: the most a painter can ask), with no mark and with one round mark about the
// knight. The ground looks alone are drawn over black and over white and every pixel's opacity is read in
// whole steps of a channel. The game's packs are entered (the shared pack and the level's land), for the
// marks' painter alone: inside a mark is answered by the mark AS PAINTED (in-mark.ts, R87).
// HELD, each with no allowance (a step of a channel over is over):
//   1. the smoke alone, no mark: no pixel over `censer_smoke_alpha_max_outside_mark`;
//   2. another ground look alone, no mark: no pixel over `weapon_ground_alpha_max` (rule 3 of 049);
//   3. the two together, no mark: no pixel over the smoke's setting (RULE 4 of 022);
//   4. the two together and a mark: inside it no pixel over `weapon_ground_alpha_max` (RULE 2 of 022),
//      outside it and on its edge none over the smoke's setting;
//   5. the smoke alone and a mark: inside it no pixel over the smoke's setting times
//      `effect_in_mark_alpha` (RULE 2: "the smoke there at 0.18 at most");
//   6. another ground look alone and a mark: no pixel over `weapon_ground_alpha_max` anywhere.
// RED CONTROL: the two together, no mark, with the cap switched off (view.ts, setGroundCapped) read over
// the smoke's setting.
// Every bound is read from the page, which reads it from the data by its name: none is typed here.
// Exit 1 where a bound is passed, where the control does not bite, or on an error of the page.
// FACTS.json goes to out/work/scene/censer/ (git ignores it).
// The page is served by the pinned Vite from the source, with no build; the browser is the machine's own
// Chromium through playwright-core, headless.
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`smoke cap: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const ROW_OF = { wide: 'computer', ipad: 'ipad', phoneSideways: 'phone', phoneUpright: 'phone' };
const OUT = 'out/work/scene/censer';
const PAGE = '/src/scenes/level/dev/index.html';
/** The cells: what is laid, whether a mark stands. */
const CELLS = [
  { what: 'smoke', marked: false }, { what: 'other', marked: false }, { what: 'both', marked: false },
  { what: 'both', marked: true }, { what: 'smoke', marked: true }, { what: 'other', marked: true },
];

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
const fail = (why) => { failed = true; console.error(`smoke cap: FAILED: ${why}`); };
const facts = { level, browser: version, drawing, windows: [] };
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const name of names) {
    const { width, height } = cfg.windows[name];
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
    const row = { window: name, width, height, world, cells: [] };
    const probe = (what, marked, capped) => page.evaluate(([r, w, m, on]) => {
      window.sceneDev.setGroundCapped(on);
      window.sceneDev.load('demo', r, 0);
      const out = window.sceneDev.smokeProbe(w, m);
      window.sceneDev.setGroundCapped(true);
      return out;
    }, [ROW_OF[name], what, marked, capped]);
    for (const { what, marked } of CELLS) {
      const m = await probe(what, marked, true);
      // The bounds, in whole steps of a channel: a reading is a whole number of steps, so "at or under" a bound that is none is "at or under its floor".
      const smoke = Math.floor(m.smokeMost), ground = Math.floor(m.groundMost), smokeIn = Math.floor(m.smokeInMark);
      const outBound = what === 'other' ? ground : smoke;
      const inBound = what === 'smoke' ? smokeIn : ground;
      row.cells.push({ what, marked, ...m, outBound, inBound: marked ? inBound : null });
      console.log(`smoke cap: ${name} ${width}x${height} ${what}${marked ? ' and a mark' : ', no mark'}: outside a mark ${m.outLeast} to ${m.outMost} of 255 on ${m.outCount} px (the bound ${outBound})${marked ? `; inside it ${m.inLeast} to ${m.inMost} on ${m.inCount} px (the bound ${inBound}); on its edge at most ${m.edgeMost} on ${m.edgeCount} px (the bound ${outBound})` : ''}; layers shown ${m.layers}`);
      if (m.outCount === 0) fail(`${name} ${what}: no pixel lies outside a mark`);
      if (m.outMost > outBound) fail(`${name} ${what}${marked ? ' and a mark' : ''}: outside a mark a pixel reads ${m.outMost} of 255, over ${outBound}`);
      if (m.outMost === 0) fail(`${name} ${what}: the probe shows on no pixel outside a mark`);
      if (marked) {
        if (m.inCount === 0) fail(`${name} ${what}: no pixel lies inside the mark`);
        if (m.inMost > inBound) fail(`${name} ${what} and a mark: inside the mark a pixel reads ${m.inMost} of 255, over ${inBound}`);
        if (m.inMost === 0) fail(`${name} ${what}: the probe shows on no pixel inside the mark`);
        if (m.edgeMost > outBound) fail(`${name} ${what} and a mark: on the mark's edge a pixel reads ${m.edgeMost} of 255, over ${outBound}`);
      } else if (m.inCount !== 0 || m.edgeCount !== 0) fail(`${name} ${what}: ${m.inCount + m.edgeCount} pixels lie in a mark and none was laid`);
    }
    // RED CONTROL: the cap off.
    const c = await probe('both', false, false);
    row.control = c;
    console.log(`smoke cap: ${name} CONTROL (the cap off), both, no mark: outside a mark ${c.outLeast} to ${c.outMost} of 255 (the smoke's setting ${Math.floor(c.smokeMost)})`);
    if (!(c.outMost > Math.floor(c.smokeMost))) fail(`${name}: the control with the cap off reads ${c.outMost} of 255, not over the smoke's setting: the measure does not bite`);
    if (errors.length || outside.length) fail(`${name}: errors ${errors.join(' | ') || 'none'}; asked of another site ${outside.join(' ') || 'nothing'}`);
    facts.windows.push(row);
    await context.close();
  }
  facts.passed = !failed;
  writeFileSync(at(`${OUT}/SMOKE-CAP.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
console.log(`smoke cap: ${failed ? 'FAILED' : 'passed'}; facts ${OUT}/SMOKE-CAP.json`);
process.exit(failed ? 1 : 0);
