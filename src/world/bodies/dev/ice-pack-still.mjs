// The stills of THE MARKS' THREE SHARES UNDER THE PAINTED ICE (the lead's mail of Dec 4, 2026, 11:23 AM MT:
// "say the same three shares for the painted ice on the marks' painter's pack ... on the palest and the darkest
// floor"). The marks' painter's own stills (src/world/marks/dev/pack-still.mjs of agent/world-marks-ice: the
// scene's picture of a land's floor with the marks and with none, with no body, with the free pack and with the
// pack held under the game's ice) are read, and on its picture with NO body the same two packs of twelve
// Gargoyle Hounds are laid held by this page: under the game's ice (`built`: the check, which must give the
// marks' painter's own numbers again) and under the second take in its two lays (`held`, `glass`:
// ./ice-painted.ts; NOT BUILT in the game, nothing cut).
//   node src/world/bodies/dev/ice-pack-still.mjs --marks <the marks' painter's tree> [--out <folder>]
//   --marks <tree>   a tree of agent/world-marks-ice in which pack-still.mjs has run (out/work/marks/pack)
//   --modes a,b,c    the looks laid (dev.ts, iceStill). THE CUT'S SHEET (assets-src/body-ice/cut-pack.py) asks
//                    `--modes code,built`: `code` the game's ice of code (the check against the marks' own held
//                    stills), `built` the game's own picture with the pack made of assets-src as it is (GLASS AS
//                    CUT where the part body-ice is cut). The sheets of take 2 (take2-pack.py, not made again)
//                    were laid on Dec 4, 2026 with `built,held,glass`, when `built` was the ice of code.
// Where the pack stands is read, not typed: the two packs' middles from the marks' FACTS.json, the pack's rows
// from the marks' own src/world/marks/dev/pack-places.ts (PACK: bodies, across, apart, rows), the body's radius
// from the data by its name. Writes <out>/<mode>/<land>-<window>-<marks>-<pack>.png (the whole window: the
// marks' picture with this page's cut laid into it at its place; `none` and `free` are the marks' own files,
// copied) and <out>/<mode>/FACTS.json (the marks' own), so that the marks' own measure
// (src/world/marks/dev/pack-sheet.py) reads each folder as it reads its own.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
if (typeof a.marks !== 'string') { console.error("bodies ice pack: --marks <the marks' painter's tree> is asked"); process.exit(1); }
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/icepack';
const THEIRS = `${a.marks}/out/work/marks/pack`;
const FACTS = JSON.parse(readFileSync(`${THEIRS}/FACTS.json`, 'utf8'));
const placesTs = readFileSync(`${a.marks}/src/world/marks/dev/pack-places.ts`, 'utf8');
const packNumber = (name) => {
  const m = new RegExp(`^\\s*${name}: ([0-9.]+),`, 'm').exec(placesTs);
  if (!m) throw new Error(`the marks' pack-places.ts gives no "${name}"`);
  return Number(m[1]);
};
const PACK = { bodies: packNumber('bodies'), across: packNumber('across'), apart: packNumber('apart'), rows: packNumber('rows') };
const MODES = typeof a.modes === 'string' ? a.modes.split(',') : ['code', 'built'];
const HOUND = { look: 'body-la1-gargoyle-hound', form: 'regular' };

/** The pack's places about (cx, cy) in L, row by row from the far row to the near: the marks' packPlaces, word for word. */
function packPlaces(cx, cy, r) {
  const dx = PACK.apart * r, dy = PACK.rows * r, rows = PACK.bodies / PACK.across, out = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < PACK.across; i++) {
    const aside = (j % 2 === 0 ? -1 : 1) * dx / 4;
    out.push({ x: cx + (i - (PACK.across - 1) / 2) * dx + aside, y: cy + (j - (rows - 1) / 2) * dy });
  }
  return out;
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
const cuts = [];
try {
  for (const mode of MODES) mkdirSync(at(`${OUT}/${mode}`), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  const windows = [...new Set(FACTS.stills.map((s) => s.window))];
  for (const name of windows) {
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
    const r = await page.evaluate(() => window.bodiesDev.lightRadius());
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    for (const bare of FACTS.stills.filter((s) => s.window === name && s.pack === 'none')) {
      const px = bare.pxPerL;
      // the rider stands in the window's middle; the packs' middles in L from him, from the marks' own px
      const origin = { x: width / 2, y: height / 2 };
      const places = bare.packs.flatMap((c) => packPlaces((c.x - origin.x) / px, (c.y - origin.y) / px, r));
      const under = `data:image/png;base64,${readFileSync(`${a.marks}/${bare.file}`).toString('base64')}`;
      for (const mode of MODES) {
        const s = await page.evaluate(([look, form, m, p, fl, w, more]) => window.bodiesDev.iceStill(look, form, m, p, fl, w, 1, more), [HOUND.look, HOUND.form, mode, px, under, win, { places, origin, painted: true }]);
        const cut = `${OUT}/${mode}/${bare.land}-${name}-${bare.marks}-held.cut.png`;
        writeFileSync(at(cut), pngBytes(s.url));
        cuts.push({ cut, into: `${a.marks}/${bare.file}`, whole: `${OUT}/${mode}/${bare.land}-${name}-${bare.marks}-held.png`, at: s.floorAt, width: s.width, height: s.height, mode, land: bare.land, window: name, marks: bare.marks, bodies: places.length, picturesABody: s.shapes, pxPerL: px });
        for (const pack of ['none', 'free']) copyFileSync(`${THEIRS}/${bare.land}-${name}-${bare.marks}-${pack}.png`, at(`${OUT}/${mode}/${bare.land}-${name}-${bare.marks}-${pack}.png`));
        console.log(`bodies ice pack: ${cut}  ${s.width}x${s.height} at ${s.floorAt.x}, ${s.floorAt.y}; ${places.length} bodies, ${s.shapes} a body`);
      }
    }
    if (errors.length) { failed = true; console.error(`bodies ice pack: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  for (const mode of MODES) writeFileSync(at(`${OUT}/${mode}/FACTS.json`), JSON.stringify(FACTS, null, 1) + '\n');
  writeFileSync(at(`${OUT}/CUTS.json`), JSON.stringify({ browser: version, drawing, pack: PACK, theirs: THEIRS, cuts }, null, 1) + '\n');
  console.log(`bodies ice pack: ${version}, ${drawing}; ${cuts.length} cuts`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
