// The stills of the two signs of The Toll Returns, from the marks' dev page of a pack (dev/pack.html, the lay
// `toll`: dev/toll-lay.ts and dev/toll-hand.ts; the lead's order of Dec 9, 2026, 11:53 PM MT: "A sheet at
// true size, computer and upright phone, palest and darkest floor"):
//   node src/world/marks/dev/toll-still.mjs --windows wide,phoneUpright --places <PLACES.json> [--out <dir>] [--set sheet|clip|floor] [--only <shot,shot>]
// PLACES.json: { "<name>": { "floor": "LA1.1", "x": <L>, "y": <L> }, ... }: the drain seal on the ground of
// that level's floor. For each place and window the Drowned Baron's B5, its one hazard as the rules lay it,
// the rider in the dry notch, as <name>-<window>-<shot>.png:
//   floor              no mark at all
//   today-<beat>-NN    the beat NN hundredths run, as the game draws the mark today (no card on its row)
//   <beat>-NN          the same tick, the row handed with the card: tell, wake, drop, surge
//   reduce-tell-NN     the tell handed with Reduce Motion's bit (20, 60, 95: one inside each of the data's three steps)
// With --set clip no still is kept: for each place and window one film, <name>-<window>-B5.mp4, at the
// rules' own rate, a picture a tick: the floor, the tell from its first tick to its last, the strike from
// its first tick to its last, the floor; and <name>-<window>-B5-today.mp4, the same with no card handed.
// With --set floor the bare floor alone (for the search of the palest and the darkest place).
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/toll/ (git ignores it), with FACTS.json beside them, for the sheet.
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`toll still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
if (typeof a.places !== 'string') { console.error('toll still: asks --places <PLACES.json>'); process.exit(1); }
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/toll';
const PAGE = '/src/world/marks/dev/pack.html';
const SET = typeof a.set === 'string' ? a.set : 'sheet';
if (!['sheet', 'clip', 'floor'].includes(SET)) { console.error(`toll still: there is no set "${SET}": sheet, clip, floor`); process.exit(1); }
const floors = Object.entries(JSON.parse(readFileSync(at(a.places), 'utf8'))).map(([name, p]) => {
  const m = /^(LA\d+)\.(\d+)$/.exec(p.floor);
  if (!m) { console.error(`toll still: "${p.floor}" is no level id (as in LA1.1)`); process.exit(1); }
  return { id: name, floor: p.floor, land: m[1], level: Number(m[2]), place: { x: p.x, y: p.y } };
});
const nn = (pc) => String(pc).padStart(2, '0');
// The films' pictures of the floor alone, before the tell and after the strike.
const BEFORE = 24;
const AFTER = 30;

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
    const said = await page.evaluate(() => window.packDev.tollCard());
    // The last tick of the tell, and the middle tick of each beat of the strike, as shares.
    const last = Math.floor(((said.tell - 1) / said.tell) * 100);
    const SHOTS = [['floor', { marks: 'none' }]];
    if (SET === 'sheet') {
      for (const pc of [0, 25, 50, 75, last]) SHOTS.push([`tell-${nn(pc)}`, { beat: 'tell', share: pc === last ? (said.tell - 1) / said.tell : pc / 100 }]);
      for (const beat of ['wake', 'drop', 'surge']) for (const pc of beat === 'drop' ? [50] : [0, 50, 99]) SHOTS.push([`${beat}-${nn(pc)}`, { beat, share: pc / 100 }]);
      for (const [beat, pc] of [['tell', 50], ['wake', 50], ['drop', 50], ['surge', 50]]) SHOTS.push([`today-${beat}-${nn(pc)}`, { beat, share: pc / 100, word: false }]);
      for (const pc of [20, 60, 95]) SHOTS.push([`reduce-tell-${nn(pc)}`, { beat: 'tell', share: pc / 100, reduce: true }]);
    }
    // --only <shot,shot>: those shots alone.
    const only = typeof a.only === 'string' ? a.only.split(',') : null;
    if (only) for (let k = SHOTS.length - 1; k >= 0; k--) if (!only.includes(SHOTS[k][0])) SHOTS.splice(k, 1);
    for (const floor of floors) {
      const ask = (q) => ({ land: floor.land, level: floor.level, lay: 'toll', pack: 'none', still: true, place: floor.place, ...q });
      if (SET === 'clip') {
        const asks = [];
        for (let k = 0; k < BEFORE; k++) asks.push({ marks: 'none' });
        for (let k = 0; k < said.tell; k++) asks.push({ beat: 'tell', share: k / said.tell });
        for (let k = 0; k < said.outEnd; k++) asks.push({ beat: 'wake', share: k / said.outEnd });
        for (let k = 0; k < said.backAt - said.outEnd; k++) asks.push({ beat: 'drop', share: k / (said.backAt - said.outEnd) });
        for (let k = 0; k < said.strike - said.backAt; k++) asks.push({ beat: 'surge', share: k / (said.strike - said.backAt) });
        for (let k = 0; k < AFTER; k++) asks.push({ marks: 'none' });
        for (const [tag, more] of [['B5', {}], ['B5-today', { word: false }]]) {
          const file = `${OUT}/${floor.id}-${name}-${tag}.mp4`;
          const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(said.hz), '-c:v', 'png', '-i', '-', '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(a.crf ?? 20), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', at(file)], { stdio: ['pipe', 'inherit', 'inherit'] });
          const done = new Promise((res, rej) => { ff.on('error', rej); ff.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg ended with ${code}`)))); });
          for (const q of asks) {
            await page.evaluate((x) => window.packDev.load(x), ask({ ...q, ...more }));
            const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
            if (!ff.stdin.write(bytes)) await new Promise((res) => ff.stdin.once('drain', res));
          }
          ff.stdin.end();
          await done;
          const size = statSync(at(file)).size;
          facts.push({ file, name: floor.id, floor: floor.floor, window: name, width, height, card: said, before: BEFORE, after: AFTER, pictures: asks.length, seconds: asks.length / said.hz, handed: tag === 'B5', bytes: size });
          console.log(`toll still: ${file} ${width}x${height}, ${asks.length} pictures at ${said.hz} a second (${BEFORE} before, ${said.tell} of the tell, ${said.strike} of the strike, ${AFTER} after), ${size} bytes`);
        }
        continue;
      }
      for (const [shot, q] of SHOTS) {
        const before = await page.evaluate(() => window.packDev.tollHanded());
        const loaded = await page.evaluate((x) => window.packDev.load(x), ask(q));
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/${floor.id}-${name}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        const handed = (await page.evaluate(() => window.packDev.tollHanded())) - before;
        // The page hands a row with the card at each picture of the mark it draws, where the card is asked, and never else.
        const wanted = q.word !== false && q.marks !== 'none';
        if (wanted ? handed === 0 : handed !== 0) throw new Error(`${shot}: the page handed ${handed} rows with the card`);
        const [seal, rider] = loaded.packs;
        facts.push({ file, name: floor.id, floor: floor.floor, place: floor.place, window: name, width, height, card: said, shot, beat: q.beat ?? null, share: q.share ?? null, handedCard: wanted, reduce: q.reduce === true, hazards: loaded.hazards, handed, pxPerL: loaded.pxPerL, seal, rider, bytes: bytes.length, sha256: sha });
        console.log(`toll still: ${file} ${width}x${height}, ${loaded.hazards} hazards, ${handed} handed, ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`toll still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`toll still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`toll still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/${SET === 'clip' ? 'CLIPS' : 'FACTS'}.json`), JSON.stringify({ browser: version, drawing, set: SET, stills: facts }, null, 1) + '\n');
  console.log(`toll still: browser ${version}, drawn in ${drawing}; ${facts.length} ${SET === 'clip' ? 'films' : 'stills'} in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`toll still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
