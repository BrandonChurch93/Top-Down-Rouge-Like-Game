// The stills of the lands' floors, from their dev page (dev/lands.html):
//   node src/scenes/level/dev/lands-still.mjs                 every land of the data at the four windows of config/showcase.json: the demo state on the land's floor
//   node src/scenes/level/dev/lands-still.mjs --bare          the rider alone on the floor as well
//   node src/scenes/level/dev/lands-still.mjs --standins      the standins view as well
//   --windows wide,ipad   --lands LA2,LA8                     only those
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// The PNGs go to out/work/scene/lands/ (git ignores it), with FACTS.json beside them.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills this script writes under out/work/scene/lands/ (it reads no picture). Kept as a
// word of its own: tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright.
const STILL_KIND = 'png';

const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`lands still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const OUT = 'out/work/scene/lands';
const PAGE = '/src/scenes/level/dev/lands.html';

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/lands.html'] },
  cacheDir: at('out/work/scene/.vite-lands'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;

try {
  mkdirSync(at(OUT), { recursive: true });
  const facts = [];
  for (const name of names) {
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
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.landsDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the lands page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const lands = typeof a.lands === 'string' ? a.lands.split(',') : await page.evaluate(() => window.landsDev.lands());
    for (const land of lands) {
      const shots = [['', false, 'none']];
      if (a.bare) shots.push(['-bare', true, 'none']);
      if (a.standins) shots.push(['-standins', false, 'standins']);
      for (const [suffix, bare, diagnostic] of shots) {
        const loaded = await page.evaluate(([l, b]) => window.landsDev.load(l, b), [land, bare]);
        const shot = await page.evaluate((d) => window.landsDev.png(0.5, d), diagnostic);
        const bytes = pngBytes(shot.png);
        const file = `${OUT}/${land}-${name}${suffix}.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        facts.push({ file, land, window: name, width, height, view: suffix === '' ? 'demo' : suffix.slice(1), standIn: loaded.standIn, partKeys: loaded.parts, parts: shot.parts, bytes: bytes.length, sha256: sha });
        console.log(`lands still: ${file} ${width}x${height}, ${loaded.standIn}, ${loaded.parts.join(' ')}, ${shot.parts} parts, ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    if (outside.length) { failed = true; console.error(`lands still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`lands still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, note: 'The floor of a land is put into the draw table by the dev page itself (dev/lands.ts): the game draws no land floor until it is wired.', stills: facts }, null, 2) + '\n');
  console.log(`lands still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`lands still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
