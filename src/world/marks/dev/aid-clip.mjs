// The frames of THE FACING AID'S CLIP BY HAND, from the marks' dev page of a pack (dev/pack.html, the lay
// `aid` and its ride by hand: dev/aid-lay.ts rideAid, dev/aid-hand.ts; the lead's word of Dec 5, 2026, 6:03 PM
// MT: "THE CLIP: YES, and FIRST ...: About 4 s on the upright phone, the pick turning with the stick through
// a full turn and a halt, beside the Greatswords cut; and the SAME ride twice side by side, steel left and
// the contact shadows tone right, on the palest and on the darkest floor"):
//   node src/world/marks/dev/aid-clip.mjs [--window phoneUpright] [--out DIR]
// NOTHING OF THE GAME IS BUILT, and no rule of the game runs: the page moves the rider by hand, a tick a
// picture, and ticks the scene as the game does. THE RIDE (the clip's own, no number of the game but the
// data's by name): TURN ticks at the gallop (the data's mount speed), the way going once round with the
// clock from right (so he rides one round about the floor's named place), then HALT ticks standing, the aid
// as it last pointed. The Greatsword's two side cuts are listed as the weapon lists them, about the way.
// Every picture is the SAME PART of the window about its middle (the window follows him, as in the game):
// out/work/marks/aid-clip/<floor>-<tone>-NNN.png (git ignores it) with FACTS.json. dev/aid-clip.py sets the
// two tones side by side, proves each pair differs, and makes the films and the strip.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'phoneUpright';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`aid clip: there is no window "${name}" in config/showcase.json`); process.exit(1); }
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/aid-clip';
const PAGE = '/src/world/marks/dev/pack.html';
// The clip's own, no number of the game. The floor's two places as dev/aid-still.mjs has them.
const PLACES = { pale: { x: 2.2, y: -2.4 }, dark: { x: -1.0, y: 4.2 } };
const TONES = ['steel', 'shadow'];
// The share of health of the bar under his mount, as on the sheets.
const BAR = 0.7;
// The ride, in seconds: the full turn, and the halt after it.
const TURN_S = 3;
const HALT_S = 1;
// The part about the window's middle, in L: left, right, up, down.
const PART = [2.9, 2.9, 3.2, 2.8];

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
  const hz = (await page.evaluate(() => window.packDev.aidFacts())).hz;
  const turn = Math.round(TURN_S * hz);
  const halt = Math.round(HALT_S * hz);
  const rides = [];
  for (const floor of Object.keys(PLACES)) {
    for (const tone of TONES) {
      // He starts at the top of his round about the floor's place, riding right: the round's reach is his
      // speed over the turn's rate, read off the first ticks (the page moves him by the data's speed).
      const probe = await page.evaluate((q) => window.packDev.load(q), { land: 'LA1', lay: 'aid', place: PLACES[floor], pack: 'none', marks: 'none', aid: { way: 0, gallop: true, look: 'blade', orbit: 'clear', tone, bar: BAR } });
      const px = probe.pxPerL;
      // His speed in L a tick: the gallop's shown feet lie half a tick's ride behind his place.
      const stepL = ((probe.packs[1].x - probe.packs[0].x) / px) * 2;
      const reachL = (stepL * turn) / (Math.PI * 2);
      const start = { x: PLACES[floor].x, y: PLACES[floor].y - reachL };
      const loaded = await page.evaluate((q) => window.packDev.load(q), { land: 'LA1', lay: 'aid', place: start, pack: 'none', marks: 'none', aid: { way: 0, gallop: true, look: 'blade', orbit: 'clear', tone, bar: BAR } });
      const x = Math.max(0, Math.round(width / 2 - PART[0] * px));
      const y = Math.max(0, Math.round(height / 2 - PART[2] * px));
      const w = Math.min(width - x, Math.round((PART[0] + PART[1]) * px));
      const h = Math.min(height - y, Math.round((PART[2] + PART[3]) * px));
      const before = await page.evaluate(() => window.packDev.aidFacts());
      const frames = [];
      const shas = new Set();
      let way = 0;
      for (let k = 0; k < turn + halt; k++) {
        const gallop = k < turn;
        // The way at this tick's ride: its middle, so the round closes where it began.
        if (gallop) way = ((k + 0.5) / turn) * 360;
        const rode = await page.evaluate((q) => window.packDev.aidRide(q), { way: gallop ? way : 360, gallop, sweep: true });
        const bytes = pngBytes(await page.evaluate((q) => window.packDev.pngPart(q.x, q.y, q.w, q.h), { x, y, w, h }));
        const file = `${OUT}/${floor}-${tone}-${String(k).padStart(3, '0')}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        shas.add(sha);
        frames.push({ file, k, tick: rode.tick, way: gallop ? way : 360, gallop, feet: { x: rode.x - x, y: rode.y - y }, cuts: rode.shapes, sha });
      }
      const after = await page.evaluate(() => window.packDev.aidFacts());
      // One aid a picture, one bar a picture.
      if (after.aids - before.aids !== frames.length) throw new Error(`${floor} ${tone}: the page laid the aid ${after.aids - before.aids} times in ${frames.length} pictures`);
      if (after.bars - before.bars !== frames.length) throw new Error(`${floor} ${tone}: the page laid ${after.bars - before.bars} bars in ${frames.length} pictures`);
      rides.push({ floor, tone, window: name, width, height, pxPerL: px, part: { x, y, w, h }, hz, turn, halt, stepL, reachL, start, frames, unlike: shas.size, enemies: loaded.enemies });
      console.log(`aid clip: ${floor} ${tone}: ${frames.length} pictures of ${w}x${h} px (${turn} at the gallop round a reach of ${reachL.toFixed(2)} L, ${halt} standing), ${shas.size} unlike, ${frames.filter((f) => f.cuts > 0).length} with a cut listed`);
    }
  }
  const faults = await page.evaluate(() => window.packDev.faults());
  if (faults.length) { failed = true; console.error(`aid clip: faults of the world's door: ${faults.join(' | ')}`); }
  if (outside.length) { failed = true; console.error(`aid clip: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
  if (errors.length) { failed = true; console.error(`aid clip: errors of the page: ${errors.join(' | ')}`); }
  await context.close();
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, bar: BAR, places: PLACES, turnS: TURN_S, haltS: HALT_S, rides }, null, 1));
  console.log(`aid clip: browser ${version}, drawn in ${drawing}; frames in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`aid clip: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
