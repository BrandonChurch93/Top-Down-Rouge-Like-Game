// THE STILLS OF THE SIZE OF A STATUS MARK OVER A PLAIN FOE, from the marks' dev page of a pack (dev/pack.html,
// the lay `status` with `spots`: dev/status-lay.ts, layStatusSpots; MARKS 166, the lead's order of Dec 8, 2026,
// 10:53 AM MT: "the five words side by side over hounds on the grass and on the paving by your dev pages hand,
// each by code and cut from the painted references ...; a plain foes mark at 16, 24 and 32 px"):
//   node src/world/marks/dev/status-size-still.mjs [--window wide] [--floor LA1.1] [--out <folder>]
//        --ground                      the bare ground alone, where the window looks at the lay: to find the paving
//        --spots <x,y>[;<x,y>...]      a plain hound at each place (L from where the window looks), the five words in turn
// With --spots, HELD (the page's `still`), the same hounds on the same tick, as <floor>-<window>-<shot>.png:
//   hounds                        the hounds with no word
//   <make>-<size>                 each hound with its word, written by hand, and its row laid by hand: <make> `marks`
//                                 (by code) or `pictures` (each mark from its picture, cut from the painted
//                                 references: pack.ts, statusCut); <size> the size of a mark over a plain foe:
//                                 `chip` (the lesser of the chip's and the mark's own: the game's working rule
//                                 until the ruling of MARKS 167; the page's own word since MARKS 168),
//                                 `chip-half-more`, `chip-twice` (the chip's size times the sheet's own,
//                                 dev/status-hand.ts, FOE_SIZE_TIMES) and `own` (the mark's own, the plan's)
// Chill carries one stack and its pip in the working way and look. HAND-SET, every one: no weapon struck and no
// status runs. The page is served by the pinned Vite from the source, with no build. The PNGs go to the folder
// of --out (out/work/marks/status-size/page, which git ignores) with FACTS.json: for each still what the page
// said of it (the pixels to one L and to one point, the mark's and the chip's size in L, the places on the
// screen of the window's middle, the knight and every hound) and how many rows and marks the page laid.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`status size still: there is no window "${name}" in config/showcase.json`); process.exit(1); }
const m = /^(LA\d+)\.(\d+)$/.exec(typeof a.floor === 'string' ? a.floor : 'LA1.1');
if (!m) { console.error('status size still: --floor is a level id (as in LA1.1)'); process.exit(1); }
const floor = { id: m[0], land: m[1], level: Number(m[2]) };
const GROUND = a.ground === true || a.ground === 'true';
const spots = typeof a.spots === 'string' ? a.spots.split(';').map((w) => { const [x, y] = w.split(',').map(Number); return { x, y }; }) : [];
if (!GROUND && (spots.length === 0 || spots.some((s) => !Number.isFinite(s.x) || !Number.isFinite(s.y)))) { console.error('status size still: --ground, or --spots x,y;x,y;...'); process.exit(1); }
/** The makes and the sizes of the stills: words of the page's ask, no number. */
const MAKES = ['marks', 'pictures'];
const SIZES = ['chip', 'chip-half-more', 'chip-twice', 'own'];
const SHOTS = GROUND ? ['ground'] : ['hounds', ...MAKES.flatMap((make) => SIZES.map((size) => `${make}-${size}`))];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/status-size/page';
const PAGE = '/src/world/marks/dev/pack.html';

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/marks/dev/pack.html'] },
  cacheDir: at('out/work/marks/.vite-pack'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;

try {
  mkdirSync(at(OUT), { recursive: true });
  const facts = [];
  const { width, height } = cfg.windows[name];
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const outside = [];
  const errors = [];
  // Nothing is asked of another site: a request that is not to this server is refused and counted.
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.goto(base + PAGE);
  await page.waitForFunction(() => Boolean(window.packDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the pack page did not start: ${errors.join(' | ') || 'no error was given'}`); });
  const world = await page.evaluate(() => ({ shared: window.packDev.shared, land: window.packDev.land, faults: window.packDev.faults() }));
  if (!world.shared || !world.land) throw new Error(`the packs do not stand (shared ${world.shared}, la1 ${world.land}): ${world.faults.join(' | ')}`);
  // The pictures' hand-set door: the cut's list entered by the world's own loader, before a picture is asked of it.
  if (!GROUND && !(await page.evaluate(() => window.packDev.statusCut()))) throw new Error('the status marks\' cut (assets-src/marks/status/pack.json) did not stand: run node src/world/marks/dev/status-cut.mjs');
  for (const shot of SHOTS) {
    const worded = shot !== 'ground' && shot !== 'hounds';
    const make = worded ? shot.split('-')[0] : null;
    const size = worded ? shot.slice(make.length + 1) : null;
    const before = await page.evaluate(() => window.packDev.statusHanded());
    const asked = {
      land: floor.land, level: floor.level, lay: 'status', pack: 'free', marks: worded ? 'live' : 'none', still: true, spots,
      pips: 'corner', pipLook: 'blue', ...(make === 'pictures' ? { statusWay: 'picture' } : {}), ...(size !== null && size !== 'own' ? { foeSize: size } : {}),
    };
    const loaded = await page.evaluate((q) => window.packDev.load(q), asked);
    const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
    const file = `${OUT}/${floor.id}-${name}-${shot}.png`;
    writeFileSync(at(file), bytes);
    const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
    const after = await page.evaluate(() => window.packDev.statusHanded());
    const handed = { rows: after.rows - before.rows, marks: after.marks - before.marks };
    // The page lays rows where words stand and none where none does. How many it counts is said, not held: the
    // sheet's script proves from the drawn picture that a mark stands over EVERY hound (status-size-sheet.py).
    if (worded ? handed.rows < 1 : handed.rows !== 0) throw new Error(`${file}: the page laid ${handed.rows} rows`);
    facts.push({ file, floor: floor.id, window: name, width, height, shot, make, size, spots, held: asked.still, handed, loaded, sha });
    console.log(`status size still: ${file} ${width}x${height}, ${loaded.enemies} bodies, ${handed.rows} rows and ${handed.marks} marks by hand, ${bytes.length} bytes, sha256 ${sha}`);
  }
  const faults = await page.evaluate(() => window.packDev.faults());
  if (faults.length) { failed = true; console.error(`status size still: faults of the world's door: ${faults.join(' | ')}`); }
  if (outside.length) { failed = true; console.error(`status size still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
  if (errors.length) { failed = true; console.error(`status size still: errors of the page: ${errors.join(' | ')}`); }
  await context.close();
  writeFileSync(at(`${OUT}/${GROUND ? 'GROUND' : 'FACTS'}.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`status size still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`status size still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
