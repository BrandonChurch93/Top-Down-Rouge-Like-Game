// The still of the Ogre's shuffle dust at the three quick steps of his Wrong Foot (the lead's row of Dec 7,
// 2026, 8:42 AM MT: "ride the three quick steps of Wrong Foot in the game and make ONE still of them at true
// size, computer and upright phone"; card game-plan/boss-cards/LA1-borderland-keep.md l.37 and l.41), from
// the dev page (dev/index.html):
//   node src/scenes/level/dev/shuffle-dust-still.mjs  A PLAYER'S RIDE, no state written by hand and the knight
//                                                    not kept alive (dev.ts, dustRide): the stored ride of
//                                                    judged/ of the Ogre's level in this window, started on
//                                                    the real rules with its own whole start, seed and row and
//                                                    ridden by its own inputs to the tick the Ogre stands;
//                                                    from there ridden ROUND the Ogre by the page's rider,
//                                                    through inputs alone, to the first tick the scene's list
//                                                    holds --puffs puffs at once with the Ogre and every puff
//                                                    inside the window; the whole window at 100 percent (true
//                                                    size), and the Ogre and his puffs cut out of it at 300
//   --window wide     the window (config/showcase.json; wide where none is given; phoneUpright for the phone)
//   --ride judged/<file>.json   the stored ride (the first of judged/ of the Ogre's level in the window where none is given)
//   --puffs 3   --round 2.3 (the rider's round, in the Ogre's radii)   --falls (he rides the way the bearing falls;
//   the way it grows where not given)   --most 9000
// The whole window is a PNG of some millions of bytes; beside it the same canvas is written as a JPEG (the
// browser's own, quality JPEG_QUALITY), a LOSSY copy for a mail, named so; the cut is a PNG. And THE TWIN: the
// same tick with the scene's puffs held aside, the whole window, for a sheet that sets the two side by side.
// The packs are loaded (the land's and the shared one), so that the effects' painter answers the look where
// one is named for it; where none is, the scene's stand-in is what the still shows, and the script SAYS so.
// The pixels of a point are the app's (src/scenes/test/plan-values.json). The strip of the HUD is not drawn
// by this page: the still is the field alone.
// The ride is this script's own, on the tree it is run from: the stored ride's inputs are played on THIS
// tree's rules, which may no longer ride as the file's own build rode (the script reads no checkpoint).
// The page is served by the pinned Vite from the source, with no build: nothing here is in dist/.
// The browser is the machine's own Chromium through playwright-core, headless, as tools/still.mjs has it.
// The stills go to out/work/scene/dust/ (git ignores it), with FACTS <window>.json: each file's sha256 and what it holds.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

// The kind of the stills (the script reads no picture). Kept as a word of its own: tests/scenes/level/standins.test.ts
// lets only still.mjs name a picture file outright.
const STILL_KIND = 'png';
// The lossy copy of the whole window, for a mail: the browser's own JPEG at this quality (a setting of this script, no number of the game).
const JPEG_QUALITY = 0.9;
const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`shuffle dust still: there is no window "${name}" in config/showcase.json`); process.exit(1); }
// The script's own framing: the fewest puffs at once, the rider's round in the Ogre's radii and its way, the
// room the Ogre and the puffs keep to the window's edge (in his radii) and the cut keeps about them (in
// pixels of the window), how many times larger the cut is, the most steps.
const PUFFS = typeof a.puffs === 'string' ? Number(a.puffs) : 3;
const ROUND = typeof a.round === 'string' ? Number(a.round) : 2.3;
const GROWS = !a.falls;
const EDGE = 1.5;
const ROOM = 60;
const TIMES = 3;
const MOST = typeof a.most === 'string' ? Number(a.most) : 9000;
const OUT = 'out/work/scene/dust';
function jpegBytes(dataUrl) {
  const head = 'data:image/jpeg;base64,';
  if (!dataUrl.startsWith(head)) throw new Error('The page did not give a JPEG.');
  return Buffer.from(dataUrl.slice(head.length), 'base64');
}
// The stored rides: judged/, each named by its window as tools/lib/judged-ride.mjs names it (fileWord).
const RIDES = 'judged';
const windowWord = String(name).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const PAGE = '/src/scenes/level/dev/index.html';
const plan = JSON.parse(readFileSync(at('src/scenes/test/plan-values.json'), 'utf8'));
// The main the tree stands on is named by hand (--main): a clone that fetches no branch name holds a stale origin/main.
const main = typeof a.main === 'string' ? a.main : 'unnamed';
const head = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim().slice(0, 8);
const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();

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
  // The level is the data's; the stored ride is the first of judged/ of that level in this window, or the one named.
  const level = await page.evaluate(() => window.sceneDev.dustLevel());
  const rides = typeof a.ride === 'string' ? [a.ride] : readdirSync(at(RIDES)).filter((f) => f.endsWith(`-${windowWord}.json`)).sort().map((f) => `${RIDES}/${f}`);
  const ride = rides.map((f) => ({ file: f, replay: JSON.parse(readFileSync(at(f), 'utf8')) })).find((r) => r.replay.start?.level === level);
  if (!ride) throw new Error(`there is no stored ride of ${level} in the window "${name}" among ${rides.join(', ') || 'none'}`);
  const world = await page.evaluate((lv) => window.sceneDev.enterWorld(lv), level);
  if (!world.shared || world.faults.length) throw new Error(`the packs did not stand (shared ${world.shared}, land ${world.land}; ${world.faults.join(' | ') || 'no fault given'})`);
  // Whether a painter answers the look, or the scene's stand-in draws: said in the file's name and in the facts.
  const painted = await page.evaluate(() => window.sceneDev.dustPainted());
  const got = await page.evaluate(([file, d, p, r, g, e, m]) => { const out = window.sceneDev.dustRide(file, p, r, g, e, m); window.sceneDev.pointScale(d); return out; }, [ride.replay, plan.windows[name].deviceScale, PUFFS, ROUND, GROWS, EDGE, MOST]);
  if (!got.found) { failed = true; console.error(`shuffle dust still: ${name}: no tick with ${PUFFS} puffs at once inside the window was reached (${got.end}, ${got.steps} steps, the rider taken over at tick ${got.takenAt}, the run's end ${got.runEnd}, the most at once ${got.mostAtOnce} of ${got.said} steps the rules said, the Ogre at ${Math.round(got.ogreX)}, ${Math.round(got.ogreY)}, the knight at ${Math.round(got.knightX)}, ${Math.round(got.knightY)}, pose ${got.pose}, stage ${got.stage})`); }
  else {
    const shot = await page.evaluate(([g, times, room, q]) => {
      const whole = window.sceneDev.png(1, 'none');
      // Read back from the drawn picture: the pixels that differ with the scene's puffs held aside, and their box.
      const listed = window.sceneDev.dustProof();
      const stage = document.getElementById('stage');
      const x0 = Math.max(0, Math.floor(g.x0 - room));
      const y0 = Math.max(0, Math.floor(g.y0 - room));
      const x1 = Math.min(stage.width, Math.ceil(g.x1 + room));
      const y1 = Math.min(stage.height, Math.ceil(g.y1 + room));
      const cut = document.createElement('canvas');
      cut.width = (x1 - x0) * times;
      cut.height = (y1 - y0) * times;
      const c = cut.getContext('2d');
      c.imageSmoothingEnabled = false;
      window.sceneDev.show(1, 'none');
      c.drawImage(stage, x0, y0, x1 - x0, y1 - y0, 0, 0, cut.width, cut.height);
      const lossy = stage.toDataURL('image/jpeg', q);
      // The twin: the same tick with the scene's puffs held aside (dev.ts, dustTwin), the whole window.
      const twin = window.sceneDev.dustTwin();
      return { whole, lossy, twin, cut: cut.toDataURL('image/png'), box: [x0, y0, x1, y1], listed };
    }, [got, TIMES, ROOM, JPEG_QUALITY]);
    if (shot.listed.differ <= 0) { failed = true; console.error(`shuffle dust still: ${name}: the picture is the same with the puffs held aside (${shot.listed.differ}): no dust is drawn`); }
    for (const [url, percent, w, h, kind] of [[shot.whole, 100, width, height, STILL_KIND], [shot.lossy, 100, width, height, 'jpg'], [shot.twin, 100, width, height, 'twin'], [shot.cut, TIMES * 100, (shot.box[2] - shot.box[0]) * TIMES, (shot.box[3] - shot.box[1]) * TIMES, STILL_KIND]]) {
      const bytes = kind === 'jpg' ? jpegBytes(url) : pngBytes(url);
      const file = `${OUT}/Dusk Knight - the Ogre's shuffle dust, ${got.puffs} puffs at once${painted ? '' : ' (THE STAND-IN, no painter)'} - ${got.level} tick ${got.tick} ${name}${percent === 100 ? '' : ` cut at ${percent} percent`}${kind === 'jpg' ? ' (a lossy copy for the mail)' : kind === 'twin' ? ' (THE TWIN, the puffs held aside)' : ''} - main ${main} ${branch} ${head} - ${w}x${h}.${kind === 'twin' ? STILL_KIND : kind}`;
      writeFileSync(at(file), bytes);
      facts.push({ file, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, window: name, width: w, height: h, ride: ride.file, seed: ride.replay.seed, playersRide: true, lossy: kind === 'jpg', twin: kind === 'twin', keptAlive: ride.replay.start?.keptAlive === true, percent, cutBox: percent === 100 ? null : shot.box, proof: shot.listed, capRow: ride.replay.capRow, painted, round: ROUND, grows: GROWS, ...got, drawing, browser: version, main, branch, head });
      console.log(`shuffle dust still: ${file}  ${w}x${h} at ${percent} percent, ${bytes.length} B; ${ride.file} to tick ${got.takenAt}, then round the Ogre; ${got.level} tick ${got.tick} (${got.steps} steps), stage ${got.stage}, pose ${got.pose}, ${got.puffs} puffs at once (steps of the ticks ${got.since}; ways ${got.ways}), ${painted ? 'a painter answers the look' : 'NO PAINTER: the stand-in'}; ${shot.listed.differ} pixels differ with the puffs held aside, in ${shot.listed.x0}, ${shot.listed.y0} to ${shot.listed.x1}, ${shot.listed.y1}; Ogre at ${Math.round(got.ogreX)}, ${Math.round(got.ogreY)}, knight ${Math.round(got.knightX)}, ${Math.round(got.knightY)}; zoom ${got.zoom}`);
    }
  }
  if (errors.length || outside.length) { failed = true; console.error(`shuffle dust still: ${name}: errors ${errors.join(' | ') || 'none'}; outside ${outside.join(' ') || 'none'}`); }
  await context.close();
  writeFileSync(at(`${OUT}/FACTS ${name}.json`), JSON.stringify(facts, null, 2) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
