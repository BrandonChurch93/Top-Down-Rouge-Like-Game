// The stills of THE FACING AID BY HAND, from the marks' dev page of a pack (dev/pack.html, the lay `aid`:
// dev/aid-lay.ts and dev/aid-hand.ts; the lead's order of Dec 5, 2026, 4:54 PM MT: "your three best ways of
// that mark, laid by hand on the games own stills (main c2535c66), each at the eight directions and one
// aslant between them; standing still and at the gallop; on the palest and the darkest floor of land 1;
// alone and inside a pack of about 60 bodies with a danger mark near; wide and upright phone ...; one row
// where the Greatswords sweep is drawn turned to the same direction beside the mark"):
//   node src/world/marks/dev/aid-still.mjs --windows wide,phoneUpright [--sets alone,pack,sweep,bare] [--out DIR]
// NOTHING OF THE GAME IS BUILT: the page lays the aid, the bar under the mount and the turned sweep by hand.
// Every still is a PART of the window about the knight's shown feet (packDev.pngPart: copied off the drawn
// picture), named <window>-<set>-<floor>-<pose>-<look>-<way>[-<more>].png:
//   alone   the knight alone with the bar under his mount; each look and `none`, nine ways, standing and at
//           the gallop, on the pale and on the dark piece of land 1's floor
//   pack    the same inside about sixty bodies with a danger mark near, a wider part
//   sweep   alone, with the Greatsword's two side cuts turned to the way, each look and `none`
//   bare    alone, no bar under the mount (the setting `show_mount_health_bar` off); asked by name alone (--sets bare)
//   ground  the ground alone, his picture and his bar not drawn (standing; at the gallop the `none` alone): the aid whole, for the sheet's measure of how
//           much of it his own picture hides, and of his outline (the `none` of alone against the `none` here)
// A name's <look> is <look>[.clear][.shadow]: where it sits (about his feet, or just clear of his picture) and its tone.
// and for each window ONE whole picture and the same px as a part (whole-<window>.png, part-<window>.png):
// the script itself holds the part against the whole picture's px and fails where one differs.
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/aid/ (git ignores it) with FACTS.json: for each still the window, the px to
// one L, where his shown feet lie in the part, the way, and what the page says it laid (aids, bars, where
// the knight's own item stood), for the sheet (dev/aid-sheet.py), which reads what it says of the aid from
// the stills.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`aid still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const sets = typeof a.sets === 'string' ? a.sets.split(',') : ['alone', 'ground', 'pack', 'sweep'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/aid';
const PAGE = '/src/world/marks/dev/pack.html';
const LAND = 'LA1';
// The sheet's own, no number of the game. The pale and the dark piece of land 1's floor, in L from the
// fixture's place of the rider (dev/patch-still.mjs, PLACES: read off the floor by dev/field-sheet.py --places).
const PLACES = { pale: { x: 2.2, y: -2.4 }, dark: { x: -1.0, y: 4.2 } };
// The nine ways, in degrees of the state (0 right, 90 down the screen): the eight, and one aslant between up and up-right.
const WAYS = { E: 0, SE: 45, S: 90, SW: 135, W: 180, NW: 225, N: 270, NE: 315, NNE: 292.5 };
const SHAPES = ['blade', 'bow', 'studs'];
const LOOKS = ['none'];
for (const orbit of ['feet', 'clear']) for (const tone of ['steel', 'shadow']) for (const look of SHAPES) LOOKS.push(`${look}${orbit === 'clear' ? '.clear' : ''}${tone === 'shadow' ? '.shadow' : ''}`);
/** The page's word of a look's name. */
const wordOf = (name) => ({ look: name.split('.')[0], orbit: name.includes('.clear') ? 'clear' : 'feet', tone: name.includes('.shadow') ? 'shadow' : 'steel' });
const SHADOW_WAYS = ['E', 'S', 'W', 'NNE'];
const PACK_WAYS = ['NNE', 'S', 'SW'];
// The share of health the bar under the mount shows.
const BAR = 0.7;
// A part's reach about his shown feet, in L: left, right, up, down.
const PART = { alone: [1.5, 1.5, 2.3, 1.3], pack: [3.6, 3.6, 3.5, 3.4], sweep: [2.5, 2.5, 2.7, 2.4] };

function shots() {
  const out = [];
  const one = (set, floor, pose, look, way, more, ask, part) => out.push({ set, floor, pose, look, way, more, part, ask: { land: LAND, lay: 'aid', place: PLACES[floor], ...ask } });
  for (const floor of Object.keys(PLACES)) {
    for (const pose of ['still', 'gallop']) {
      for (const look of LOOKS) {
        for (const way of Object.keys(WAYS)) {
          const aid = { way: WAYS[way], gallop: pose === 'gallop', ...wordOf(look) };
          const shadow = look.includes('.shadow');
          // The shadow tone at four ways alone and at two in the pack; the pack at three ways; the ground once (it holds no pose).
          if (sets.includes('alone') && (!shadow || SHADOW_WAYS.includes(way))) one('alone', floor, pose, look, way, '', { pack: 'none', marks: 'none', aid: { ...aid, bar: BAR } }, PART.alone);
          if (sets.includes('ground') && !shadow && (pose === 'still' || look === 'none')) one('ground', floor, pose, look, way, '', { pack: 'none', marks: 'none', aid: { ...aid, knight: false } }, PART.alone);
          if (sets.includes('pack') && PACK_WAYS.includes(way) && (!shadow || way !== 'SW')) one('pack', floor, pose, look, way, '', { pack: 'free', marks: 'tell', aid: { ...aid, bar: BAR } }, PART.pack);
          if (sets.includes('sweep') && pose === 'still' && !shadow) one('sweep', floor, pose, look, way, '', { pack: 'none', marks: 'none', aid: { ...aid, bar: BAR, sweep: 3 } }, PART.sweep);
          if (sets.includes('bare') && pose === 'still' && look !== 'none' && !shadow && (way === 'S' || way === 'SE')) one('bare', floor, pose, look, way, '', { pack: 'none', marks: 'none', aid }, PART.alone);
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
      const file = `${OUT}/${name}-${s.set}-${s.floor}-${s.pose}-${s.look}-${s.way}${s.more}.png`;
      writeFileSync(at(file), bytes);
      // What the page laid in this one picture: the aid once where a look is asked, the bar once where one is.
      const aids = after.aids - before.aids;
      const bars = after.bars - before.bars;
      if (aids !== 1) throw new Error(`${file}: the page laid the aid's row ${aids} times`);
      if ((s.ask.aid.bar === undefined || s.ask.aid.knight === false ? 0 : 1) !== bars) throw new Error(`${file}: the page laid ${bars} bars`);
      // The aid is laid at his shown feet: the knight's own item stood there in this picture.
      const k = after.knightAt;
      const feetL = { x: (feet.x - width / 2) / px, y: (feet.y - height / 2) / px };
      facts.push({
        file, window: name, width, height, pxPerL: px, set: s.set, floor: s.floor, pose: s.pose, look: s.look, way: s.way, deg: WAYS[s.way],
        part: { x, y, w, h }, feet: { x: feet.x - x, y: feet.y - y }, feetL, knightAt: k, reach: after.reach, knight: s.ask.aid.knight !== false, enemies: loaded.enemies, hazards: loaded.hazards,
        mark: s.ask.marks === 'none' ? null : { x: loaded.packs[2].x - x, y: loaded.packs[2].y - y }, bar: s.ask.aid.bar ?? null, sweep: s.ask.aid.sweep ?? 0,
        sha: createHash('sha256').update(bytes).digest('hex').slice(0, 16),
      });
      if (!proved) {
        // The part against the whole picture, once a window: the same state, the same px.
        const whole = pngBytes(await page.evaluate(() => window.packDev.png()));
        writeFileSync(at(`${OUT}/whole-${name}.png`), whole);
        writeFileSync(at(`${OUT}/part-${name}.png`), bytes);
        facts.push({ file: `${OUT}/whole-${name}.png`, window: name, width, height, wholeOf: file, part: { x, y, w, h } });
        proved = true;
      }
    }
    // One whole window of the pack, for the sheet's sight of the whole field.
    if (sets.includes('pack')) {
      for (const look of LOOKS.filter((n) => !n.includes('.shadow'))) {
        const ask = { land: LAND, lay: 'aid', place: PLACES.pale, pack: 'free', marks: 'tell', aid: { way: WAYS.NNE, gallop: true, ...wordOf(look), bar: BAR } };
        const loaded = await page.evaluate((q) => window.packDev.load(q), ask);
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/field-${name}-${look}.png`;
        writeFileSync(at(file), bytes);
        facts.push({ file, window: name, width, height, pxPerL: loaded.pxPerL, field: true, look, way: 'NNE', feet: loaded.packs[0], enemies: loaded.enemies, hazards: loaded.hazards });
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`aid still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`aid still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`aid still: errors of the page: ${errors.join(' | ')}`); }
    console.log(`aid still: ${name} ${width}x${height}: ${facts.filter((f) => f.window === name).length} stills`);
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, bar: BAR, ways: WAYS, places: PLACES, stills: facts }, null, 1));
  console.log(`aid still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`aid still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
