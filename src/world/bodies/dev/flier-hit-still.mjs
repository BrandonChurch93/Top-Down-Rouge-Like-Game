// The stills of A HIT OF THE KNIGHT ON A FLIER IN ITS FLIGHT (the lead's word of Dec 5, 2026, 8:27 AM MT: "ONE THING
// ON THE FIRST PLAY SHEET: a shot of the knight meeting the flier in flight, in the games own stills (the shot is
// drawn 0.38 L over the ground, the body by your pick 0.70 L over its shadow, and the plan says it is hit at the
// shadow): show me whether the shot is seen to pass under it"). The real level the body is first met in, the
// game's own painted floor and marks, the real rules riding the seed, the knight kept alive. For each window the
// rules are ridden to their first tick that LANDS A HIT on a Flier of --part well inside the view, in its flight
// (the scene hands its painter no state of an attack), its item handed with the flash (dev.ts, rideToHit, `aloft`).
// That tick is drawn, and each of the --after ticks after it (what the scene lays of a hit lives a few ticks):
//   on       as the game lays it;
//   off      the painter off (the scene's stand-in for the body), the hit's tick alone: what the scene lays of
//            its own is the same in both.
//   node src/world/bodies/dev/flier-hit-still.mjs --seed <seed> --part <part> --level <LA1.4> [--from 5] [--within 600]
//        [--after 4] [--starter <id>] [--rider meet] [--windows wide,ipad,phoneUpright,phoneSideways] [--out out/work/bodies/flierhit]
// Writes <out>/flierhit-<window>-<n>-<way>.png and <out>/FLIERHIT.json (where the knight, the body's ground point
// and the body as laid stand in px of the window, by the page's own word).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/flierhit';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const from = typeof a.from === 'string' ? Number(a.from) : 5;
const within = typeof a.within === 'string' ? Number(a.within) : 600;
const after = typeof a.after === 'string' ? Number(a.after) : 4;
const starter = typeof a.starter === 'string' ? a.starter : null;
const rider = typeof a.rider === 'string' ? a.rider : 'meet';
const level = typeof a.level === 'string' ? a.level : null;
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
if (typeof a.part !== 'string') throw new Error('--part: the Flier that is hit');

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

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
    await page.evaluate(() => window.bodiesDev.load('/out/work/bodies/pack/'));
    await page.evaluate(() => { window.bodiesDev.floorOn(); window.bodiesDev.marksOn(); });
    const hit = await page.evaluate(([s, r, f, w, st, rd, part, lv]) => {
      const dev = window.bodiesDev;
      dev.ride(rd);
      dev.startRun(r, s, true, st, lv);
      const first = dev.rideTo(f);
      dev.paint('on');
      const got = dev.rideToHit(w, part, 'regular', true);
      return got === null ? null : { ...got, hz: first.tick / first.clockS };
    }, [seed, row, from, within, starter, rider, a.part, level]);
    if (hit === null) { failed = true; console.error(`bodies flier hit: ${name}: the rules landed no hit on a ${a.part} in its flight well inside the view within ${within} s of second ${from}`); await context.close(); continue; }
    for (let n = 0; n <= after; n++) {
      for (const way of n === 0 ? ['on', 'off'] : ['on']) {
        const shot = await page.evaluate(([t, h, w, id]) => {
          const dev = window.bodiesDev;
          const rode = dev.rideTo((t - 0.5) / h);
          dev.paint(w);
          const url = dev.png(0);
          dev.paint('on');
          dev.show(0);
          return { url, tick: rode.tick, at: dev.where(id) };
        }, [hit.tick + n, hit.hz, way, hit.id]);
        if (shot.tick !== hit.tick + n) { failed = true; console.error(`bodies flier hit: ${name}: tick ${hit.tick + n} was not shown (the run stood at ${shot.tick})`); }
        const file = `${OUT}/flierhit-${name}-${n}-${way}.png`;
        const bytes = pngBytes(shot.url);
        writeFileSync(at(file), bytes);
        stills.push({ file, window: name, width, height, capRow: row, seed, starter, rider, level, keptAlive: true, part: a.part, tick: hit.tick + n, afterHit: n, way, hit, handed: shot.at, sha256: createHash('sha256').update(bytes).digest('hex') });
        console.log(`bodies flier hit: ${file}  ${width}x${height}  tick ${hit.tick + n}${n === 0 ? ` (the hit; ${hit.tried} tried): body ${hit.id} "${hit.key}", state ${hit.state ?? 'none'}, laid ${hit.liftL.toFixed(4)} L over its ground point at ${hit.px.toFixed(1)}, ${hit.py.toFixed(1)} px; the knight at ${hit.riderPx.map((v) => v.toFixed(1)).join(', ')} px; ${hit.pxPerL.toFixed(2)} px a L` : `: the painter laid "${shot.at?.key ?? 'nothing'}", state ${shot.at?.state ?? 'none'}`}`);
      }
    }
    if (errors.length) { failed = true; console.error(`bodies flier hit: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FLIERHIT.json`), JSON.stringify({ browser: version, drawing, seed, starter, rider, level, from, within, after, part: a.part, windows: WINDOWS, stills }, null, 2) + '\n');
  console.log(`bodies flier hit: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
