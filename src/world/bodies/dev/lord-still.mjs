// The stills of A LORD IN HIS OWN LEVEL, from the bodies' dev page (dev/index.html): the real rules of the level
// named, the seed, the game's own painted floor and marks, the page's meeting rider kept alive (dev.ts, ride
// 'meet': he rides at the fight's body), and the lord as his painter lays him (../lord.ts) from the pack the
// page makes of assets-src/. The page rides from step to step of the fight as the rules say them (dev.ts,
// rideToPose: BossFight.pose and phase) and takes a still of the game's window at the first of each step of each
// phase: one a step, three over a break and six over the death (the shares of the step's own time, read by its
// setting's name). Nothing of the rules is touched.
//   node src/world/bodies/dev/lord-still.mjs --seed <seed> --level LA1.10 [--windows wide,phoneUpright]
//        [--within 1500] [--out out/work/bodies/lord] [--card <the fight's card>] [--each 2] [--nopack]
//        [--steps tell,strike,recovery] [--stop 3]
// Writes <out>/lord-<window>-<nn>-p<phase>-<step>[-<k>].png and <out>/LORD.json (each still: its tick, the step,
// the phase, the tick the step began, the lord's place in px, the px a L, the key his painter laid).
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/lord';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const level = typeof a.level === 'string' ? a.level : 'LA1.10';
const within = typeof a.within === 'string' ? Number(a.within) : 1500;
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : Object.keys(cfg.windows);
/** Ticks into a step its one still is taken at. The page's own, no number of the game. */
const INTO = 2;
/** The steps that play keys by their own time, the setting that says that time, and the shares of it stilled. The shares are the page's own. */
const TIMED = { break: { setting: 'lord_phase_break_s', shares: [0.1, 0.5, 0.9] }, dying: { setting: 'lord_death_s', shares: [0.05, 0.25, 0.4, 0.6, 0.75, 0.95] } };
/** The most stills of one step of one phase (a card's tell comes again and again). The page's own. */
const EACH = typeof a.each === 'string' ? Number(a.each) : 1;
/** Only the fight of this card (BossFight.card, the data's name of it): every fight of the level where none is named. */
const CARD = typeof a.card === 'string' ? a.card : null;
/** --steps tell,strike,recovery: only the stills of those steps (the fight's poses); every step where none is named. */
const STEPS = typeof a.steps === 'string' ? a.steps.split(',') : null;
/** --stop 3: the window's ride ends after that many stills (a look at his first cards, not the whole fight). */
const STOP = typeof a.stop === 'string' ? Number(a.stop) : Infinity;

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
const fights = {};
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
    const seen = {};
    const said = [];
    let n = 0;
    const still = async (step, tag) => {
      const shot = await page.evaluate((id) => { const url = window.bodiesDev.png(0); return { url, at: window.bodiesDev.where(id) }; }, step.id);
      n++;
      const file = `${OUT}/lord-${name}-${String(n).padStart(2, '0')}-p${step.phase}-${step.pose}${tag}.png`;
      writeFileSync(at(file), pngBytes(shot.url));
      stills.push({ file, window: name, width, height, capRow: row, seed, level, ...step, at: shot.at });
    };
    for (;;) {
      if (n >= STOP) break;
      const step = await page.evaluate(([w, i]) => window.bodiesDev.rideToPose(w, i), [within, INTO]);
      if (!step) break;
      said.push(`${step.since}:${step.fight}:p${step.phase}-${step.pose}${step.open ? '(open)' : ''}`);
      if (CARD !== null && step.card !== CARD) continue;
      if (STEPS !== null && !STEPS.includes(step.pose)) continue;
      const key = `${step.fight}-p${step.phase}-${step.pose}${step.open ? '-open' : ''}`;
      seen[key] = (seen[key] ?? 0) + 1;
      if (seen[key] > EACH) continue;
      const timed = TIMED[step.pose];
      if (!timed) { await still(step, step.open ? '-open' : ''); continue; }
      const ticks = (await page.evaluate((s) => window.bodiesDev.setting(s), timed.setting)) * hz;
      let k = 0;
      for (const share of timed.shares) {
        const until = step.since + Math.floor(share * ticks);
        // half a step short: a whole tick over the rate, times the rate, is not always that tick in a float (tests/world/bodies/ride-to-tick.test.ts)
        const now = await page.evaluate((sec) => window.bodiesDev.rideTo(sec), (until - 0.5) / hz);
        k++;
        await still({ ...step, tick: now.tick }, `-${k}`);
      }
    }
    fights[name] = said;
    console.log(`bodies lord still: ${name}: ${n} stills; the fight's steps by their first tick: ${said.join(' ')}`);
    if (n === 0) { failed = true; console.error(`bodies lord still: ${name}: no step of a fight was reached within ${within} s`); }
    if (errors.length) { failed = true; console.error(`bodies lord still: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/LORD.json`), JSON.stringify({ browser: version, drawing, seed, level, rider: 'meet', keptAlive: true, windows: WINDOWS, fights, stills }, null, 2) + '\n');
  console.log(`bodies lord still: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
