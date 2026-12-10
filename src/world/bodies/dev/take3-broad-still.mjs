// The stills of TAKE 3 OF THE ICE AS BROAD AS THE BOX, NOTHING CUT (the lead's word of Dec 4, 2026, 7:53 PM MT, on
// the sheet of take 3: "AS SHOWN THE TAKE IS NOT CUT. ... ONE SHEET MORE, by the dev page's levers alone, NOTHING
// CUT, three columns: (A) TODAY as built; (B) THE TAKE AS BROAD AS THE BOX at its own shape; (C) the same as B with
// the cluster less see-through, GLASS.seeBehind 0.8 in place of 0.5, the panes and the row as they are. ... ROWS:
// five held Boar Raiders; a held pack of twelve Boar Raiders standing close in three ranks; the palest and the
// darkest place; the wide window and the upright phone at 100 percent; the five on the palest place wide at 300.
// MEASURES: your scripts as before, and for each column how many px a cluster stands over its body's head, and in
// the pack of twelve the share of the bodies behind that a cluster in front covers.").
//   node src/world/bodies/dev/take3-broad-still.mjs --seed <seed> --floors <folder of floors.json>
// The columns (dev.ts, IceLever), each on land 1's painted floor as the game draws it:
//   a      the game's own picture with the pack made of assets-src as it is (BUILT);
//   b      the game's own lay, the three pieces of assets-src/body-ice/original/t3_ice.png standing for the three
//          clusters (IceLever.take), each AS BROAD AS THE BODY'S BOX OF ICE at its own shape, so higher
//          (IceLever.broad). NOT BUILT: the page's lever; the take is read as it came, NOTHING IS CUT;
//   c      as b, the cluster at the opacity SEE_C in place of ../ice.ts GLASS.seeBehind (IceLever.seeBehind);
//   none   a measure's own: the same bodies with no cluster behind any (IceLever.drop);
//   bare   a measure's own: the same held bodies with no ice and no wash.
// The rows:
//   five     five held Boar Raiders side by side, on the floors' own cuts of the palest and the darkest place;
//   twelve   a held pack of twelve Boar Raiders in three ranks of four, each body the rules' least way from its
//            neighbours (enemy_sep_factor of the two radii, read by name), the ranks set between each other (PICK:
//            the closest three ranks the rules let stand), its middle on the middle of the floors' cut, the bodies
//            looking to a rider RIDER_L to their right, off the still; laid by the rules' ids in the scene's order.
//            For the measure of what a cluster covers of the bodies behind: the far rank alone, the far two ranks,
//            and all twelve, bare and with no shadow (`bare-1`, `bare-2`, `bare-3`).
// Every still of a row's place is of one size (dev.ts, iceStill's `roomOf`: the room of column a and of column b).
// Writes out/work/bodies/take3broad/<row>-<column>-<window>-<floor>.png and BROAD.json.
// assets-src/body-ice/take3-broad-proof.py measures the stills and lays the sheet.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
// the page reads its packs from out/work/bodies/pack alone: no other folder
const WORK = 'out/work/bodies', OUT = `${WORK}/take3broad`;
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
// the lead's two windows
const WINDOWS = ['wide', 'phoneUpright'];
if (typeof a.floors !== 'string') { console.error('bodies take 3 broad: --floors <folder of floors.json> is asked'); process.exit(1); }
const FLOORS = JSON.parse(readFileSync(at(`${a.floors}/floors.json`), 'utf8'));
/** THE LEAD'S NUMBER for column c (its mail of Dec 4, 2026, 7:53 PM MT: "GLASS.seeBehind 0.8 in place of 0.5"): the page's lever alone, no number of the game, in no file of the game. */
const SEE_C = 0.8;
const BROAD = { take: 3, broad: true };
/** The columns (dev.ts, IceLever): the three that are shown, and for the measures the same bodies with no cluster behind any. */
const COLUMNS = { a: {}, b: BROAD, c: { ...BROAD, seeBehind: SEE_C }, none: { drop: ['cluster-'] } };
/** The room of every still: column a's and column b's (c stands where b stands). */
const ROOM = [{}, BROAD];
/** The page's own: how many held bodies stand side by side, and how far apart as a share of one body's still alone (take3-still.mjs, the same). */
const FIVE = 5, APART = 0.62;
/** The page's own: the pack is three ranks of four; its rider stands this many L to the right of its middle, off the still. */
const RANKS = 3, ACROSS = 4, RIDER_L = 3;
const BOAR = { look: 'body-la1-boar-raider', form: 'regular' };
/** The first id the rules give a body (src/sim/contract/state.ts, nextId), read from the file and not typed. */
const firstId = (() => {
  const m = /nextId: \{ enemy: (\d+),/.exec(readFileSync(at('src/sim/contract/state.ts'), 'utf8'));
  if (!m) throw new Error('src/sim/contract/state.ts names no first id of a body');
  return Number(m[1]);
})();
/** The twelve about (0, 0) in L, rank by rank from the far rank to the near, `apart` between neighbours of a rank and between a body and the two it stands between in the next rank. */
function ranks(apart) {
  // the height of a triangle of three bodies each `apart` from the others, in ways: geometry, no number of the game
  const rankWay = Math.sqrt(3) / 2;
  const out = [];
  for (let j = 0; j < RANKS; j++) for (let i = 0; i < ACROSS; i++) {
    out.push({ x: (i - (ACROSS - 1) / 2 + (j % 2 === 0 ? -1 : 1) / 4) * apart, y: (j - (RANKS - 1) / 2) * rankWay * apart, rank: j, id: firstId + out.length });
  }
  // as the scene lays a pack: by their y, then their id
  return out.sort((p, q) => p.y - q.y || p.id - q.id);
}

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', `${WORK}/pack`, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at(`${WORK}/.vite`),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const stills = [];
let failed = false;
let take = null, pack = null;
const data = (file) => `data:image/png;base64,${readFileSync(at(file)).toString('base64')}`;
try {
  mkdirSync(at(OUT), { recursive: true });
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
    take = await page.evaluate(() => window.bodiesDev.loadPaintedIce(3));
    const px = cam.pxPerL;
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    const still = (mode, under, more) => page.evaluate(([look, form, m, p, fl, w, mo]) => window.bodiesDev.iceStill(look, form, m, p, fl, w, 1, mo), [BOAR.look, BOAR.form, mode, px, under, win, more]);
    const keep = (row, column, floor, f, s, more) => {
      const file = `${OUT}/${row}-${column}-${name}-${floor}.png`;
      const bytes = pngBytes(s.url);
      writeFileSync(at(file), bytes);
      stills.push({ file, row, column, window: name, floor, floorFile: f.file, floorPicture: f.picture, floorPlacePx: f.placePx, floorSidePx: f.sidePx, zoom: cam.zoom, pxPerL: px, basePxPerL: px * cam.zoom, windowWidthPx: width, windowHeightPx: height, capRow: win.capRow, width: s.width, height: s.height, box: s.box, place: s.place, floorAt: s.floorAt, tall: s.tall, ...more, sha256: createHash('sha256').update(bytes).digest('hex') });
      console.log(`bodies take 3 broad: ${file}  ${s.width}x${s.height}  ${s.tall.length} clusters${s.tall.some((t) => t.pressed) ? ', PRESSED' : ''}; ${px.toFixed(2)} px a L`);
    };
    // the rules' least way between two Boar Raiders: the share enemy_sep_factor of their two radii
    const boarR = await page.evaluate(() => window.bodiesDev.setting('enemy_fodder_body_radius_L'));
    const sep = await page.evaluate(() => window.bodiesDev.setting('enemy_sep_factor'));
    const apart = sep * (boarR + boarR);
    const twelve = ranks(apart);
    pack = { ranks: RANKS, across: ACROSS, bodies: twelve.length, apartL: apart, riderL: RIDER_L, firstId, places: twelve };
    // the gap of the five: a share of one held Boar Raider's still alone, in L
    const one = await still('built', data(Object.values(FLOORS[name])[0].file), {});
    const gapL = (one.width / px) * APART;
    for (const [floor, f] of Object.entries(FLOORS[name])) {
      // THE FIVE, on the floors' cut
      const cut = data(f.file);
      for (const [column, lay] of Object.entries(COLUMNS)) keep('five', column, floor, f, await still('built', cut, { count: FIVE, gapL, lay, roomOf: ROOM }), { count: FIVE, gapL });
      keep('five', 'bare', floor, f, await still('bare', cut, { count: FIVE, gapL, roomOf: ROOM }), { count: FIVE, gapL });
      // THE TWELVE, on the window's whole picture of the floor, their middle on the cut's middle
      const whole = data(f.picture);
      const middle = { x: f.placePx[0] + f.sidePx / 2, y: f.placePx[1] + f.sidePx / 2 };
      const origin = { x: middle.x + RIDER_L * px, y: middle.y };
      const of = (bodies) => ({ places: bodies.map((p) => ({ x: p.x - RIDER_L, y: p.y })), ids: bodies.map((p) => p.id), origin, roomOf: ROOM });
      for (const [column, lay] of Object.entries(COLUMNS)) keep('twelve', column, floor, f, await still('built', whole, { ...of(twelve), lay }), { count: twelve.length, origin, ids: twelve.map((p) => p.id) });
      // the bodies alone, rank by rank from the far rank: what stands behind what
      for (let upTo = 1; upTo <= RANKS; upTo++) {
        const some = twelve.filter((p) => p.rank < upTo);
        keep('twelve', `bare-${upTo}`, floor, f, await still('bare', whole, { ...of(some), noshadow: true }), { count: some.length, origin, ids: some.map((p) => p.id), ranks: upTo });
      }
    }
    if (errors.length) { failed = true; console.error(`bodies take 3 broad: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/BROAD.json`), JSON.stringify({ browser: version, drawing, seed, windows: WINDOWS, columns: Object.keys(COLUMNS), seeC: SEE_C, floors: `${a.floors}/floors.json`, take, pack, stills }, null, 2) + '\n');
  console.log(`bodies take 3 broad: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
