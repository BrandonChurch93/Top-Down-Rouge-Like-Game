// The Ironclad Captain's veteran ring (LR202, game-plan/LEAD-RULINGS.md l.259; ENEMIES-elites.md l.24), drawn by
// his own painter alone on the strips' flat ground: he stands with no ring (no veteran), with the ring (the item
// carries the scene's bit of a veteran), and at the middle of the key before his death's last, the ring drawn
// half in; once as the wide window draws him and once as the upright phone does, each at 100 and 400 percent.
//   node src/world/bodies/big/dev/ring.mjs
//   --from out/work/giants/hit      the folder of a hit run (hit.mjs): the Captain is drawn at the pixels a L his
//                                      own wide still had (FACTS-hit.json says them)
//   --out out/work/giants/ring      another folder under out/ for what it writes
// It plays no replay: the page enters the packs of public/assets/, the Captain is picked, and each moment is
// drawn through a sink that says the window's width in device px and the length of one device pixel, as the
// scene's sink does (R11, R47). The upright phone's pixels a L are the plan's (plan-lines.json, phone_px_per_L).
// It writes ring-<window>-<zoom>x.png and FACTS-ring.json; ring-proof.py lays them as one sheet and proves that
// the three stand apart. Nothing here is in dist/, and no number of the game is typed.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { standingPacks } from './standing.mjs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const FROM = typeof a.from === 'string' ? a.from : 'out/work/giants/hit';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/ring';
const PAGE = '/src/world/bodies/big/dev/index.html';
/** The ground of the strips, as still.mjs has it. */
const GROUND = 0x626e24;
const PART = 'body-la1-ironclad-captain';
const look = JSON.parse(readFileSync(at('src/world/bodies/big/keys.json'), 'utf8')).parts[PART].look;
const wide = JSON.parse(readFileSync(at(`${FROM}/FACTS-hit.json`), 'utf8')).stills.find((s) => s.part === PART && s.pxPerL);
if (!wide) { console.error(`big ring: ${FROM}/FACTS-hit.json holds no still of ${PART}`); process.exit(1); }
const phonePx = JSON.parse(readFileSync(at('src/world/bodies/big/plan-lines.json'), 'utf8')).values.phone_px_per_L.value;
/** The windows drawn: the pixels a L of the body there, and the window's width in device px. */
const WINDOWS = [
  { name: 'wide', pxPerL: wide.pxPerL, widthPx: cfg.windows.wide.width },
  { name: 'phoneUpright', pxPerL: phonePx, widthPx: cfg.windows.phoneUpright.width },
];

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
  await page.evaluate(([standing]) => window.bigDev.load('/assets/', [], standing), [standingPacks(at('public/assets'))]);
  await page.evaluate(([id]) => window.bigDev.pick(id), [look]);
  const all = await page.evaluate(() => window.bigDev.moments());
  const idle = all.find((m) => m.label === 'idle 1');
  const deaths = all.filter((m) => /^death \d+$/.test(m.label));
  // the key before his death's last, at the middle of its time (the page's own moments stand at each key's middle)
  const dying = deaths[deaths.length - 2];
  if (!idle || !dying) throw new Error('the page names no idle key or too few keys of the death');
  const out = [];
  for (const w of WINDOWS) {
    const list = [
      { ...idle, widthPx: w.widthPx, label: `${idle.label}, no veteran` },
      { ...idle, veteran: true, widthPx: w.widthPx, label: `${idle.label}, veteran` },
      { ...dying, veteran: true, widthPx: w.widthPx, label: `${dying.label}, veteran, the ring drawing in` },
    ];
    for (const zoom of [1, 4]) {
      const s = await page.evaluate(([m, px, z, g, n]) => window.bigDev.strip(m, px, z, g, n), [list, w.pxPerL, zoom, GROUND, list.length]);
      const file = `${OUT}/ring-${w.name}-${zoom}x.png`;
      const bytes = pngBytes(s.url);
      writeFileSync(at(file), bytes);
      out.push({ file, body: look, part: PART, window: w.name, widthPx: w.widthPx, pxPerL: w.pxPerL, zoom, labels: list.map((m) => m.label), cells: list.length, width: s.width, height: s.height, frames: s.frames, sha256: createHash('sha256').update(bytes).digest('hex') });
      console.log(`big ring: ${file}  ${s.width}x${s.height}  ${look}; ${w.name}, ${w.widthPx} px wide, ${w.pxPerL} px a L; ${list.map((m) => m.label).join(' | ')}`);
    }
  }
  if (errors.length > 0) { failed = true; console.error(`big ring: the page said: ${errors.join(' | ')}`); }
  await context.close();
  writeFileSync(at(`${OUT}/FACTS-ring.json`), JSON.stringify({ browser: version, drawing, from: FROM, pack: 'public/assets', stills: out }, null, 2));
  console.log(`big ring: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
