// A hit on the Skull-Banner Warchief while the standard is in his fist (../carried.ts, layCarried): the keys of
// one card's tell and strike, each drawn with no hit, hit with the player's `flashing` on, and hit with it reduced,
// the body alone on the strips' flat ground through his own painter (the page's strip, as hit.mjs draws).
//   node src/world/bodies/big/dev/carried-hit.mjs --card "Banner Roar" --px 102.9
//   --card "<name>"   the card, by the name the page's moments say it (`<name>, tell 1`); without it the names are printed
//   --px <n>          the pixels a L the strip is drawn at: the wide window's, read from a FACTS file of still.mjs
//   --zoom 2          each pixel that many times (2 where none is given)
//   --out out/work/giants/carried-hit   another folder under out/ for what it writes
// It plays no replay. It writes carried-hit.png and FACTS-carried-hit.json (the frames the sink was handed, cell by cell).
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { standingPacks } from './standing.mjs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/carried-hit';
const CARD = typeof a.card === 'string' ? a.card : '';
const PX = Number(a.px);
const ZOOM = a.zoom !== undefined ? Number(a.zoom) : 2;
const PAGE = '/src/world/bodies/big/dev/index.html';
/** The ground of the strips, as still.mjs has it. */
const GROUND = 0x626e24;
const PART = 'body-la1-skull-banner-warchief';
const look = JSON.parse(readFileSync(at('src/world/bodies/big/keys.json'), 'utf8')).parts[PART]?.look;
if (!look) throw new Error(`keys.json holds no part ${PART}`);

const server = await createServer({
  configFile: at('vite.config.ts'), root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/big/dev/index.html'] },
  cacheDir: at(`${OUT}/.vite`),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  const { width, height } = cfg.windows.wide;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + PAGE);
  await page.waitForFunction(() => Boolean(window.bigDev), null, { timeout: 120000 });
  await page.evaluate(([u, standing]) => window.bigDev.load(u, [], standing), ['/assets/', standingPacks(at('public/assets'))]);
  await page.evaluate(([id]) => window.bigDev.pick(id), [look]);
  const all = await page.evaluate(() => window.bigDev.moments());
  const keys = all.filter((m) => CARD !== '' && (m.label.startsWith(`${CARD}, tell `) || m.label.startsWith(`${CARD}, strike `)));
  if (keys.length === 0 || !(PX > 0)) {
    console.log(`carried hit: name the card and the pixels a L. The page's moments: ${all.map((m) => m.label).join('; ')}`);
    failed = true;
  } else {
    // three rows: no hit; hit on the moment's own tick with `flashing` on; the same with it reduced
    const rows = [['no hit', {}], ['hit, flashing on', { flash: true, flashing: 'on' }], ['hit, flashing reduced', { flash: true, flashing: 'reduced' }]];
    const list = rows.flatMap(([word, more]) => keys.map((m) => ({ ...m, at: more.flash ? { ...m.at, hitAt: m.now } : m.at, ...more, label: `${m.label}, ${word}` })));
    const s = await page.evaluate(([m, px, z, g, n]) => window.bigDev.strip(m, px, z, g, n), [list, PX, ZOOM, GROUND, keys.length]);
    const bytes = pngBytes(s.url);
    writeFileSync(at(`${OUT}/carried-hit.png`), bytes);
    writeFileSync(at(`${OUT}/FACTS-carried-hit.json`), JSON.stringify({ browser: version, drawing, pack: 'public/assets', body: look, part: PART, card: CARD, pxPerL: PX, zoom: ZOOM, width: s.width, height: s.height, cellW: s.cellW, cellH: s.cellH, labels: list.map((m) => m.label), frames: s.frames, sha256: createHash('sha256').update(bytes).digest('hex') }, null, 2));
    console.log(`carried hit: ${OUT}/carried-hit.png  ${s.width}x${s.height}  ${look}, ${CARD}; ${keys.length} keys by ${rows.length} rows; frames ${s.frames.join(' | ')}`);
  }
  if (errors.length > 0) { failed = true; console.error(`carried hit: the page said: ${errors.join(' | ')}`); }
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
