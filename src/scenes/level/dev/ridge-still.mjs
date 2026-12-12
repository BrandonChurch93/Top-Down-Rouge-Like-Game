// The stills of a solid's mark from a ride of the rules (the keeper's row O593, its clause (3): "no still of a
// solid's mark ... on a built page with the packs"; left by floor reader 4's reading: "a still of a solid's
// mark from a ride of the rules"), from the dev page (dev/index.html):
//   node src/scenes/level/dev/ridge-still.mjs [--windows wide,phoneSideways] [--level LA4.1] [--seed 1] [--main <sha of the main the tree holds>]
// A run of the real rules on the first level of the land whose rule lays a solid to be: Sand Ridges, the land
// rule of LA4 (src/sim/enemies/ridges.ts; an elite of that land lays one too, src/sim/enemies/elites/play.ts).
// The dev rider rides (ride.ts), the knight kept alive by the contract's switch of a test; the level's packs
// are entered first, so the painters of src/world/ answer where they do. NOTHING IS LAID BY HAND (dev.ts,
// solidRide): the ride stops at the first tick a hazard whose effect is solid lies whole in the window, half
// its tell behind it, and is ridden on to the first tick one stands, half its stand behind it.
// Per window and stop: the whole picture at 100 percent, and the mark cut out at 300 percent. The dev page
// draws the field alone: no HUD stands on these pictures. The stills go to out/work/scene/ridge/ (git ignores
// it) with FACTS.json. WORKING PICTURES: the script judges no look. The test of the same ride without a page:
// tests/scenes/level/ridge-of-the-rules.test.ts.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills, kept as a word of its own (tests/scenes/level/standins.test.ts lets only still.mjs name a picture file outright).
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`ridge still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
// The level ridden: the first level of the land of Sand Ridges where none is named.
const level = typeof a.level === 'string' ? a.level : 'LA4.1';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
// The script's own framing (no number of the game): the share of a tell and of a stand that lies behind the
// picture, the most steps of each ride, how many times larger the cut is, the room about the mark in L.
const SHARE = 0.5;
const MOST = 24000;
const TIMES = 3;
const ROOM_L = 1.5;
// The cap row a window's run is started with.
const ROW_OF = { wide: 'computer', ipad: 'ipad', phoneSideways: 'phone', phoneUpright: 'phone' };
const OUT = 'out/work/scene/ridge';
const PAGE = '/src/scenes/level/dev/index.html';
const plan = JSON.parse(readFileSync(at('src/scenes/test/plan-values.json'), 'utf8'));
// The main the tree stands on is named by hand (--main): a clone that fetches no branch name holds a stale origin/main.
const main = typeof a.main === 'string' ? a.main.slice(0, 8) : 'unnamed';
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
const STOPS = [{ stand: false, word: 'told, a solid to be' }, { stand: true, word: 'standing' }];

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
const fail = (why) => { failed = true; console.error(`ridge still: FAILED: ${why}`); };
const facts = { level, seed, main, head, browser: version, drawing, stills: [] };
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
    await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const share = await page.evaluate(() => window.sceneDev.composedHudShare());
    const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
    if (!world.shared || !world.land || world.faults.length) fail(`${name}: the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
    for (const [i, stop] of STOPS.entries()) {
      const got = await page.evaluate(([r, s, h, lv, stand, sh, most, fresh, d]) => { const g = window.sceneDev.solidRide(r, s, h, lv, stand, sh, most, fresh); window.sceneDev.pointScale(d); return g; }, [ROW_OF[name], seed, share, level, stop.stand, SHARE, MOST, i === 0, plan.windows[name].deviceScale]);
      if (!got.found) { fail(`${name}: no solid ${stop.word} lay whole in the window (${got.end}, ${got.steps} steps, to the tick ${got.tick}; ${got.solids} solids to be among ${got.hazards} hazards)`); break; }
      const shot = await page.evaluate(([g, times, roomL]) => {
        const whole = window.sceneDev.png(1, 'none');
        const stage = document.getElementById('stage');
        const room = roomL * g.pxPerL;
        const x0 = Math.max(0, Math.floor(g.x0 - room)), y0 = Math.max(0, Math.floor(g.y0 - room));
        const x1 = Math.min(stage.width, Math.ceil(g.x1 + room)), y1 = Math.min(stage.height, Math.ceil(g.y1 + room));
        const cut = document.createElement('canvas');
        cut.width = (x1 - x0) * times;
        cut.height = (y1 - y0) * times;
        const c = cut.getContext('2d');
        c.imageSmoothingEnabled = false;
        window.sceneDev.show(1, 'none');
        c.drawImage(stage, x0, y0, x1 - x0, y1 - y0, 0, 0, cut.width, cut.height);
        return { whole, cut: cut.toDataURL('image/png'), box: [x0, y0, x1, y1] };
      }, [got, TIMES, ROOM_L]);
      for (const [url, percent, w, h] of [[shot.whole, 100, width, height], [shot.cut, TIMES * 100, (shot.box[2] - shot.box[0]) * TIMES, (shot.box[3] - shot.box[1]) * TIMES]]) {
        const bytes = pngBytes(url);
        const file = `${OUT}/Dusk Knight - a solid's mark from a ride of the rules, ${stop.word} - ${got.level} tick ${got.tick} ${name}${percent === 100 ? '' : ` cut at ${percent} percent`} - on ${main} with ${head} by the dev page - ${w}x${h}.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        facts.stills.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, window: name, width: w, height: h, percent, cutBox: percent === 100 ? null : shot.box, hudTopShare: share, packs: world, ...got });
        console.log(`ridge still: ${file}  ${w}x${h} at ${percent} percent, ${bytes.length} B`);
      }
      console.log(`ridge still: ${name}, ${stop.word}: ${got.level} tick ${got.tick} (${got.steps} steps), hazard ${got.id} "${got.attack}", hand ${got.hand}, ${got.shape}, phase ${got.phase}, told ${got.tellAt}, live ${got.liveAt}, ends ${got.endAt}; a painter answers its look: ${got.painter}; ${got.solids} solids to be, ${got.hazards} hazards, ${got.enemies} bodies`);
    }
    if (errors.length || outside.length) fail(`${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`);
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
