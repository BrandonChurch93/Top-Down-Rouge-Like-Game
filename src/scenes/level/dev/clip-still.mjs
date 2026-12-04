// The still of a mark cut at the walls (the walls' clip, src/sim/contract/types.ts, Hazard.clip; the lead's
// mail of Dec 3, 2026, 5:31 PM MT: "The scene cuts the mark's picture at the same walls"), from the dev page:
//   node src/scenes/level/dev/clip-still.mjs [--windows wide,ipad]
// Two walls and the mark are laid by hand on the demo state (dev.ts, loadClip): it is no ride of the rules
// (no level of Phase 1 lays a solid of the class wall), and the page enters no pack, so the mark is the
// scene's stand-in. Per window: a round mark striking, a ring in its tell and a sector striking, each with
// the key and, beside it, the same mark with no key (whole); each whole at 100 percent and the mark cut out
// at 200 percent. The stills go to out/work/scene/clip/ (git ignores it) with FACTS.json, which says of each
// pair how many pixels of the cut differ between the two.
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
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`clip still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
// The script's own framing: the marks and their phase, how many times larger the cut is, its room about the mark in the mark's reach.
const MARKS = [['round', true], ['ring', false], ['sector', true]];
const TIMES = 2;
const ROOM = 0.25;
const OUT = 'out/work/scene/clip';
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
    for (const [which, live] of MARKS) {
      const shot = await page.evaluate(([w, l, times, room]) => {
        const stage = document.querySelector('canvas');
        const take = (keyed) => {
          const got = window.sceneDev.loadClip('computer', w, keyed, l);
          const whole = window.sceneDev.png(0, 'none');
          const pad = got.reachPx * (1 + room);
          const x0 = Math.max(0, Math.floor(got.x - pad)), x1 = Math.min(stage.width, Math.ceil(got.x + pad));
          const y0 = Math.max(0, Math.floor(got.y - pad)), y1 = Math.min(stage.height, Math.ceil(got.y + pad));
          const cut = document.createElement('canvas');
          cut.width = (x1 - x0) * times; cut.height = (y1 - y0) * times;
          const c = cut.getContext('2d');
          c.imageSmoothingEnabled = false;
          window.sceneDev.show(0, 'none');
          c.drawImage(stage, x0, y0, x1 - x0, y1 - y0, 0, 0, cut.width, cut.height);
          return { got, whole, cut: cut.toDataURL('image/png'), data: c.getImageData(0, 0, cut.width, cut.height).data, box: [x0, y0, x1, y1] };
        };
        const keyed = take(true);
        const plain = take(false);
        let differ = 0;
        for (let i = 0; i < keyed.data.length; i += 4) if (keyed.data[i] !== plain.data[i] || keyed.data[i + 1] !== plain.data[i + 1] || keyed.data[i + 2] !== plain.data[i + 2]) differ++;
        const strip = (o) => ({ got: o.got, whole: o.whole, cut: o.cut, box: o.box });
        return { keyed: strip(keyed), plain: strip(plain), differ, pixels: keyed.data.length / 4 };
      }, [which, live, TIMES, ROOM]);
      for (const [word, one] of [['keyed', shot.keyed], ['whole', shot.plain]]) {
        for (const [size, url, percent] of [['100', one.whole, 100], [`${TIMES * 100}`, one.cut, TIMES * 100]]) {
          const bytes = pngBytes(url);
          const file = `${OUT}/clip-${name}-${which}-${word}-${size}.${STILL_KIND}`;
          writeFileSync(at(file), bytes);
          facts.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), window: name, width, height, percent, cutBox: percent === 100 ? null : one.box, ...one.got, cutPixelsThatDifferFromThePair: shot.differ, cutPixels: shot.pixels, drawing, browser: version, errors: [...errors] });
          console.log(`clip still: ${file}  ${width}x${height} at ${percent} percent; ${which}, ${one.got.phase}, ${word}; of the cut's ${shot.pixels} pixels ${shot.differ} differ between the pair`);
        }
      }
    }
    if (errors.length || outside.length) { failed = true; console.error(`clip still: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
