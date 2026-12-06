// The stills of THE BUILT FACING BLADE, from the marks' dev page of a pack (dev/pack.html, the lay `aid` with
// `built`: dev/aid-lay.ts, dev/blade-seen.ts; the lead's row of Dec 5, 2026, 10:01 PM MT: "A sheet of the
// BUILT mark in the game (not by hand): the four windows at 100 percent, riding right, up, up-left and at a
// halt, on the palest and the darkest floor, in a pack and on a danger mark, at the closer view (0.75) and
// at 1.00"):
//   node src/world/marks/dev/blade-still.mjs --windows wide,ipad,phoneUpright,phoneSideways [--hand] [--out DIR]
// WHAT IS THE GAME'S AND WHAT IS THE PAGE'S: the STATE is laid by the page (the knight's place, his way as the
// rules tell it in rider.dir, the pack, the danger mark, the view's zoom); the PICTURE is the scene's own
// (its listing, its switch FACING_MARK, its item of the kind warning with the look facing) and the blade is
// laid by the marks' own painter as the game registers it (../facing.ts). Nothing is laid by hand.
// --hand is the tool's own trial on a tree whose scene lists no such item yet: the blade of the aid's sheets
// by hand (dev/aid-hand.ts, look A, clear, the dark tone); its stills go to no sheet that is mailed.
// Every still is a PART of the window about the knight's shown feet (packDev.pngPart: copied off the drawn
// picture), named <window>-<zoom>-<floor>-<ground>-<way>-<on|off>.png: `on` the game as built, `off` the
// same state with the blade's row out of the register, which the sheet reads the paint against.
//   zoom     100: today's view; 075: the closer view (kit/addenda/031: three quarters of its width and height)
//   floor    pale, dark: the palest and the darkest piece of land 1's floor
//   ground   pack: about sixty bodies about him; mark: a Heavy circle in its tell under him; alone: nothing about him
//   way      E riding right, N riding up, NW riding up-left; halt: standing, after riding down-left (the way kept)
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/. The PNGs go
// to out/work/marks/blade/ (git ignores it) with FACTS.json, for the sheet (dev/blade-sheet.py), which reads
// what it says of the blade from the stills.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`blade still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const HAND = Boolean(a.hand);
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/blade';
const PAGE = '/src/world/marks/dev/pack.html';
const LAND = 'LA1';
// The sheet's own, no number of the game (dev/aid-still.mjs, PLACES).
const PLACES = { pale: { x: 2.2, y: -2.4 }, dark: { x: -1.0, y: 4.2 } };
const ZOOMS = { '100': 1, '075': 0.75 };
// The ways, in degrees of the state (0 right, 90 down the screen), and whether he rides.
const WAYS = { E: { deg: 0, gallop: true }, N: { deg: 270, gallop: true }, NW: { deg: 225, gallop: true }, halt: { deg: 135, gallop: false } };
// A part's reach about his shown feet, in L: left, right, up, down. As high as the way's blade asks.
const PART = { E: [1.3, 1.3, 1.75, 0.7], N: [1.3, 1.3, 2.25, 0.7], NW: [1.3, 1.3, 1.75, 0.7], halt: [1.3, 1.3, 1.75, 1.1] };
const GROUNDS = { pack: { pack: 'free', marks: 'none' }, mark: { pack: 'none', marks: 'tell' }, alone: { pack: 'none', marks: 'none' } };
// What is asked: --grounds, --ways, --zooms, each a list by commas (the row's sheet where none is said: in a
// pack and on a danger mark, the four ways, both views; the stills owed on a trial's head: --grounds
// alone,pack --ways halt,E --zooms 075, the lead's mail of Dec 5, 2026, 10:44 PM MT).
const pick = (said, all, by) => {
  const list = typeof said === 'string' ? said.split(',') : by;
  for (const k of list) if (!(k in all)) { console.error(`blade still: there is no "${k}" among ${Object.keys(all).join(', ')}`); process.exit(1); }
  return list;
};
const ASK_GROUNDS = pick(a.grounds, GROUNDS, ['pack', 'mark']);
const ASK_WAYS = pick(a.ways, WAYS, Object.keys(WAYS));
// --soft 2,4: beside each still with the mark, the same state with the blade laid BY HAND with its sides in
// that many tones (dev/blade-soft.ts, the soft edge's trial; named ...-soft<n>.png; for dev/blade-edge-sheet.py
// alone: the sheets of the built mark read none of them).
const SOFT = (typeof a.soft === 'string' ? a.soft.split(',') : typeof a.soft === 'number' ? [String(a.soft)] : []).map(Number);
for (const n of SOFT) if (!Number.isInteger(n) || n < 2) { console.error(`blade still: --soft asks whole numbers from 2, not "${n}"`); process.exit(1); }
const ASK_ZOOMS = pick(typeof a.zooms === 'number' ? String(a.zooms).padStart(3, '0') : a.zooms, ZOOMS, Object.keys(ZOOMS));

function shots() {
  const out = [];
  for (const zoom of ASK_ZOOMS) for (const floor of Object.keys(PLACES)) for (const ground of ASK_GROUNDS) for (const way of ASK_WAYS) for (const on of [true, false]) {
    const aid = HAND
      ? { way: WAYS[way].deg, gallop: WAYS[way].gallop, look: on ? 'blade' : 'none', orbit: 'clear', tone: 'shadow', on: true, zoom: ZOOMS[zoom] }
      : { way: WAYS[way].deg, gallop: WAYS[way].gallop, look: 'none', built: true, blade: on, on: true, zoom: ZOOMS[zoom] };
    out.push({ zoom, floor, ground, way, on, soft: 1, part: PART[way], ask: { land: LAND, lay: 'aid', place: PLACES[floor], ...GROUNDS[ground], aid } });
    if (on && !HAND) for (const n of SOFT) out.push({ zoom, floor, ground, way, on, soft: n, part: PART[way], ask: { land: LAND, lay: 'aid', place: PLACES[floor], ...GROUNDS[ground], aid: { ...aid, soft: n } } });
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
    const proved = new Set();
    for (const s of shots()) {
      const before = await page.evaluate(() => ({ seen: window.packDev.bladeSeen().seen, aids: window.packDev.aidFacts().aids }));
      const loaded = await page.evaluate((q) => window.packDev.load(q), s.ask);
      const px = loaded.pxPerL;
      const feet = loaded.packs[0];
      const [l, r, u, d] = s.part;
      const x = Math.max(0, Math.round(feet.x - l * px));
      const y = Math.max(0, Math.round(feet.y - u * px));
      const w = Math.min(width - x, Math.round((l + r) * px));
      const h = Math.min(height - y, Math.round((u + d) * px));
      const bytes = pngBytes(await page.evaluate((q) => window.packDev.pngPart(q.x, q.y, q.w, q.h), { x, y, w, h }));
      const after = await page.evaluate(() => ({ ...window.packDev.bladeSeen(), aids: window.packDev.aidFacts().aids, knightAt: window.packDev.aidFacts().knightAt }));
      const file = `${OUT}/${name}-${s.zoom}-${s.floor}-${s.ground}-${s.way}-${s.soft > 1 ? `soft${s.soft}` : s.on ? 'on' : 'off'}.png`;
      writeFileSync(at(file), bytes);
      const seen = after.seen - before.seen;
      const byHand = after.aids - before.aids;
      // The built mark: the scene handed the marks' painter its item in every picture of the still with the
      // mark and in none of the still without it; nothing was laid by hand. (The page draws a still more
      // than once: the count is of every picture, the last item is the still's.)
      if (!HAND && (s.on ? seen < 1 : seen !== 0)) throw new Error(`${file}: the scene handed the blade's painter ${seen} items${s.on ? ' (the scene lists none: is its switch FACING_MARK on, and does rider.dir stand?)' : ''}`);
      if (!HAND && byHand !== 0) throw new Error(`${file}: the page laid ${byHand} aids by hand`);
      const rad = (WAYS[s.way].deg * Math.PI) / 180;
      if (!HAND && s.on) {
        const off = Math.abs(Math.atan2(Math.sin(after.last.angle - rad), Math.cos(after.last.angle - rad)));
        if (off > 1e-6 || after.last.line) throw new Error(`${file}: the scene's item points ${after.last.angle} and the state's way is ${rad}${after.last.line ? ', listed as a pale line' : ''}`);
      }
      facts.push({
        file, window: name, width, height, pxPerL: px, zoom: s.zoom, floor: s.floor, ground: s.ground, way: s.way, deg: WAYS[s.way].deg, gallop: WAYS[s.way].gallop, on: s.on, soft: s.soft, hand: HAND,
        part: { x, y, w, h }, feet: { x: feet.x - x, y: feet.y - y }, seen, item: s.on && !HAND ? after.last : null, enemies: loaded.enemies, hazards: loaded.hazards,
        sha: createHash('sha256').update(bytes).digest('hex').slice(0, 16),
      });
      if (s.on && s.soft === 1 && !proved.has(s.zoom)) {
        // The part against the whole picture, once a window and zoom: the same state, the same px (the sheet holds them equal).
        const whole = pngBytes(await page.evaluate(() => window.packDev.png()));
        writeFileSync(at(`${OUT}/whole-${name}-${s.zoom}.png`), whole);
        facts.push({ file: `${OUT}/whole-${name}-${s.zoom}.png`, window: name, width, height, wholeOf: file, part: { x, y, w, h } });
        proved.add(s.zoom);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`blade still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`blade still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`blade still: errors of the page: ${errors.join(' | ')}`); }
    console.log(`blade still: ${name} ${width}x${height}: ${facts.filter((f) => f.window === name).length} stills`);
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, hand: HAND, ways: WAYS, places: PLACES, zooms: ZOOMS, stills: facts }, null, 1));
  console.log(`blade still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`blade still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
