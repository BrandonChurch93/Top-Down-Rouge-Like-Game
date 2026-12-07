// THE STILLS OF THE SHEET OF THE OGRE'S TRIP (the lead's order of Dec 7, 2026, 9:44 AM MT: "ONE sheet of the trip in the game (the
// same ride and steps, computer and upright phone, true size and the place enlarged, beside the twin) with at most two offers of
// yours"). A SCRATCH: it drives the scene builder's own dev page and his own ride (src/scenes/level/dev/dev.ts, dustRide, of his
// 38f73fcc; his script src/scenes/level/dev/shuffle-dust-still.mjs is the pattern, call for call), so the ride and the steps are his:
// the stored ride of judged/ of the Ogre's level in the window, ridden by its own inputs to the tick the Ogre stands, then round him
// by the page's rider through inputs alone. First the ride to the first tick the scene lists --puffs puffs at once (his still's
// tick: it names the three steps' ticks); then, for each of the three steps, the SAME ride again to --on ticks after that step,
// where four pictures of the whole window are written at 100 percent: the game as it is (T), the twin (the puffs held aside:
// dustTwin), offer A and offer B (the painter's scratch, named on the page for that one picture and un-named after).
//   node src/world/effects/dev/trip-stills.mjs --window wide|phoneUpright [--on 6] [--out out/work/trip]
// Never beside a tsc or a packer; at most two at once. Reads no clock of the game and no random number; nothing of the state is written.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
const ON = typeof a.on === 'string' ? Number(a.on) : 6;
const OUT = `${typeof a.out === 'string' ? a.out : 'out/work/trip'}/${name}`;
// his script's own framing, word for word
const PUFFS = 3, ROUND = 2.3, GROWS = true, EDGE = 1.5, MOST = 9000;
const RIDES = 'judged';
const windowWord = String(name).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const PAGE = '/src/scenes/level/dev/index.html';
const plan = JSON.parse(readFileSync(at('src/scenes/test/plan-values.json'), 'utf8'));

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
  cacheDir: at('out/work/trip/.vite-' + name),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser } = await launch({ gpu: false });
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  const { width, height } = cfg.windows[name];
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [], outside = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + PAGE);
  await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 });
  const level = await page.evaluate(() => window.sceneDev.dustLevel());
  const rides = readdirSync(at(RIDES)).filter((f) => f.endsWith(`-${windowWord}.json`)).sort().map((f) => `${RIDES}/${f}`);
  const ride = rides.map((f) => ({ file: f, replay: JSON.parse(readFileSync(at(f), 'utf8')) })).find((r) => r.replay.start?.level === level);
  if (!ride) throw new Error(`no stored ride of ${level} in the window ${name}`);
  const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
  if (!world.shared || world.faults.length) throw new Error(`the packs did not stand: ${world.faults.join(' | ')}`);
  const painted = await page.evaluate(() => window.sceneDev.dustPainted());
  if (!painted) throw new Error('no painter answers the look shuffleDust on this tree');
  const d = plan.windows[name].deviceScale;
  const rideTo = (puffs, most) => page.evaluate(([file, dd, p, r, g, e, m]) => { const out = window.sceneDev.dustRide(file, p, r, g, e, m); window.sceneDev.pointScale(dd); return out; }, [ride.replay, d, puffs, ROUND, GROWS, EDGE, most]);
  const first = await rideTo(PUFFS, MOST);
  if (!first.found) throw new Error(`no tick with ${PUFFS} puffs at once was reached (${first.end})`);
  const steps = String(first.since).split(' ').map(Number);
  console.log(`trip stills: ${name}: his still's tick ${first.tick}, the steps of ticks ${steps.join(' ')}, ways ${first.ways}, pose ${first.pose}, taken over at ${first.takenAt}`);
  const facts = { window: name, width, height, level, ride: ride.file, seed: ride.replay.seed, on: ON, his: first, stills: [] };
  for (let i = 0; i < steps.length; i++) {
    const want = steps[i] + ON;
    const got = await rideTo(99, want - first.takenAt);
    if (got.tick !== want || got.takenAt !== first.takenAt) throw new Error(`the ride did not stand on tick ${want}: tick ${got.tick}, taken over at ${got.takenAt}`);
    const shot = await page.evaluate(() => {
      const offer = (word) => { globalThis.__shuffleDustOffer = word; const url = window.sceneDev.png(1, 'none'); delete globalThis.__shuffleDustOffer; return url; };
      const asItIs = window.sceneDev.png(1, 'none');
      const twin = window.sceneDev.dustTwin();
      const A = offer('A');
      const B = offer('B');
      const again = window.sceneDev.png(1, 'none');
      return { asItIs, twin, A, B, same: again === asItIs };
    });
    if (!shot.same) throw new Error('the picture as it is did not come back the same after the offers');
    const files = {};
    for (const [word, url] of [['asitis', shot.asItIs], ['twin', shot.twin], ['A', shot.A], ['B', shot.B]]) {
      const file = `${OUT}/step${i + 1}-${word}.png`;
      writeFileSync(at(file), pngBytes(url));
      files[word] = file;
    }
    facts.stills.push({ step: i + 1, stepTick: steps[i], tick: got.tick, puffs: got.puffs, since: got.since, ways: got.ways, pose: got.pose, stage: got.stage, ogreX: got.ogreX, ogreY: got.ogreY, ogreR: got.ogreR, pxPerL: got.pxPerL, knightX: got.knightX, knightY: got.knightY, hp: got.hp, files });
    console.log(`trip stills: ${name}: step ${i + 1} (tick ${steps[i]}) at tick ${got.tick}: ${got.puffs} puffs listed (${got.since}), pose ${got.pose}, the Ogre at ${got.ogreX.toFixed(1)},${got.ogreY.toFixed(1)}, ${got.pxPerL.toFixed(2)} px a L`);
  }
  if (errors.length || outside.length) { failed = true; console.error(`trip stills: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
  writeFileSync(at(`${OUT}/facts.json`), JSON.stringify(facts, null, 2) + '\n');
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
