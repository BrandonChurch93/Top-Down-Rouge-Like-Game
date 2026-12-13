// THE KNIGHT'S OWN FLASH AT A HIT, PICTURES FOR THE ONE METHOD OF MEASURING FLASHES (the lead's kp41 of Dec 11, 2026,
// 1:54 AM MT: `does the knights own flash at a hit count in the cells over the limit, as it is today and with your
// offers A and B`; the effects painter's word of 1:59 AM MT: `from your proof page one PNG a step, the whole window
// at its own size, names that sort in step order, 180 steps in a row, with the hits on the knight as close together
// as the rules allow; three runs: today, A, B`). His tool reads them: assets-src/fx-flare/flash_guide.py, `reduce`
// and `measure` (branch agent/world-effects-looks; not a file of this head).
// A SCRATCH DRIVER, the sibling of flash-offers.mjs beside it: it opens the rider's own proof page
// (src/world/rider/dev/level.html) in ONE window with Flashing on, plays the stored ride AS IT IS STORED to his first
// hit BY THE RULES, and from that step on LETS THE STICK GO (`riderLevel.letGo`: he stands, as a player's thumb off
// the stick stands him), so that the foes of the ride reach him and every hit after the first falls as soon as the
// rules allow one. Nothing else is done to the rules: no hit is laid by hand, no health is held.
//   --probe: no picture. It prints, and writes to out/work/guide-knight/probe-<window>.json, the steps of his hits,
//            his health after each, and how the ride ends, so that the stretch can be chosen by the ride and no eye.
//   --lay today|<an offer of assets-src/rider/flash-offers.json> --steps <n>: the stretch of <n> steps in a row that
//            begins `before` steps (the picks of flash-offers.json) before a hit and holds the most hits (of equals the earliest),
//            one whole-window PNG a step into out/work/guide-knight-pictures/<window>-<lay>/ (scratch, never
//            committed), and ride-<window>-<lay>.json beside the tool's files in out/work/guide-knight/.
//            The offer is handed to the painter by the page's hand (`riderLevel.flashOffer`): nothing is cut in.
// THE NUMBER OF STEPS IS THE TOOL'S (`flash_guide.py terms --term STRETCH_STEPS`), given on the command line; the
// steps between two hits are the rules' (`safety_after_hit_s`, src/sim/rider/index.ts) and are MEASURED here, not typed.
// It stops unless: the page said no error; hits fell on him; the stretch holds no end of the run.
//   node assets-src/rider/flash-guide.mjs --window <key> --probe
//   node assets-src/rider/flash-guide.mjs --window <key> --lay <today|falls|light> --steps <n> [--half 1|2] [--reduce] [--base /public/assets/]
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
const packBase = typeof a.base === 'string' ? a.base : '/public/assets/';
const pick = JSON.parse(readFileSync(at('assets-src/rider/flash-offers.json'), 'utf8'));
const key = typeof a.window === 'string' ? a.window : null;
if (!key) throw new Error('--window <key> is wanted: one window a ride');
const w = config().windows[key];
if (!w) throw new Error(`no window ${key} in config/showcase.json`);
const probe = Boolean(a.probe);
const lay = typeof a.lay === 'string' ? a.lay : null;
const count = Number(a.steps);
if (!probe && !(lay === 'today' || pick.offers[lay])) throw new Error('--lay today or an offer of assets-src/rider/flash-offers.json is wanted, or --probe');
if (!probe && !(Number.isInteger(count) && count > 1)) throw new Error('--steps <n> is wanted: the tool\'s own STRETCH_STEPS');
const offer = !lay || lay === 'today' ? null : (({ body, light, edge, own, pale, reduced }) => ({ body, light, edge, own, pale, reduced }))(pick.offers[lay]);
const half = a.half === undefined ? null : Number(a.half);
if (half !== null && half !== 1 && half !== 2) throw new Error('--half 1 or 2, or none');
const OUT = 'out/work/guide-knight';
const still = Boolean(a.reduce);
const NAME = `${key}-${lay}${still ? '-rm' : ''}${half === null ? '' : `-h${half}`}`;
const PICTURES = `out/work/guide-knight-pictures/${NAME}`;
const replay = 'replays/la1-1-none-seed-0.json';
const file = JSON.parse(readFileSync(at(replay), 'utf8'));
const painter = createHash('sha256').update(readFileSync(at('src/world/rider/index.ts'))).digest('hex');

const server = await createServer({
  configFile: false, root: at('.'), logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/rider/dev/level.html'] },
  cacheDir: at('out/work/rider/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  const context = await browser.newContext({ viewport: { width: w.width, height: w.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  await page.route('**/*', (route) => (/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(route.request().url()) ? route.continue() : route.abort()));
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  // --reduce: the page's own Reduce Motion (`?reduce=on`: the rules' option on the first step and the scene's word, under
  // which nothing shakes), so that his flash is counted without the screen shake of the hit
  await page.goto(`${base}/src/world/rider/dev/level.html${still ? '?reduce=on' : ''}`);
  await page.waitForFunction(() => Boolean(window.riderLevel), null, { timeout: 120000 });

  // once without a picture: his first hit as the ride is stored, then the stick let go, and every hit after it
  const loaded = await page.evaluate((f) => window.riderLevel.load(f), file);
  const first = await page.evaluate((n) => window.riderLevel.until('hit', n), pick.limit);
  if (!first.found) throw new Error(`${key}: no hit fell on him in ${pick.limit} steps (${JSON.stringify(first)})`);
  /** The whole of the standing ride, hit by hit: played anew from the start with the stick let go at the first hit's step. */
  const standing = async () => {
    const again = await page.evaluate((f) => window.riderLevel.load(f), file);
    const let_ = await page.evaluate(([s, never]) => window.riderLevel.letGo(s, never), [first.step, file.steps + 1]);
    const hits = [];
    for (;;) {
      const h = await page.evaluate((n) => window.riderLevel.until('hit', n), pick.limit);
      if (!h.found) return { again, let_, hits, last: h };
      hits.push({ step: h.step, hp: h.hp, maxHp: h.maxHp, end: h.end });
      if (h.end !== null) return { again, let_, hits, last: h };
    }
  };
  const stood = await standing();
  const steps = stood.hits.map((h) => h.step);
  const gaps = steps.slice(1).map((s, i) => s - steps[i]);
  const fewest = gaps.length ? Math.min(...gaps) : null;
  const facts = { window: key, reduceMotion: still, name: w.name, width: w.width, height: w.height, replay, field: loaded.field, sameData: loaded.sameData, hz: loaded.hz,
    firstHitAsStored: first, stickLetGoAtStep: first.step, hits: stood.hits, stepsBetweenHits: gaps, fewestStepsBetweenTwoHits: fewest, after: stood.last,
    painterSha256: painter, browser: version, drawing };
  if (probe) {
    writeFileSync(at(`${OUT}/probe-${key}${still ? '-rm' : ''}.json`), `${JSON.stringify({ note: 'MADE BY assets-src/rider/flash-guide.mjs --probe: scratch, never committed.', ...facts }, null, 1)}\n`);
    console.log(`${key}: first hit as stored on step ${first.step} (hp ${first.hp} of ${first.maxHp}); standing from it: hits on steps ${steps.join(', ')}; hp after each ${stood.hits.map((h) => h.hp).join(', ')}; between them ${gaps.join(', ')}; then ${JSON.stringify(stood.last)}`);
  } else {
    if (steps.length < 2) throw new Error(`${key}: fewer than two hits fell on the standing knight`);
    // the stretch, chosen by the ride and no eye: of the stretches of `count` steps in a row that begin `before` steps
    // before a hit AND HOLD NO END OF THE RUN, the one that holds the most hits on him; of equals the earliest.
    // (Dec 11, 2026, the iPad's ride of the lead's kp42: the stretch of the most hits there holds his fall; a stretch that the
    // check below would refuse is no candidate. Where no stretch held an end, as in the computer's and the upright
    // phone's rides, the choice is what it was.)
    const ended = stood.hits.find((h) => h.end !== null);
    const endsOn = Math.min(ended ? ended.step : Infinity, stood.last.end !== null ? stood.last.step : Infinity);
    const held = (f) => steps.filter((s) => s >= f && s <= f + count - 1).length;
    const free = steps.map((s) => s - pick.before).filter((f) => f + count - 1 < endsOn);
    if (!free.length) throw new Error(`${key}: no stretch of ${count} steps from a hit lies before the end of the run on step ${endsOn}`);
    const from = free.reduce((best, f) => (held(f) > held(best) ? f : best));
    const to = from + count - 1;
    if (ended && ended.step <= to) throw new Error(`${key}: the run ends on step ${ended.step}, inside the stretch ${from} to ${to}`);
    if (stood.last.end !== null && stood.last.step <= to) throw new Error(`${key}: the run ends on step ${stood.last.step}, inside the stretch ${from} to ${to}`);
    // the ride anew, with the world's pictures
    await page.evaluate((f) => window.riderLevel.load(f), file);
    await page.evaluate(([s, never]) => window.riderLevel.letGo(s, never), [first.step, file.steps + 1]);
    const world = await page.evaluate((b) => window.riderLevel.world(b), packBase);
    if (!world.ready || !world.stood || !world.rider) throw new Error(`the world did not stand with a painter for the rider: ${JSON.stringify(world)}`);
    const by = await page.evaluate(() => window.riderLevel.flashingBy());
    const set = await page.evaluate((o) => window.riderLevel.flashOffer(o), offer);
    if (set !== (offer !== null)) throw new Error(`${key} ${lay}: the page did not take the offer`);
    rmSync(at(PICTURES), { recursive: true, force: true });
    mkdirSync(at(PICTURES), { recursive: true });
    const cells = [];
    let bytesAll = 0;
    // --half: the first or the second half of the stretch alone (a phone's whole run of pictures is too much for this
    // seat's disk at once); flash-guide-join.py lays the two reduced halves end to end
    const mid = from + Math.ceil(count / 2);
    const [lo, hi] = half === null ? [from, to] : half === 1 ? [from, mid - 1] : [mid, to];
    for (let step = lo; step <= hi; step += 1) {
      const now = await page.evaluate((s) => window.riderLevel.stepTo(s), step);
      if (now.step !== step || now.end !== null) throw new Error(`${key} ${lay}: asked for step ${step}, the ride stands at ${now.step}, end ${now.end}`);
      const bytes = pngBytes(await page.evaluate(() => window.riderLevel.png(0)));
      const png = `${String(step).padStart(6, '0')}.png`;
      writeFileSync(at(`${PICTURES}/${png}`), bytes);
      bytesAll += bytes.length;
      cells.push({ step, tick: now.tick, file: png, bytes: bytes.length, hitOnThisStep: now.hits.includes(step), sha256: createHash('sha256').update(bytes).digest('hex') });
    }
    await page.evaluate(() => window.riderLevel.flashOffer(null));
    const inside = steps.filter((s) => s >= from && s <= to);
    writeFileSync(at(`${OUT}/ride-${NAME}.json`), `${JSON.stringify({ note: 'MADE BY assets-src/rider/flash-guide.mjs: scratch, never committed.', ...facts, lay, offer, flashing: 'on', flashingBy: by, reduceMotion: still,
      pack: world.pack, base: packBase, pictures: PICTURES, from, to, half, picturesFrom: lo, picturesTo: hi, steps: count, hitsInside: inside, stepsBetweenHitsInside: inside.slice(1).map((s, i) => s - inside[i]), bytesOfThePictures: bytesAll, cells }, null, 1)}\n`);
    console.log(`${NAME}: ${cells.length} pictures of steps ${lo} to ${hi} of the stretch ${from} to ${to}, ${bytesAll} bytes; hits on him inside: ${inside.join(', ')}; the fewest steps between two hits of the standing ride: ${fewest}`);
  }
  if (errors.length) throw new Error(`${key}: the page said: ${errors.join(' | ')}`);
  await context.close();
} catch (e) {
  console.error(String(e?.stack ?? e));
  failed = true;
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
