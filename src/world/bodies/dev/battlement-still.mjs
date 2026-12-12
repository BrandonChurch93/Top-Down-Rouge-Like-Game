// The stills of A BOSS THAT FLIES IN ITS OWN LEVEL, from the bodies' dev page (dev/index.html): the real rules of
// the level named, the seed, the game's own painted floor and marks, the page's meeting rider kept alive (dev.ts,
// ride 'meet'), and the boss as its painter lays it (../battlement.ts) from the pack the page makes of
// assets-src/. The page rides to the fight of the card named (dev.ts, rideToPose) and then takes a still of the
// game's window every few ticks for the seconds asked, cut to a strip about the body: so far to each side of its
// ground point, so far up (the room it climbs into) and down, as far as the window reaches. Beside each still the
// rules' own words of that tick (dev.ts, fightBody: the fight's pose, the attack, the body's word of where it is,
// its act). Nothing of the rules is touched.
//   node src/world/bodies/dev/battlement-still.mjs --seed <seed> --level LA1.4 --card "Battlement Gargoyle"
//        [--windows wide,phoneUpright] [--every 6] [--seconds 20] [--side 3.5] [--up 12] [--down 2]
//        [--within 1500] [--out out/work/bodies/battlement] [--nopack] [--whole swoop|all] [--skip 0]
//        [--steps [--swoop 1]]
// --steps: STEP BY STEP (the lead's order of Dec 5, 2026, 6:57 PM MT: "the wind-up and the dive step by step ...,
// the opening and the perch their first and last five steps"): the page rides the fight tick by tick and stills
// the steps of WANTED below, each chosen by the rules' own words of that tick (the role's phase, its attack, the
// phase's first tick and its last), until the tell that follows the first opening is shown. No tick is typed.
// --swoop: which Swoop of the fight is the one shown (1: the first; in LA1.4 the first ends early in a crash).
// Writes <out>/fly-<window>-<nnn>.png and <out>/FLY.json. The lengths of the strip are L of the page's own, no
// numbers of the game.
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const num = (v, d) => (typeof v === 'string' ? Number(v) : d);
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/battlement';
const seed = num(a.seed, 1);
const level = typeof a.level === 'string' ? a.level : 'LA1.4';
const CARD = typeof a.card === 'string' ? a.card : 'Battlement Gargoyle';
const within = num(a.within, 1500), EVERY = num(a.every, 6), SECONDS = num(a.seconds, 20);
const SIDE = num(a.side, 3.5), UP = num(a.up, 12), DOWN = num(a.down, 2);
/** --whole swoop: the attacks (the rules' own words) whose first dive is stilled as the whole window; AFTER: stills past its landing. The page's own. */
const WHOLE = typeof a.whole === 'string' ? a.whole.split(',') : ['swoop'];
const AFTER = 3;
/** --skip: seconds of the fight passed over before the first still (the stills keep the beat of --every from the fight's first tick). */
const SKIP = num(a.skip, 0);
const STEPS = Boolean(a.steps);
/** The page's own layout of --steps: how many steps a phase shows at its two ends, and one step in so many between. */
const ENDS = 5, FIRST = 6, THIRD = 3, SIXTH = 6;
const SWOOP = num(a.swoop, 1);
/**
 * WANTED: whether the step `i` (from 0) of a phase of `n` steps is stilled, by the rules' words; `first`: the first
 * phase of that word in the fight; `key`: the entry key's time in ticks (boss_entry_key_s).
 */
function wanted(pose, attack, i, n, key) {
  const toGo = n - i;
  // the Swoop's wind-up: its first steps each, one in three through the climb, the steps about its half each,
  // one of the spot alone, the last entry key and the step before it each
  if (pose === 'tell' && attack === 'swoop') {
    const half = Math.ceil(n / 2), back = n - key;
    return i < THIRD || (i < half && i % THIRD === 0) || (i >= half - 2 && i <= half) || i === Math.floor((half + back) / 2) || i >= back - 1;
  }
  // the dive: its first steps each, then one in six, and its last
  if (pose === 'strike' && attack === 'swoop') return i < FIRST || i % SIXTH === 0 || toGo === 1;
  if (pose === 'perch' || pose === 'opening') return i < ENDS || toGo <= ENDS;
  // the step after an opening: its first steps each, then one in three through the rise
  if (pose === 'tell' && attack === 'drop') return i < ENDS || (i <= key + THIRD && i % THIRD === 0);
  return false;
}
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
for (const n of WINDOWS) if (!cfg.windows[n]) { console.error(`bodies battlement still: there is no window "${n}" in config/showcase.json`); process.exit(1); }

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
    // to the first step of the fight of the card asked
    let step = null;
    for (;;) {
      step = await page.evaluate(([w]) => window.bodiesDev.rideToPose(w, 0), [within]);
      if (!step || step.card === CARD) break;
    }
    if (!step) { failed = true; console.error(`bodies battlement still: ${name}: the fight of "${CARD}" was not reached`); await context.close(); continue; }
    let n = 0;
    // THE FIRST DIVE WHOLE: from the first tick of the first tell of an attack of --whole (the rules' own word of
    // the role's bag) to AFTER stills past its landing, the still is the game's whole window and not the strip, so
    // that a sheet can lay each still at one place of the ground and show the shadow slide over it.
    let whole = 'before', after = 0;
    const end = step.since + SECONDS * hz;
    const key = Math.round((await page.evaluate(() => window.bodiesDev.setting('boss_entry_key_s'))) * hz);
    /** --steps: the phases already shown (the first Swoop's, the first perch, the first opening), and the tell after the opening. */
    const shown = new Map();
    let opened = false, done = false, swoops = 0, lastTell = -1;
    for (let tick = step.since + Math.round(SKIP * hz); tick <= end && !done; tick += STEPS ? 1 : EVERY) {
      // half a step short: a whole tick over the rate, times the rate, is not always that tick in a float (tests/world/bodies/ride-to-tick.test.ts)
      const now = await page.evaluate((sec) => window.bodiesDev.rideTo(sec), (tick - 0.5) / hz);
      if (now.end === 'runOver') break;
      const said = await page.evaluate(() => window.bodiesDev.fightBody());
      if (STEPS) {
        if (!said) break;
        const word = `${said.pose}:${said.pose === 'tell' || said.pose === 'strike' ? said.attack : ''}`, i = said.tick - said.from, n = said.until - said.from;
        // the first phase of each word; the Block Drop's tell only once an opening was shown
        if (word === 'tell:drop' && !opened) continue;
        // the Swoop asked: counted by its tells; its dive is the strike that follows that tell
        if (word === 'tell:swoop' && said.from !== lastTell) { lastTell = said.from; swoops++; }
        if ((word === 'tell:swoop' || word === 'strike:swoop') && swoops !== SWOOP) continue;
        if (!shown.has(word)) shown.set(word, said.from);
        // every perch is shown (the first of land 1's loop is the crash against the block, the second the perch)
        if (said.pose !== 'perch' && shown.get(word) !== said.from) continue;
        if (said.pose === 'opening') opened = true;
        if (!(n > 0) || !wanted(said.pose, said.attack, i, n, key)) continue;
        if (word === 'tell:drop' && i >= key + THIRD) done = true;
      }
      if (WHOLE.includes('all')) whole = 'on';
      else if (said && whole === 'before' && WHOLE.includes(said.attack) && said.pose === 'tell') whole = 'on';
      if (!WHOLE.includes('all') && said && whole === 'on' && !WHOLE.includes(said.attack) && said.pose !== 'tell' && said.pose !== 'strike' && ++after > AFTER) whole = 'done';
      const shot = await page.evaluate(async ([side, up, down, all]) => {
        const body = window.bodiesDev.fightBody();
        const url = window.bodiesDev.png(0);
        if (!body) return { body: null, url: null, box: null };
        if (all) return { body, url, box: null };
        const img = new Image();
        img.src = url;
        await img.decode();
        const k = body.pxPerL;
        const x0 = Math.max(0, Math.round(body.px - side * k)), x1 = Math.min(img.width, Math.round(body.px + side * k));
        const y0 = Math.max(0, Math.round(body.py - up * k)), y1 = Math.min(img.height, Math.round(body.py + down * k));
        if (x1 <= x0 || y1 <= y0) return { body, url: null, box: [x0, y0, x1, y1] };
        const c = document.createElement('canvas');
        c.width = x1 - x0; c.height = y1 - y0;
        c.getContext('2d').drawImage(img, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
        return { body, url: c.toDataURL('image/png'), box: [x0, y0, x1, y1] };
      }, [SIDE, UP, DOWN, whole === 'on' && !STEPS]);
      if (!shot.body) break;
      n++;
      const file = shot.url ? `${OUT}/fly-${name}-${String(n).padStart(3, '0')}.png` : null;
      if (file) writeFileSync(at(file), pngBytes(shot.url));
      stills.push({ file, window: name, width, height, capRow: row, seed, level, box: shot.box ?? [0, 0, width, height], whole: shot.box === null, ...shot.body });
    }
    console.log(`bodies battlement still: ${name}: ${n} stills from tick ${step.since}, ${STEPS ? 'the steps wanted, tick by tick' : `one every ${EVERY} ticks`}`);
    if (n === 0) failed = true;
    if (errors.length) { failed = true; console.error(`bodies battlement still: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FLY.json`), JSON.stringify({ browser: version, drawing, seed, level, card: CARD, rider: 'meet', keptAlive: true, every: EVERY, steps: STEPS, swoop: SWOOP, seconds: SECONDS, skip: SKIP, strip: { sideL: SIDE, upL: UP, downL: DOWN }, windows: WINDOWS, stills }, null, 1) + '\n');
  console.log(`bodies battlement still: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
