// The stills of a lane's teeth, from the marks' dev page of a pack (dev/pack.html, the lay `teeth`:
// dev/teeth-lay.ts and dev/teeth-hand.ts; the mapper's row O1474; the lead's ruling of Dec 5, 2026, 3:56 AM
// MT: "red first on a dev lay that hands the word by hand, a sheet each ... TO ME FIRST"):
//   node src/world/marks/dev/teeth-still.mjs --lands LA1 --windows wide,phoneUpright
// For each land and window Castellan Vane's V3 Pike Wall, its two rows at the same place, the lord up the
// gate line and the rider in the gap, as <land>-<window>-<shot>.png:
//   floor            no mark at all
//   today-NN         the tell NN hundredths run, as the game draws the rows today (the fill alone)
//   teeth-NN         the same tick, the rows handed with the word of the teeth
//   end-today-NN, end-teeth-NN   the same, the window at the far end of the row at the screen's right
//   live             the tick the rows hurt, handed with the word (the strike wears none)
//   plain-NN         the tell NN hundredths run (25, 70, 95), with the word, moving
//   reduce-NN        the same tick handed with Reduce Motion's bit
// With --set clip no still is kept: for each window one film, <land>-<window>-V3.mp4, at the rules' own
// rate, a picture a tick: the lord alone, the tell from its first tick to its last, the whole warning held
// to the tick the rows hurt, that tick, the lord alone. The pictures go straight to ffmpeg; none is written.
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/teeth/ (git ignores it), with FACTS.json beside them, for the sheet
// (dev/teeth-sheet.py), which reads everything it says of the teeth from the stills.
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`teeth still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA1'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/teeth';
const PAGE = '/src/world/marks/dev/pack.html';
const SET = typeof a.set === 'string' ? a.set : 'sheet';
if (!['sheet', 'clip', 'wired'].includes(SET)) { console.error(`teeth still: there is no set "${SET}": sheet, clip, wired`); process.exit(1); }
// The shares of the tell the sheet shows; those it shows at a row's far end; those inside Reduce Motion's steps.
const SHARES = [0, 10, 25, 50, 75, 100];
const ENDS = [75, 90, 100];
const STEPS = [25, 70, 95];
const nn = (pc) => String(pc).padStart(2, '0');
const SHOTS = [['floor', { marks: 'none' }]];
for (const pc of SHARES) {
  SHOTS.push([`today-${nn(pc)}`, { marks: 'tell', share: pc / 100, word: false }]);
  SHOTS.push([`teeth-${nn(pc)}`, { marks: 'tell', share: pc / 100 }]);
}
for (const pc of ENDS) {
  SHOTS.push([`end-today-${nn(pc)}`, { marks: 'tell', share: pc / 100, word: false, end: true }]);
  SHOTS.push([`end-teeth-${nn(pc)}`, { marks: 'tell', share: pc / 100, end: true }]);
}
SHOTS.push(['live', { marks: 'live' }]);
for (const pc of STEPS) {
  SHOTS.push([`plain-${nn(pc)}`, { marks: 'tell', share: pc / 100 }]);
  SHOTS.push([`reduce-${nn(pc)}`, { marks: 'tell', share: pc / 100, reduce: true }]);
}
// The set `wired` (round T52): each still twice, the word handed BY HAND on the page (what the sheets show)
// and the word IN THE STATE with nothing handed (what the game draws once the maker writes it), and the two
// must be one picture byte for byte; `today` beside them must be another.
const PAIRS = [];
for (const pc of [25, 50, 100]) PAIRS.push([`tell-${nn(pc)}`, { marks: 'tell', share: pc / 100 }]);
PAIRS.push(['end-90', { marks: 'tell', share: 0.9, end: true }]);
PAIRS.push(['reduce-70', { marks: 'tell', share: 0.7, reduce: true }]);
PAIRS.push(['live', { marks: 'live' }]);
// The film's pictures of the lord alone, before the tell and after the rows hurt.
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
    for (const land of lands) {
      const said = await page.evaluate(() => window.packDev.teethCard());
      if (SET === 'clip') {
        // One picture a tick of the rules, at the rules' rate: the film runs at the game's own speed.
        const hz = said.hz;
        const file = `${OUT}/${land}-${name}-V3.mp4`;
        const asks = [];
        for (let k = 0; k < BEFORE; k++) asks.push({ marks: 'none' });
        for (let k = 0; k < said.tell; k++) asks.push({ marks: 'tell', share: k / said.tell });
        for (let k = 0; k < said.stamp; k++) asks.push({ marks: 'tell', share: 1 });
        asks.push({ marks: 'live' });
        for (let k = 0; k < AFTER; k++) asks.push({ marks: 'none' });
        const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(hz), '-c:v', 'png', '-i', '-', '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(a.crf ?? 20), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', at(file)], { stdio: ['pipe', 'inherit', 'inherit'] });
        const done = new Promise((res, rej) => { ff.on('error', rej); ff.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg ended with ${code}`)))); });
        let enemies = 0;
        for (const ask of asks) {
          const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'teeth', pack: 'none', lord: true, ...ask });
          enemies = loaded.enemies;
          const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
          if (!ff.stdin.write(bytes)) await new Promise((res) => ff.stdin.once('drain', res));
        }
        ff.stdin.end();
        await done;
        const size = statSync(at(file)).size;
        facts.push({ file, land, window: name, width, height, name: said.name, hz, tellTicks: said.tell, stampTicks: said.stamp, before: BEFORE, after: AFTER, pictures: asks.length, seconds: asks.length / hz, enemies, bytes: size });
        console.log(`teeth still: ${file} ${width}x${height}, ${asks.length} pictures at ${hz} a second (${BEFORE} before, ${said.tell} of the tell, ${said.stamp} held, 1 live, ${AFTER} after), ${enemies} bodies, ${size} bytes`);
        continue;
      }
      if (SET === 'wired') {
        const still = async (ask) => {
          const before = await page.evaluate(() => window.packDev.teethHanded());
          await page.evaluate((q) => window.packDev.load(q), { land, lay: 'teeth', pack: 'none', lord: true, ...ask });
          const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
          const handed = (await page.evaluate(() => window.packDev.teethHanded())) - before;
          return { bytes, handed, sha: createHash('sha256').update(bytes).digest('hex') };
        };
        for (const [shot, ask] of PAIRS) {
          const hand = await still(ask);
          const wired = await still({ ...ask, wired: true });
          const today = await still({ ...ask, word: false });
          if (wired.handed !== 0) throw new Error(`${shot}: the page handed ${wired.handed} lanes by hand on the wired still`);
          if (ask.marks === 'tell' && hand.handed === 0) throw new Error(`${shot}: the page handed no lane by hand`);
          if (hand.sha !== wired.sha) throw new Error(`${shot}: the word in the state draws another picture than the word by hand (${wired.sha.slice(0, 16)}, ${hand.sha.slice(0, 16)})`);
          const differs = today.sha !== wired.sha;
          // In the tell the teeth must show; the strike wears none.
          if (ask.marks === 'tell' ? !differs : differs) throw new Error(`${shot}: the wired still ${differs ? 'differs from' : 'is'} today's`);
          const file = `${OUT}/${land}-${name}-wired-${shot}.png`;
          writeFileSync(at(file), wired.bytes);
          facts.push({ file, land, window: name, width, height, shot, wiredIsByHand: true, differsFromToday: differs, bytes: wired.bytes.length, sha256: wired.sha.slice(0, 16), todaySha256: today.sha.slice(0, 16) });
          console.log(`teeth still: ${file} ${width}x${height}: the word in the state and the word by hand are one picture (sha256 ${wired.sha.slice(0, 16)}); today's ${differs ? 'is another' : 'is the same'} (${today.sha.slice(0, 16)})`);
        }
        continue;
      }
      for (const [shot, ask] of SHOTS) {
        const before = await page.evaluate(() => window.packDev.teethHanded());
        const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'teeth', pack: 'none', lord: true, ...ask });
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/${land}-${name}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        const handed = (await page.evaluate(() => window.packDev.teethHanded())) - before;
        // The page hands a row with the word at each picture of its tell it draws, where the word is asked, and never else.
        const wanted = ask.word !== false && ask.marks === 'tell';
        if (wanted ? handed === 0 : handed !== 0) throw new Error(`${shot}: the page handed ${handed} lanes with the word`);
        const [middle, rider, right, left, first] = loaded.packs;
        facts.push({ file, land, window: name, width, height, name: said.name, gap: said.gap, wide: said.wide, tellTicks: said.tell, shot, share: ask.share ?? null, word: wanted, reduce: ask.reduce === true, end: ask.end === true, live: ask.marks === 'live', hazards: loaded.hazards, enemies: loaded.enemies, handed, pxPerL: loaded.pxPerL, middle, rider, right, left, first, sha256: sha });
        console.log(`teeth still: ${file} ${width}x${height}, ${loaded.hazards} hazards, ${handed} handed, ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`teeth still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`teeth still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`teeth still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/${SET === 'clip' ? 'CLIPS' : 'FACTS'}.json`), JSON.stringify({ browser: version, drawing, set: SET, stills: facts }, null, 1) + '\n');
  console.log(`teeth still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`teeth still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
