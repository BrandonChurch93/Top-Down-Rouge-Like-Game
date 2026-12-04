// The still of a box with no length (hx = hy = 0, a half width w): what is seen of it (the lead's order of
// Dec 3, 2026, 4:12 PM MT: "what is drawn agrees with what hurts (its own middle only: nothing as wide as the
// box is drawn for it) ... if a picture is needed to say what is seen today, take it on the dev page"):
//   node src/scenes/level/dev/point-still.mjs [--windows wide,ipad] [--level LA1.1] [--wide 6]
// The box is laid by hand on the demo state (dev.ts, loadPoint): it is no ride of the rules. Each is taken
// twice: before the page enters a pack, when the mark is the scene's stand-in, and after it enters the
// world's packs of the level, when it is the marks' painter's. Per window: the tell half run and the strike, each whole at 100
// percent and the box's place cut out at 400 percent, the cut as wide as the box and its room. The stills go
// to out/work/scene/point/ (git ignores it) with FACTS.json, which says of each cut how many of its pixels
// differ from the same cut with no hazard laid, and how far from the box's middle the farthest of them lies.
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
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`point still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
// The script's own framing: the box's half width in the knight's radii, how many times larger the cut is, its room about the box in the box's half widths.
const WIDE = typeof a.wide === 'string' ? Number(a.wide) : 6;
const TIMES = 4;
const ROOM = 0.25;
const OUT = 'out/work/scene/point';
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
    for (const painter of ['standin', 'painted']) {
      if (painter === 'painted') {
        const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
        if (!world.shared || world.faults.length) { failed = true; console.error(`point still: ${name}: the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`); }
      }
      for (const live of [false, true]) {
        const diagnostic = 'none';
        const shot = await page.evaluate(([isLive, wide, times, room, diag]) => {
          const stage = document.querySelector('canvas');
          const got = window.sceneDev.loadPoint('computer', isLive, wide);
          const pad = got.halfPx * (1 + room);
          const x0 = Math.max(0, Math.floor(got.x - pad)), x1 = Math.min(stage.width, Math.ceil(got.x + pad));
          const y0 = Math.max(0, Math.floor(got.y - pad)), y1 = Math.min(stage.height, Math.ceil(got.y + pad));
          const grab = () => {
            const c = document.createElement('canvas');
            c.width = x1 - x0; c.height = y1 - y0;
            const g = c.getContext('2d');
            g.drawImage(stage, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height);
            return g.getImageData(0, 0, c.width, c.height).data;
          };
          const whole = window.sceneDev.png(0, diag);
          window.sceneDev.show(0, diag);
          const withIt = grab();
          const cut = document.createElement('canvas');
          cut.width = (x1 - x0) * times; cut.height = (y1 - y0) * times;
          const c = cut.getContext('2d');
          c.imageSmoothingEnabled = false;
          c.drawImage(stage, x0, y0, x1 - x0, y1 - y0, 0, 0, cut.width, cut.height);
          const cutUrl = cut.toDataURL('image/png');
          // The same picture with the hazard taken off: what differs is the mark and nothing else.
          window.sceneDev.dropHazard(got.hazard);
          window.sceneDev.show(0, diag);
          const without = grab();
          let differ = 0, farthest = 0;
          for (let y = 0; y < y1 - y0; y++) {
            for (let x = 0; x < x1 - x0; x++) {
              const i = (y * (x1 - x0) + x) * 4;
              if (withIt[i] === without[i] && withIt[i + 1] === without[i + 1] && withIt[i + 2] === without[i + 2]) continue;
              differ++;
              farthest = Math.max(farthest, Math.max(Math.abs(x0 + x + 0.5 - got.x), Math.abs(y0 + y + 0.5 - got.y)));
            }
          }
          return { got, whole, cut: cutUrl, box: [x0, y0, x1, y1], differ, farthestPx: farthest };
        }, [live, WIDE, TIMES, ROOM, diagnostic]);
        const label = `${live ? 'live' : 'tell'}-${painter}`;
        for (const [size, url, percent] of [['100', shot.whole, 100], [`${TIMES * 100}`, shot.cut, TIMES * 100]]) {
          const bytes = pngBytes(url);
          const file = `${OUT}/point-${name}-${label}-${size}.${STILL_KIND}`;
          writeFileSync(at(file), bytes);
          facts.push({
            file, sha256: createHash('sha256').update(bytes).digest('hex'), window: name, width, height, percent, level, painter, cutBox: percent === 100 ? null : shot.box,
            ...shot.got, boxHalfWidthInRiderRadii: WIDE, pixelsThatDiffer: shot.differ, farthestPx: shot.farthestPx, farthestL: shot.farthestPx / shot.got.pxPerL, boxHalfWidthL: shot.got.halfPx / shot.got.pxPerL,
            drawing, browser: version, errors: [...errors], outside: [...outside],
          });
        }
        console.log(`point still: ${name} ${label}: the box's middle at ${Number(shot.got.x).toFixed(0)}, ${Number(shot.got.y).toFixed(0)} px, its half width ${Number(shot.got.halfPx).toFixed(1)} px (${(shot.got.halfPx / shot.got.pxPerL).toFixed(3)} L); pixels that differ from no hazard ${shot.differ}, the farthest ${shot.farthestPx.toFixed(1)} px (${(shot.farthestPx / shot.got.pxPerL).toFixed(3)} L) from the middle`);
      }
    }
    if (errors.length || outside.length) { failed = true; console.error(`point still: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
