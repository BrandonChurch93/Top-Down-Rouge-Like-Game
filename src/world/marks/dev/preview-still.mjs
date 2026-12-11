/**
 * Stills of a mark shown as a preview (the keeper's rows O1476 with O1910), from the dev page of the packs
 * (dev/pack.html), for the sheet the plan asks before the build (GAME-PLAN-settings.md, the preview: "to be
 * judged on a sheet"): the Cross Swoop's second lane and First Light's later pair, HAND-SET about the
 * window's middle (dev/preview-lay.ts), as the game draws them today (the mark at the first moment of its
 * tell) and as the plan's dashes by the page's hand (dev/preview-hand.ts).
 *
 *   node src/world/marks/dev/preview-still.mjs [--windows wide,ipad,phoneUpright,phoneSideways] [--lands LA5,LA2] [--out dir]
 *
 * Working pictures, never finished ones: no rule of the game laid these marks.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`preview still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA5', 'LA2'];
const attacks = typeof a.attacks === 'string' ? a.attacks.split(',') : ['cross', 'light'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/preview';
const PAGE = '/src/world/marks/dev/pack.html';
// The shots: the floor alone; the first beat's tell at none and at half run, as today and as dashes; the
// first beat's tell wholly run, as dashes; the later mark at half of its own tell (no preview then).
const SHOTS = [
  ['floor', { marks: 'none' }],
  ['today-00', { marks: 'tell', share: 0, word: false }],
  ['dashes-00', { marks: 'tell', share: 0 }],
  ['today-50', { marks: 'tell', share: 0.5, word: false }],
  ['dashes-50', { marks: 'tell', share: 0.5 }],
  ['dashes-99', { marks: 'tell', share: 0.99 }],
  ['later-50', { marks: 'tell', later: 0.5 }],
];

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
  let lay = null;
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [];
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.packDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the pack page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate(() => ({ shared: window.packDev.shared, land: window.packDev.land, faults: window.packDev.faults() }));
    if (!world.shared || !world.land) throw new Error(`the packs do not stand (shared ${world.shared}, la1 ${world.land}): ${world.faults.join(' | ')}`);
    lay = await page.evaluate(() => window.packDev.previewLay());
    for (const land of lands) {
      for (const which of attacks) {
        for (const [shot, ask] of SHOTS) {
          const before = await page.evaluate(() => window.packDev.previewsHanded());
          const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'preview', preview: which, pack: 'none', ...ask });
          const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
          const file = `${OUT}/${land}-${name}-${which}-${shot}.png`;
          writeFileSync(at(file), bytes);
          const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
          const handed = (await page.evaluate(() => window.packDev.previewsHanded())) - before;
          const runs = await page.evaluate(() => window.packDev.previewRuns());
          // The page hands the dashes where a preview stands and it is asked, and never elsewhere.
          const wanted = ask.marks === 'tell' && ask.word !== false && ask.later === undefined;
          if (wanted ? handed === 0 : handed !== 0) throw new Error(`${which} ${shot}: the page handed ${handed} marks as dashes`);
          // One mark's outline as the page cut it (the same at each picture of a still): its length, its gaps, its runs.
          const one = runs.length ? runs[0] : null;
          facts.push({ file, land, window: name, width, height, which, shot, marks: ask.marks, share: ask.share ?? 0, ...(ask.later !== undefined ? { later: ask.later } : {}), dashes: wanted, hazards: loaded.hazards, pxPerL: loaded.pxPerL, pxPerPt: loaded.pxPerPt, at: loaded.packs, handed, ...(one ? { outline: one } : {}), sha256: sha, bytes: bytes.length });
          console.log(`preview still: ${file} ${width}x${height}, ${loaded.hazards} hazards (${handed} handed), ${bytes.length} bytes, sha256 ${sha}`);
        }
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`preview still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`preview still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`preview still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, lay, stills: facts }, null, 1) + '\n');
  console.log(`preview still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`preview still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
