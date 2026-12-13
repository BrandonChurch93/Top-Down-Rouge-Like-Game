// The stills of A BIG BODY'S EDGE BAKED, BEFORE AND AFTER (the lead's row of Dec 11, 2026, 5:28 AM MT: "the edge of the
// IRONCLAD CAPTAIN alone is baked as the sixteen ruled parts are ... OWED WITH IT: one sheet of the Captain before and
// after, at a hit with Flashing on, reduced and off, and held in the ice, computer and upright phone at true size and
// enlarged, so the cost to his look is seen before the pack is cut").
//   node src/world/bodies/dev/baked-big-still.mjs --seed <seed> --floors <folder of floors.json> --way <two|baked>
//        --part <part folder's name> [--windows wide,phoneUpright] [--packed]
// ONE RUN DRAWS ONE WAY, as ./baked-still.mjs does for a body of the bodies' painter: the tree says which (the part's
// part.json: the word `"edge": "baked"` or none) and the run fails where the way named is not the tree's. The two ways
// are two trees; assets-src/body-common/baked-big-proof.py sets the stills side by side and proves they differ.
// THE BODY is a big one (../big/index.ts, BODIES), found by the look and form its own part.json names; it is laid by
// its own painter from the pack made of this tree's sources, alone, living, at tick 0, at the window's own px a L:
//   standing      free, no hit (dev.ts, outlineStill);
//   veteran       the same, its item carrying the veteran's bit (the veteran ring);
//   hit-on, hit-reduced, hit-off   its item carrying the flag of a hit, under each word of the player's Flashing;
//   held          frozen, the game's own ice and nothing else (dev.ts, iceStill, `built`);
// each on land 1's painted floor at its palest and its darkest place (floors.json: body-ice/painted-proof.py floors),
// and each once more on flat black with no contact shadow (the ground `black`): the sheet reads the body's own box
// from it and counts the two ways' differences there, where no floor lies under the paint.
// Writes, under out/work/bodies/baked-big/<way>/: <part>-<window>-<ground>-<how>.png and BAKED-BIG.json.
// No number of the game is typed. The enlargement is the sheet's (each pixel three times, by the nearest pixel).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const stop = (why) => { console.error(`bodies baked big: ${why}`); process.exit(1); };
const WAY = a.way;
if (WAY !== 'two' && WAY !== 'baked') stop('--way two or --way baked is asked');
if (typeof a.part !== 'string') stop('--part <part folder\'s name> is asked');
if (typeof a.floors !== 'string') stop('--floors <folder of floors.json> is asked');
const PART = a.part;
const OUT = `out/work/bodies/baked-big/${WAY}`;
const PACK = 'out/work/bodies/pack';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const FLOORS = JSON.parse(readFileSync(at(`${a.floors}/floors.json`), 'utf8'));
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];

// which way this tree is, and which body the part paints: the part's own part.json
const said = JSON.parse(readFileSync(at(`assets-src/${PART}/part.json`), 'utf8'));
const word = said.edge ?? null;
if ((word === 'baked') !== (WAY === 'baked')) stop(`--way ${WAY}, but assets-src/${PART}/part.json says "edge": ${JSON.stringify(word)}`);
if (!Array.isArray(said.looks) || said.looks.length !== 1) stop(`assets-src/${PART}/part.json names ${said.looks?.length ?? 0} looks: one is asked`);
const { look, form } = said.looks[0];

// the page reads its packs from out/work/bodies/pack alone (`--packed`: the pack of a run before stands, where the sources are the same)
const packed = a.packed ? { status: 0 } : spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', PACK, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stdout + packed.stderr); process.exit(1); }
const pack = JSON.parse(readFileSync(at(`${PACK}/${said.pack}/pack.json`), 'utf8'));
const names = Object.keys(pack.frames).filter((n) => n.startsWith(`${PART}/`));
const packFacts = {
  packed: a.packed ? 'by a run before (--packed)' : 'by this run',
  word: pack.parts?.[PART]?.edge ?? null,
  frames: names.length,
  edgeFrames: names.filter((n) => n.includes('/edge-')).length,
  rimFrames: names.filter((n) => n.includes('/rim-')).length,
  frameBytes: names.reduce((sum, n) => sum + pack.frames[n].w * pack.frames[n].h * 4, 0),
  groupBytes: pack.groups?.[PART]?.memoryBytes ?? null,
  packBytes: pack.memoryBytes ?? null,
};
if ((packFacts.word === 'baked') !== (WAY === 'baked')) stop(`the pack under ${PACK} says "edge": ${JSON.stringify(packFacts.word)} of ${PART}: it is not of this tree's sources`);

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const stills = [];
try {
  rmSync(at(OUT), { recursive: true, force: true });
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    if (!cfg.windows[name]) throw new Error(`"${name}" is no window of the game`);
    if (!FLOORS[name]) throw new Error(`${a.floors}/floors.json holds no floor of the window ${name}`);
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
    const big = await page.evaluate(() => window.bodiesDev.big);
    if (!big.some((b) => b.look === look && b.form === form)) throw new Error(`${look} (${form}) is no big body of the page: ${big.map((b) => `${b.look} ${b.form}`).join(', ')}`);
    const free = (more, under, parts, hit) => page.evaluate(([b, p, fl, w, pa, h]) => window.bodiesDev.outlineStill(b, p, fl, w, 'pair', pa, 'built', h), [[{ look, form, x: 0, y: 0, ...more }], cam.pxPerL, under, win, parts, hit]);
    const held = (under) => page.evaluate(([l, f, p, fl, w]) => window.bodiesDev.iceStill(l, f, 'built', p, fl, w, 1, {}), [look, form, cam.pxPerL, under, win]);
    const keep = (ground, how, what, s, more) => {
      const file = `${OUT}/${PART}-${name}-${ground}-${how}.png`;
      if (!s.url.startsWith('data:image/png')) throw new Error(`${file}: the page gave no PNG (${s.width}x${s.height}; the page said: ${errors.join(' | ')})`);
      const bytes = pngBytes(s.url);
      writeFileSync(at(file), bytes);
      stills.push({ file, way: WAY, part: PART, look, form, window: name, ground, how, what, pxPerL: cam.pxPerL, cameraZoom: cam.zoom, width: s.width, height: s.height, frames: s.frames, sha256: createHash('sha256').update(bytes).digest('hex'), ...more });
      console.log(`bodies baked big: ${file}  ${s.width}x${s.height}; ${s.frames.length} frames laid`);
    };
    // on flat black, no contact shadow: the body's own paint in every state
    const onBlack = [];
    const states = (under, parts, more) => {
      const list = [
        ['standing', 'standing', {}, null],
        ['veteran', 'standing, a veteran (the veteran ring)', { veteran: true }, null],
        ...['on', 'reduced', 'off'].map((flashing) => [`hit-${flashing}`, `at a hit, Flashing ${flashing}`, { flash: true }, { flashing }]),
      ];
      return list.map(([how, what, body, hit]) => async () => {
        const s = await free(body, under, parts, hit);
        const lays = hit === null ? 0 : s.hitLays;
        if (hit !== null && (hit.flashing === 'off') !== (lays === 0)) throw new Error(`${look}, Flashing ${hit.flashing}: ${lays} shape(s) of a hit laid`);
        if (hit === null && how === 'standing' && s.hitLays !== 0) throw new Error(`${look}: standing with no hit laid ${s.hitLays} shape(s) of a hit`);
        keep(more.ground, how, what, s, { ...more.facts, place: s.place, hitLays: s.hitLays, ringLays: s.ringLays, ...(hit === null ? {} : hit) });
        return s;
      });
    };
    for (const draw of states('black', 'be', { ground: 'black', facts: {} })) onBlack.push(await draw());
    const side = Math.max(...Object.values(FLOORS[name]).map((f) => f.sidePx ?? 0), ...onBlack.map((s) => Math.max(s.width, s.height)));
    const blackFloor = await page.evaluate((n) => { const c = document.createElement('canvas'); c.width = n; c.height = n; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, n, n); return c.toDataURL('image/png'); }, side);
    const iceOnBlack = await page.evaluate(([l, f, p, fl, w]) => window.bodiesDev.iceStill(l, f, 'built', p, fl, w, 1, { noshadow: true }), [look, form, cam.pxPerL, blackFloor, win]);
    keep('black', 'held', 'held in the ice', iceOnBlack, { place: iceOnBlack.place, box: iceOnBlack.box, iceShapes: iceOnBlack.shapes, lean: iceOnBlack.lean });
    for (const [floor, f] of Object.entries(FLOORS[name])) {
      const under = `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`;
      const more = { floorFile: f.file };
      for (const draw of states(under, 'sbe', { ground: floor, facts: more })) await draw();
      const ice = await held(under);
      keep(floor, 'held', 'held in the ice', ice, { ...more, place: ice.place, box: ice.box, iceShapes: ice.shapes, lean: ice.lean });
    }
    if (errors.length) { failed = true; console.error(`bodies baked big: the page said (${name}): ${errors.join(' | ')}`); }
    await context.close();
  }
  const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src', 'pipeline/art/pack.mjs'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  writeFileSync(at(`${OUT}/BAKED-BIG.json`), JSON.stringify({ way: WAY, tree, notOfThatTree: dirty === '' ? [] : dirty.split('\n').map((l) => l.slice(3)), browser: version, drawing, seed, windows: WINDOWS, part: PART, look, form, word, pack: packFacts, floors: a.floors, floorsOf: FLOORS.procedure ?? null, stills }, null, 1) + '\n');
  console.log(`bodies baked big: ${version}, ${drawing}; ${stills.length} stills, the way ${WAY}`);
} catch (e) {
  failed = true;
  console.error(`bodies baked big: ${e.stack ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
