// The stills of a mark whose paint stops at a wall, from the marks' dev page of the cut (dev/cut.html;
// MARKS 22):
//   node src/world/marks/dev/cut-still.mjs --rows <name>=<how>,... [--windows wide,phoneUpright] [--out <dir>]
// A row is a name and how its state is made:
//   <name>=wall:<tell|live>          the page's own map wall with three marks at it (dev/cut-state.ts)
//   <name>=clipped:<tell|live>       that wall with one disc that carries the walls' clip
//   <name>=own:<file.json>           a state the rules wrote (dev/cut-ticks.mjs --dump), its own view
//   <name>=ring:<file.json>          a state the rules wrote, the window's view laid about its ring's middle
//   <name>=at:<file.json>            a state the rules wrote, the window's view laid about the file's place `at`
// A file may hold `{window}` in its name: the window's name in the words of the rides' files (wide,
// phone-upright), so that a ride of that window gives the state of that window's still.
// For each row and window the same moment three times: <name>-<window>-whole.png (as the game draws it
// today), -cut.png (each mark handed `paintCut` by the page's stand-in, dev/cut-of.ts) and -bare.png (no
// mark). The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/cut/stills/ (git ignores it), with FACTS.json beside them: of each still
// its size, how many items the page handed the word, and the ring wall's face and the walls' bodies in px of
// the page as the STATE holds them, for dev/cut-sheet.py to hold the drawn cut against.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`cut still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
if (typeof a.rows !== 'string') { console.error('cut still: --rows <name>=<how>,... is needed'); process.exit(1); }
const rows = a.rows.split(',').map((word) => {
  const [name, how] = word.split('=');
  const [kind, rest] = (how ?? '').split(/:(.*)/s);
  if (!name || !['wall', 'clipped', 'own', 'ring', 'at'].includes(kind) || !rest) { console.error(`cut still: "${word}" is no row: <name>=wall:<tell|live>, <name>=clipped:<tell|live>, <name>=own:<file>, <name>=ring:<file> or <name>=at:<file>`); process.exit(1); }
  return { name, kind, rest };
});
/** A window's name in the words of the rides' files. */
const rideName = (name) => name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/cut/stills';
const PAGE = '/src/world/marks/dev/cut.html';
const SHOWS = ['whole', 'cut', 'bare'];

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/marks/dev/cut.html'] },
  cacheDir: at('out/work/marks/.vite-cut'),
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
    await page.waitForFunction(() => Boolean(window.cutDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the cut page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate(() => ({ shared: window.cutDev.shared, land: window.cutDev.land, faults: window.cutDev.faults() }));
    if (!world.shared || !world.land) throw new Error(`the packs do not stand (shared ${world.shared}, la1 ${world.land}): ${world.faults.join(' | ')}`);
    for (const row of rows) {
      let asked;
      let from = null;
      if (row.kind === 'wall' || row.kind === 'clipped') asked = { lay: 'wall', marks: row.rest, clipped: row.kind === 'clipped' };
      else {
        from = row.rest.replace('{window}', rideName(name));
        const read = JSON.parse(readFileSync(at(from), 'utf8'));
        asked = { lay: 'given', state: read.state, view: row.kind, ...(row.kind === 'at' ? { at: read.at } : {}) };
      }
      for (const show of SHOWS) {
        const loaded = await page.evaluate(([q, s]) => window.cutDev.load(q, s), [asked, show]);
        const bytes = pngBytes(await page.evaluate(() => window.cutDev.png()));
        const handed = await page.evaluate(() => window.cutDev.handed());
        // Said, not trusted: the still of the cut hands the word, the two others hand none.
        if (show === 'cut' ? handed.items === 0 : handed.items !== 0) { failed = true; console.error(`cut still: ${row.name} ${name} ${show}: ${handed.items} items were handed the word`); }
        const file = `${OUT}/${row.name}-${name}-${show}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        facts.push({ file, row: row.name, how: row.kind, from, window: name, width, height, show, handed, ...loaded, bytes: bytes.length, sha256: sha });
        console.log(`cut still: ${file} ${width}x${height}, ${loaded.hazards.length} hazards (${loaded.hazards.map((h) => `${h.attack} ${h.phase}`).join(', ')}), ${loaded.enemies} bodies; handed the word: ${handed.items} items, ${handed.rings} rings, ${handed.boxes} boxes, ${handed.wedges} wedges; ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    if (outside.length) { failed = true; console.error(`cut still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`cut still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`cut still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`cut still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
