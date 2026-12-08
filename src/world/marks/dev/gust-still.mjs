// The stills of the Rallying Roar's gust, from the marks' dev page of a pack (dev/pack.html, the lay `gust`:
// dev/gust-lay.ts and dev/gust-hand.ts; the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3):
//   node src/world/marks/dev/gust-still.mjs --lands LA1 --windows wide,phoneUpright
// For each land and window the same ring at the same place, the window on the ring's middle, as
// <land>-<window>-<shot>.png:
//   tell-today    the tell half run, nothing handed: the Roar as the game draws it today
//   tell-nobody   the same without the Warlord's STAND-IN: the sheet reads the stand-in from the picture
//   tell-NN       the tell NN hundredths run, the gust handed by hand: litter stirring at the banner's foot
//   tell-alone    the tell half run, handed, with no body on the foot: the litter about a banner alone
//   live-NN       the strike, the gust's front NN hundredths of its way, handed, guards of the pack in its way
//   today-NN      the same with nothing handed: the sheet reads the litter as what differs between the two
//   bare-NN, bare-today-NN   the same pair with no guards
//   near-NN, near-today-NN   the same pair, the window on the rider: the game's camera follows the knight
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// THE CLIP (`--clip`; the lead's ruling of Dec 5, 2026, 7:54 AM MT, (c): "ONE short clip of the front crossing
// the ring at the games speed, wide and upright phone"): no stills; for each land and window one film,
// clip-<land>-<window>.mp4, a picture for each tick of the rules at the rules' ticks in a second: the last
// half second of the tell, the whole strike (the front from the banner to the end of its way, a tick a
// picture), half a second after it with nothing handed. The pictures are handed to ffmpeg as they are drawn
// (none is kept but every `--keep`th of the strike, clip-<land>-<window>-NNN.png, for the sheet's strip).
// THE BODIES STAND STILL in it: every picture is the lay at one tick of the rules, only the Roar's clock runs.
// No film is committed.
// The PNGs go to out/work/marks/gust/ (git ignores it), with FACTS.json beside them: for each still the
// window, the pixels to one L, the places on the screen of the ring's middle, the rider, the banner's foot,
// a point of the ring wall and each guard, and how many gusts the page handed, for the sheet (dev/gust-sheet.py), which reads
// everything it says of the gust from the stills.
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { toward } from './toward.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`gust still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA1'];
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/gust';
// `--point-one`: the page at one pixel a point in every window, as it stood before MARKS 132 (pack.ts, `?point=one`), for a proof alone.
const PAGE = '/src/world/marks/dev/pack.html' + (a['point-one'] === true || a['point-one'] === 'true' ? '?point=one' : '');
// The shots: the asking of the page for each.
const SHOTS = [];
SHOTS.push(['tell-today', { marks: 'tell', pack: 'none', share: 0.5 }]);
SHOTS.push(['tell-nobody', { marks: 'tell', pack: 'none', share: 0.5, nobody: true }]);
for (const pc of [20, 50, 80]) SHOTS.push([`tell-${pc}`, { marks: 'tell', pack: 'none', share: pc / 100, gust: true }]);
SHOTS.push(['tell-alone', { marks: 'tell', pack: 'none', share: 0.5, nobody: true, gust: true }]);
for (const pc of [15, 35, 55, 75, 95, 100]) {
  SHOTS.push([`live-${pc}`, { marks: 'live', pack: 'free', share: pc / 100, gust: true }]);
  SHOTS.push([`today-${pc}`, { marks: 'live', pack: 'free', share: pc / 100 }]);
}
SHOTS.push(['bare-55', { marks: 'live', pack: 'none', share: 0.55, gust: true }]);
SHOTS.push(['bare-today-55', { marks: 'live', pack: 'none', share: 0.55 }]);
SHOTS.push(['near-75', { marks: 'live', pack: 'free', share: 0.75, gust: true, near: true }]);
SHOTS.push(['near-today-75', { marks: 'live', pack: 'free', share: 0.75, near: true }]);

// THE SETTLE (`--settle`; PICK 58, PICK 60; the lead's ruling of Dec 5, 2026, 12:11 PM MT: "the strikes last
// tick and every second tick after it to nothing ... In the sheets words: the count of ticks to nothing, and
// whether any two neighbouring ticks still differ by a step the eye meets"): those shots alone, EVERY TICK
// from the strike's last to two past the settle's end as the page counts it (roarTicks: the named share of
// the front's own last step a tick): `settle-NN`, the Roar NN ticks after its strike's last with its front
// carried on by hand (dev/gust-lay.ts, `past`: the scene's piece is not built), and `floor-NN`, the same tick
// with nothing handed (the game without the children: the item is listed no more). The sheet shows every
// second and reads its count and its steps from all of them. The shots are named once the page says the count.
const SETTLE_PAST_END = 2;
if (a.settle) SHOTS.length = 0;
// `--toward <share>`: the land's one dust served at another lift toward white, for a sheet alone (dev/toward.mjs).
// `--only <shot,shot>`: those shots alone.
const lift = toward(a.toward);
if (typeof a.only === 'string') {
  const only = a.only.split(',');
  for (const o of only) if (!SHOTS.some((s) => s[0] === o)) { console.error(`gust still: there is no shot "${o}"`); process.exit(1); }
  SHOTS.splice(0, SHOTS.length, ...SHOTS.filter((s) => only.includes(s[0])));
}
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error', plugins: lift.plugins,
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
    if (a.settle && !a.clip && SHOTS.length === 0) {
      const { settle } = await page.evaluate(() => window.packDev.roarTicks());
      for (let n = 0; n <= settle + SETTLE_PAST_END; n++) {
        const nn = String(n).padStart(2, '0');
        SHOTS.push([`settle-${nn}`, { marks: 'live', pack: 'free', share: 1, past: n, gust: true }]);
        SHOTS.push([`floor-${nn}`, { marks: 'live', pack: 'free', share: 1, past: n }]);
      }
    }
    for (const land of lands) {
      if (a.clip) {
        const { hz, tell, strike, settle, share } = await page.evaluate(() => window.packDev.roarTicks());
        const lead = Math.round(hz / 2);
        if (a.settle) {
          // THE SETTLE'S CLIP: the strike's last third, then the front carried on by hand a tick at a time
          // (by the named share of its own last step; `--carry <share>`: by another, a sheet's question)
          // until it is past the settle's reach; `--without`: nothing handed after the strike's last tick
          // (the game without the children); then a quarter second of the floor.
          const carry = Number(a.carry) > 0 ? Number(a.carry) : share;
          const after = Math.ceil((settle * share) / carry - 1e-9);
          const still = Math.round(hz / 4);
          const from = strike - Math.round(strike / 3);
          const frames = [];
          for (let k = from; k <= strike; k++) frames.push({ marks: 'live', pack: 'free', share: k / strike, gust: true });
          for (let n = 1; n <= after + still; n++) frames.push(a.without || n > after ? { marks: 'live', pack: 'free', share: 1, past: n } : { marks: 'live', pack: 'free', share: 1, past: n, carry, gust: true });
          const file = `${OUT}/settle-clip-${land}-${name}${a.without ? '-without' : carry === share ? '' : `-carry-${String(a.carry).replace(/[^0-9]/g, '')}`}.mp4`;
          const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(hz), '-c:v', 'png', '-i', '-', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2:0:0:color=black', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', at(file)], { stdio: ['pipe', 'inherit', 'inherit'] });
          const done = new Promise((yes, no) => { ff.on('close', (code) => (code === 0 ? yes() : no(new Error(`ffmpeg ended with ${code}`)))); ff.on('error', no); });
          const shas = new Set();
          for (const ask of frames) {
            await page.evaluate((q) => window.packDev.load(q), { land, lay: 'gust', ...ask });
            const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
            shas.add(createHash('sha256').update(bytes).digest('hex'));
            if (!ff.stdin.write(bytes)) await new Promise((yes) => ff.stdin.once('drain', yes));
          }
          ff.stdin.end();
          await done;
          facts.push({ file, land, window: name, width, height, clip: true, settle: true, hz, strikeTicks: strike, from, settleTicks: settle, carry, without: Boolean(a.without), after, still, frames: frames.length, unlike: shas.size });
          console.log(`gust settle clip: ${file} ${width}x${height}, ${frames.length} pictures at ${hz} a second (${strike - from + 1} of the strike, ${after} after it${a.without ? ' with nothing handed' : ` with the front carried on by ${carry} of its last step`}, ${still} of the floor), ${shas.size} unlike`);
          continue;
        }
        const keep = Number(a.keep) > 0 ? Number(a.keep) : 6;
        const frames = [];
        for (let k = lead; k >= 1; k--) frames.push(['tell', { marks: 'tell', pack: 'free', share: Math.max(0, 1 - k / tell), gust: true }]);
        for (let k = 0; k <= strike; k++) frames.push([`strike ${k}`, { marks: 'live', pack: 'free', share: k / strike, gust: true }, k]);
        for (let k = 0; k < lead; k++) frames.push(['after', { marks: 'live', pack: 'free', share: 1 }]);
        const file = `${OUT}/clip-${land}-${name}.mp4`;
        // An even picture for the film's coding: a column or a row of the floor's edge is repeated where the window is odd.
        const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(hz), '-c:v', 'png', '-i', '-', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2:0:0:color=black', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', at(file)], { stdio: ['pipe', 'inherit', 'inherit'] });
        const done = new Promise((yes, no) => { ff.on('close', (code) => (code === 0 ? yes() : no(new Error(`ffmpeg ended with ${code}`)))); ff.on('error', no); });
        const shas = new Set();
        for (const [what, ask, k] of frames) {
          await page.evaluate((q) => window.packDev.load(q), { land, lay: 'gust', ...ask });
          const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
          shas.add(createHash('sha256').update(bytes).digest('hex'));
          if (!ff.stdin.write(bytes)) await new Promise((yes) => ff.stdin.once('drain', yes));
          if (k !== undefined && k % keep === 0) writeFileSync(at(`${OUT}/clip-${land}-${name}-${String(k).padStart(3, '0')}.png`), bytes);
        }
        ff.stdin.end();
        await done;
        facts.push({ file, land, window: name, width, height, clip: true, hz, tellTicks: tell, strikeTicks: strike, lead, frames: frames.length, unlike: shas.size, keep });
        console.log(`gust clip: ${file} ${width}x${height}, ${frames.length} pictures at ${hz} a second (${lead} of the tell, ${strike + 1} of the strike, ${lead} after), ${shas.size} unlike`);
        continue;
      }
      for (const [shot, ask] of SHOTS) {
        const before = await page.evaluate(() => window.packDev.gustsHanded());
        const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'gust', ...ask });
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/${land}-${name}-${shot}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        const handed = (await page.evaluate(() => window.packDev.gustsHanded())) - before;
        // The page hands the gust at each picture it draws where it is asked, and none where it is not.
        if (ask.gust ? handed === 0 : handed !== 0) throw new Error(`${shot}: the page handed ${handed} gusts`);
        facts.push({ file, land, window: name, width, height, shot, live: ask.marks === 'live', share: ask.share, past: ask.past ?? 0, gust: ask.gust === true, body: ask.nobody !== true, guards: ask.pack !== 'none', near: ask.near === true, enemies: loaded.enemies, hazards: loaded.hazards, pxPerL: loaded.pxPerL, middle: loaded.packs[0], rider: loaded.packs[1], banner: loaded.packs[2], wall: loaded.packs[3], guardsAt: loaded.packs.slice(4), handed, bytes: bytes.length, sha256: sha });
        console.log(`gust still: ${file} ${width}x${height}, ${loaded.enemies} bodies, ${loaded.hazards} hazards (${handed} handed), ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`gust still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`gust still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`gust still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/${a.clip ? 'CLIP-FACTS' : 'FACTS'}.json`), JSON.stringify({ browser: version, drawing, toward: lift.share, stills: facts }, null, 1) + '\n');
  if (!lift.hit()) { failed = true; console.error('gust still: --toward was asked and the figure was not met in the source served'); }
  if (lift.share !== null) console.log(`gust still: the land's dust served ${lift.share} toward white (numbers.ts on the disk is untouched)`);
  console.log(`gust still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`gust still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
