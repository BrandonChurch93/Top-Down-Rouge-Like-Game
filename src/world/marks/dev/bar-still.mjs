// The stills of THE KNIGHT'S OWN HEALTH BAR UNDER HIS MOUNT, from the marks' dev page of a pack (dev/pack.html,
// the lay `aid`: dev/aid-lay.ts and dev/aid-hand.ts; the lead's row of Dec 5, 2026, 4:23 PM MT: "THE SHEET: the
// bar as the enemy mark beside your one or two looks, at 100, 50 and 10 of health, over a wolf and beside an
// ELITES own mark in the same cell, wide and upright phone at 100 and 300 percent, palest and darkest floor";
// and his rows of 6:24 PM MT: "(a) the bars plain-ended look, which parts bar and blade at 20 and 155 degrees
// ...; (b) riding straight up it stands over his plume: say on the bar sheet whether a shorter reach there
// (the far end at his plumes top, not past it) still shows 86 percent or more"):
//   node src/world/marks/dev/bar-still.mjs --windows wide,phoneUpright [--sets bar,blade,up] [--far 1.38] [--out DIR]
// NOTHING OF THE GAME IS WIRED: the page lays the bar by hand right before the knight's own picture (after
// every enemy body and every enemy health mark: the scene builder's layer), the look of its own asked by hand
// (numbers.ts, MOUNT_BAR.inGame is false).
// Every still is a PART of the window about the knight's shown feet (packDev.pngPart: copied off the drawn
// picture), named <window>-<set>-<floor>-<pose>-<bar look>-<share>-<aid look>-<way>.png:
//   bar     he stands; a plain wolf lies under the horse where the bar lies, an elite stands beside with its own
//           mark; the bar as the enemy mark (`enemy`), the look of its own as long as the scene's bar (`mount`)
//           and as long as the plan's HUD layout draws it (`layout`), the painter's pick by hand (`pick`: the
//           scene's length, the computer layout's heights against the world), and no bar (`nobar`), at three shares
//   blade   he stands alone; the facing aid's blade (clear of his picture, the shadow's tone) at 20 and 155
//           degrees, and no aid, with each bar and with none
//   up      he rides straight up, standing and at the gallop: the blade clear of his picture and with its far
//           end --far L over his feet, each tone, and no aid; and the ground alone (his picture not drawn)
// The PNGs go to out/work/marks/bar/ (git ignores it) with FACTS.json, for the sheet (dev/bar-sheet.py).
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`bar still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const sets = typeof a.sets === 'string' ? a.sets.split(',') : ['bar', 'blade', 'up'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/bar';
const FAR = typeof a.far === 'string' ? Number(a.far) : null;
const PAGE = '/src/world/marks/dev/pack.html';
const LAND = 'LA1';
// The sheet's own, no number of the game (dev/aid-still.mjs, PLACES: the pale and the dark piece of land 1's floor).
const PLACES = { pale: { x: 2.2, y: -2.4 }, dark: { x: -1.0, y: 4.2 } };
const SHARES = { 100: 1, 50: 0.5, 10: 0.1 };
const BARS = ['enemy', 'mount', 'layout', 'pick'];
// The share the bar shows beside the blade (dev/aid-still.mjs, BAR).
const BESIDE = 0.7;
const BLADE = { look: 'blade', orbit: 'clear', tone: 'shadow' };
// A part's reach about his shown feet, in L: left, right, up, down.
const PART = { bar: [1.4, 2.4, 2.0, 1.8], blade: [1.9, 1.9, 2.2, 1.3], up: [1.5, 1.5, 2.6, 1.3] };

function shots() {
  const out = [];
  const one = (set, floor, pose, bar, share, look, way, ask) => out.push({ set, floor, pose, bar, share, look, way, part: PART[set], ask: { land: LAND, lay: 'aid', place: PLACES[floor], pack: 'none', marks: 'none', ...ask } });
  for (const floor of Object.keys(PLACES)) {
    if (sets.includes('bar')) {
      one('bar', floor, 'still', 'nobar', 0, 'none', 0, { aid: { way: 0, look: 'none', wolf: true, elite: true } });
      for (const bar of BARS) for (const [word, share] of Object.entries(SHARES)) one('bar', floor, 'still', bar, word, 'none', 0, { aid: { way: 0, look: 'none', bar: share, barLook: bar, wolf: true, elite: true } });
    }
    if (sets.includes('blade')) {
      for (const way of [20, 155]) {
        for (const look of ['none', 'blade']) {
          const aid = look === 'none' ? { way, look: 'none' } : { way, ...BLADE };
          one('blade', floor, 'still', 'nobar', 0, look, way, { aid });
          for (const bar of BARS) one('blade', floor, 'still', bar, 70, look, way, { aid: { ...aid, bar: BESIDE, barLook: bar } });
        }
      }
    }
    if (sets.includes('up') && floor === 'pale') {
      if (FAR === null) throw new Error('the set up is asked with --far <L>: the top of his plume over his feet');
      for (const pose of ['still', 'gallop']) {
        for (const knight of [true, false]) {
          const base = { way: 270, gallop: pose === 'gallop', ...(knight ? { bar: BESIDE } : { knight: false }) };
          const bar = knight ? 'enemy' : 'ground';
          one('up', floor, pose, bar, knight ? 70 : 0, 'none', 270, { aid: { ...base, look: 'none' } });
          for (const tone of ['steel', 'shadow']) {
            one('up', floor, pose, bar, knight ? 70 : 0, `clear.${tone}`, 270, { aid: { ...base, look: 'blade', orbit: 'clear', tone } });
            one('up', floor, pose, bar, knight ? 70 : 0, `short.${tone}`, 270, { aid: { ...base, look: 'blade', orbit: 'clear', tone, far: FAR } });
          }
        }
      }
    }
  }
  return out;
}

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
    await page.waitForFunction(() => Boolean(window.packDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the pack page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate(() => ({ shared: window.packDev.shared, land: window.packDev.land, faults: window.packDev.faults() }));
    if (!world.shared || !world.land) throw new Error(`the packs do not stand (shared ${world.shared}, la1 ${world.land}): ${world.faults.join(' | ')}`);
    let proved = false;
    for (const s of shots()) {
      const before = await page.evaluate(() => window.packDev.aidFacts());
      const loaded = await page.evaluate((q) => window.packDev.load(q), s.ask);
      const px = loaded.pxPerL;
      const feet = loaded.packs[0];
      const [l, r, u, d] = s.part;
      const x = Math.max(0, Math.round(feet.x - l * px));
      const y = Math.max(0, Math.round(feet.y - u * px));
      const w = Math.min(width - x, Math.round((l + r) * px));
      const h = Math.min(height - y, Math.round((u + d) * px));
      const bytes = pngBytes(await page.evaluate((q) => window.packDev.pngPart(q.x, q.y, q.w, q.h), { x, y, w, h }));
      const after = await page.evaluate(() => window.packDev.aidFacts());
      const file = `${OUT}/${name}-${s.set}-${s.floor}-${s.pose}-${s.bar}-${s.share}-${s.look}-${s.way}.png`;
      writeFileSync(at(file), bytes);
      // What the page laid in this one picture: the aid's row once, the bar once where one is asked and he is drawn.
      const aids = after.aids - before.aids;
      const bars = after.bars - before.bars;
      if (aids !== 1) throw new Error(`${file}: the page laid the aid's row ${aids} times`);
      if ((s.ask.aid.bar === undefined || s.ask.aid.knight === false ? 0 : 1) !== bars) throw new Error(`${file}: the page laid ${bars} bars`);
      facts.push({
        file, window: name, width, height, pxPerL: px, set: s.set, floor: s.floor, pose: s.pose, bar: s.bar, share: s.share, look: s.look, way: s.way,
        part: { x, y, w, h }, feet: { x: feet.x - x, y: feet.y - y }, knightAt: after.knightAt, reach: after.reach, barHalf: bars ? after.barHalf : 0,
        bodies: loaded.packs.slice(3).map((p) => ({ x: p.x - x, y: p.y - y })), enemies: loaded.enemies, hazards: loaded.hazards,
        sha: createHash('sha256').update(bytes).digest('hex').slice(0, 16),
      });
      if (!proved) {
        // The part against the whole picture, once a window: the same state, the same px (the sheet holds them equal).
        const whole = pngBytes(await page.evaluate(() => window.packDev.png()));
        writeFileSync(at(`${OUT}/whole-${name}.png`), whole);
        facts.push({ file: `${OUT}/whole-${name}.png`, window: name, width, height, wholeOf: file, part: { x, y, w, h } });
        proved = true;
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`bar still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`bar still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`bar still: errors of the page: ${errors.join(' | ')}`); }
    console.log(`bar still: ${name} ${width}x${height}: ${facts.filter((f) => f.window === name).length} stills`);
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, far: FAR, places: PLACES, stills: facts }, null, 1));
  console.log(`bar still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`bar still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
