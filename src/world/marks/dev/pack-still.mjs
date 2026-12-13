// The stills of a pack under ice, from the marks' dev page (dev/pack.html; BUILD-56 point 2):
//   node src/world/marks/dev/pack-still.mjs --lands LA5,LA2 --windows wide
// For each land and window, and for the marks in their tell and in their strike, the same moment six times:
//   <land>-<window>-<marks>-<pack>.png   marks: tell | live | none     pack: free | held | none
// so that a sheet can say of every pixel what the mark alone changes (marks against none), under no body,
// under the free pack and under the held one. `--lands all` takes every land of the data (to find the
// palest and the darkest floor as drawn). `--floors` writes only the bare floor of each land.
// `--lay dense` asks the page for its other layout, into out/work/marks/pack-dense/ (dev/dense-sheet.py reads it).
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/pack/ (git ignores it), with FACTS.json beside them.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const STILL_KIND = 'png';
const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`pack still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
// `--lay dense`: the densest pack the cap allows over the land's smallest mark (BUILD-57, 7 (a)); the cap is
// the window's, by the name of its setting (a phone's, an iPad's or a computer's window, by the window's name).
// `--lay bar`: the ring alone with an elite body under its line and plain bodies along it (pack-places.ts, BAR):
// the still where the line crosses a health mark.
// `--lay holed`: the ring alone with a strip cut out of it, bodies on its outer line and on the strip's sides
// (pack-places.ts, HOLED): the sheet of the line on a holed mark (addendum 029 rule 7).
// `--lay cleave`: a larger cone alone, the Ironclad Captain's Heavy Cleave by the data's numbers, where the dense
// cone stands and no body (pack-state.ts, `cleave`): the keeper's row O2649, cell 1. Ask it with `--lands LA1`.
// `--lay quake`: the Briar Boggart's Quake with the strip behind its stone, the rules' own hazard as kept in
// dev/quake-strip.json, the rider in the strip's middle, no body (pack-state.ts, `quake`): the keeper's rows
// O2625 and O2626. Ask it with `--lands LA7`.
// `--lay slabs`: the Dawn Archon's slabs of the Marble Sentence and no body, two boards of four (dev/slabs.ts;
// the mapper's row O1313): the still of a square-ended lane as the scene lists a slab.
// `--lay every`: the cap of bodies and a mark of every one, each its maker's (pack-state.ts): the load the
// line's cost is bounded by (dev/line-cost.mjs), no state of play.
const LAY = a.lay === 'every' ? 'every' : a.lay === 'dense' ? 'dense' : a.lay === 'cleave' ? 'cleave' : a.lay === 'thin' ? 'thin' : a.lay === 'bar' ? 'bar' : a.lay === 'holed' ? 'holed' : a.lay === 'quake' ? 'quake' : a.lay === 'slabs' ? 'slabs' : 'pair';
// `--lines pale,whole` (the cure's sheet: dev/rim-over.ts): after the stills as built, the same moments with
// each danger mark's rim laid again over the bodies, as <land>-<window>-<marks>-<pack>-rim-<line>.png. Only
// the stills with both marks and bodies are made so: the line is the mark's, and it lies over bodies.
// A line is laid less its mark's maker (the lead's ruling of Dec 4, 2026, 4:34 PM MT; dev/rim-over.ts). A
// name with a word after a dash asks it otherwise, for a sheet's proof: `pale-nomaker` the line as if
// nobody made the mark, `pale-box` the maker's box laid flat in the line's place, `pale-bare` the picture
// bare of the maker's pictures.
const LINES = typeof a.lines === 'string' ? a.lines.split(',') : [];
const capOf = (name) => (/phone/i.test(name) ? 'cap_phone' : /ipad|tablet/i.test(name) ? 'cap_ipad' : 'cap_computer');
const OUT = typeof a.out === 'string' ? a.out : LAY === 'every' ? 'out/work/marks/pack-every' : LAY === 'dense' ? 'out/work/marks/pack-dense' : LAY === 'cleave' ? 'out/work/marks/pack-cleave' : LAY === 'thin' ? 'out/work/marks/pack-thin' : LAY === 'bar' ? 'out/work/marks/pack-bar' : LAY === 'holed' ? 'out/work/marks/pack-holed' : LAY === 'quake' ? 'out/work/marks/pack-quake' : LAY === 'slabs' ? 'out/work/marks/pack-slabs' : 'out/work/marks/pack';
// `--point-one`: the page at one pixel a point in every window, as it stood before MARKS 132 (pack.ts,
// `?point=one`), for a proof of what that did to an older sheet; left out, the game's point of the window.
const PAGE = '/src/world/marks/dev/pack.html' + (a['point-one'] === true || a['point-one'] === 'true' ? '?point=one' : '');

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
    const lands = a.lands === 'all' ? await page.evaluate(() => window.packDev.lands()) : typeof a.lands === 'string' ? a.lands.split(',') : ['LA1'];
    const shots = a.floors ? [['none', 'none']] : [['tell', 'none'], ['tell', 'free'], ['tell', 'held'], ['live', 'none'], ['live', 'free'], ['live', 'held'], ['none', 'none'], ['none', 'free'], ['none', 'held']];
    const lined = a.floors ? [] : LINES.flatMap((line) => shots.filter(([marks, pack]) => marks !== 'none' && pack !== 'none').map(([marks, pack]) => [marks, pack, line]));
    for (const land of lands) {
      for (const [marks, pack, line] of [...shots, ...lined]) {
        const before = await page.evaluate(() => window.packDev.rimsLaid());
        const [lineName, lineShow] = line ? line.split('-') : [null, undefined];
        const how = lineShow === 'nomaker' ? { maker: false } : lineShow ? { show: lineShow } : {};
        const loaded = await page.evaluate(([q, l, h]) => window.packDev.load(q, l, h), [{ land, pack, marks, lay: LAY, cap: capOf(name) }, lineName, how]);
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const rims = await page.evaluate(() => window.packDev.rimsLaid()) - before;
        // A still that asks the line holds one rim a mark, and a still as built holds none: said, not trusted.
        // A line cut by its maker may be none at all (a mark whole inside its maker's box): then one rim a mark at the most.
        const cut = line && !lineShow && loaded.makers > 0;
        const want = !line || lineShow === 'box' || lineShow === 'bare' ? 0 : loaded.hazards;
        if (cut ? rims > want || rims < want - loaded.makers : rims !== want) { failed = true; console.error(`pack still: ${land} ${name} ${marks} ${pack} ${line ?? 'as built'}: ${rims} rims were laid over the bodies for ${loaded.hazards} marks`); }
        const file = `${OUT}/${land}-${name}-${marks}-${pack}${line ? `-rim-${line}` : ''}.${STILL_KIND}`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        facts.push({ file, land, window: name, width, height, marks, pack, line: line ?? null, rims, lay: LAY, cap: capOf(name), enemies: loaded.enemies, hazards: loaded.hazards, makers: loaded.makers, pxPerL: loaded.pxPerL, pxPerPt: loaded.pxPerPt, packs: loaded.packs, bytes: bytes.length, sha256: sha });
        console.log(`pack still: ${file} ${width}x${height}, ${loaded.enemies} bodies, ${loaded.hazards} hazards, ${rims} rims over the bodies, ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    if (outside.length) { failed = true; console.error(`pack still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`pack still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS${a.floors ? '-floors' : ''}.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`pack still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`pack still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
