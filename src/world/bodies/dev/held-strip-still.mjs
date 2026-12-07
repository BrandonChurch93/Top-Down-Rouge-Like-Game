// THE STRIP OF A HELD BODY UNDER MANY HITS (the lead's order of Dec 6, 2026, 10:02 PM MT, rows (a) and (c) of the report
// of 8:24 PM MT: (a) "flicker or pop: a Medium body held under several weapons turns white as often as the scene lets
// a flash begin"; (c) "reduced: the veil is not told from the held body under the ice's wash and the hit's spark").
// A sheet first, nothing wired. The real level the body is met in, the game's own painted floor and marks, the real
// rules riding the seed with the starter that chills, the knight kept alive. For each window and each word of the
// player's `flashing` (on, reduced) the rules are ridden to their first tick that LANDS A HIT on a regular of --part
// THE ICE HOLDS well inside the view, handed with the flash (dev.ts, rideToHeldHit); and from that tick on, A TICK AT
// A TIME, the page notes of that one body: whether the scene hands it, whether it hands it with the flag of a hit,
// whether the rules hold it (heldNow); and for the first second of the rules' clock it cuts the body's box of each
// tick. Nothing is read from a state the page writes; the page changes no rule.
//   node src/world/bodies/dev/held-strip-still.mjs --seed <seed> --part <part> --level <LA1.4> [--from 5] [--within 600]
//        [--seconds 5] [--tries 40] [--starter longbow] [--rider meet] [--windows wide,phoneUpright] [--out out/work/bodies/heldstrip]
// Writes <out>/heldstrip-<part>-<window>-<word>-<n>.png and <out>/HELDSTRIP-<part>.json.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/heldstrip';
/** How many seconds of the rules' clock the body is followed from the hit (the first of them with its stills). The page's own. */
const SECONDS = typeof a.seconds === 'string' ? Number(a.seconds) : 5;
/** The box cut round the body, in L each way, and how far over its ground point its middle lies. The sheet's own, no number of the game. */
const SIDE_L = 1.6, LIFT_L = 0.35;
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const from = typeof a.from === 'string' ? Number(a.from) : 5;
const within = typeof a.within === 'string' ? Number(a.within) : 600;
/** How many hits on a held body are tried for one handed with the flash. The page's own, no number of the game. */
const TRIES = typeof a.tries === 'string' ? Number(a.tries) : 40;
const starter = typeof a.starter === 'string' ? a.starter : 'longbow';
const rider = typeof a.rider === 'string' ? a.rider : 'meet';
const level = typeof a.level === 'string' ? a.level : null;
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
const WORDS = ['on', 'reduced'];
if (typeof a.part !== 'string') throw new Error('--part: the body that is held and hit');

const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const cases = [];
let failed = false;
/** The colour the game lays a hit's shape in, as the page's painters hand it (dev.ts, hitColours: the setting HitFlash_rgb, addendum 047). */
let pulse = null;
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
    pulse = await page.evaluate(() => window.bodiesDev.hitColours().pulse);
    const game = await page.evaluate(() => { window.bodiesDev.floorOn(); window.bodiesDev.marksOn(); return window.bodiesDev.gameOn(); });
    for (const word of WORDS) {
      const got = await page.evaluate(([s, r, f, w, st, rd, part, lv, wd, tries]) => {
        const dev = window.bodiesDev;
        dev.ride(rd);
        dev.startRun(r, s, true, st, lv);
        const first = dev.rideTo(f);
        const hz = first.tick / first.clockS;
        const worded = dev.flashingIs(wd);
        dev.paint('on', { flash: 'made' });
        return { worded, hz, hit: dev.rideToHeldHit(w, part, 'regular', tries) };
      }, [seed, row, from, within, starter, rider, a.part, level, word, TRIES]);
      if (!got.worded) { failed = true; console.error(`bodies held strip: ${name}: the scene takes no word of the flashing`); }
      const c = { window: name, width, height, capRow: row, word, hz: got.hz, hit: got.hit, ticks: [] };
      cases.push(c);
      if (got.hit === null || !got.hit.flash) { console.log(`bodies held strip: ${a.part}, ${name}, flashing ${word}: the rules landed NO hit handed with the flash on a held regular well inside the view within ${within} s of second ${from}`); c.hit = null; continue; }
      const hit = got.hit, side = Math.round(SIDE_L * hit.pxPerL), lift = LIFT_L * hit.pxPerL;
      const second = Math.round(got.hz);
      for (let n = 0; n < SECONDS * second; n++) {
        const t = await page.evaluate(([tick, hz, id, n0, cutIt, sd, lf, W, H]) => {
          const dev = window.bodiesDev;
          if (n0 > 0) { const rode = dev.rideTo((tick - 0.5) / hz); if (rode.end !== 'reached') return { end: rode.end }; }
          dev.show(0);
          const h = dev.where(id), p = dev.placeOf(id);
          if (h === null || p === null) return { end: 'the body is not handed or does not live' };
          const held = dev.heldNow().held.some((b) => b.id === id);
          const x = Math.round(h.px - sd / 2), y = Math.round(h.py - lf - sd / 2);
          const whole = x >= 0 && y >= 0 && x + sd <= W && y + sd <= H;
          return { tick: p.tick, flash: h.flash, held, key: h.key, px: h.px, py: h.py, hp: p.hp, box: whole ? [x, y, sd, sd] : null, url: cutIt && whole ? dev.cut(0, x, y, sd, sd) : null };
        }, [hit.tick + n, got.hz, hit.id, n, n < second, side, lift, width, height]);
        if (t.end !== undefined) { c.ended = { afterTicks: n, why: t.end }; break; }
        if (t.tick !== hit.tick + n) { failed = true; console.error(`bodies held strip: the ride stands at tick ${t.tick}, not ${hit.tick + n}`); break; }
        const { url, ...more } = t;
        if (url) {
          const file = `${OUT}/heldstrip-${a.part}-${name}-${word}-${String(n).padStart(3, '0')}.png`;
          const bytes = pngBytes(url);
          writeFileSync(at(file), bytes);
          c.ticks.push({ n, ...more, file, sha256: createHash('sha256').update(bytes).digest('hex') });
        } else c.ticks.push({ n, ...more });
      }
      const fl = c.ticks.filter((t) => t.flash).length, he = c.ticks.filter((t) => t.held).length;
      console.log(`bodies held strip: ${a.part}, ${name}, flashing ${word}: from tick ${hit.tick}, body ${hit.id}, hit by "${hit.weapon}": ${c.ticks.length} ticks noted, ${fl} with the flag of a hit, ${he} held${c.ended ? `; ended after ${c.ended.afterTicks}: ${c.ended.why}` : ''}`);
    }
    if (errors.length) { failed = true; console.error(`bodies held strip: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/HELDSTRIP-${a.part}.json`), JSON.stringify({
    tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`,
    browser: version, drawing, page: 'Vite\'s dev server, not the built site', pulse, seed, starter, rider, level, from, within, tries: TRIES, seconds: SECONDS, boxL: SIDE_L, liftL: LIFT_L, part: a.part, windows: WINDOWS, words: WORDS, keptAlive: true, cases,
  }, null, 1) + '\n');
  console.log(`bodies held strip: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
