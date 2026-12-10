// The stills of the cut ends of a mark's edge lines, from the marks' dev page of a pack (dev/pack.html, the
// lay `edge`: dev/edge-lay.ts; the lead's order of Dec 7, 2026, 3:12 AM MT: "one sheet: the knight and a
// maker before and after, palest and darkest floor, computer and upright phone at true size"):
//   node src/world/marks/dev/edge-still.mjs --windows wide,phoneUpright --places <PLACES.json> --out <dir>
// For each place of --places (the knight stands on it, the window looks at him) and window:
//   <name>-<window>-cut.png     the disk, the knight, the hound that made it and one cut of the Greatsword
//                               over them: the edges' listing lies over the cut's look
//   <name>-<window>-nocut.png   the same with no cut (the lines lie on themselves)
// HAND-SET, every one (dev/edge-lay.ts), and HELD: the picture is held still (the player's Screen shake
// handed as none). The boxes are the VIEW's own (riderBox, laidBox), read from the page after the picture
// was drawn. The page is served by the pinned Vite from the source, with no build: nothing here is in
// dist/, so a still shows the painter of the tree it is run in. The PNGs go to --out (git ignores out/),
// with FACTS.json beside them: for each still the window, the pixels to one L, the two boxes in pixels of
// the still, the places of the knight, the hound and the disk's middle, and the draws and the indices the
// card was asked for one picture.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`edge still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
if (typeof a.places !== 'string') { console.error('edge still: asks --places <PLACES.json>'); process.exit(1); }
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/edge';
const PAGE = '/src/world/marks/dev/pack.html';
const floors = Object.entries(JSON.parse(readFileSync(at(a.places), 'utf8'))).map(([name, p]) => {
  const m = /^(LA\d+)\.(\d+)$/.exec(p.floor);
  if (!m) { console.error(`edge still: "${p.floor}" is no level id (as in LA1.1)`); process.exit(1); }
  return { id: name, floor: p.floor, land: m[1], level: Number(m[2]), place: { x: p.x, y: p.y } };
});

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
  const facts = [];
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
    for (const floor of floors) {
      const steps = typeof a.steps === 'string' || typeof a.steps === 'number' ? String(a.steps).split(',').map(Number) : [0];
      const crowd = Math.max(0, Math.round(Number(a.crowd ?? 0)));
      // --walk N: N steps of plain hounds walking across the outline under the cut's look, each step three stills:
      // the picture as built, the edges' listing not laid (`off`) and laid uncut (`whole`) (dev/edges-game.ts).
      const walk = Math.max(0, Math.round(Number(a.walk ?? 0)));
      const walked = [];
      // --lane-end round|square: the walk on a lane's end in place of the disk (dev/edge-lay.ts, LANE_END_LAY); the stills are named lane-<word>-walk-NN and FACTS.json says `laneEnd`.
      const laneEnd = a['lane-end'] === 'round' || a['lane-end'] === 'square' ? a['lane-end'] : null;
      if (a['lane-end'] !== undefined && laneEnd === null) throw new Error(`edge still: --lane-end ${a['lane-end']} is neither round nor square`);
      for (let w = 0; w < walk; w++) for (const show of [null, 'off', 'whole']) walked.push([`${laneEnd ? `lane-${laneEnd}-` : ''}walk-${String(w).padStart(2, '0')}${show ? `-${show}` : ''}`, { step: steps[0], walk: w, ...(laneEnd ? { laneEnd } : {}) }, show]);
      // --worst N [--over] [--elite]: the worst rim of the game (dev/edge-lay.ts, WORST_LAY) with N plain hounds along its
      // outer outline (or over its band), five stills: as built, `off`, `whole`, `square`, `faded`.
      const worst = a.worst === undefined ? -1 : Math.max(0, Math.round(Number(a.worst)));
      const over = a.over === true || a.over === 'true';
      const elite = a.elite === true || a.elite === 'true';
      const worsts = worst < 0 ? [] : [null, 'off', 'whole', 'square', 'faded'].map((show) => [`worst-${worst}${elite ? '-elite' : ''}${over ? '-over' : ''}${show ? `-${show}` : ''}`, { worst, over, elite, cut: false }, show]);
      // --closing N: the disk with a notch (dev/edge-lay.ts, CLOSING_LAY) and one plain hound walking across the place
      // where its two sides meet, N steps, each step three stills: as built, `off`, `whole`. One cut of the Greatsword over the place, its time held.
      const closing = a.closing === undefined ? 0 : Math.max(0, Math.round(Number(a.closing)));
      const closings = [];
      // --closing-from F: the first step of the N (0 where it is left out); under nothing, the hound is still above the place: such a still is named with an m before its step.
      const closingFrom = a['closing-from'] === undefined ? 0 : Math.round(Number(a['closing-from']));
      // --closing-way W: which way the hound walks (dev/edge-lay.ts, CLOSING_WAYS: down, up, across, side, under, square, beside); left out, down the notch. The way is written into FACTS.json.
      const closingWay = typeof a['closing-way'] === 'string' ? a['closing-way'] : 'down';
      // --closing-shows built[,off,whole]: which of the three stills of a step are made (left out, all three; a film asks the picture as built alone).
      const closingShows = (typeof a['closing-shows'] === 'string' ? a['closing-shows'].split(',') : ['built', 'off', 'whole']).map((w) => (w === 'built' ? null : w));
      for (const w of closingShows) if (w !== null && w !== 'off' && w !== 'whole') throw new Error(`edge still: --closing-shows ${w} is no still of a step`);
      if (!['down', 'up', 'across', 'side', 'under', 'square', 'beside'].includes(closingWay)) throw new Error(`edge still: --closing-way ${closingWay} is no way of the closing lay`);
      for (let w = closingFrom; w < closingFrom + closing; w++) for (const show of closingShows) closings.push([`closing-${w < 0 ? 'm' : ''}${String(Math.abs(w)).padStart(2, '0')}${show ? `-${show}` : ''}`, { step: steps[0], closing: true, closingWay, walk: w }, show]);
      const shots = closing > 0 ? closings : worst >= 0 ? worsts : walk > 0 ? walked : crowd > 0 ? [['crowd', { step: steps[0], crowd }]] : [...steps.map((t) => [steps.length > 1 ? `cut-${t}` : 'cut', { step: t }]), ['nocut', { cut: false }]];
      // On a lane's end one walker (dev/edge-lay.ts, LANE_END_LAY); on the disk three.
      const bodies = closing > 0 ? 1 : 1 + (walk > 0 ? (laneEnd ? 1 : 3) : crowd);
      for (const [shot, ask, show = null] of shots) {
        const asked = { land: floor.land, level: floor.level, lay: 'edge', pack: 'none', marks: 'live', still: true, place: floor.place, ...ask };
        const loaded = await page.evaluate((q) => window.packDev.load(q), asked);
        await page.evaluate((v) => window.packDev.setEdges(v), show);
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const boxes = await page.evaluate(() => window.packDev.boxes());
        const cost = await page.evaluate(() => window.packDev.draw(1));
        const file = `${OUT}/${floor.id}-${name}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const px = loaded.pxPerL;
        // The window looks at the knight's place: a place of the world in pixels of the still.
        const toPx = (b) => b ? { x0: width / 2 + (b.x0 - floor.place.x) * px, y0: height / 2 + (b.y0 - floor.place.y) * px, x1: width / 2 + (b.x1 - floor.place.x) * px, y1: height / 2 + (b.y1 - floor.place.y) * px } : null;
        if (!boxes.rider) throw new Error(`${file}: the view says no box of the knight`);
        if (worst < 0 && boxes.laid.length !== bodies) throw new Error(`${file}: the view says ${boxes.laid.length} boxes of bodies, not ${bodies}`);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        facts.push({ file, name: floor.id, floor: floor.floor, window: name, width, height, shot, show, walk: ask.walk ?? null, laneEnd: ask.laneEnd ?? null, way: ask.closingWay ?? null, worst: ask.worst ?? null, over: ask.over ?? null, bodiesDrawn: boxes.laid.length, pxPerL: px, rider: toPx(boxes.rider), maker: toPx(boxes.laid[0]), cover: boxes.cover ? boxes.cover.map(toPx) : null, at: loaded.packs, hazards: loaded.hazards, makers: loaded.makers, draws: cost.draws, indices: cost.indices, sha256: sha });
        console.log(`edge still: ${file} ${width}x${height}, ${loaded.hazards} hazards (${loaded.makers} of a body), ${cost.draws} draws ${cost.indices} indices, ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const edgesSeen = await page.evaluate(() => window.packDev.edgesSeen());
    if (edgesSeen === 0 && facts.some((f) => f.walk !== null)) { failed = true; console.error('edge still: no item with edges reached the page: the scene lists none'); }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`edge still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`edge still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`edge still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`edge still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`edge still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
