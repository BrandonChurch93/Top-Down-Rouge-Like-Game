// THE CHASE'S STILLS AND MEASURES (MARKS 164; dev/status-chase.ts): the dev page's chase of one cast, stepped by
// the rules' own step through its seconds, in a window by name.
//
//   node src/world/marks/dev/status-chase-still.mjs --cast same [--windows phoneUpright] [--out DIR] [--every 4]
//       [--view closest] [--pair small] [--measure-only]
//
// PASS ONE draws nothing to a file: every step is stepped and written down by the page (pack.ts, chaseStep),
// and the measures of each way are read (chaseMeasured). The HOP SECOND: the steps of one second round the
// step in which a row of the way `joined` moved farthest over the ground in one step; where no row moved,
// round the first joining (after the first step); where none joined, round the film's middle.
// PASS TWO steps the same chase again from its first tick and writes stills, each a cut of the picture that
// holds all the bodies and rows reached: at every `--every`th step the ways now and joined (`long-`), at
// every step of the hop second the ways now, joined and eased (`hop-`), and the way bare once a second and
// at every sixth step of the hop second and the hop's own two steps.
// Of every still of a way the rows the code laid are written beside it in the cut's own pixels (FACTS.json).
// With --measure-only pass two is left out. On this page no weapon fires, the knight takes no harm, the
// director brings nobody, and the words are laid and ended by hand (status-chase.ts, STATUS_CHASE).
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['phoneUpright'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`status chase: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const CAST = typeof a.cast === 'string' ? a.cast : 'same';
const EVERY = Math.max(1, Math.round(Number(a.every ?? 4)));
const ONLY = a['measure-only'] === true || a['measure-only'] === 'true';
// --pair small: the long stills are of the ways now and small (each body its own row at the mark's size, and
// at the chip's size where that is the lesser: the computer), and no still of the hop second is made.
const SMALL = a.pair === 'small';
if (a.pair !== undefined && !SMALL) { console.error('status chase: --pair is small or left out'); process.exit(1); }
const PAIR = SMALL ? ['now', 'small'] : ['now', 'joined'];
// --view closest|widest: the field zoom's start (dev/pack-state.ts, Asked.view); left out, widest.
const VIEW = a.view === 'closest' ? 'closest' : 'widest';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/chase';
const PAGE = '/src/world/marks/dev/pack.html';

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
    await page.waitForFunction(() => Boolean(window.packDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the pack page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate(() => ({ shared: window.packDev.shared, land: window.packDev.land, faults: window.packDev.faults() }));
    if (!world.shared || !world.land) throw new Error(`the packs do not stand (shared ${world.shared}, la1 ${world.land}): ${world.faults.join(' | ')}`);
    if (!(await page.evaluate(() => window.packDev.statusCut()))) throw new Error('the status marks\' cut (assets-src/marks/status/pack.json) did not stand: run node src/world/marks/dev/status-cut.mjs');
    const chase = await page.evaluate(() => window.packDev.statusChase());
    if (!chase.casts.includes(CAST)) throw new Error(`the chase has no cast "${CAST}": ${chase.casts.join(', ')}`);
    const STEPS = Math.round(chase.seconds * chase.hz);
    const asked = { land: 'LA1', level: 1, lay: 'status', pack: 'free', marks: 'live', still: true, view: VIEW, statusWay: 'picture', pips: 'corner', pipLook: 'blue', chase: CAST };

    // PASS ONE: the measures of every step.
    const t0 = Date.now();
    const loaded = await page.evaluate((q) => window.packDev.load(q), asked);
    for (let done = 1; done < STEPS;) { const n = Math.min(60, STEPS - done); await page.evaluate((k) => window.packDev.chaseStep(k), n); done += n; }
    const measured = {};
    for (const way of chase.ways) measured[way] = await page.evaluate((w) => window.packDev.chaseMeasured(w), way);
    const stepped = (Date.now() - t0) / 1000;
    const j = measured.joined;
    // The hop second.
    let hopStep = j.measure.ground.most > 0 ? j.measure.ground.step : -1;
    let hopBy = 'the greatest move of a joined row over the ground in one step';
    if (hopStep < 0) { hopStep = j.series.joins.findIndex((n, i) => i > 1 && n > 0); hopBy = 'the first joining after the first step (no row moved)'; }
    if (hopStep < 0) { hopStep = STEPS / 2; hopBy = 'the film\'s middle (no row moved and none joined)'; }
    const hopFrom = Math.max(0, Math.min(STEPS - chase.hz, hopStep - chase.hz / 2));
    // The cut: the box all ways reached, with a rim, on even edges inside the picture.
    const rim = 24;
    const reach = Object.values(measured).map((m) => m.reach);
    const even = (v) => Math.floor(v / 2) * 2;
    const x0 = Math.max(0, even(Math.min(...reach.map((r) => r.x0)) - rim));
    const y0 = Math.max(0, even(Math.min(...reach.map((r) => r.y0)) - rim));
    const x1 = Math.min(even(width), even(Math.max(...reach.map((r) => r.x1)) + rim + 1));
    const y1 = Math.min(even(height), even(Math.max(...reach.map((r) => r.y1)) + rim + 1));
    const cut = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    const facts = {
      tool: 'status-chase-still', cast: CAST, window: name, view: VIEW, width, height, browser: version, drawing, pair: PAIR,
      chase, steps: STEPS, every: EVERY, pxPerL: loaded.pxPerL ?? null, pxPerPt: loaded.pxPerPt ?? null,
      // WHICH SIZE GOVERNS in this window, in pixels: the mark's own (the data's L), the floor and the chip (the data's points); the mark as it is laid, and the lesser of it and the chip.
      sizes: { own: chase.iconL * loaded.pxPerL, floor: chase.floorPt * loaded.pxPerPt, chip: chase.chipPt * loaded.pxPerPt, laid: loaded.statusSizeL * loaded.pxPerL, plain: Math.min(loaded.statusSizeL * loaded.pxPerL, chase.chipPt * loaded.pxPerPt) }, loaded: { enemies: loaded.enemies, land: loaded.land },
      hop: { step: hopStep, by: hopBy, from: hopFrom, steps: chase.hz }, cut, steppedSeconds: stepped,
      measured: Object.fromEntries(Object.entries(measured).map(([w, m]) => [w, { measure: m.measure, mark: m.mark, scale: m.scale, reach: m.reach }])),
      series: Object.fromEntries(Object.entries(measured).map(([w, m]) => [w, m.series])),
      stills: [], outside: outside.length, errors: [],
    };
    console.log(`${CAST} ${name} ${VIEW}: sizes own ${facts.sizes.own.toFixed(2)} floor ${facts.sizes.floor.toFixed(2)} chip ${facts.sizes.chip.toFixed(2)} laid ${facts.sizes.laid.toFixed(2)} plain ${facts.sizes.plain.toFixed(2)} px (${loaded.pxPerL.toFixed(2)} px an L, ${loaded.pxPerPt} px a point)`);
    console.log(`${CAST} ${name}: ${STEPS} steps in ${stepped.toFixed(1)} s; hop second from step ${hopFrom} (step ${hopStep}: ${hopBy}); cut ${cut.w}x${cut.h} at ${cut.x},${cut.y}`);
    for (const way of chase.ways) { const m = measured[way].measure; console.log(`  ${way}: joins ${m.joins} partings ${m.partings} rows ${m.rows.least}..${m.rows.most} ground ${m.ground.most.toFixed(2)} px at ${m.ground.step} (${m.ground.steps} steps over) drawn ${m.drawn.most.toFixed(2)} px at ${m.drawn.step} (${m.drawn.steps} steps over, ${m.drawn.lost} lost) screen ${m.screen.most.toFixed(2)} px at ${m.screen.step} (${m.screen.steps} steps over) body ${m.body.ground.toFixed(2)}/${m.body.screen.toFixed(2)} under ${(m.under.mean * 100).toFixed(1)}% over ${(m.over.mean * 100).toFixed(1)}% mark ${measured[way].mark.toFixed(2)} px`); }

    // PASS TWO: the stills.
    if (!ONLY) {
      const t1 = Date.now();
      await page.evaluate((q) => window.packDev.load(q), asked);
      const shoot = async (kind, step, way) => {
        const rows = await page.evaluate((w) => window.packDev.chaseWay(w), way);
        const handed = await page.evaluate(() => window.packDev.statusHanded());
        // The boxes of the bodies' pictures of this step, in the cut: the film's read-back holds a mark with no trace against them.
        const seen = await page.evaluate(() => window.packDev.chasePictures());
        const inCut = (b) => [b.x0 - cut.x, b.y0 - cut.y, b.x1 - cut.x, b.y1 - cut.y];
        const bytes = pngBytes(await page.evaluate((c) => window.packDev.pngCut(c.x, c.y, c.w, c.h), cut));
        const file = `${OUT}/${CAST}-${name}-${kind}-${String(step).padStart(3, '0')}-${way}.png`;
        writeFileSync(at(file), bytes);
        facts.stills.push({ file, kind, step, way, rows: rows.map((r) => ({ ...r, x: r.x - cut.x, foot: r.foot - cut.y, boxes: r.boxes.map((b) => [b.x0 - cut.x, b.y0 - cut.y, b.x1 - cut.x, b.y1 - cut.y]) })), handedRows: handed.rows, handedMarks: handed.marks, huddles: handed.huddles.length, rider: seen.rider ? inCut(seen.rider) : null, pictures: seen.bodies.map((b) => ({ id: b.id, box: inCut(b) })) });
      };
      for (let step = 0; step < STEPS; step++) {
        if (step > 0) await page.evaluate(() => window.packDev.chaseStep(1));
        const inHop = step >= hopFrom && step < hopFrom + chase.hz;
        if (step % EVERY === 0) for (const way of PAIR) await shoot('long', step, way);
        if (inHop && !SMALL) for (const way of ['now', 'joined', 'eased']) await shoot('hop', step, way);
        // Bare: once a second, and in the hop second at every sixth step and at the hop's own two.
        if (step % chase.hz === 0 || (inHop && !SMALL && ((step - hopFrom) % 6 === 0 || step === hopStep || step === hopStep - 1))) await shoot('bare', step, 'bare');
      }
      facts.stillSeconds = (Date.now() - t1) / 1000;
      console.log(`  ${facts.stills.length} stills in ${facts.stillSeconds.toFixed(1)} s`);
    }
    facts.errors = errors;
    facts.outside = outside.length;
    writeFileSync(at(`${OUT}/${CAST}-${name}${VIEW === 'closest' ? '-closest' : ''}${SMALL ? '-small' : ''}-FACTS.json`), JSON.stringify(facts, null, 1));
    if (errors.length > 0 || outside.length > 0) { failed = true; console.error(`status chase: ${errors.length} errors, ${outside.length} asked outside: ${errors.slice(0, 3).join(' | ')}`); }
    await context.close();
  }
} catch (e) {
  failed = true;
  console.error(`status chase: ${e?.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
