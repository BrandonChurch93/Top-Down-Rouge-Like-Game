// What the cut ends of a mark's edge lines cost on the WORST RIM of the game, square and faded (the lead's
// orders of Dec 7, 2026, 4:25 AM MT: "on the worst rim of the game (name it: the largest mark with the cap of
// bodies standing on it) count the parts and the indices with and without the fade and send the row", and
// 4:48 AM MT: "the time of one step of the views drawing of that mark, square and faded, at 6 bodies and at 24
// along the rim (your machine, software card, said so)"), from the marks' dev page of a pack (dev/pack.html,
// the lay `edge` with `worst`: dev/edge-lay.ts, WORST_LAY), served by the pinned Vite from the source:
//   node src/world/marks/dev/edge-cost.mjs --places <PLACES.json> [--windows wide,phoneUpright] [--along 0,6,24] [--caps cap_computer] [--elite] [--rounds 30] [--gpu] [--out <file>]
// HAND-SET, every part: the band of the Quake Stomp's tell laid live about the place, the knight in its gap,
// plain hounds along its outer outline (--along, so many) or over its band (--caps: a cap of the settings by
// its name, read from src/data/settings.json); with --elite the hounds are elite, each with his health mark
// (a box more a body in the view's list). The window looks at the band's middle and does not move.
// For each case five views of the game's own edges' listing (dev/edges-game.ts):
//   built    as the game lays it;        off     not laid;          whole    laid with nobody's box;
//   square   the page's read of the boxes, each cut end square;     faded    the same read, with the fade.
// THE PROOF OF THE PAGE'S READ: the picture `faded` must be the picture `built`, pixel for pixel (sha256 of
// the PNG); where it is not, the tool says so and fails. The pictures `square` and `built` must differ where
// a body stands across a line; where they are one picture the tool says so beside the row.
// Said of each view: the draws and the indices the card was asked for one picture; then, of --rounds
// pictures with no new load between them (the first left out), the median, the 95th of 100 and the worst
// of (a) the view's drawing alone (pack.ts, drawOnly: the scene's draw, the list made and laid, the parts
// handed; nothing asked of the card) and (b) the whole picture to the card's end (pack.ts, draw).
// THE CLOCK IS THIS TOOL'S, ON ITS OWN SIDE (tests/no-clock.test.ts: no file of src/ hands the page one): each
// time holds what a call into the page costs by itself, which is said beside it and NOT taken off.
// Every number here is the measure's own. Software drawing unless --gpu.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const WHO = 'edge cost';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',').filter(Boolean) : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`${WHO}: there is no window "${n}" in config/showcase.json`); process.exit(1); }
if (typeof a.places !== 'string') { console.error(`${WHO}: asks --places <PLACES.json>`); process.exit(1); }
const [placeName, placed] = Object.entries(JSON.parse(readFileSync(at(a.places), 'utf8')))[0];
const lv = /^(LA\d+)\.(\d+)$/.exec(placed.floor);
if (!lv) { console.error(`${WHO}: "${placed.floor}" is no level id (as in LA1.1)`); process.exit(1); }
const ROUNDS = a.rounds === undefined ? 30 : Number(a.rounds);
const settings = JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8'));
const along = (a.along === undefined ? '0,6,24' : String(a.along)).split(',').filter((v) => v !== '').map(Number);
const caps = (typeof a.caps === 'string' ? a.caps : '').split(',').filter(Boolean).map((name) => {
  const row = settings[name];
  if (!row || typeof row.value !== 'number') { console.error(`${WHO}: the settings name no number "${name}"`); process.exit(1); }
  return { name, value: row.value };
});
const elite = a.elite === true || a.elite === 'true';
const kind = elite ? ' elite' : '';
const cases = [...along.map((n) => ({ word: `${n}${kind} along the outer outline`, worst: n, over: false })), ...caps.map((c) => ({ word: `${c.value}${kind} (${c.name}) over the band`, worst: c.value, over: true }))];
const SHOWS = [null, 'off', 'whole', 'square', 'faded'];
const PAGE = '/src/world/marks/dev/pack.html';
const tree = createHash('sha256').update(readFileSync(at('src/world/marks/paint.ts'))).update(readFileSync(at('src/world/marks/box-fade.ts'))).digest('hex').slice(0, 16);

const of = (times) => {
  const s = [...times].sort((x, y) => x - y);
  const n = s.length;
  return { n, median: n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, p95: s[Math.max(0, Math.ceil(0.95 * n) - 1)], worst: s[n - 1] };
};
const ms = (v) => v.toFixed(2);
const clock = () => Number(process.hrtime.bigint()) / 1e6;
const CALLS = 200;

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/marks/dev/pack.html'] },
  cacheDir: at('out/work/marks/.vite-pack'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const rows = [];
try {
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    // Nothing is asked of another site: a request that is not to this server is refused.
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      return route.abort();
    });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.packDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the pack page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const calls = [];
    for (let k = 0; k < CALLS; k++) { const t0 = clock(); await page.evaluate(() => window.packDev.nothing()); calls.push(clock() - t0); }
    const call = of(calls);
    console.log(`${WHO}: ${name} ${width}x${height}: a call into the page that does nothing: median ${ms(call.median)} ms, 95th of 100 ${ms(call.p95)} ms, of ${call.n} (each time below holds one such call; nothing is taken off)`);
    for (const c of cases) {
      const shas = {};
      for (const show of SHOWS) {
        const asked = { land: lv[1], level: Number(lv[2]), lay: 'edge', pack: 'none', marks: 'live', still: true, place: { x: placed.x, y: placed.y }, cut: false, worst: c.worst, over: c.over, elite };
        await page.evaluate((q) => window.packDev.load(q), asked);
        await page.evaluate((v) => window.packDev.setEdges(v), show);
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        const boxes = await page.evaluate(() => window.packDev.boxes());
        const cost = await page.evaluate(() => window.packDev.draw(1));
        const made = [];
        const whole = [];
        for (let r = 0; r <= ROUNDS; r++) {
          const t0 = clock();
          await page.evaluate(() => window.packDev.drawOnly(1));
          const t1 = clock();
          await page.evaluate(() => window.packDev.draw(1));
          const t2 = clock();
          // The first round is left out: the page's first pictures hold what is made once.
          if (r > 0) { made.push(t1 - t0); whole.push(t2 - t1); }
        }
        const word = show ?? 'built';
        shas[word] = sha;
        const m = of(made);
        const w = of(whole);
        rows.push({ window: name, width, height, place: placeName, floor: placed.floor, bodies: c.worst, over: c.over, elite, show: word, bodiesDrawn: boxes.laid.length, boxes: boxes.cover ? boxes.cover.length : null, draws: cost.draws, indices: cost.indices, sha256: sha, rounds: ROUNDS, callMs: call.median, drawing: m, picture: w });
        console.log(`${WHO}: ${name} ${c.word} ${word}: ${boxes.laid.length} bodies drawn, ${boxes.cover ? boxes.cover.length : 'no'} boxes in the view's list; ${cost.draws} draws ${cost.indices} indices; the view's drawing alone: median ${ms(m.median)} ms, 95th ${ms(m.p95)}, worst ${ms(m.worst)}; the whole picture to the card's end: median ${ms(w.median)} ms, 95th ${ms(w.p95)}, worst ${ms(w.worst)}; of ${m.n}; sha256 ${sha}`);
      }
      if (shas.faded !== shas.built) { failed = true; console.error(`${WHO}: ${name} ${c.word}: THE PAGE'S READ OF THE BOXES IS NOT THE PAINTER'S: the picture faded (${shas.faded}) is not the picture as built (${shas.built})`); }
      else console.log(`${WHO}: ${name} ${c.word}: PROVED: the page's read of the boxes is the painter's (the picture faded is the picture as built, pixel for pixel)`);
      console.log(`${WHO}: ${name} ${c.word}: the pictures square and built ${shas.square === shas.built ? 'are ONE picture' : 'differ'}; whole and built ${shas.whole === shas.built ? 'are ONE picture' : 'differ'}; off and built ${shas.off === shas.built ? 'are ONE picture' : 'differ'}`);
    }
    const seen = await page.evaluate(() => window.packDev.edgesSeen());
    if (seen === 0) { failed = true; console.error(`${WHO}: no item with edges reached the page: the scene lists none`); }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`${WHO}: faults of the world's door: ${faults.join(' | ')}`); }
    if (errors.length) { failed = true; console.error(`${WHO}: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  console.log(`${WHO}: browser ${version}, drawn in ${drawing}; src/world/marks/paint.ts and box-fade.ts sha256 ${tree}`);
  if (typeof a.out === 'string') {
    mkdirSync(dirname(at(a.out)), { recursive: true });
    writeFileSync(at(a.out), JSON.stringify({ browser: version, drawing, tree, rows }, null, 1) + '\n');
  }
} catch (e) {
  failed = true;
  console.error(`${WHO}: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
