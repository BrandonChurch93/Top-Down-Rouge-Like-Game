// The stills of the lane's travelling chevrons, from the marks' dev page of a pack (dev/pack.html, the lay
// `lane`: dev/lane-lay.ts and dev/chevron-hand.ts; the lead's order of Dec 5, 2026, 11:58 AM MT: "the lanes
// travelling chevrons as a SHEET FIRST (way A ...), wide and upright phone, on a Charge lane and a Stampede
// lane, at the game size and 300 percent"):
//   node src/world/marks/dev/chevron-still.mjs --lands LA1 --windows wide,phoneUpright
// For each land, window and lane (`charge`: an elite Pack Flanker's Cut-in; `stampede`: the Crow Sweep's
// crossing) the same lane at the same place, as <land>-<window>-<lane>-<shot>.png:
//   floor        no mark at all, no body but the rider: the floor the sheet reads the paint against
//   a-NN         the tell NN hundredths run, the lane handed with the chevrons' word (way A), no body on it
//   b-NN         the same tick as the game draws the lane today (way B's band), no body on it
//   bodies-a-NN, bodies-b-NN   the same pair with the bodies: a Cut-in's maker at its first end and a body
//                of the pack on its middle line; bodies of the pack in the crossing
//   live-a, live-b   the strike's first tick, asked with the word and without (the word is the tell's alone:
//                the sheet holds the two alike)
// THE CLIP (`--clip`): no stills; for each land, window and lane one film, clip-<land>-<window>-<lane>.mp4
// (`--without`: -today, the lane as the game draws it today), a picture for each tick of the rules at the
// rules' ticks in a second: the whole tell from its first tick to its last, then the strike's first tick
// held for the card's strike (a crossing's: a quarter second), with the bodies. THE BODIES STAND STILL in
// it: every picture is the lay at one tick of the rules, only the lane's clock runs. No film is committed.
// THE SECOND SHEET'S STILLS (`--looks`; the lead's ruling of Dec 5, 2026, 12:43 PM MT: "the second sheet lays
// BOTH beside one another at the game size, on the Charge lane and in the train ... Also ... the Charge lane with
// the filled pair OVER a faint swept wash ... as a third column"), to out/work/marks/chevron2/ where no `--out`
// is given: for a Charge lane the looks `open`, `filled`, `swept` of the lane's two, for a Stampede lane the
// looks `open`, `filled` of the train, each asked of the page by its name (dev/chevron-hand.ts):
//   floor                 as above
//   <look>-NN             the tell NN hundredths run in that look, no body on it
//   today-NN              the same tick as the game draws the lane today
//   bodies-<look>-NN, bodies-today-NN   with the bodies, at the tell's first tick (a Charge lane's) and its half
// With `--clip --look <look>` the film is of that look: clip-<land>-<window>-<lane>-<look>.mp4.
// The swept look is no more (the lead's ruling of 3:13 PM MT: dropped).
// THE CLIP FOR BRANDON'S EYE (`--clip --ways --look <way> --seconds <n>`; the lead's ruling of Dec 5, 2026,
// 4:02 PM MT: "(b) on the crossing and the Cut-ins two, the wide window, at the games speed, about 4 seconds
// each"): the lane's whole turn (half a second of the field with no mark, the tell, the strike held) again
// and again, whole turns, to the nearest whole turn of the seconds asked. `--reduce`: the lane is handed
// with the row's Reduce Motion bit (GAME-PLAN-settings.md l.103); the film's name ends in -reduced.
// THE STRIP'S STILLS (`--strip --ways --look <way>`, `--every <ticks>`, 5 where none is given; the same
// ruling: "for mine a strip of each at every fifth step"), to out/work/marks/chevron-strip/ where no `--out`
// is given: the floor, and for the lane moving and with Reduce Motion a still at every fifth tick of the
// tell and at its last, no body on the lane: strip-<way>-tNNN and strip-<way>-reduced-tNNN (dev/chevron-strip.py).
// THE THIRD SHEET'S STILLS (`--ways`; the lead's ruling of Dec 5, 2026, 3:13 PM MT: "THE THIRD SHEET lays on the
// crossing, in the sharp shape ...: (a) the whole train as built, (b) the train in groups of three with a gap as
// long as a group, (c) the lead three alone"; and his point (2): "show the Cut-in at tell 0, 50 and 100 so that
// the travel is seen"), to out/work/marks/chevron3/ where no `--out` is given: for a Stampede lane the filled
// train's ways `whole`, `threes`, `lead`, for a Charge lane the lane's two `open` and `filled`:
//   floor, <way>-NN, today-NN, bodies-<way>-NN, bodies-today-NN   as the second sheet's, at this sheet's shares
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The PNGs go to out/work/marks/chevron/ (git ignores it), with FACTS.json beside them: for each still the
// window, the pixels to one L, the places on the screen of the lane's middle, its first end, the rider and
// each body, the ticks of the lane's tell, and how many lanes the page handed with the word, for the sheet (dev/chevron-sheet.py), which
// reads everything it says of the chevrons from the stills.
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`chevron still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const lands = typeof a.lands === 'string' ? a.lands.split(',') : ['LA1'];
const lanes = typeof a.lanes === 'string' ? a.lanes.split(',') : ['charge', 'stampede'];
const OUT = typeof a.out === 'string' ? a.out : a.strip ? 'out/work/marks/chevron-strip' : a.ways ? 'out/work/marks/chevron3' : a.looks ? 'out/work/marks/chevron2' : 'out/work/marks/chevron';
// The second sheet's looks of each lane, and the name the page is asked each by (dev/chevron-hand.ts, chevronWordOf).
const LOOKS = a.ways
  ? { charge: { open: 'two.open', filled: 'two.filled' }, stampede: { whole: 'train.filled', threes: 'train.threes', lead: 'train.lead' } }
  : { charge: { open: 'two.open', filled: 'two.filled' }, stampede: { open: 'train.open', filled: 'train.filled' } };
// The third sheet's shares of a lane's tell: a crossing's close together at the entry, where the train grows.
const WAY_SHARES = { charge: [0, 25, 50, 75, 100], stampede: [0, 5, 10, 15, 20, 25, 30, 50, 75, 100] };
const WAY_TODAY = { charge: [0, 50, 100], stampede: [0, 50, 100] };
// The shares at which the second sheet's looks are shot with the bodies: a Charge lane's maker stands on its first end.
const WITH_BODIES = { charge: [0, 50], stampede: [50] };
const PAGE = '/src/world/marks/dev/pack.html';
// The shares of the tell: the fixture's three moments (references/prompts/mark_paint.py, STEPS) and the two between.
const SHARES = [0, 25, 50, 75, 90, 100];
const SHOTS = [['floor', { marks: 'none', pack: 'none' }]];
for (const pc of SHARES) {
  const nn = String(pc).padStart(2, '0');
  SHOTS.push([`a-${nn}`, { marks: 'tell', pack: 'none', share: pc / 100 }]);
  SHOTS.push([`b-${nn}`, { marks: 'tell', pack: 'none', share: pc / 100, word: false }]);
  SHOTS.push([`bodies-a-${nn}`, { marks: 'tell', pack: 'free', share: pc / 100 }]);
  SHOTS.push([`bodies-b-${nn}`, { marks: 'tell', pack: 'free', share: pc / 100, word: false }]);
}
SHOTS.push(['live-a', { marks: 'live', pack: 'none' }]);
SHOTS.push(['live-b', { marks: 'live', pack: 'none', word: false }]);
/** The second sheet's shots of a lane. */
function looksShots(lane) {
  const shots = [['floor', { marks: 'none', pack: 'none' }]];
  const nn = (pc) => String(pc).padStart(2, '0');
  for (const pc of a.ways ? WAY_SHARES[lane] : SHARES) {
    for (const [look, name] of Object.entries(LOOKS[lane])) shots.push([`${look}-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, chevrons: name }]);
    if (!a.ways || WAY_TODAY[lane].includes(pc)) shots.push([`today-${nn(pc)}`, { marks: 'tell', pack: 'none', share: pc / 100, word: false }]);
  }
  for (const pc of WITH_BODIES[lane]) {
    for (const [look, name] of Object.entries(LOOKS[lane])) shots.push([`bodies-${look}-${nn(pc)}`, { marks: 'tell', pack: 'free', share: pc / 100, chevrons: name }]);
    shots.push([`bodies-today-${nn(pc)}`, { marks: 'tell', pack: 'free', share: pc / 100, word: false }]);
  }
  return shots;
}
/** The strip's shots of a lane whose tell runs so many ticks: every `--every`th tick and the last, moving and with Reduce Motion. */
function stripShots(lane, tell) {
  if (typeof a.look !== 'string' || !LOOKS[lane][a.look]) throw new Error(`${lane}: the strip asks a look by --look (${Object.keys(LOOKS[lane]).join(', ')})`);
  const every = Math.max(1, Math.round(Number(a.every ?? 5)));
  const ticks = [];
  for (let k = 0; k <= tell; k += every) ticks.push(k);
  if (ticks[ticks.length - 1] !== tell) ticks.push(tell);
  const shots = [['floor', { marks: 'none', pack: 'none' }]];
  for (const reduce of [false, true]) {
    for (const k of ticks) shots.push([`strip-${a.look}${reduce ? '-reduced' : ''}-t${String(k).padStart(3, '0')}`, { marks: 'tell', pack: 'none', share: k / tell, chevrons: LOOKS[lane][a.look], ...(reduce ? { reduce: true } : {}) }]);
  }
  return shots;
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
      for (const lane of lanes) {
        const { hz, tell, strike } = await page.evaluate((q) => window.packDev.laneTicks(q), lane);
        if (a.clip) {
          const held = lane === 'stampede' ? Math.round(hz / 4) : strike;
          if (typeof a.look === 'string' && !LOOKS[lane][a.look]) throw new Error(`${lane}: there is no look "${a.look}"`);
          const word = a.without ? { word: false } : { ...(typeof a.look === 'string' ? { chevrons: LOOKS[lane][a.look] } : {}), ...(a.reduce ? { reduce: true } : {}) };
          // One turn of the lane: with `--seconds`, half a second of the field with no mark before it.
          const turn = [];
          const bare = a.seconds ? Math.round(hz / 2) : 0;
          for (let k = 0; k < bare; k++) turn.push({ marks: 'none', pack: 'free' });
          for (let k = 0; k <= tell; k++) turn.push({ marks: 'tell', pack: 'free', share: k / tell, ...word });
          for (let k = 0; k < held; k++) turn.push({ marks: 'live', pack: 'free', ...word });
          const turns = a.seconds ? Math.max(1, Math.round((Number(a.seconds) * hz) / turn.length)) : 1;
          const frames = [];
          for (let k = 0; k < turns; k++) frames.push(...turn);
          const file = `${OUT}/clip-${land}-${name}-${lane}${a.without ? '-today' : typeof a.look === 'string' ? `-${a.look}` : ''}${a.reduce && !a.without ? '-reduced' : ''}.mp4`;
          // An even picture for the film's coding: a column or a row of the floor's edge is repeated where the window is odd.
          const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(hz), '-c:v', 'png', '-i', '-', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2:0:0:color=black', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', at(file)], { stdio: ['pipe', 'inherit', 'inherit'] });
          const done = new Promise((yes, no) => { ff.on('close', (code) => (code === 0 ? yes() : no(new Error(`ffmpeg ended with ${code}`)))); ff.on('error', no); });
          const shas = new Set();
          for (const ask of frames) {
            await page.evaluate((q) => window.packDev.load(q), { land, lay: 'lane', lane, ...ask });
            const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
            shas.add(createHash('sha256').update(bytes).digest('hex'));
            if (!ff.stdin.write(bytes)) await new Promise((yes) => ff.stdin.once('drain', yes));
          }
          ff.stdin.end();
          await done;
          facts.push({ file, land, window: name, width, height, lane, clip: true, hz, tellTicks: tell, held, word: !a.without, reduced: Boolean(a.reduce) && !a.without, turns, bare, frames: frames.length, seconds: frames.length / hz, unlike: shas.size });
          console.log(`chevron clip: ${file} ${width}x${height}, ${frames.length} pictures at ${hz} a second (${turns} turns, each ${bare} of the bare field, ${tell + 1} of the tell, ${held} of the strike's first tick), ${shas.size} unlike`);
          continue;
        }
        for (const [shot, ask] of a.strip ? stripShots(lane, tell) : a.looks || a.ways ? looksShots(lane) : SHOTS) {
          const before = await page.evaluate(() => window.packDev.chevronsHanded());
          const loaded = await page.evaluate((q) => window.packDev.load(q), { land, lay: 'lane', lane, ...ask });
          const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
          const file = `${OUT}/${land}-${name}-${lane}-${shot}.png`;
          writeFileSync(at(file), bytes);
          const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
          const handed = (await page.evaluate(() => window.packDev.chevronsHanded())) - before;
          // The page hands the word at each picture of a tell it draws where it is asked, and never elsewhere.
          const wanted = ask.marks === 'tell' && ask.word !== false;
          if (wanted ? handed === 0 : handed !== 0) throw new Error(`${lane} ${shot}: the page handed ${handed} lanes with the word`);
          facts.push({ file, land, window: name, width, height, lane, shot, marks: ask.marks, share: ask.share ?? 0, hz, tellTicks: tell, word: ask.word !== false, ...(a.strip && shot !== 'floor' ? { strip: true, look: a.look, tick: Math.round((ask.share ?? 0) * tell), reduced: ask.reduce === true } : ask.chevrons ? { look: ask.chevrons } : {}), bodies: ask.pack !== 'none', enemies: loaded.enemies, hazards: loaded.hazards, pxPerL: loaded.pxPerL, middle: loaded.packs[0], from: loaded.packs[1], rider: loaded.packs[2], bodiesAt: loaded.packs.slice(3), handed, bytes: bytes.length, sha256: sha });
          console.log(`chevron still: ${file} ${width}x${height}, ${loaded.enemies} bodies, ${loaded.hazards} hazards (${handed} handed), ${bytes.length} bytes, sha256 ${sha}`);
        }
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`chevron still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`chevron still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`chevron still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/${a.clip ? (a.without ? 'CLIP-FACTS-today' : typeof a.look === 'string' ? `CLIP-FACTS-${a.look}${a.reduce ? '-reduced' : ''}` : 'CLIP-FACTS') : 'FACTS'}.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`chevron still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`chevron still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
