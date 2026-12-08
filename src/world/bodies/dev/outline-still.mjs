// The stills of THE OUTLINE'S SHEET (the lead's order of Dec 4, 2026, 2:25 PM MT, on Brandon's question of 2:20 PM MT:
// "ONE SHEET, A DEV LEVER ALONE, NOTHING OF THE GAME CHANGED, no take, no new painting. Three columns: (1) AS BUILT,
// the dark edge and the pale line; (2) THE DARK EDGE ALONE ...; (3) THE DARK EDGE WITH THE PALE LINE AT A THIRD of its
// strength. Rows, on land 1's painted floor at its palest and at its darkest place: five regulars side by side (Boar
// Raiders with a Gargoyle Hound among them), the Ironclad Captain with his gold rim, the Giant Boar Raider, and a crowd
// of 12 Boar Raiders standing into one another").
//   node src/world/bodies/dev/outline-still.mjs --seed <seed> --floors <folder of floors.json>
// The lever is the page's (dev.ts, outlineStill, OutlineHow): NOT BUILT, nothing of the game. Writes, under
// out/work/bodies/outline/:
//   rows/<row>-<how>-<window>-<floor>.png            the sheet's stills, living bodies on land 1's painted floor
//   one/<body>-<how>-<parts>-<window>-<ground>.png   a measure's stills: one body on flat black and on flat white (a
//                                                    still's own coverage is read from the two), with the parts named
//                                                    (s the contact shadow, b the body's own pictures, e the outline)
//   OUTLINE.json                                     what was laid and where
// Where the crowd stands is not typed: the densest places the rules allow (the marks' densePlaces, word for word), the
// Boar Raider's radius and the least way between two bodies from the data by their names.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';
import { makeTwins } from './twin.mjs';

const a = args();
const cfg = config();
// THE JUDGE'S RUN (--judge): the measure's stills alone, of the outline AS BAKED (the lever at its `pair`, which lays the frames as
// they lie in the pack), in every window the floors' list holds; no row of a sheet. assets-src/body-common/outline-judge.py reads it.
const JUDGE = Boolean(a.judge);
// A MEASURE'S OWN LEVERS, each absent in the judge's run and the sheet's (their stills are then as they were): `--out <folder>`
// another folder than the run's own; `--only <look,look>` the measure's stills of those bodies alone; `--standing` each of them
// with speed 0 on its item, so that the painter lays its idle (absent, the item says no speed and the painter lays its move).
const OUT = typeof a.out === 'string' ? a.out : JUDGE ? 'out/work/bodies/judge' : 'out/work/bodies/outline';
const ONLY = typeof a.only === 'string' ? a.only.split(',') : null;
const POSE = a.standing ? { speed: 0 } : {};
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
if (typeof a.floors !== 'string') { console.error('bodies outline: --floors <folder of floors.json> is asked'); process.exit(1); }
const FLOORS = JSON.parse(readFileSync(at(`${a.floors}/floors.json`), 'utf8'));
const WINDOWS = JUDGE ? Object.keys(cfg.windows).filter((w) => FLOORS[w]) : ['wide', 'phoneUpright'];
/** The three columns, and `none` (no outline at all: a measure's own, the plan's "before"). */
const HOWS = JUDGE ? ['pair'] : ['pair', 'dark', 'third'];
/** The page's own: five side by side, how far apart as a share of the wider of the two bodies' stills alone (each stands clear of the next: a crowd is the last row's); the crowd the lead asks. */
const FIVE = 5, APART = 0.85, CROWD = 12;
const BOAR = { look: 'body-la1-boar-raider', form: 'regular' };
const HOUND = { look: 'body-la1-gargoyle-hound', form: 'regular' };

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
// the twins of the baked parts (twin.mjs): the plain key and the edge apart, for the stills of the measure alone
const twins = makeTwins();
if (twins) console.log(`bodies outline: ${twins.parts.length} baked parts, their twins packed for the measure's stills: ${twins.parts.join(', ')}`);

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const rows = [], ones = [];
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
try {
  mkdirSync(at(`${OUT}/rows`), { recursive: true });
  mkdirSync(at(`${OUT}/one`), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  let bodiesSaid = null, notOfLand = [];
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
    if (twins) await page.evaluate(([base, packs]) => window.bodiesDev.loadTwins(base, packs), [twins.base, twins.packs]);
    const cam = await page.evaluate(([s, row]) => { window.bodiesDev.ride('round'); window.bodiesDev.startRun(row, s, false); return window.bodiesDev.rideTo(0); }, [seed, pageRowOf(name)]);
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    const still = (bodies, under, how, parts = 'sbe') => page.evaluate(([b, p, fl, w, h, pa]) => window.bodiesDev.outlineStill(b, p, fl, w, h, pa), [bodies, cam.pxPerL, under, win, how, parts]);
    const big = await page.evaluate(() => window.bodiesDev.big);
    const small = await page.evaluate(() => window.bodiesDev.bodies.map((b) => ({ look: b.part, form: b.elite ? 'elite' : 'regular', id: b.id })));
    // the further pictures (a regular's tougher form, O1438): each by its part, laid by the game's own line with an item of that picture
    const further = await page.evaluate(() => window.bodiesDev.further.map((f) => ({ look: f.part, form: f.form, id: f.id })));
    const captain = big.find((b) => /captain/.test(b.look)), giant = big.find((b) => /giant/.test(b.look) && /boar/.test(b.look));
    if (!captain || !giant) throw new Error(`the giants' painter names no Captain or no Giant Boar Raider among ${big.map((b) => `${b.look} ${b.form}`).join(', ')}`);
    const boarR = await page.evaluate(() => window.bodiesDev.setting('enemy_fodder_body_radius_L'));
    const sep = await page.evaluate(() => window.bodiesDev.setting('enemy_sep_factor'));

    // THE SHEET'S ROWS
    const alone = [await still([{ ...BOAR, x: 0, y: 0 }], 'black', 'pair'), await still([{ ...HOUND, x: 0, y: 0 }], 'black', 'pair')];
    const gapL = Math.round(Math.max(...alone.map((s) => s.width)) * APART) / cam.pxPerL;
    const crowd = densePlaces(0, 0, CROWD, sep * (boarR + boarR)).map((p, n) => ({ ...BOAR, x: p.x, y: p.y, id: n, facing: p.x > 0 ? -1 : 1 }));
    crowd.sort((p, q) => p.y - q.y || p.id - q.id);
    const ROWS = [
      { name: 'five', what: 'five regulars side by side: Boar Raiders, a Gargoyle Hound in the middle', bodies: Array.from({ length: FIVE }, (_, n) => ({ ...(n === (FIVE - 1) / 2 ? HOUND : BOAR), x: n * gapL, y: 0, id: n })) },
      { name: 'captain', what: 'the Ironclad Captain with his gold rim', bodies: [{ look: captain.look, form: captain.form, x: 0, y: 0 }] },
      { name: 'giant', what: 'the Giant Boar Raider', bodies: [{ look: giant.look, form: giant.form, x: 0, y: 0 }] },
      { name: 'crowd', what: `a crowd of ${CROWD} Boar Raiders standing into one another, as near as the rules let them stand`, bodies: crowd },
    ];
    for (const [floor, f] of JUDGE ? [] : Object.entries(FLOORS[name])) {
      const under = `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`;
      for (const row of ROWS) for (const how of HOWS) {
        const s = await still(row.bodies, under, how);
        const file = `${OUT}/rows/${row.name}-${how}-${name}-${floor}.png`;
        const bytes = pngBytes(s.url);
        writeFileSync(at(file), bytes);
        rows.push({ file, row: row.name, what: row.what, how, window: name, floor, floorFile: f.file, pxPerL: cam.pxPerL, cameraZoom: cam.zoom, width: s.width, height: s.height, place: s.place, edges: s.edges, bodies: row.bodies, sha256: sha(bytes) });
        console.log(`bodies outline: ${file}  ${s.width}x${s.height}; ${s.edges} frames of the outline; ${cam.pxPerL.toFixed(2)} px a L`);
      }
    }

    // A MEASURE'S STILLS: every painted body of land 1 alone, on flat black and on flat white
    // a body is measured on the painted floor of ITS land: the floors' list names its land, a body's look names its own
    const land = String(FLOORS[name][Object.keys(FLOORS[name])[0]].land).toLowerCase();
    // a line of the form `part` is a thing a boss stands up (the Warchief's standard), no body of the rules'
    // roster: the rules stop no walker's radius for it and the judge's places are a body's; it is named, not judged
    const bodiesOf = big.filter((b) => b.form !== 'part');
    const every = [...small, ...further, ...bodiesOf.map((b) => ({ look: b.look, form: b.form, id: b.look }))];
    const ofLand = every.filter((b) => b.look.split(/[-_]/).includes(land));
    const all = ofLand.filter((b) => ONLY === null || ONLY.includes(b.look));
    notOfLand = [...every.filter((b) => !ofLand.includes(b)).map((b) => `${b.look}.${b.form}`), ...big.filter((b) => b.form === 'part').map((b) => `${b.look}.${b.form} (a boss's part, no body)`)];
    // the radius the rules stop each at (the judge: a place where its ground point lies inside a solid grown by it is forbidden)
    for (const b of all) b.radiusL = await page.evaluate(([id, form]) => window.bodiesDev.groundRadius(id, form), [b.id, b.form]);
    bodiesSaid = all;
    for (const b of all) {
      const key = `${b.look}.${b.form}`;
      const asked = [['none', 'b'], ...['none', ...HOWS].flatMap((how) => [[how, 'sbe'], [how, 'be']]), ...HOWS.map((how) => [how, 'e'])];
      const frames = [];
      for (const [how, parts] of asked) for (const ground of ['black', 'white']) {
        const s = await still([{ look: b.look, form: b.form, x: 0, y: 0, ...POSE }], ground, how, parts);
        const file = `${OUT}/one/${key}-${how}-${parts}-${name}-${ground}.png`;
        if (!s.url.startsWith('data:image/png')) throw new Error(`${file}: the page gave no PNG (${s.width}x${s.height}; "${s.url.slice(0, 40)}"; the page said: ${errors.join(' | ')})`);
        const bytes = pngBytes(s.url);
        writeFileSync(at(file), bytes);
        ones.push({ file, body: key, id: b.id, how, parts, window: name, ground, pxPerL: cam.pxPerL, width: s.width, height: s.height, place: s.place, edges: s.edges, sha256: sha(bytes) });
        for (const f of s.frames) if (!frames.includes(f)) frames.push(f);
      }
      b.frames = frames;
      // the game's own picture of the same body on each floor, as built: the measure lays its coverage over the floor itself and holds the two against each other
      for (const [floor, f] of Object.entries(FLOORS[name])) {
        const under = `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}`;
        const s = await still([{ look: b.look, form: b.form, x: 0, y: 0, ...POSE }], under, 'pair');
        const file = `${OUT}/one/${key}-pair-sbe-${name}-${floor}.png`;
        const bytes = pngBytes(s.url);
        writeFileSync(at(file), bytes);
        ones.push({ file, body: key, id: b.id, how: 'pair', parts: 'sbe', window: name, ground: floor, floorFile: f.file, pxPerL: cam.pxPerL, width: s.width, height: s.height, place: s.place, edges: s.edges, sha256: sha(bytes) });
      }
      console.log(`bodies outline: ${key}, ${name}: the measure's stills`);
    }
    if (errors.length) { failed = true; console.error(`bodies outline: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/OUTLINE.json`), JSON.stringify({ judge: JUDGE, ...(ONLY === null ? {} : { only: ONLY }), ...(a.standing ? { standing: true } : {}), baked: twins ? twins.parts : [], browser: version, drawing, seed, windows: WINDOWS, hows: HOWS, five: FIVE, apart: APART, crowd: CROWD, floors: `${a.floors}/floors.json`, bodies: bodiesSaid, notOfLand, rows, ones }, null, 1) + '\n');
  console.log(`bodies outline: ${version}, ${drawing}; ${rows.length} stills of the sheet, ${ones.length} of the measure`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
