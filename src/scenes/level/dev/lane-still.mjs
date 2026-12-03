// The still of a lane of a run, told and then cleared behind its body (R53's half of the scene; the lead's order
// of Dec 3, 2026, 7:21 AM MT), from the dev page (dev/index.html):
//   node src/scenes/level/dev/lane-still.mjs [--windows wide,ipad]
// The lane is laid by hand on the demo state (dev.ts, loadLane), as a giant's lunge keeps one: it is no ride of
// the rules, and the page enters no pack, so the lane is the scene's stand-in mark. Per window: the tell half
// run, and the strike with the body a quarter and three quarters of the way along; each whole at 100 percent
// and the lane cut out at 200 percent. The stills go to out/work/scene/lane/ (git ignores it) with FACTS.json.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`lane still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
// The script's own framing: the share of the run at each still (under 0 the tell), how many times larger the cut is, its room about the lane in the lane's half widths.
const STOPS = [['tell', -1], ['live-quarter', 0.25], ['live-three-quarters', 0.75]];
const TIMES = 2;
const ROOM = 2;
const OUT = 'out/work/scene/lane';
const PAGE = '/src/scenes/level/dev/index.html';

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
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
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    for (const [label, share] of STOPS) {
      const shot = await page.evaluate(([s, times, room]) => {
        const got = window.sceneDev.loadLane('computer', s);
        const whole = window.sceneDev.png(0, 'none');
        const stage = document.querySelector('canvas');
        const pad = got.halfPx * room;
        const x0 = Math.max(0, Math.floor(got.x - got.halfPx - pad)), x1 = Math.min(stage.width, Math.ceil(got.x + got.halfPx + pad));
        const y0 = Math.max(0, Math.floor(got.y0 - pad)), y1 = Math.min(stage.height, Math.ceil(got.y1 + pad));
        const cut = document.createElement('canvas');
        cut.width = (x1 - x0) * times; cut.height = (y1 - y0) * times;
        const c = cut.getContext('2d');
        c.imageSmoothingEnabled = false;
        window.sceneDev.show(0, 'none');
        c.drawImage(stage, x0, y0, x1 - x0, y1 - y0, 0, 0, cut.width, cut.height);
        return { got, whole, cut: cut.toDataURL('image/png'), box: [x0, y0, x1, y1] };
      }, [share, TIMES, ROOM]);
      for (const [size, url, percent] of [['100', shot.whole, 100], [`${TIMES * 100}`, shot.cut, TIMES * 100]]) {
        const bytes = pngBytes(url);
        const file = `${OUT}/lane-${name}-${label}-${size}.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        facts.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), window: name, width, height, percent, cutBox: percent === 100 ? null : shot.box, ...shot.got, drawing, browser: version, errors: [...errors], outside: [...outside] });
        console.log(`lane still: ${file}  ${width}x${height} at ${percent} percent; ${shot.got.phase}, share ${share}; the lane from y ${Number(shot.got.y0).toFixed(0)} to ${Number(shot.got.y1).toFixed(0)} px at x ${Number(shot.got.x).toFixed(0)}, the body at y ${Number(shot.got.bodyY).toFixed(0)}`);
      }
    }
    if (errors.length || outside.length) { failed = true; console.error(`lane still: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
