// The stills of the picture seam (kit/REQUESTS.md R1), from its dev page (dev/seam.html).
//   node src/scenes/level/dev/seam-still.mjs                 a run of the real rules ridden by the dev rider to 0:30 of the
//                                                            clock, in the four windows: one still with nothing registered,
//                                                            one with the page's test texture on every Boar Raider, and that
//                                                            one in the standins view
//   --windows wide,ipad   only the windows named     --seed 2   another seed (1 where none is given)     --at 30   another second
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// The stills go to out/work/scene/seam/ (git ignores it), with FACTS.json: each file's sha256 and what it holds.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills (the script reads no picture). Kept as a word of its own: tests/scenes/level/standins.test.ts
// lets only still.mjs name a picture file outright.
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const ALL = Object.keys(cfg.windows).filter((n) => cfg.windows[n] && typeof cfg.windows[n] === 'object');
const names = typeof a.windows === 'string' ? a.windows.split(',') : ALL;
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`seam still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const second = typeof a.at === 'string' ? Number(a.at) : 30;
const OUT = 'out/work/scene/seam';
const PAGE = '/src/scenes/level/dev/seam.html';

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/seam.html'] },
  cacheDir: at('out/work/scene/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = [];

try {
  mkdirSync(at(OUT), { recursive: true });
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
    await page.waitForFunction(() => Boolean(window.sceneDev) && Boolean(window.seamDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the seam page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    await page.evaluate(([s]) => window.sceneDev.startRun('computer', s), [seed]);
    const got = await page.evaluate(([sec]) => window.sceneDev.rideTo('clock', sec), [second]);
    if (got.end !== 'reached') { failed = true; console.error(`seam still: ${name}: second ${second} was not reached (${got.end})`); }
    for (const [label, paint, diagnostic] of [['nothing', false, 'none'], ['painted', true, 'none'], ['painted-standins', true, 'standins']]) {
      const shot = await page.evaluate(([on, d]) => {
        window.seamDev.paint(on);
        window.seamDev.painted();
        const counts = window.sceneDev.show(0.5, d);
        const url = window.sceneDev.png(0.5, d);
        return { url, counts, asked: window.seamDev.painted() / 2 };
      }, [paint, diagnostic]);
      const bytes = pngBytes(shot.url);
      const file = `${OUT}/seam-${name}-${label}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      const sha256 = createHash('sha256').update(bytes).digest('hex');
      facts.push({ file, window: name, width, height, seed, clockS: got.clockS, bodies: got.enemies, painter: paint, diagnostic, parts: shot.counts.parts, pictures: shot.counts.pictures, paintersAsked: shot.asked, sha256 });
      console.log(`seam still: ${file}  ${width}x${height}  ${got.clockS.toFixed(2)} s of the clock, bodies ${got.enemies}; painter ${paint ? 'on' : 'off'}, view ${diagnostic}: parts ${shot.counts.parts}, of them pictures ${shot.counts.pictures}, painter asked ${shot.asked} times a picture  sha256 ${sha256.slice(0, 16)}`);
    }
    await page.evaluate(() => window.seamDev.paint(false));
    if (errors.length) { failed = true; console.error(`seam still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    console.log(`seam still: ${name}: requests to another site: ${outside.length}`);
    if (outside.length) failed = true;
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, seed, second, stills: facts }, null, 2) + '\n');
  console.log(`seam still: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
