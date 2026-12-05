// The stills of THE SHEET OF LAYS of the painted ice (the lead's mail of Dec 4, 2026, 1:35 PM MT: "ORDERED, ONE
// SHEET, by the lay and by script alone, no take and no new painting: four columns at 100 percent: as cut; the
// tall cluster; the wash at half; both. Rows: five held Boar Raiders side by side; five with a Gargoyle Hound
// among them; the pack of 12 over the ring and over the lane. Wide and upright phone, the palest and the
// darkest place. MEASURED for each column: tests (a), (b), (c) and the loudness").
//   node src/world/bodies/dev/ice-lays-still.mjs --seed <seed> --floors <folder> --marks <the marks' painter's tree>
//   --floors <folder>  the folder of floors.json (assets-src/body-common/ice-built-proof.py floors <folder>): the
//                      palest and the darkest place of land 1's painted floor, for the rows of five
//   --marks <tree>     a tree that holds the marks' painter's src/world/marks/dev/pack-places.ts and its stills
//                      out/work/marks/pack (the two packs of twelve, a ring and a lane: pack-still.mjs) and
//                      out/work/marks/pack-dense (the densest pack the cap allows over the land's smallest mark:
//                      pack-still.mjs --lay dense), each with its FACTS.json
//   --probe            THE PROBE alone (below, PROBING): the lay `both` with its cluster more see-through, into
//                      out/work/bodies/iceprobe/ (the densest pack and the row of five Boar Raiders; lays-probe.py)
// THE FOUR LAYS (dev.ts, iceStill, `more.lay`): `cut` the game's own picture with the pack made of assets-src as
// it is (GLASS AS CUT); `tall`, `half`, `both`: the same with the page's levers over it (IceLever: the tall
// cluster; the wash at HALF its strength; both). The levers are the page's: NOT BUILT, nothing of the game.
// Writes, under out/work/bodies/icelays/:
//   five/<row>-<lay|bare>-<window>-<floor>.png   the rows of five on land 1's painted floor (`bare`: held, no ice
//                                               and no wash: what the loudness is measured against)
//   <lay>/pack/<land>-<window>-<marks>-held.cut.png, <lay>/dense/...   the held packs, cut about them, to be laid
//                                               into the marks' picture with no body (lays-proof.py pastes them)
//   LAYS.json                                   what was laid, where, and what the tall cluster stood as
// Where a pack stands is read, not typed: the packs' middles from the marks' FACTS.json, the rows of the twelve
// and the densest pack's places from the marks' own pack-places.ts (PACK; densePlaces, word for word), radii,
// the least way between two bodies and the caps from the data by their names. The densest pack's bodies wear
// the ids the rules give them (the first id of src/sim/contract/state.ts, in the order of densePlaces) and are
// laid in the scene's order (src/scenes/level/model.ts: by their y, then by their id), so that `cut` is the
// game's own held still again (lays-proof.py holds the two against each other).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

// THE LAY BOTH IS BUILT (../ice.ts: clusterOf, GLASS.wash; the lead's pick of Dec 4, 2026, 2:20 PM MT): the game lays the tall
// cluster and the wash at half itself, so the columns `cut`, `tall` and `half` cannot be made from the game's picture any more.
// The sheets of the lays and of the probe stand as they were made (assets-src/body-ice/proof/); this script is kept as their record
// and stops. The stills of the ice over a danger mark: ice-mark-still.mjs.
console.error("bodies ice lays: THE LAY BOTH IS BUILT: the columns as cut, tall and half cannot be made from the game's picture any more; the sheets stand as made. See ice-mark-still.mjs");
process.exit(1);
// eslint-disable-next-line no-unreachable
const a = args();
const cfg = config();
const OUT = a.probe ? 'out/work/bodies/iceprobe' : 'out/work/bodies/icelays';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
if (typeof a.floors !== 'string') { console.error('bodies ice lays: --floors <folder of floors.json> is asked'); process.exit(1); }
if (typeof a.marks !== 'string') { console.error("bodies ice lays: --marks <the marks' painter's tree> is asked"); process.exit(1); }
const FLOORS = JSON.parse(readFileSync(at(`${a.floors}/floors.json`), 'utf8'));
const WINDOWS = ['wide', 'phoneUpright'];
/** The lead's word: "The wash at half its strength is the second lever". The sheet's own share, no number of the game. */
const HALF = 1 / 2;
/**
 * THE PROBE (`--probe`; the lead's word of Dec 4, 2026, 2:20 PM MT): the lay BOTH with its cluster more see-through, at these shares
 * of the cut's GLASS.seeBehind (the page's picks: quarters), and with no cluster at all; the densest pack and the row of five Boar
 * Raiders alone, into its own folder. Numbers for the lead's line of test (a): against the same held pack bare of ice.
 */
const PROBING = Boolean(a.probe);
const BOTH = { tall: true, wash: HALF };
const SEE = { see75: 3 / 4, see50: 1 / 2, see25: 1 / 4 };
const LAYS = PROBING
  ? { both: BOTH, ...Object.fromEntries(Object.entries(SEE).map(([k, see]) => [k, { ...BOTH, see }])), see0: { ...BOTH, drop: ['cluster-'] } }
  : { cut: {}, tall: { tall: true }, half: { wash: HALF }, both: BOTH };
/**
 * A MEASURE'S OWN, on the densest pack alone and on no sheet as a look (which part of the held picture hides a mark from test (a)):
 * the held bodies with no ice and no wash (`bare`); with the wash and no piece (`wash`); the cut without its row before the feet,
 * without its panes, without its cluster (dev.ts, IceLever.drop: the pieces by the names of ../ice.ts, GLASS).
 */
const PROBES = PROBING ? { bare: { mode: 'bare', lay: {} } } : { bare: { mode: 'bare', lay: {} }, wash: { mode: 'wash', lay: {} }, norow: { mode: 'built', lay: { drop: ['row'] } }, nopane: { mode: 'built', lay: { drop: ['pane-'] } }, nocluster: { mode: 'built', lay: { drop: ['cluster-'] } } };
/** The page's own (ice-painted-still.mjs): how many held bodies stand side by side (the lead's five), and how far apart as a share of the body's still alone. */
const FIVE = 5, APART = 0.62;
const BOAR = { look: 'body-la1-boar-raider', form: 'regular' };
const HOUND = { look: 'body-la1-gargoyle-hound', form: 'regular' };
/** The rows of five: five Boar Raiders; five with a Gargoyle Hound among them (the page's pick: the middle one). */
const ROWS = [{ name: 'five', among: null }, ...(PROBING ? [] : [{ name: 'hound', among: { at: (FIVE - 1) / 2, ...HOUND } }])];
const KINDS = PROBING ? ['dense'] : ['pack', 'dense'];

const placesTs = readFileSync(`${a.marks}/src/world/marks/dev/pack-places.ts`, 'utf8');
const packNumber = (name) => {
  const m = new RegExp(`^\\s*${name}: ([0-9.]+),`, 'm').exec(placesTs);
  if (!m) throw new Error(`the marks' pack-places.ts gives no "${name}"`);
  return Number(m[1]);
};
const PACK = { bodies: packNumber('bodies'), across: packNumber('across'), apart: packNumber('apart'), rows: packNumber('rows') };
/** The first id the rules give a body (src/sim/contract/state.ts, nextId), read from the file and not typed. */
const firstId = (() => {
  const m = /nextId: \{ enemy: (\d+),/.exec(readFileSync(at('src/sim/contract/state.ts'), 'utf8'));
  if (!m) throw new Error('src/sim/contract/state.ts names no first id of a body');
  return Number(m[1]);
})();

/** The twelve places about (cx, cy) in L, row by row from the far row to the near: the marks' packPlaces, word for word. */
function packPlaces(cx, cy, r) {
  const dx = PACK.apart * r, dy = PACK.rows * r, rows = PACK.bodies / PACK.across, out = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < PACK.across; i++) {
    const aside = (j % 2 === 0 ? -1 : 1) * dx / 4;
    out.push({ x: cx + (i - (PACK.across - 1) / 2) * dx + aside, y: cy + (j - (rows - 1) / 2) * dy });
  }
  return out;
}
/** The `count` places of the densest pack about (cx, cy), nearest first: the marks' densePlaces, word for word. */
function densePlaces(cx, cy, count, apart) {
  const rowWay = Math.sqrt(3) / 2;
  const reach = Math.ceil(Math.sqrt(count)) + 1;
  const all = [];
  for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) {
    const x = (i + (j % 2 === 0 ? 0 : 1 / 2)) * apart;
    const y = j * rowWay * apart;
    all.push({ x, y, d: x * x + y * y, j, i });
  }
  all.sort((p, q) => p.d - q.d || p.j - q.j || p.i - q.i);
  return all.slice(0, count).map((p) => ({ x: cx + p.x, y: cy + p.y }));
}

// the page reads its packs from out/work/bodies/pack alone
const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const fives = [], cuts = [];
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
try {
  mkdirSync(at(`${OUT}/five`), { recursive: true });
  for (const lay of Object.keys(LAYS)) for (const kind of KINDS) mkdirSync(at(`${OUT}/${lay}/${kind}`), { recursive: true });
  for (const probe of Object.keys(PROBES)) mkdirSync(at(`${OUT}/${probe}/dense`), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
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
    const cam = await page.evaluate(([s, row]) => { window.bodiesDev.ride('round'); window.bodiesDev.startRun(row, s, false); return window.bodiesDev.rideTo(0); }, [seed, pageRowOf(name)]);
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    const still = (body, mode, px, under, more) => page.evaluate(([look, form, m, p, fl, w, mo]) => window.bodiesDev.iceStill(look, form, m, p, fl, w, 1, mo), [body.look, body.form, mode, px, under, win, more]);

    // THE ROWS OF FIVE, on land 1's painted floor
    for (const [floor, f] of Object.entries(FLOORS[name])) {
      const under = `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`;
      // the gap of the five: a share of the regular's own still alone (as the cut's sheet has it), in L
      const one = await still(BOAR, 'built', cam.pxPerL, under, {});
      const gapL = (one.width / cam.pxPerL) * APART;
      for (const row of ROWS) {
        for (const lay of [...Object.keys(LAYS), 'bare']) {
          const more = { count: FIVE, gapL, lay: LAYS[lay] ?? {}, ...(row.among ? { among: row.among } : {}) };
          const s = await still(BOAR, lay === 'bare' ? 'bare' : 'built', cam.pxPerL, under, more);
          const file = `${OUT}/five/${row.name}-${lay}-${name}-${floor}.png`;
          const bytes = pngBytes(s.url);
          writeFileSync(at(file), bytes);
          fives.push({ file, row: row.name, lay, window: name, floor, floorFile: f.file, pxPerL: cam.pxPerL, cameraZoom: cam.zoom, windowWidthPx: width, windowHeightPx: height, width: s.width, height: s.height, gapL, tall: s.tall, box: s.box, place: s.place, sha256: sha(bytes) });
          console.log(`bodies ice lays: ${file}  ${s.width}x${s.height}; ${cam.pxPerL.toFixed(2)} px a L`);
        }
      }
    }

    // THE PACKS, on the marks' painter's picture with no body
    const boarR = await page.evaluate(() => window.bodiesDev.setting('enemy_fodder_body_radius_L'));
    const houndR = await page.evaluate(() => window.bodiesDev.lightRadius());
    const sep = await page.evaluate(() => window.bodiesDev.setting('enemy_sep_factor'));
    for (const kind of KINDS) {
      const theirs = `${a.marks}/out/work/marks/${kind === 'dense' ? 'pack-dense' : 'pack'}`;
      const facts = JSON.parse(readFileSync(`${theirs}/FACTS.json`, 'utf8'));
      for (const bare of facts.stills.filter((s) => s.window === name && s.pack === 'none')) {
        const px = bare.pxPerL;
        // the rider stands in the window's middle; the packs' middles in L from him, from the marks' own px
        const origin = { x: width / 2, y: height / 2 };
        let places, ids, body;
        if (kind === 'dense') {
          const count = await page.evaluate((cap) => window.bodiesDev.setting(cap), bare.cap);
          const c = bare.packs[0];
          const laid = densePlaces((c.x - origin.x) / px, (c.y - origin.y) / px, count, sep * (boarR + boarR)).map((p, n) => ({ ...p, id: firstId + n }));
          laid.sort((p, q) => p.y - q.y || p.id - q.id);
          places = laid.map(({ x, y }) => ({ x, y }));
          ids = laid.map((p) => p.id);
          body = BOAR;
        } else {
          places = bare.packs.flatMap((c) => packPlaces((c.x - origin.x) / px, (c.y - origin.y) / px, houndR));
          ids = places.map((_, n) => n);
          body = HOUND;
        }
        const under = `data:image/png;base64,${readFileSync(`${theirs}/${bare.land}-${name}-${bare.marks}-none.png`).toString('base64')}`;
        const asked = [...Object.keys(LAYS).map((lay) => [lay, 'built', LAYS[lay]]), ...(kind === 'dense' ? Object.keys(PROBES).map((p) => [p, PROBES[p].mode, PROBES[p].lay]) : [])];
        for (const [lay, mode, lever] of asked) {
          const s = await still(body, mode, px, under, { places, origin, ids, lay: lever });
          const cut = `${OUT}/${lay}/${kind}/${bare.land}-${name}-${bare.marks}-held.cut.png`;
          const bytes = pngBytes(s.url);
          writeFileSync(at(cut), bytes);
          const pressed = s.tall.filter((t) => t.pressed).length;
          cuts.push({ cut, kind, lay, land: bare.land, window: name, marks: bare.marks, into: `${theirs}/${bare.land}-${name}-${bare.marks}-none.png`, whole: `${OUT}/${lay}/${kind}/${bare.land}-${name}-${bare.marks}-held.png`, at: s.floorAt, width: s.width, height: s.height, bodies: places.length, pxPerL: px, tallLaid: s.tall.length, tallPressed: pressed, sha256: sha(bytes) });
          console.log(`bodies ice lays: ${cut}  ${s.width}x${s.height} at ${s.floorAt.x}, ${s.floorAt.y}; ${places.length} bodies`);
        }
      }
    }
    if (errors.length) { failed = true; console.error(`bodies ice lays: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/LAYS.json`), JSON.stringify({ browser: version, drawing, seed, windows: WINDOWS, probing: PROBING, see: SEE, lays: LAYS, probes: PROBES, half: HALF, five: FIVE, apart: APART, rows: ROWS, pack: PACK, firstId, marks: a.marks, floors: `${a.floors}/floors.json`, fives, cuts }, null, 1) + '\n');
  console.log(`bodies ice lays: ${version}, ${drawing}; ${fives.length} stills of five, ${cuts.length} cuts of packs`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
