// The ride of the Badger's hoof dust, a step a still (the lead's row of Dec 7, 2026, 12:39 PM MT: "the line
// of the painter for your dev page: a single step of the ride of the dust"; kinds.ts, RING_HOOF_DUST), from
// the dev page (dev/index.html):
//   node src/scenes/level/dev/hoof-step.mjs    a run of the real rules on the level of the Badger's fight
//                                              (dev.ts, hoofRide: the fights before it marked done, the wave's
//                                              clock put a tick before it, the knight kept alive), ridden by
//                                              the dev rider to the first tick the scene lists a kick born on
//                                              that tick; then --ride single steps ridden and --stand single
//                                              steps with the stick let go (dev.ts, hoofStep), each step's
//                                              facts said, and the knight and the ground about him cut out of
//                                              the picture at 300 percent every --every steps
//   --window wide   --seed 1   --ride 30   --stand 30   --every 6   --main <the main the tree stands on>
//   --scratch       the packs are A SCRATCH OF THE PAGE'S OWN: this tree's parts packed anew by the packer's
//                   own script into out/work/scene/hoof-pack/ (git ignores it; nothing of public/assets/ is
//                   written), as the effects' still.mjs packs its own. For a tree whose committed pack holds
//                   no frame of the kick yet (the part fx-hoof stands in assets-src/ and the game's pack is
//                   the sheets builder's to make): without it the kick is listed and the painter lays nothing.
//                   A still's name says SCRATCH PACK then; every other part of this tree that the game's pack
//                   lacks is in the scratch pack too.
// The packs are loaded (the land's and the shared one), so that the effects' painter answers the kick.
// The ride is this script's own, on the tree it is run from; no committed replay is read.
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// THE STILLS ARE HAND-SET, and their names say so in their first words: the ride is no player's way to the
// fight (the fights before it marked done, the clock put a tick before it, the knight kept alive).
// The stills go to out/work/scene/hoof/ (git ignores it), with FACTS.json: each file's sha256 and what it holds.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { lineWord } from './still-asks.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills (the script reads no picture). Kept as a word of its own: tests/scenes/level/standins.test.ts
// lets only still.mjs name a picture file outright.
const STILL_KIND = 'png';
const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`hoof step: there is no window "${name}" in config/showcase.json`); process.exit(1); }
const num = (v, d) => (typeof v === 'string' ? Number(v) : d);
const seed = num(a.seed, 1);
// The script's own framing: the steps ridden and stood, how often a cut is kept, the room of the cut about
// the knight in pixels of the window, how many times larger the cut is, the most steps of the ride.
const RIDE = num(a.ride, 30);
const STAND = num(a.stand, 30);
const EVERY = num(a.every, 6);
const ROOM = 110;
const TIMES = 3;
const MOST = 9000;
const OUT = 'out/work/scene/hoof';
// --scratch: the folder of the page's own pack, and the word a still's name and its facts carry of the pack.
const SCRATCH = Boolean(a.scratch);
const PACKS = 'out/work/scene/hoof-pack/assets';
const PACK_WORD = SCRATCH ? 'SCRATCH PACK of this tree\'s parts' : 'the game\'s pack';
// What of the ride is set by hand (dev.ts, hoofRide; its row of tests/sim/cards/outside-rides.list.ts): said
// with every still in FACTS.json and once aloud; a still's name begins HAND-SET (a name holds no more).
const HAND_SET = 'the fights before the Badger marked done, the clock a tick before his, the knight kept alive';
const PAGE = '/src/scenes/level/dev/index.html';
const plan = JSON.parse(readFileSync(at('src/scenes/test/plan-values.json'), 'utf8'));
// The main the tree stands on is named by hand (--main): a clone that fetches no branch name holds a stale origin/main.
const main = typeof a.main === 'string' ? a.main : 'unnamed';
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim().slice(0, 8);
const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
// The line's name as a word of a file's name (still-asks.mjs, lineWord).
const line = lineWord(branch);

if (SCRATCH) {
  // The sheets' format is named by its word alone (the packer writes PNG with Node alone: pipeline/art/pack.mjs).
  const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', PACKS, '--format', STILL_KIND], { cwd: ROOT, encoding: 'utf8' });
  if (packed.status !== 0) { process.stdout.write(packed.stdout); process.stderr.write(packed.stderr); console.error('hoof step: the scratch pack was not made'); process.exit(1); }
  console.log(`hoof step: SCRATCH PACK: this tree's parts packed anew into ${PACKS} (nothing of public/assets/ written): ${packed.stdout.trim().split('\n').filter((l) => /^pack: la1: /.test(l)).join(' ') || 'land 1 not named by the packer'}`);
}

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/scenes/level/dev/index.html'] },
  cacheDir: at('out/work/scene/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
let unpainted = 0;
const facts = [];
try {
  mkdirSync(at(OUT), { recursive: true });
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
  await page.waitForFunction(() => Boolean(window.sceneDev), null, { timeout: 60000 }).catch(() => { throw new Error(`the dev page did not start: ${errors.join(' | ') || 'no error was given'}`); });
  const share = await page.evaluate(() => window.sceneDev.composedHudShare());
  // The level is the data's (a ride of no step names it); its packs are loaded before the ride that is drawn.
  const named = await page.evaluate(([s, h]) => window.sceneDev.hoofRide('computer', s, h, 0), [seed, share]);
  const world = await page.evaluate(([lv, from]) => (from ? window.sceneDev.enterWorld(lv, from) : window.sceneDev.enterWorld(lv)), [named.level, SCRATCH ? `/${PACKS}/` : '']);
  if (!world.shared || world.faults.length) throw new Error(`the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
  const got = await page.evaluate(([s, h, d, m]) => { const r = window.sceneDev.hoofRide('computer', s, h, m); window.sceneDev.pointScale(d); return r; }, [seed, share, plan.windows[name].deviceScale, MOST]);
  console.log(`hoof step: ${name}: the ride ${got.end} after ${got.steps} steps on ${got.level}: tick ${got.tick}, stage ${got.stage}, told ${got.told}, a stride ${got.stride}, the rules' standing count ${got.still}, kicks listed ${got.kicks}, one stride ${got.lifeTicks} ticks`);
  console.log(`hoof step: ${name}: HAND-SET: ${HAND_SET}`);
  if (!got.found) { failed = true; console.error(`hoof step: ${name}: no kick was born within ${MOST} steps`); }
  else {
    // One step a call from here: `n` 0 is the tick of the first kick as the ride left it.
    const steps = [{ n: 0, ...got, stood: false, over: false }];
    for (let n = 1; n <= RIDE + STAND; n++) steps.push({ n, ...(await page.evaluate((stand) => window.sceneDev.hoofStep(stand), n > RIDE)) });
    // Ridden again to the same ticks for the cuts: a picture is drawn of the state in hand, so the ride is
    // taken once more from its start and stopped on each kept step (the rules are the same for the same seed).
    const again = await page.evaluate(([s, h, m]) => window.sceneDev.hoofRide('computer', s, h, m), [seed, share, MOST]);
    if (again.tick !== got.tick) { failed = true; console.error(`hoof step: ${name}: the second ride stopped on tick ${again.tick}, the first on ${got.tick}`); }
    for (let n = 0; n <= RIDE + STAND; n++) {
      const now = n === 0 ? again : await page.evaluate((stand) => window.sceneDev.hoofStep(stand), n > RIDE);
      const first = steps[n];
      if (now.tick !== first.tick || now.kicks !== first.kicks) { failed = true; console.error(`hoof step: ${name}: step ${n} of the second ride says tick ${now.tick} and ${now.kicks} kicks, the first ${first.tick} and ${first.kicks}`); }
      console.log(`hoof step: step ${n} ${n > RIDE ? 'stood' : 'ridden'}: tick ${now.tick}, told ${now.told}, a stride ${now.stride}, rides ${now.rides}, the rules' standing count ${now.still}, kicks listed ${now.kicks}, born now ${now.bornNow}, the newest of tick ${now.newestSince} at t ${Number(now.newestT).toFixed(3)}`);
      if (n % EVERY !== 0) continue;
      const shot = await page.evaluate(([g, times, room]) => {
        // Read back from the drawn picture: the pixels that differ with the kicks held aside, and their box.
        const listed = window.sceneDev.hoofProof();
        // And where the painter laid nothing: the same with the scene's own stand-in in its place.
        const standIn = listed.differ === 0 ? window.sceneDev.hoofProof(true) : null;
        window.sceneDev.show(1, 'none');
        const stage = document.getElementById('stage');
        const x0 = Math.max(0, Math.floor(g.knightX - room));
        const y0 = Math.max(0, Math.floor(g.knightY - room));
        const x1 = Math.min(stage.width, Math.ceil(g.knightX + room));
        const y1 = Math.min(stage.height, Math.ceil(g.knightY + room));
        const cut = document.createElement('canvas');
        cut.width = (x1 - x0) * times;
        cut.height = (y1 - y0) * times;
        const c = cut.getContext('2d');
        c.imageSmoothingEnabled = false;
        c.drawImage(stage, x0, y0, x1 - x0, y1 - y0, 0, 0, cut.width, cut.height);
        return { cut: cut.toDataURL('image/png'), box: [x0, y0, x1, y1], listed, standIn };
      }, [now, TIMES, ROOM]);
      // The still is the game's own picture: with the painter. `lays`: the painter laid a pixel of the kick.
      // A kick listed that neither the painter nor the scene's stand-in brings to the picture is a fault of
      // the list's way to the picture. A painter that lays nothing of a kick born on this tick is counted
      // and said at the end: the land's pack holds no frame of it (src/world/effects/hoof.ts).
      const lays = now.kicks > 0 && shot.listed.differ > 0;
      const stood = shot.standIn ? shot.standIn.differ : -1;
      // The item is listed for a whole stride and the painter's kick is gone by a share of it (dev.ts, hoofNow,
      // paintGoneBy: his HOOF_KICK.goneBy): a picture drawn at or past that share (alpha 1: the tick's share
      // and one tick more) rightly holds no paint of it, and its name says so.
      const gone = now.kicks > 0 && !lays && now.newestT + 1 / now.lifeTicks >= now.paintGoneBy;
      if (now.kicks > 0 && !lays && !gone) unpainted++;
      // The last picture of a kick's life is of a share gone of 1: the stand-in is faded out there, and that is no fault.
      const spent = now.newestT + 1 / now.lifeTicks >= 1;
      if (now.kicks > 0 && !lays && !spent && !(stood > 0 && !shot.standIn.painted)) { failed = true; console.error(`hoof step: ${name}: step ${n}: a kick is listed and the picture is the same with it held aside, with the painter (${shot.listed.differ}) and with the scene's stand-in (${stood})`); }
      console.log(`hoof step: step ${n}: ${now.kicks} listed; with the painter ${shot.listed.differ} pixels differ with the kicks held aside${shot.listed.differ > 0 ? `, in the box ${shot.listed.x0},${shot.listed.y0} to ${shot.listed.x1},${shot.listed.y1} of the window (the cut is ${shot.box.join(',')})` : ''}${shot.standIn ? `; with the scene's stand-in in the painter's place ${stood}${stood > 0 ? `, in the box ${shot.standIn.x0},${shot.standIn.y0} to ${shot.standIn.x1},${shot.standIn.y1}` : ''}` : ''}`);
      const bytes = pngBytes(shot.cut);
      const w = (shot.box[2] - shot.box[0]) * TIMES;
      const h = (shot.box[3] - shot.box[1]) * TIMES;
      const file = `${OUT}/HAND-SET - Dusk Knight - the Badger's hoof dust - step ${String(n).padStart(2, '0')} ${n > RIDE ? 'stood' : 'ridden'} ${lays ? 'dust drawn' : gone ? 'a kick listed, its paint gone by the painter\'s ruled share' : now.kicks > 0 ? 'a kick listed and NOT drawn' : 'no kick listed'} - ${got.level} tick ${now.tick} ${name} cut at ${TIMES * 100} percent - ${PACK_WORD} - main ${main} ${line} ${head} - ${w}x${h}.${STILL_KIND}`;
      writeFileSync(at(file), bytes);
      facts.push({ handSet: HAND_SET, pack: PACK_WORD, file, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, window: name, width: w, height: h, seed, percent: TIMES * 100, cutBox: shot.box, proof: shot.listed, proofStandIn: shot.standIn, step: n, hudTopShare: share, ...now, drawing, browser: version, main, branch, head });
    }
    const born = steps.filter((s) => s.bornNow);
    const bornStood = born.filter((s) => s.still > 0 || !s.rides);
    console.log(`hoof step: ${name}: ${steps.length} steps (${RIDE} ridden, ${STAND} stood): kicks born on ${born.length} of them (ticks ${born.map((s) => s.tick).join(', ')}), ${bornStood.length} of those on a tick he stood`);
    if (bornStood.length > 0) { failed = true; console.error(`hoof step: ${name}: a kick was born on a tick he stood`); }
    if (unpainted > 0) console.log(`hoof step: ${name}: THE PAINTER LAID NOTHING on ${unpainted} of the kept steps that list a kick still inside the painter's share of the stride (${got.paintGoneBy}): the stills of those steps show no dust (their names say so)${SCRATCH ? '' : '; the game\'s pack holds no frame of the kick on this tree: --scratch packs this tree\'s parts for the page'}`);
    else console.log(`hoof step: ${name}: the painter laid the kick on every kept step that lists one inside his share of the stride (${got.paintGoneBy}); ${PACK_WORD}`);
  }
  if (errors.length || outside.length) { failed = true; console.error(`hoof step: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
  await context.close();
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
