// The stills of A HIT ON A BODY THE ICE HOLDS (the lead's word of Dec 6, 2026, 5:29 PM MT, two readings STATED by the
// knight's painter and measured by no one: "(1) a Brigand Crossbowman hit while held in the ice shows no white shape,
// with Flashing on and reduced alike; (2) a frozen Warhorn Herald is drawn white inside the ice ... look, say whether
// each is a fault by the plan with the line named"). The real level the body is met in, the game's own painted floor
// and marks, the real rules riding the seed with the starter that chills (the Longbow), the knight kept alive.
// For each window and each word of the player's `flashing` (on, reduced) the rules are ridden to their first tick that
// LANDS A HIT on a regular of --part THE ICE HOLDS well inside the view (dev.ts, rideToHeldHit), its item handed with
// the flash where one of --tries such hits is; and three stills are drawn:
//   hit        that tick as the game lays it;
//   withheld   the same tick with every shape of a flash held back by the page (dev.ts, paint, flash 'none'): what
//              the game lays of the flash is the difference of the two, read by the proof and never from the state;
//   held       the first tick after it on which the scene hands the same body, still held, WITHOUT the flash: the
//              held body as it stands between two hits;
//   free       the first tick after the hold on which the same body lives and is handed without the flash (where
//              it outlives its hold): the body as it is drawn with no ice.
//   node src/world/bodies/dev/held-hit-still.mjs --seed <seed> --part <part> --level <LA1.2> [--from 5] [--within 600]
//        [--tries 40] [--starter longbow] [--rider meet] [--windows wide,phoneUpright] [--out out/work/bodies/heldhit]
// Writes <out>/heldhit-<part>-<window>-<word>-<still>.png and <out>/HELDHIT-<part>.json (the hit as the page found it,
// the flashes the painter laid at the body's place on that tick by their kind, where the body stands in px).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/heldhit';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const from = typeof a.from === 'string' ? Number(a.from) : 5;
const within = typeof a.within === 'string' ? Number(a.within) : 600;
/** How many hits on a held body are tried for one handed with the flash, and how many ticks after the hit a tick without it is sought. The page's own, no number of the game. */
const TRIES = typeof a.tries === 'string' ? Number(a.tries) : 40;
const AFTER = 60;
/** A flash laid within this many px of the body's ground point is the body's own. The page's own. */
const NEAR_PX = 3;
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
      const got = await page.evaluate(([s, r, f, w, st, rd, part, lv, wd, tries, near, after]) => {
        const dev = window.bodiesDev;
        dev.ride(rd);
        dev.startRun(r, s, true, st, lv);
        const first = dev.rideTo(f);
        const hz = first.tick / first.clockS;
        const worded = dev.flashingIs(wd);
        dev.paint('on', { flash: 'made' });
        const hit = dev.rideToHeldHit(w, part, 'regular', tries);
        if (hit === null) return { worded, hz, hit: null };
        // the hit's tick as the game lays it, and what the painter laid of a flash at the body's place
        const urlHit = dev.png(0);
        const laid = dev.flashes();
        const own = laid.at.filter((p) => Math.hypot(p.px - hit.px, p.py - hit.py) <= near).map((p) => p.kind);
        // the same tick, every shape of a flash held back by the page
        dev.paint('on', { flash: 'none' });
        const urlNone = dev.png(0);
        dev.paint('on', { flash: 'made' });
        // the first tick after it on which the same body, still held, is handed without the flash
        let held = null;
        for (let n = 1; n <= after && hit.tick + n < hit.until; n++) {
          const rode = dev.rideTo((hit.tick + n - 0.5) / hz);
          if (rode.end !== 'reached') break;
          dev.show(0);
          const h = dev.where(hit.id), p = dev.placeOf(hit.id);
          if (h === null || p === null) break;
          if (h.flash) continue;
          const fl = dev.flashes();
          held = { tick: rode.tick, afterHit: n, px: h.px, py: h.py, key: h.key, own: fl.at.filter((q) => Math.hypot(q.px - h.px, q.py - h.py) <= near).map((q) => q.kind), url: dev.png(0) };
          break;
        }
        // the first tick after the hold on which the same body lives and is handed without the flash: the body free
        let free = null;
        for (let n = 0; n <= after; n++) {
          const rode = dev.rideTo((hit.until + 1 + n - 0.5) / hz);
          if (rode.end !== 'reached') break;
          dev.show(0);
          const h = dev.where(hit.id), p = dev.placeOf(hit.id);
          if (h === null || p === null) break;
          if (h.flash || dev.heldNow().held.some((b) => b.id === hit.id)) continue;
          free = { tick: rode.tick, afterHold: rode.tick - hit.until, px: h.px, py: h.py, key: h.key, url: dev.png(0) };
          break;
        }
        return { worded, hz, hit, own, free, flashPlaces: laid.at.length, counts: { made: laid.made, stored: laid.stored, dropped: laid.dropped, white: laid.white, wash: laid.wash, other: laid.other }, urlHit, urlNone, held };
      }, [seed, row, from, within, starter, rider, a.part, level, word, TRIES, NEAR_PX, AFTER]);
      if (!got.worded) { failed = true; console.error(`bodies held hit: ${name}: the scene takes no word of the flashing`); }
      const c = { window: name, width, height, capRow: row, word, hit: got.hit, flashesAtBody: got.own ?? null, flashesOfTick: got.counts ?? null, stills: {} };
      cases.push(c);
      if (got.hit === null) { console.log(`bodies held hit: ${a.part}, ${name}, flashing ${word}: the rules landed NO hit on a held regular well inside the view within ${within} s of second ${from}`); continue; }
      const put = (still, url, more) => {
        const file = `${OUT}/heldhit-${a.part}-${name}-${word}-${still}.png`;
        const bytes = pngBytes(url);
        writeFileSync(at(file), bytes);
        c.stills[still] = { file, sha256: createHash('sha256').update(bytes).digest('hex'), ...more };
      };
      put('hit', got.urlHit, { tick: got.hit.tick, px: got.hit.px, py: got.hit.py });
      put('withheld', got.urlNone, { tick: got.hit.tick, px: got.hit.px, py: got.hit.py });
      if (got.held) { const { url, ...more } = got.held; put('held', url, more); }
      if (got.free) { const { url, ...more } = got.free; put('free', url, more); }
      console.log(`bodies held hit: ${a.part}, ${name}, flashing ${word}: tick ${got.hit.tick}, body ${got.hit.id} "${got.hit.key}", hit by "${got.hit.weapon}", held until tick ${got.hit.until}; ${got.hit.tried} hit(s) on a held body tried, handed with the flash: ${got.hit.flash ? 'YES' : 'NO, not one'}; flashes laid at its place: ${JSON.stringify(got.own)}; ${got.held ? `held without the flash ${got.held.afterHit} tick(s) later, flashes at its place then: ${JSON.stringify(got.held.own)}` : 'no later tick of the hold without the flash'}; ${got.free ? `free ${got.free.afterHold} tick(s) after the hold` : 'no still of it free (it fell, or stayed held)'}`);
    }
    if (errors.length) { failed = true; console.error(`bodies held hit: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/HELDHIT-${a.part}.json`), JSON.stringify({
    tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`,
    browser: version, drawing, page: 'Vite\'s dev server, not the built site', pulse, seed, starter, rider, level, from, within, tries: TRIES, nearPx: NEAR_PX, part: a.part, windows: WINDOWS, words: WORDS, keptAlive: true, cases,
  }, null, 1) + '\n');
  console.log(`bodies held hit: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
