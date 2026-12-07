// THE STILLS OF THE FILM OF THE OGRE'S TRIP (the lead's ruling of Dec 7, 2026, 10:39 AM MT on the sheet of the trip: "(a) YES, offer B (the
// kick with the dark edge colour under it) with the anchor cure, and ONE film of the three steps by the games page before any build ...
// (b) YES, the puff always thrown to the near side"). A SCRATCH, NOTHING BUILT: it drives the scene builder's own dev page and his own ride
// (src/scenes/level/dev/dev.ts, dustRide, of his 38f73fcc), as trip-stills.mjs does, call for call: the stored ride of judged/ of the Ogre's
// level in the window, ridden by its own inputs to the tick the Ogre stands, then round him by the page's rider through inputs alone. First the
// ride to the first tick the scene lists --puffs puffs at once (his still's tick: it names the three steps' ticks). Then, for EVERY tick from
// --before ticks before the first step to --after ticks after the third, the SAME ride again from its start to that tick (his page gives no
// single step of that ride), where four pictures are cut from the window at 100 percent, in ONE box that stands still on the screen about the
// place the Ogre stood on the first step: the game as it is (T), the twin (the puffs held aside: his dustTwin), and N (the painter's scratch:
// offer B with the anchor cure, thrown to the near side; named on the page for that one picture and un-named after) and M (N laid by the
// frame's middle, with no anchor cure: for the measure of what the cure alone moves, not for the film). On the first tick the
// whole window is written too, so that the film's script can prove the cut is the window's own px.
// THE BOX: --box <w>,<h> alone sets it about the place the Ogre stands on the film's first tick; with --at <x>,<y> its corner is the one named (the
// upright phone: the camera rides with the knight, who rides round the Ogre, so the Ogre swings round the knight on the screen and the box must
// hold his whole way: the film's script proves he stays inside it on every tick).
//   node src/world/effects/dev/trip-film.mjs --window wide|phoneUpright --box <w>,<h> [--at <x>,<y>] [--before 8] [--after 26] [--out out/work/tripfilm]
// Never beside a tsc or a packer; at most two at once. Reads no clock of the game and no random number; nothing of the state is written.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
const BEFORE = typeof a.before === 'string' ? Number(a.before) : 8;
const AFTER = typeof a.after === 'string' ? Number(a.after) : 26;
const CORNER = typeof a.at === 'string' ? a.at.split(',').map(Number) : null;
const [BW, BH] = (typeof a.box === 'string' ? a.box : '520,340').split(',').map(Number);
const OUT = `${typeof a.out === 'string' ? a.out : 'out/work/tripfilm'}/${name}`;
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
  cacheDir: at('out/work/tripfilm/.vite-' + name),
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
  console.log(`trip film: ${name}: his still's tick ${first.tick}, the steps of ticks ${steps.join(' ')}, ways ${first.ways}, taken over at ${first.takenAt}`);
  const from = steps[0] - BEFORE, to = steps[steps.length - 1] + AFTER;
  const facts = { window: name, width, height, level, ride: ride.file, seed: ride.replay.seed, his: first, steps, from, to, box: null, ticks: [] };
  // the cut: the page's own picture (a PNG of the whole window) drawn at its own size into a canvas of the box and read back as a PNG
  const cutAll = (box, whole) => page.evaluate(async ([b, w]) => {
    const cut = async (url) => {
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = b[2]; c.height = b[3];
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.drawImage(img, -b[0], -b[1]);
      return c.toDataURL('image/png');
    };
    const offer = (word) => { globalThis.__shuffleDustOffer = word; const url = window.sceneDev.png(1, 'none'); delete globalThis.__shuffleDustOffer; return url; };
    const asItIs = window.sceneDev.png(1, 'none');
    const twin = window.sceneDev.dustTwin();
    const N = offer('N');
    const M = offer('M');
    const again = window.sceneDev.png(1, 'none');
    return { asItIs: await cut(asItIs), twin: await cut(twin), N: await cut(N), M: await cut(M), same: again === asItIs, whole: w ? asItIs : '' };
  }, [box, whole]);
  for (let tick = from; tick <= to; tick++) {
    const got = await rideTo(99, tick - first.takenAt);
    if (got.tick !== tick || got.takenAt !== first.takenAt) throw new Error(`the ride did not stand on tick ${tick}: tick ${got.tick}, taken over at ${got.takenAt}`);
    if (!facts.box) {
      // ONE box for the whole film: the corner named, or about the place the Ogre stands on the film's first tick; held inside the window
      const x = CORNER ? Math.max(0, Math.min(width - BW, CORNER[0])) : Math.max(0, Math.min(width - BW, Math.round(got.ogreX - BW / 2))), y = CORNER ? Math.max(0, Math.min(height - BH, CORNER[1])) : Math.max(0, Math.min(height - BH, Math.round(got.ogreY - BH / 2)));
      facts.box = [x, y, BW, BH];
    }
    const shot = await cutAll(facts.box, tick === from);
    if (!shot.same) throw new Error(`tick ${tick}: the picture as it is did not come back the same after the offer`);
    const n = String(tick - from).padStart(4, '0');
    for (const [word, url] of [['asitis', shot.asItIs], ['twin', shot.twin], ['N', shot.N], ['M', shot.M]]) writeFileSync(at(`${OUT}/${word}-${n}.png`), pngBytes(url));
    if (shot.whole) writeFileSync(at(`${OUT}/whole-asitis-${n}.png`), pngBytes(shot.whole));
    facts.ticks.push({ tick, n, puffs: got.puffs, since: got.since, ways: got.ways, said: got.said, pose: got.pose, stage: got.stage, ogreX: got.ogreX, ogreY: got.ogreY, ogreR: got.ogreR, pxPerL: got.pxPerL, knightX: got.knightX, knightY: got.knightY, hp: got.hp });
    console.log(`trip film: ${name}: tick ${tick}: ${got.puffs} puffs listed (${got.since}), pose ${got.pose}, the Ogre at ${got.ogreX.toFixed(1)},${got.ogreY.toFixed(1)}, the knight at ${got.knightX.toFixed(1)},${got.knightY.toFixed(1)}`);
    writeFileSync(at(`${OUT}/facts.json`), JSON.stringify(facts, null, 2) + '\n');
  }
  if (errors.length || outside.length) { failed = true; console.error(`trip film: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
  await context.close();
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
