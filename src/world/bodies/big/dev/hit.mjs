// A hit on the three big bodies under the three words of the player's `flashing` (on, reduced, off), each body
// alone on the strips' flat ground through its own painter, at 100 and 400 percent of the wide window:
//   node src/world/bodies/big/dev/hit.mjs
//   --from out/work/giants/proof    the folder of a proof run (proof.mjs): each body is drawn at the pixels a L
//                                      its own wide still of that run had (its FACTS file says them)
//   --out out/work/giants/hit       another folder under out/ for what it writes
//   --pack made                     the packs of a proof run made with `--pack made` (<from>/<body>/pack)
// It plays no replay: the page enters the packs, each body is picked and the first key of its flinch (or of an
// elite's hit) is drawn three times, the item's flag of a flash set, the sink carrying `on`, `reduced`, `off`.
// It writes hit-<body>-1x.png, hit-<body>-4x.png and FACTS-hit.json; hit-proof.py lays them as one sheet.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { standingPacks } from './standing.mjs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const FROM = typeof a.from === 'string' ? a.from : 'out/work/giants/proof';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/hit';
const MADE = a.pack === 'made';
const PAGE = '/src/world/bodies/big/dev/index.html';
/** The ground of the strips, as still.mjs has it. */
const GROUND = 0x626e24;
/** The words of `flashing`, in the order drawn (game-plan/GAME-PLAN-settings.md l.36). */
const WORDS = ['on', 'reduced', 'off'];
const KEYS = JSON.parse(readFileSync(at('src/world/bodies/big/keys.json'), 'utf8')).parts;
/** The bodies: the part, and the folder and FACTS file of its run in a proof (proof.mjs). */
const BODIES = [
  { name: 'giant', part: 'body-la1-giant-boar-raider', facts: 'giant/FACTS-fight0.json' },
  { name: 'ogre', part: 'body-la1-siege-breaker-ogre', facts: 'ogre/FACTS-fight1.json' },
  { name: 'captain', part: 'body-la1-ironclad-captain', facts: 'captain/FACTS-elite-tell.json' },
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
  const out = [];
  for (const b of BODIES) {
    const look = KEYS[b.part]?.look;
    if (!look) throw new Error(`keys.json holds no part ${b.part}`);
    const still = JSON.parse(readFileSync(at(`${FROM}/${b.facts}`), 'utf8')).stills.find((s) => s.window === 'wide' && s.pxPerL);
    if (!still) throw new Error(`${FROM}/${b.facts} holds no wide still`);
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
    await page.evaluate(([u, standing]) => window.bigDev.load(u, [], standing), [MADE ? `/${FROM}/${b.name}/pack/` : '/assets/', standingPacks(at(MADE ? `${FROM}/${b.name}/pack` : 'public/assets'))]);
    await page.evaluate(([id]) => window.bigDev.pick(id), [look]);
    const hit = (await page.evaluate(() => window.bigDev.moments())).find((m) => m.flash);
    if (!hit) { failed = true; console.error(`big hit: ${b.name}: the page names no moment with a flash`); await context.close(); continue; }
    const list = WORDS.map((w) => ({ ...hit, flashing: w, label: `${hit.label}, flashing ${w}` }));
    for (const zoom of [1, 4]) {
      const s = await page.evaluate(([m, px, z, g, n]) => window.bigDev.strip(m, px, z, g, n), [list, still.pxPerL, zoom, GROUND, WORDS.length]);
      const file = `${OUT}/hit-${b.name}-${zoom}x.png`;
      const bytes = pngBytes(s.url);
      writeFileSync(at(file), bytes);
      out.push({ file, body: look, part: b.part, key: hit.label, words: WORDS, pxPerL: still.pxPerL, zoom, width: s.width, height: s.height, frames: s.frames, sha256: createHash('sha256').update(bytes).digest('hex') });
      console.log(`big hit: ${file}  ${s.width}x${s.height}  ${look}, ${hit.label}, ${WORDS.join(', ')}; ${still.pxPerL.toFixed(2)} px a L; frames ${s.frames.join(' ')}`);
    }
    if (errors.length > 0) { failed = true; console.error(`big hit: ${b.name}: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS-hit.json`), JSON.stringify({ browser: version, drawing, from: FROM, pack: MADE ? 'made' : 'public/assets', stills: out }, null, 2));
  console.log(`big hit: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
