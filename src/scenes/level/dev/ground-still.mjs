// The stills of the ground looks' layer (kit/REQUESTS.md R70), from the dev page (dev/index.html):
//   node src/scenes/level/dev/ground-still.mjs [--windows wide]
// The demo state with no hazard and, by hand (dev.ts, loadGround), no ground look, then one, then three on
// one place: the scene's stand-in of the first ground look, one flat fill each. It is no ride of the rules,
// and the page enters no pack. Per window and count: the place cut out at 300 percent; and measured on the
// canvas, in a small square at the place's middle, how strongly the looks are laid over the ground there:
// (the pixel with the looks - the pixel with none) / (the stand-in's colour - the pixel with none), the mean
// of the three channels' sums. One look alone is to be as strong as the stand-in asks; three over each other
// are to be under the most of a ground effect (weapon_ground_alpha_max), which three laid plainly would pass.
// The stills go to out/work/scene/rev6/ (git ignores it) with FACTS.json.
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
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`ground still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
// The script's own framing: how many times larger a cut is, the room about the place in its radii, the
// measured square's half side in px, and how many looks are laid.
const TIMES = 3;
const ROOM = 1.6;
const HALF = 4;
const COUNTS = [0, 1, 3];
const OUT = 'out/work/scene/rev6';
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
    const shots = [];
    for (const count of COUNTS) {
      shots.push(await page.evaluate(([n, times, room, half]) => {
        const got = window.sceneDev.loadGround('computer', n);
        const counts = window.sceneDev.show(0, 'none');
        const stage = document.querySelector('canvas');
        const pad = got.r * room;
        const bx0 = Math.max(0, Math.floor(got.x - pad)), bx1 = Math.min(stage.width, Math.ceil(got.x + pad));
        const by0 = Math.max(0, Math.floor(got.y - pad)), by1 = Math.min(stage.height, Math.ceil(got.y + pad));
        const cut = document.createElement('canvas');
        cut.width = (bx1 - bx0) * times; cut.height = (by1 - by0) * times;
        const c = cut.getContext('2d');
        c.imageSmoothingEnabled = false;
        c.drawImage(stage, bx0, by0, bx1 - bx0, by1 - by0, 0, 0, cut.width, cut.height);
        // The sums of the three channels over the square at the place's middle, read from the canvas itself.
        const small = document.createElement('canvas');
        small.width = half * 2; small.height = half * 2;
        const sc = small.getContext('2d');
        sc.drawImage(stage, Math.round(got.x) - half, Math.round(got.y) - half, half * 2, half * 2, 0, 0, half * 2, half * 2);
        const data = sc.getImageData(0, 0, half * 2, half * 2).data;
        const sum = [0, 0, 0];
        for (let i = 0; i < data.length; i += 4) { sum[0] += data[i]; sum[1] += data[i + 1]; sum[2] += data[i + 2]; }
        return { got, counts, url: cut.toDataURL('image/png'), box: [bx0, by0, bx1, by1], sum, pixels: data.length / 4 };
      }, [count, TIMES, ROOM, HALF]));
    }
    const none = shots[0];
    for (const shot of shots) {
      const bytes = pngBytes(shot.url);
      const file = `${OUT}/rev6-${name}-ground-${shot.got.count}-looks-${TIMES * 100}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      // The stand-in's colour as three channels, over the measured square.
      const colour = [(shot.got.colour >> 16) & 255, (shot.got.colour >> 8) & 255, shot.got.colour & 255].map((v) => v * shot.pixels);
      const moved = shot.sum.reduce((t, v, i) => t + (v - none.sum[i]), 0);
      const whole = colour.reduce((t, v, i) => t + (v - none.sum[i]), 0);
      const laid = shot.got.count === 0 ? 0 : moved / whole;
      // Three laid plainly, each at what the stand-in asks: what main drew.
      const plain = 1 - (1 - shot.got.asked) ** shot.got.count;
      facts.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), window: name, width, height, percent: TIMES * 100, cutBox: shot.box, ...shot.got, parts: shot.counts.parts, measuredSquarePx: HALF * 2, sums: shot.sum, laid, plain, drawing, browser: version, errors: [...errors], outside: [...outside] });
      console.log(`ground still: ${file}  looks ${shot.got.count}: laid over the ground ${laid.toFixed(4)}; one look asks ${shot.got.asked}, the most is ${shot.got.most}, ${shot.got.count} laid plainly would be ${plain.toFixed(4)}`);
    }
    if (errors.length || outside.length) { failed = true; console.error(`ground still: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
