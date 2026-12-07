// The stills of the Briar Snag's harmless fade, from the marks' dev page of a pack (dev/pack.html, the lay
// `snag`: dev/snag-lay.ts and dev/snag-hand.ts; the mapper's row O1883; numbers.ts, FADE; the lead's order of
// Dec 5, 2026, 3:56 AM MT: "red first on a dev lay that hands the word by hand, a sheet each ... TO ME
// FIRST"):
//   node src/world/marks/dev/snag-still.mjs --set floor --floors LA1.1 --windows wide
//   node src/world/marks/dev/snag-still.mjs --windows wide,phoneUpright --places <PLACES.json>
// --set floor: for each level and window the bare floor about the rider, as <level>-<window>-floor.png: the
// sheet's tool (dev/snag-sheet.py find) reads the darkest and the palest place of a snag's size from one and
// writes PLACES.json ({ "<name>": { floor, x, y } }, the level's id and the place in L of the world).
// --set sheet (the default): for each place of --places (the window looks at it) and window, the same snag
// as <name>-<window>-<shot>.png:
//   bare          no mark at all (the floor the sheet reads the paint against; the picture after the fade)
//   tell          the snag half its tell in
//   live          the snag in its live time, as the game paints it
//   fade-NN       the snag handed on as on the tick NN of its fade (dev/snag-hand.ts), every tick of it
//   wired-NN      (--wired) the same tick with nothing handed: the scene's own listing (its row O1898) and
//                 the game's own row; wired-after, the first tick it is listed no more; last, the snag's
//                 last live tick
// HAND-SET, every one: no carrier stands, nothing is slowed; the land rule lays such a snag, the page lays
// it by the same fields. The fade's `endAt` and `keptUntil` are handed BY HAND: on main no scene lists a
// patch on after its end. The page is served by the pinned Vite from the source, with no build: nothing
// here is in dist/. The PNGs go to out/work/marks/snag/ (git ignores it), with FACTS.json beside them: for
// each still the window, the pixels to one L, the place of the snag on the screen, the card's radius and
// ticks, how many patches the page laid in a fade and the key the painter wore.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`snag still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const floorOf = (id, name = id, place = null) => {
  const m = /^(LA\d+)\.(\d+)$/.exec(id);
  if (!m) { console.error(`snag still: "${id}" is no level id (as in LA1.1)`); process.exit(1); }
  return { id: name, floor: id, land: m[1], level: Number(m[2]), place };
};
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/snag';
const PAGE = '/src/world/marks/dev/pack.html';
const SET = typeof a.set === 'string' ? a.set : 'sheet';
if (!['sheet', 'floor'].includes(SET)) { console.error(`snag still: there is no set "${SET}": sheet, floor`); process.exit(1); }
if (SET === 'sheet' && typeof a.places !== 'string') { console.error('snag still: the set sheet asks --places <PLACES.json>'); process.exit(1); }
const floors = SET === 'floor'
  ? (typeof a.floors === 'string' ? a.floors.split(',') : ['LA1.1']).map((id) => floorOf(id))
  : Object.entries(JSON.parse(readFileSync(at(a.places), 'utf8'))).map(([name, p]) => floorOf(p.floor, name, { x: p.x, y: p.y }));
const nn = (n) => String(n).padStart(2, '0');
// `--ticks 0,6,12`: the ticks of the fade to shoot (left out: every tick of it).
const TICKS = typeof a.ticks === 'string' || typeof a.ticks === 'number' ? String(a.ticks).split(',').map((t) => Number(t)) : null;
if (TICKS && TICKS.some((t) => !Number.isInteger(t) || t < 0)) { console.error(`snag still: --ticks asks whole ticks from 0 on, with commas between: "${a.ticks}"`); process.exit(1); }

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
    const card = await page.evaluate(() => window.packDev.snagCard());
    const shoot = async (floor, shot, ask) => {
      const before = await page.evaluate(() => window.packDev.fadesHanded());
      const place = floor.place;
      const asked = { land: floor.land, level: floor.level, lay: 'snag', pack: 'none', marks: 'live', ...(place ? { place } : {}), ...ask };
      const loaded = await page.evaluate((q) => window.packDev.load(q), asked);
      const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
      const file = `${OUT}/${floor.id}-${name}-${shot}.png`;
      writeFileSync(at(file), bytes);
      const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
      const handed = (await page.evaluate(() => window.packDev.fadesHanded())) - before;
      const key = await page.evaluate(() => window.packDev.fadeKeyLaid());
      // The page hands a patch on in its fade where a tick of the fade is asked and a snag stands, and never else.
      const wanted = asked.fade !== undefined && asked.wired !== true && loaded.hazards > 0;
      if (wanted ? handed === 0 : handed !== 0) throw new Error(`${file}: the page handed ${handed} patches on in a fade`);
      if (wanted && key < 0) throw new Error(`${file}: the painter wore no key on the tick ${asked.fade} of the fade`);
      facts.push({ file, name: floor.id, floor: floor.floor, window: name, width, height, shot, fade: ask.fade ?? null, key: wanted ? key : null, hazards: loaded.hazards, handed, pxPerL: loaded.pxPerL, at: loaded.packs[0], place: place ?? null, card, sha256: sha });
      console.log(`snag still: ${file} ${width}x${height}, ${loaded.hazards} hazards, ${handed} in a fade${wanted ? ` (key ${key + 1})` : ''}, ${bytes.length} bytes, sha256 ${sha}`);
    };
    for (const floor of floors) {
      if (SET === 'floor') { await shoot(floor, 'floor', { marks: 'none' }); continue; }
      await shoot(floor, 'bare', { marks: 'none' });
      await shoot(floor, 'tell', { marks: 'tell', step: Math.floor(card.tell / 2) });
      await shoot(floor, 'live', { step: Math.floor(card.live / 2) });
      for (let t = 0; t < card.fade; t++) if (!TICKS || TICKS.includes(t)) await shoot(floor, `fade-${nn(t)}`, { step: card.live - 1, fade: t });
      // `--wired`: the same ticks with NOTHING handed: the page takes the snag off as the rules do and the
      // scene lists its fade (dev/pack.ts); and the first tick after the fade, the floor alone.
      if (a.wired) {
        for (let t = 0; t < card.fade; t++) if (!TICKS || TICKS.includes(t)) await shoot(floor, `wired-${nn(t)}`, { step: card.live - 1, fade: t, wired: true });
        await shoot(floor, 'wired-after', { step: card.live - 1, fade: card.fade, wired: true });
        await shoot(floor, 'last', { step: card.live - 1 });
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`snag still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`snag still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`snag still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/${SET === 'floor' ? 'FLOORS' : 'FACTS'}.json`), JSON.stringify({ browser: version, drawing, set: SET, stills: facts }, null, 1) + '\n');
  console.log(`snag still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`snag still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
