// The stills of the entry marks of a boss's call, from the marks' dev page of a pack (dev/pack.html, the lay
// `entry`: dev/entry-lay.ts and dev/entry-hand.ts; the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3):
//   node src/world/marks/dev/entry-still.mjs --lands LA1 --windows wide,phoneUpright
// For each land and window the same ring at the same place, the window on the ring's middle, as
// <land>-<window>-<shot>.png. Of the Call to Arms (arms-) and of the Rookery Call (rook-), half the tell run:
//   today    no mark is handed: the call as the game draws it today
//   bare     the same with no mark in the role's bag: the sheet's proof of what the game draws of them
//   nobody   today without the boss's STAND-IN: the sheet reads the stand-in from the picture
// and by hand (dev/entry-hand.ts; three whole arcs: the arrival notch of sheets 7 and 9 is taken out, the
// lead's ruling of Dec 5, 2026, 8:19 AM MT; the shots that laid it stood last in 3df22434):
//   plain    on the rules' point on the wall, the angle nought: as the game lays a giant's today
//   inward   the ring named: drawn inward of the rules' point and turned in, today's line (the ruling's (a):
//            what the game lays once the scene names the ring)
//   broad    the same with the BROAD line, kept in the code and OFF (ENTRY_BROAD.inGame): what the one flag shows
//   near near-broad near-today
//            as `inward`, as `broad` and with none handed, the window on the rider and not on the ring's
//            middle: the game's camera follows the knight
//   live-inward live-broad live-today
//            the strike's first tick, a body of the pack on each rules' point (the helpers as they step in)
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/entry/ (git ignores it), with FACTS.json beside them: for each still the
// window, the pixels to one L, the places on the screen of the ring's middle, the rider and each mark, and
// how many marks the page handed, for a sheet, which reads everything it says of the marks from the stills (the
// makers of sheets 7 and 9, dev/entry-sheet.py and dev/entry2-sheet.py, went with the notch: they stand in
// the trees of 7c3548c3 and 0941037c).
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`entry still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA1'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/entry';
// `--point-one`: the page at one pixel a point in every window, as it stood before MARKS 132 (pack.ts, `?point=one`), for a proof alone.
const PAGE = '/src/world/marks/dev/pack.html' + (a['point-one'] === true || a['point-one'] === 'true' ? '?point=one' : '');
// The shots: the asking of the page for each.
const SHOTS = [];
for (const [call, short] of [['arms', 'arms'], ['rookery', 'rook']]) {
  const base = { call, marks: 'tell', pack: 'none', share: 0.5 };
  SHOTS.push([`${short}-today`, { ...base }]);
  SHOTS.push([`${short}-bare`, { ...base, word: false }]);
  SHOTS.push([`${short}-nobody`, { ...base, nobody: true }]);
  for (const how of ['plain', 'inward', 'broad']) SHOTS.push([`${short}-${how}`, { ...base, how }]);
  SHOTS.push([`${short}-near`, { ...base, how: 'inward', near: true }]);
  SHOTS.push([`${short}-near-broad`, { ...base, how: 'broad', near: true }]);
  SHOTS.push([`${short}-near-today`, { ...base, near: true }]);
  SHOTS.push([`${short}-live-inward`, { call, marks: 'live', pack: 'free', share: 1, how: 'inward' }]);
  SHOTS.push([`${short}-live-broad`, { call, marks: 'live', pack: 'free', share: 1, how: 'broad' }]);
  SHOTS.push([`${short}-live-today`, { call, marks: 'live', pack: 'free', share: 1 }]);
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
    for (const land of lands) {
      for (const [shot, ask] of SHOTS) {
        const before = await page.evaluate(() => window.packDev.entriesHanded());
        const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'entry', ...ask });
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/${land}-${name}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        const handed = (await page.evaluate(() => window.packDev.entriesHanded())) - before;
        const marks = loaded.packs.slice(2);
        // The page hands the marks at each picture it draws: none where none is asked, and whole sets where they are.
        if (ask.how ? handed === 0 || handed % marks.length !== 0 : handed !== 0) throw new Error(`${shot}: the page handed ${handed} entry marks of ${marks.length}`);
        facts.push({ file, land, window: name, width, height, shot, call: ask.call, how: ask.how ?? null, live: ask.marks === 'live', kept: ask.word !== false, body: ask.nobody !== true, helpers: ask.pack !== 'none', enemies: loaded.enemies, hazards: loaded.hazards, pxPerL: loaded.pxPerL, middle: loaded.packs[0], rider: loaded.packs[1], marks, handed, bytes: bytes.length, sha256: sha });
        console.log(`entry still: ${file} ${width}x${height}, ${loaded.enemies} bodies, ${loaded.hazards} hazards, ${marks.length} marks (${handed} handed), ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`entry still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`entry still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`entry still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`entry still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`entry still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
