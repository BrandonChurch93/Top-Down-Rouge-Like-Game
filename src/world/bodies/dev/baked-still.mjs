// The stills of THE BAKED EDGE'S PROOF (the lead's ruling of Dec 6, 2026, 12:49 AM MT: "the dark edge baked into the
// key ... behind one word of the pack ... THE PROOF: the same body two-layered and baked side by side in the own stills
// of the game at 100 and 300 percent, palest and darkest floor, computer and upright phone"; and of 12:53 AM MT, the
// early look: one body, the Boar Raider, standing, walking, at a hit, in the fade of a death, as an elite with its rim).
//   node src/world/bodies/dev/baked-still.mjs --seed <seed> --floors <folder of floors.json> --way <two|baked>
//        [--bodies body-la1-boar-raider,body-la1-boar-raider-elite] [--windows wide,phoneUpright]
// ONE RUN DRAWS ONE WAY: the tree it runs on says which (each part's part.json: the word `"edge": "baked"` or none),
// and the run fails where the way named is not the tree's. The two ways are two trees: the sheet's script
// (assets-src/body-common/baked-proof.py) sets the stills of the two side by side and proves they differ.
// Each body is laid by the game's own painter from the pack made of this tree's sources, on land 1's painted floor at
// its palest and its darkest place (floors.json: body-ice/painted-proof.py floors), at the window's own px a L, with
// no zoom and enlarged three times by the nearest pixel (dev.ts, strip), ONE STILL A MOMENT (the floor's cut is laid
// about a still's middle). The same still is drawn once more on flat black with no floor and no zoom: the sheet
// reads each body's own box from it.
// Writes, under out/work/bodies/baked/<way>/: <body>-<window>-m<moment>-<floor|black>-z<zoom>.png and BAKED.json.
// No number of the game is typed: the moments are the clips' own ticks, read from the page.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const WAY = a.way;
if (WAY !== 'two' && WAY !== 'baked') { console.error('bodies baked: --way two or --way baked is asked'); process.exit(1); }
/**
 * THE TRIAL OF THE DARK EDGE (dev.ts, edgeDarkOn; the lead's line of Dec 6, 2026, 1:27 AM MT): `--dark <hit>,<veil>`, how
 * many times the page ADDS the baked key onto itself in the place of a hit's white shape and of the ice's wash. The
 * stills go to a folder of their own. `--moments a,b`: the moments drawn, by their place in the list (all where absent).
 */
const DARK = typeof a.dark === 'string' ? a.dark.split(',').map(Number) : null;
if (DARK !== null && (WAY !== 'baked' || DARK.length !== 2 || !DARK.every((n) => Number.isInteger(n) && n >= 0))) { console.error('bodies baked: --dark <hit>,<veil> is two whole counts, and is asked with --way baked alone'); process.exit(1); }
const ONLY = typeof a.moments === 'string' ? a.moments.split(',').map(Number) : null;
const OUT = `out/work/bodies/baked/${WAY}${DARK === null ? '' : `-add${DARK[0]}${DARK[1]}`}`;
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
if (typeof a.floors !== 'string') { console.error('bodies baked: --floors <folder of floors.json> is asked'); process.exit(1); }
const FLOORS = JSON.parse(readFileSync(at(`${a.floors}/floors.json`), 'utf8'));
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
const PARTS = typeof a.bodies === 'string' ? a.bodies.split(',') : ['body-la1-boar-raider', 'body-la1-boar-raider-elite'];
/** The page's own: the strips' flat ground under a floor, and the enlargements drawn. Levels of a picture, none of the game. */
const GROUND = 0x626e24, BLACK = 0x000000, ZOOMS = [1, 3];
/** The page's own: the shares of the death's last key at which its fade is drawn (the key fades to nothing by the clip's end: ../clip.ts). */
const FADE = [0.3, 0.5, 0.7];

// which way this tree is: the word of each part's part.json
const words = Object.fromEntries(PARTS.map((p) => [p, JSON.parse(readFileSync(at(`assets-src/${p}/part.json`), 'utf8')).edge ?? null]));
for (const [p, w] of Object.entries(words)) {
  if ((w === 'baked') !== (WAY === 'baked')) { console.error(`bodies baked: --way ${WAY}, but assets-src/${p}/part.json says "edge": ${JSON.stringify(w)}`); process.exit(1); }
}

// the page reads its packs from out/work/bodies/pack alone
// (`--packed`: the pack of a run before stands, where the sources are the same: a second lever on one tree)
const packed = a.packed ? { status: 0 } : spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stdout + packed.stderr); process.exit(1); }
const pack = JSON.parse(readFileSync(at('out/work/bodies/pack/la1/pack.json'), 'utf8'));
const packFacts = Object.fromEntries(PARTS.map((p) => {
  const names = Object.keys(pack.frames).filter((n) => n.startsWith(`${p}/`));
  return [p, { frames: names.length, edgeFrames: names.filter((n) => n.includes('/edge-')).length, framesBytes: names.reduce((s, n) => s + pack.frames[n].w * pack.frames[n].h * 4, 0), groupBytes: pack.groups?.[p]?.memoryBytes ?? null }];
}));

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const stills = [];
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
    if (DARK !== null) await page.evaluate(([h, v]) => window.bodiesDev.edgeDarkOn(h, v), DARK);
    const cam = await page.evaluate(([s, row]) => { window.bodiesDev.ride('round'); window.bodiesDev.startRun(row, s, false); return window.bodiesDev.rideTo(0); }, [seed, pageRowOf(name)]);
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    const bodies = await page.evaluate(() => window.bodiesDev.bodies);
    for (const part of PARTS) {
      const b = bodies.find((x) => x.part === part);
      if (!b) throw new Error(`"${part}" is no painted body of the page: ${bodies.map((x) => x.part).join(', ')}`);
      const last = b.clips.deathStarts[b.clips.deathStarts.length - 1];
      const fades = FADE.map((share) => ({ death: Math.round(last + (b.clips.death - last) * share) }));
      const walk = b.clips.moveStarts[1] ?? 0;
      const moments = [
        { what: 'standing', m: { idle: 0 } },
        { what: 'walking', m: { walk } },
        { what: 'at a hit, flashing on', m: { hit: 0 } },
        { what: 'at a hit, flashing reduced', m: { hit: 0, flashing: 'reduced' } },
        { what: 'at a hit, flashing off', m: { hit: 0, flashing: 'off' } },
        { what: 'frozen', m: { idle: 0, frozen: true } },
        ...fades.map((m, n) => ({ what: `the fade of its death, step ${n + 1} of ${fades.length}`, m })),
      ];
      // ONE STILL A MOMENT: the floor's cut is laid about a still's middle and is no wider than a few bodies, so a
      // body alone in its still stands on the painted floor whichever moment it is
      for (const [n, moment] of moments.entries()) {
      if (ONLY !== null && !ONLY.includes(n)) continue;
      const list = [moment.m];
      const keep = (ground, zoom, s, floorFile) => {
        const file = `${OUT}/${part}-${name}-m${n}-${ground}-z${zoom}.png`;
        if (!s.url.startsWith('data:image/png')) throw new Error(`${file}: the page gave no PNG (the page said: ${errors.join(' | ')})`);
        const bytes = pngBytes(s.url);
        writeFileSync(at(file), bytes);
        stills.push({ file, way: WAY, part, elite: b.elite, window: name, ground, floorFile: floorFile ?? null, zoom, pxPerL: cam.pxPerL, cameraZoom: cam.zoom, width: s.width, height: s.height, moment: n, what: moment.what, asked: moment.m, frames: s.frames, shapes: s.shapes, sha256: createHash('sha256').update(bytes).digest('hex') });
        console.log(`bodies baked: ${file}  ${s.width}x${s.height}; ${s.frames.length} frames laid; ${cam.pxPerL.toFixed(2)} px a L`);
      };
      for (const zoom of ZOOMS) {
        if (zoom === 1) {
          // on flat black, for the body's own box (the sheet cuts both ways by it)
          const black = await page.evaluate(([m, px, z, g, id, w]) => window.bodiesDev.strip(m, px, z, g, 1, id, false, w), [list, cam.pxPerL, zoom, BLACK, part, win]);
          keep('black', zoom, black);
        }
        for (const [floor, f] of Object.entries(FLOORS[name])) {
          const more = { floor: `data:image/png;base64,${readFileSync(at(f.file)).toString('base64')}` };
          const s = await page.evaluate(([m, px, z, g, id, w, mo]) => window.bodiesDev.strip(m, px, z, g, 1, id, false, w, mo), [list, cam.pxPerL, zoom, GROUND, part, win, more]);
          keep(floor, zoom, s, f.file);
        }
      }
      }
    }
    if (errors.length) { failed = true; console.error(`bodies baked: the page said (${name}): ${errors.join(' | ')}`); }
    await context.close();
  }
  const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src', 'pipeline/art/pack.mjs'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  writeFileSync(at(`${OUT}/BAKED.json`), JSON.stringify({ way: WAY, dark: DARK, tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`, browser: version, drawing, seed, windows: WINDOWS, parts: PARTS, words, pack: packFacts, zooms: ZOOMS, fade: FADE, floors: `${a.floors}/floors.json`, stills }, null, 1) + '\n');
  console.log(`bodies baked: ${version}, ${drawing}; ${stills.length} stills, the way ${WAY}`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
