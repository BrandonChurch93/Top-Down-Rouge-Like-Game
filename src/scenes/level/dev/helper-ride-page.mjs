// THE HELPERS' PAGE RIDE (the mapper's row O665: "the helpers' own page ride ... NOT DONE: the same ride on the
// main that holds T33"; the keeper's line of Dec 12, 2026, 12:24 AM MT), from the dev page (dev/index.html):
//   node src/scenes/level/dev/helper-ride-page.mjs [--window wide] [--level LA1.8] [--seed 20261202] [--enough 3]
//        [--lengths 3] [--most 0] [--packs] [--main <sha>]
// The ride is the real rules' on a level whose fight calls helpers (dev.ts, helperRide; helper-ride.ts,
// helperRideOf): not a first run, the knight kept alive and standing, until `enough` strikes of helpers were
// seen with their tell in the page's own list, the run's end, or the steps spent (`most`, or `lengths` times
// the level's length where `most` is 0). --packs: the level's packs are entered first, so the painters of
// src/world/ answer; without it the page stands on its stand-ins.
// WHAT IS SAID (FACTS.json and the lines printed): how the ride ended, its steps and tick, and by body and
// card: the strikes, those with a tell, the tell's least and most ticks, the tells the picture held, those
// with a mark on the floor, those with the wind-up said.
// IT FAILS (exit 1) where the ride did not end on enough strikes, where a strike had no tell, where a tell
// the picture held had neither a mark on the floor nor the wind-up, or on an error of the page.
// No picture is drawn and none is written: the stills of a helper's tell wait on the look sample.
// THE FIGURES ARE HAND-SET, and say so in their first words: the ride is no player's way to the fight (the
// level named by hand, not a first run, the knight kept alive and standing).
// The page is served by the pinned Vite from the source, with no build; the browser is the machine's own
// Chromium through playwright-core, headless. FACTS.json goes to out/work/scene/o665/ (git ignores it).
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';
import { lineWord } from './still-asks.mjs';

const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`helper ride: there is no window "${name}" in config/showcase.json`); process.exit(1); }
// The script's own asks, not the game's: a level of the first land whose first fight calls helpers (src/data/levels.json), the bed's first seed (tests/sim/integration/bed.ts), the strikes that are enough, the bound in level lengths.
const level = typeof a.level === 'string' ? a.level : 'LA1.8';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const enough = typeof a.enough === 'string' ? Number(a.enough) : 3;
const lengths = typeof a.lengths === 'string' ? Number(a.lengths) : 3;
const most = typeof a.most === 'string' ? Number(a.most) : 0;
const packs = Boolean(a.packs);
const ROW = 'computer';
const OUT = 'out/work/scene/o665';
const PAGE = '/src/scenes/level/dev/index.html';
// What the ride was handed (tests/sim/cards/outside-rides.list.ts: dev.ts makes its sim of a start of its own).
const HAND_SET = 'the level named by hand, not a first run, the knight kept alive and standing';
// The main the tree stands on is named by hand (--main): a clone that fetches no branch name holds a stale origin/main.
const main = typeof a.main === 'string' ? a.main : 'unnamed';
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim().slice(0, 8);
const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();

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
const fail = (why) => { failed = true; console.error(`helper ride: FAILED: ${why}`); };
try {
  mkdirSync(at(OUT), { recursive: true });
  const { width, height } = cfg.windows[name];
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const outside = [];
  const errors = [];
  // Nothing is asked of another site: a request that is not to this server is refused and counted.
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
  let world = null;
  if (packs) {
    world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || world.faults.length) throw new Error(`the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
  }
  const started = process.hrtime.bigint();
  const got = await page.evaluate(([r, lv, s, m, l, n]) => window.sceneDev.helperRide(r, lv, s, m, l, n), [ROW, level, seed, most, lengths, enough]);
  const facts = { playersRide: false, handSet: HAND_SET, window: name, width, height, browser: version, drawing, main, line: lineWord(branch), head, packs, world, rideMs: Math.round(Number(process.hrtime.bigint() - started) / 1e6), ride: got };
  console.log(`helper ride: HAND-SET: ${HAND_SET}`);
  console.log(`helper ride: ${name}, ${got.level}, seed ${got.seed}${packs ? ', the packs entered' : ', stand-ins'}: ${got.end} after ${got.steps} steps of ${got.most}, tick ${got.tick}; strikes of helpers ${got.strikes}, their tell in the picture ${got.seen}`);
  for (const r of got.rows) {
    console.log(`  ${r.body}, ${r.card}: strikes ${r.strikes}, with a tell ${r.told}, tell ${r.least} to ${r.most} ticks, listed ${r.listed}, a mark on the floor ${r.marked}, the wind-up ${r.wound}`);
    if (r.told < r.strikes) fail(`${r.body}, ${r.card}: ${r.strikes - r.told} strikes with no tell before them`);
  }
  if (got.end !== 'enough') fail(`the ride ended ${got.end} with ${got.seen} of ${got.enough} strikes of helpers seen`);
  if (got.unwarned > 0) fail(`${got.unwarned} tells the picture held had neither a mark on the floor nor the wind-up`);
  if (errors.length || outside.length) fail(`${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`);
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
  console.log(`helper ride: ${failed ? 'FAILED' : 'done'}: ${OUT}/FACTS.json, main ${main}, head ${head}`);
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
