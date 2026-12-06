// The stills of THE ICE'S ALLOWANCE (the lead's ruling of Dec 4, 2026, 3:14 PM MT: "THE CLUSTER GIVES WAY WHERE A MARK IS, AND
// ONLY THERE"; ../ice.ts, iceOverMark; the lay BOTH, built).
//   node src/world/bodies/dev/ice-mark-still.mjs --seed <seed> --marks <the marks' painter's tree>
//   --marks <tree>   a tree that holds the marks' painter's src/world/marks/dev/ (pack-places.ts, ice_tests.py) and its stills
//                    out/work/marks/pack-dense (the densest pack the cap allows over the land's smallest mark: pack-still.mjs
//                    --lay dense) and out/work/marks/pack (a ring and a lane: pack-still.mjs), each with its FACTS.json
// THE MARK AS PAINTED is read from the marks' own stills with no body: every pixel the floor with the mark holds apart from the
// same floor with no mark by the marks' judge's own least (ice_tests.py, NEAR). The page's sink answers of those pixels (dev.ts,
// IceMarks): THE PAGE'S STAND-IN for the scene's answer (the scene's own markOver, the scene builder's agent/scene-r124 9b1c7fc6, answers of the marks' shapes on
// the list being laid: these stills hold no such list).
// Writes, under out/work/bodies/icemark/:
//   <lay>/<marks>/<land>-<window>-<under>-held.cut.png   THE EIGHT CASES (two floors, two windows, tell and strike): the cap's pack
//        of held Boar Raiders over the land's smallest mark, cut about it, laid on the marks' picture with the mark (<under> the
//        marks' word) and on the same floor with no mark (<under> none) WITH THE SAME ANSWERS (the same bodies give way): what the
//        mark changes under the pack is then the mark's alone. The lays:
//          box        the game's picture (over a mark no cluster, the row thinned), the sink answering by a box (`markOver`)
//          places     the game's picture, the sink answering by places alone (the contract's `inMark`: the fallback)
//          shown      the game's picture with no answer: the lay BOTH on every body, as shown on Dec 4, 2026, 2:18 PM MT
//          washhalf   the page's lever over the game's picture by a box: the wash at half on a body whose cluster gave way (the picture of 4:10 PM MT)
//          nocluster  the page's lever: no cluster on any body, every row at its full opacity (what the ruling measures the game against)
//          norow, nopane   THE PROBE OF THE TEN: no cluster and no row before the feet; no cluster and no pane
//          row50, row25    no cluster and the row at a half, at a quarter of its opacity
//          wash       the held bodies under their wash alone; bare: held, no ice and no wash (the judge's line)
//   twelve/<land>-<window>-<column>.cut.png   THE LEAD'S STILLS: a held pack of twelve Boar Raiders half over the lane in its tell:
//          ruled (the game's picture, by a box: over the mark no cluster, the row thinned and the wash whole), washhalf (the same with the
//          wash at half on the bodies that give way: the page's lever, the picture of 4:10 PM MT), rowkept (the page's lever: no
//          cluster on the bodies that give way, their row at its full opacity), fallback (the page's lever: the cluster at
//          FALLBACK of its opacity on those bodies, their row at its full opacity: NOT BUILT), shown (no answer: every cluster), bare
//   MARK.json   what was laid, where, which bodies gave way
// Where a pack stands is read, not typed: the packs' middles from the marks' FACTS.json, the rows of the twelve and the densest
// pack's places from the marks' own pack-places.ts (word for word), radii, the least way between two bodies and the caps from the
// data by their names; the bodies wear the ids the rules give them and are laid in the scene's order (by their y, then their id).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = 'out/work/bodies/icemark';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
if (typeof a.marks !== 'string') { console.error("bodies ice mark: --marks <the marks' painter's tree> is asked"); process.exit(1); }
const WINDOWS = ['wide', 'phoneUpright'];
const KINDS = ['tell', 'live'];
/** The eight cases' lays (above). `by`: how the page's sink answers of the mark. */
const LAYS = {
  box: { mode: 'built', by: 'box' },
  places: { mode: 'built', by: 'places' },
  washhalf: { mode: 'built', by: 'box', lay: { washOnMark: 'half' } },
  shown: { mode: 'built', by: 'none' },
  nocluster: { mode: 'built', by: 'none', lay: { drop: ['cluster-'] } },
  norow: { mode: 'built', by: 'none', lay: { drop: ['cluster-', 'row'] } },
  nopane: { mode: 'built', by: 'none', lay: { drop: ['cluster-', 'pane-'] } },
  row50: { mode: 'built', by: 'none', lay: { drop: ['cluster-'], thin: [{ pieces: ['row'], see: 1 / 2 }] } },
  row25: { mode: 'built', by: 'none', lay: { drop: ['cluster-'], thin: [{ pieces: ['row'], see: 1 / 4 }] } },
  wash: { mode: 'wash', by: 'none' },
  bare: { mode: 'bare', by: 'none' },
};
/** The lead's word: "the fallback is the cluster at 25 in 100 over a mark". The sheet's own share, no number of the game. */
const FALLBACK = 1 / 4;
/** The page's own: the twelve are moved off the lane's middle by steps of this many L until half of them give way, at most this far. */
const STEP_L = 0.05, FAR_L = 4;
const BOAR = { look: 'body-la1-boar-raider', form: 'regular' };

const dev = `${a.marks}/src/world/marks/dev`;
const placesTs = readFileSync(`${dev}/pack-places.ts`, 'utf8');
const packNumber = (name) => {
  const m = new RegExp(`^\\s*${name}: ([0-9.]+),`, 'm').exec(placesTs);
  if (!m) throw new Error(`the marks' pack-places.ts gives no "${name}"`);
  return Number(m[1]);
};
const PACK = { bodies: packNumber('bodies'), across: packNumber('across'), apart: packNumber('apart'), rows: packNumber('rows') };
/** The marks' judge's own least for a pixel the mark changes (ice_tests.py), read and not typed. */
const NEAR = (() => {
  const m = /^NEAR = (\d+)$/m.exec(readFileSync(`${dev}/ice_tests.py`, 'utf8'));
  if (!m) throw new Error("the marks' ice_tests.py names no NEAR");
  return Number(m[1]);
})();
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
/** A pack as the scene lays it: the rules' ids in the order given, laid by their y, then their id. */
function asScene(spots) {
  const laid = spots.map((p, n) => ({ ...p, id: firstId + n }));
  laid.sort((p, q) => p.y - q.y || p.id - q.id);
  return { places: laid.map(({ x, y }) => ({ x, y })), ids: laid.map((p) => p.id) };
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
const cuts = [], twelve = [];
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const url = (file) => `data:image/png;base64,${readFileSync(file).toString('base64')}`;
try {
  for (const lay of Object.keys(LAYS)) for (const m of KINDS) mkdirSync(at(`${OUT}/${lay}/${m}`), { recursive: true });
  mkdirSync(at(`${OUT}/twelve`), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => {
      const u = route.request().url();
      return u.startsWith(base) || u.startsWith('data:') || u.startsWith('blob:') ? route.continue() : route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${base}/src/world/bodies/dev/index.html`);
    await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 120000 });
    await page.evaluate(() => window.bodiesDev.load());
    // A PROBE (dev.ts, edgeDarkOn): `--dark <hit>,<veil>`, the page's trial of a wash that keeps a baked edge dark; absent, as the game lays it
    if (typeof a.dark === 'string') await page.evaluate(([h, v]) => window.bodiesDev.edgeDarkOn(h, v), a.dark.split(',').map(Number));
    const cam = await page.evaluate(([s, row]) => { window.bodiesDev.ride('round'); window.bodiesDev.startRun(row, s, false); return window.bodiesDev.rideTo(0); }, [seed, pageRowOf(name)]);
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    const still = (mode, px, under, more) => page.evaluate(([look, form, m, p, fl, w, mo]) => window.bodiesDev.iceStill(look, form, m, p, fl, w, 1, mo), [BOAR.look, BOAR.form, mode, px, under, win, more]);
    const boarR = await page.evaluate(() => window.bodiesDev.setting('enemy_fodder_body_radius_L'));
    const sep = await page.evaluate(() => window.bodiesDev.setting('enemy_sep_factor'));
    const origin = { x: width / 2, y: height / 2 };

    // THE EIGHT CASES: the cap's pack over the land's smallest mark
    const dense = `${a.marks}/out/work/marks/pack-dense`;
    const facts = JSON.parse(readFileSync(`${dense}/FACTS.json`, 'utf8'));
    for (const m of KINDS) {
      for (const bare of facts.stills.filter((s) => s.window === name && s.pack === 'none' && s.marks === m)) {
        const px = bare.pxPerL;
        const count = await page.evaluate((cap) => window.bodiesDev.setting(cap), bare.cap);
        const c = bare.packs[0];
        const { places, ids } = asScene(densePlaces((c.x - origin.x) / px, (c.y - origin.y) / px, count, sep * (boarR + boarR)));
        const on = `${dense}/${bare.land}-${name}-${m}-none.png`, off = `${dense}/${bare.land}-${name}-none-none.png`;
        for (const [lay, how] of Object.entries(LAYS)) {
          for (const [under, file] of [[m, on], ['none', off]]) {
            const s = await still(how.mode, px, url(file), { places, origin, ids, ...(how.lay ? { lay: how.lay } : {}), marks: { with: url(on), without: url(off), least: NEAR, by: how.by } });
            const cut = `${OUT}/${lay}/${m}/${bare.land}-${name}-${under}-held.cut.png`;
            const bytes = pngBytes(s.url);
            writeFileSync(at(cut), bytes);
            cuts.push({ cut, lay, land: bare.land, window: name, marks: m, under, into: file, whole: `${OUT}/${lay}/${m}/${bare.land}-${name}-${under}-held.png`, at: s.floorAt, width: s.width, height: s.height, bodies: places.length, pxPerL: px, markPx: s.markPx, clusters: s.tall.length, pressed: s.tall.filter((t) => t.pressed).length, gaveWay: s.gaveWay, sha256: sha(bytes) });
            console.log(`bodies ice mark: ${cut}  ${s.width}x${s.height}; ${places.length} bodies, ${s.tall.length} clusters, ${s.gaveWay.length} gave way`);
          }
        }
      }
    }

    // THE LEAD'S STILLS: twelve held Boar Raiders half over the lane in its tell
    const pair = `${a.marks}/out/work/marks/pack`;
    const pfacts = JSON.parse(readFileSync(`${pair}/FACTS.json`, 'utf8'));
    for (const bare of pfacts.stills.filter((s) => s.window === name && s.pack === 'none' && s.marks === 'tell')) {
      const px = bare.pxPerL;
      // the lane is the marks' second pack's place (pack-places.ts: a ring, then a lane)
      const lane = bare.packs[bare.packs.length - 1];
      const on = `${pair}/${bare.land}-${name}-tell-none.png`, off = `${pair}/${bare.land}-${name}-none-none.png`;
      const marks = (by) => ({ with: url(on), without: url(off), least: NEAR, by });
      // the pack is moved up off the lane's middle until half of it gives way (the first such step; else the nearest to half)
      let best = null;
      for (let step = 0; step * STEP_L <= FAR_L; step++) {
        const spots = asScene(packPlaces((lane.x - origin.x) / px, (lane.y - origin.y) / px - step * STEP_L, boarR));
        const s = await still('built', px, url(on), { ...spots, origin, marks: marks('box') });
        const off2 = Math.abs(s.gaveWay.length - PACK.bodies / 2);
        if (best === null || off2 < best.off) best = { off: off2, step, spots, gaveWay: s.gaveWay };
        if (off2 === 0) break;
      }
      const { spots, gaveWay, step } = best;
      const columns = { ruled: ['built', { marks: marks('box') }], washhalf: ['built', { lay: { washOnMark: 'half' }, marks: marks('box') }], rowkept: ['built', { lay: { thin: [{ pieces: ['cluster-'], see: 0, ids: gaveWay }] }, marks: marks('none') }], fallback: ['built', { lay: { thin: [{ pieces: ['cluster-'], see: FALLBACK, ids: gaveWay }] }, marks: marks('none') }], shown: ['built', { marks: marks('none') }], bare: ['bare', {}] };
      for (const [column, [mode, more]] of Object.entries(columns)) {
        const s = await still(mode, px, url(on), { ...spots, origin, ...more });
        const cut = `${OUT}/twelve/${bare.land}-${name}-${column}.cut.png`;
        const bytes = pngBytes(s.url);
        writeFileSync(at(cut), bytes);
        if (column === 'ruled' && JSON.stringify(s.gaveWay) !== JSON.stringify(gaveWay)) throw new Error('the twelve gave way otherwise the second time');
        twelve.push({ cut, column, land: bare.land, window: name, at: s.floorAt, width: s.width, height: s.height, bodies: PACK.bodies, pxPerL: px, cameraZoom: cam.zoom, windowWidthPx: width, windowHeightPx: height, upL: step * STEP_L, markPx: s.markPx, clusters: s.tall.length, pressed: s.tall.filter((t) => t.pressed).length, gaveWay: column === 'ruled' ? s.gaveWay : [], overMark: gaveWay, into: on, sha256: sha(bytes) });
        console.log(`bodies ice mark: ${cut}  ${s.width}x${s.height}; ${s.tall.length} clusters, ${gaveWay.length} of ${PACK.bodies} over the mark, the pack ${(step * STEP_L).toFixed(2)} L up of the lane's middle`);
      }
    }
    if (errors.length) { failed = true; console.error(`bodies ice mark: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/MARK.json`), JSON.stringify({ browser: version, drawing, seed, windows: WINDOWS, kinds: KINDS, lays: LAYS, fallback: FALLBACK, near: NEAR, stepL: STEP_L, pack: PACK, firstId, marks: a.marks, cuts, twelve }, null, 1) + '\n');
  console.log(`bodies ice mark: ${version}, ${drawing}; ${cuts.length} cuts of the eight cases, ${twelve.length} of the twelve`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
