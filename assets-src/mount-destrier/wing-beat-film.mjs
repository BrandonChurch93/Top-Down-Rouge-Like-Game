// THE FILM OF THE WING'S BEAT AT THE GALLOP, LAID BACK, DRAWN BY THE GAME (the lead, Dec 7, 2026, 3:18 AM MT: `After
// the cut, low: one film of the beat at the gallop`). A SCRATCH DRIVER as wing-sweep.mjs is: nothing of src/ is
// changed or added. It opens the rider's own proof page as it stands (src/world/rider/dev/level.html), loads the ride
// of wing-sweep-ride.mjs (out/work/rider/sweep/ride.json: the rules reach Holy stage 2 and sweep the wings by
// themselves) and, round each sweep of the picks (wing-beat-film.json) that he meets at the gallop, cuts a picture a
// tick round him at the window's own pixels with the sweep's tick TOLD to the painter through the proof's own door
// (riderLevel.wing(null, <ticks since the sweep>, null)): the tick is the rules' own, the stage the scene's word.
// IN THE GAME AS IT STANDS THE WING RESTS FOLDED (nothing says the sweep's tick to the rider's item yet): the film
// shows what it plays once that tick is said.
// It stops unless: the page's ride is the recorded one on each sweep's tick (the same step, the same place); the
// picture with the tick told equals the picture of the game as it stands on every tick before the sweep and from the
// beat's last tick on, and differs from it on every tick of the beat; the page said no error.
//   bash assets-src/mount-destrier/wing-sweep-pack.sh && node assets-src/mount-destrier/wing-sweep-ride.mjs
//   node assets-src/mount-destrier/wing-beat-film.mjs [--base /out/work/rider/sweep/assets/]
// The film: the cut at TRUE SIZE beside the same enlarged (`times`), at the game's own steps a second, the sweeps one
// after the other; the pictures trimmed at their right and lower side to the least of them (a pixel at most).
// after the other. Into out/work/rider/film/ (scratch: NO FILM IS COMMITTED); its facts into proof/wing-beat-film.json.
// NO PLAYER'S RIDE: what this script makes hangs on wing-sweep-ride.mjs (tests/sim/cards/outside-rides.list.ts). After it,
// `python3 assets-src/mount-destrier/hand-set.py` lays HAND-SET and the facts line (playersRide: false) into its record;
// tests/world/rider/hand-set.test.ts is red until then.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';
import { args, at, config } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
const packBase = typeof a.base === 'string' ? a.base : '/out/work/rider/sweep/assets/';
const DIR = 'out/work/rider/sweep';
const FILM = 'out/work/rider/film';
const pick = JSON.parse(readFileSync(at('assets-src/mount-destrier/wing-beat-film.json'), 'utf8'));
const game = JSON.parse(readFileSync(at('assets-src/mount-destrier/proof/wing-game.json'), 'utf8'));   // the beat as the cut's sheet proved it
const file = JSON.parse(readFileSync(at(`${DIR}/ride.json`), 'utf8'));
const ride = JSON.parse(readFileSync(at(`${DIR}/ride-facts.json`), 'utf8'));
const w = config().windows[pick.window];
if (!w) throw new Error(`no window ${pick.window} in config/showcase.json`);
const OVER = game.overAtTick;           // the first tick after the cue: the wing at rest again
const SAME_PLACE = 1e-9;

const server = await createServer({
  configFile: false, root: at('.'), logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/rider/dev/level.html'] },
  cacheDir: at('out/work/rider/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const frames = mkdtempSync(join(tmpdir(), 'wing-beat-film-'));
let failed = false;
try {
  const context = await browser.newContext({ viewport: { width: w.width, height: w.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  await page.route('**/*', (route) => (/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(route.request().url()) ? route.continue() : route.abort()));
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${base}/src/world/rider/dev/level.html`);
  await page.waitForFunction(() => Boolean(window.riderLevel), null, { timeout: 120000 });
  const loaded = await page.evaluate((f) => window.riderLevel.load(f), file);
  const world = await page.evaluate((b) => window.riderLevel.world(b), packBase);
  if (!world.ready || !world.stood || !world.rider) throw new Error(`the world did not stand with a painter for the rider: ${JSON.stringify(world)}`);
  const cut = (since) => page.evaluate(([s, b]) => { window.riderLevel.wing(null, s, null); return window.riderLevel.cut(0, b); }, [since, pick.boxL]);
  const sha = (url) => createHash('sha256').update(pngBytes(url)).digest('hex');
  const facts = { note: 'MADE BY assets-src/mount-destrier/wing-beat-film.mjs. THE FILM IS NOT COMMITTED (scratch under out/work/rider/film/; it goes with the mail). Every picture is the game\'s own of one tick of a ride by the rules, cut round him, with the sweep\'s tick told to the painter by the proof page; in the game as it stands the wing rests folded.',
    browser: version, drawing, window: w.name, width: w.width, height: w.height, treeData: loaded.treeData, sameData: loaded.sameData, picturesASecond: loaded.hz, boxL: pick.boxL, times: pick.times, beatOverAtTick: OVER, sweeps: [] };
  let n = 0, size = null;
  for (const which of pick.sweeps) {
    const sweep = ride.sweeps.find((s) => s.n === which);
    if (!sweep) throw new Error(`the ride holds no sweep ${which}`);
    const one = { n: which, tick: sweep.tick, step: sweep.step, speedLPerS: sweep.speed, foes: sweep.foes, pictures: 0, keys: [], ticksTheWingIsNotAtRest: 0 };
    for (let age = -pick.leadTicks; age < OVER + pick.tailTicks; age++) {
      const stood = await page.evaluate((t) => window.riderLevel.toTick(t, 100000), sweep.tick + age);
      if (stood.tick !== sweep.tick + age || stood.end !== null) throw new Error(`the page stands at tick ${stood.tick}, not ${sweep.tick + age} (end ${stood.end})`);
      if (age === 0) {
        const where = await page.evaluate(() => window.riderLevel.where());
        const off = Math.max(Math.abs(where.x - sweep.x), Math.abs(where.y - sweep.y));
        if (stood.step !== sweep.step || off > SAME_PLACE) throw new Error(`the page rides another ride: at tick ${sweep.tick} step ${stood.step} (the ride: ${sweep.step}), his place off by ${off} L`);
      }
      const today = await cut(null);
      const told = await cut(age < 0 ? null : age);
      const inBeat = age >= 0 && age < OVER;
      const same = sha(today.url) === sha(told.url);
      if (inBeat === same) throw new Error(`sweep ${which}, ${age} ticks after it: the picture with the tick told ${same ? 'is' : 'is not'} the picture of the game as it stands`);
      if (inBeat) one.ticksTheWingIsNotAtRest++;
      // the cut's sides step by a pixel with his place on the screen: the film takes the least of them (below)
      size = size === null ? [told.w, told.h] : [Math.min(size[0], told.w), Math.min(size[1], told.h)];
      writeFileSync(join(frames, `${String(n++).padStart(5, '0')}.png`), pngBytes(told.url));
      facts.pxPerL = told.pxPerL;
      if (one.keys[one.keys.length - 1] !== told.state) one.keys.push(told.state);
      one.pictures++;
    }
    one.keysSeen = [...new Set(one.keys)].sort();
    delete one.keys;
    facts.sweeps.push(one);
    console.log(`sweep ${which}: tick ${sweep.tick}, speed ${sweep.speed.toFixed(2)} L a second, ${one.pictures} pictures, the wing not at rest on ${one.ticksTheWingIsNotAtRest}; keys ${one.keysSeen.join(',')}`);
  }
  await page.evaluate(() => window.riderLevel.wing(null, null, null));
  if (errors.length) throw new Error(`the page said: ${errors.slice(0, 5).join(' | ')}`);
  await context.close();
  // the true-size pane on paper beside the enlarged pane (each pixel made larger, nothing smoothed)
  size[1] -= size[1] % 2;
  const trim = spawnSync('python3', ['-c', 'import sys, glob\nfrom PIL import Image\nw, h = int(sys.argv[2]), int(sys.argv[3])\nfor f in glob.glob(sys.argv[1] + "/*.png"):\n    im = Image.open(f)\n    if im.size != (w, h):\n        im.crop((0, 0, w, h)).save(f)\n', frames, String(size[0]), String(size[1])], { encoding: 'utf8' });
  if (trim.status !== 0) throw new Error(`the trim of the pictures to ${size.join('x')}: ${trim.stderr}`);
  const t = pick.times, wide = size[0] + size[0] * t, high = size[1] * t;
  if (wide % 2 || high % 2) throw new Error(`the film of ${wide}x${high} has an odd side`);
  const name = `Dusk Knight - The wing's beat at the gallop, laid BACK, drawn by the game at true size and ${t * 100} percent, wide screen - ${wide}x${high}.mp4`;
  mkdirSync(at(FILM), { recursive: true });
  const filter = `[0:v]split[a][b];[a]pad=iw:ih*${t}:0:(oh-ih)/2:color=${pick.paper}[small];[b]scale=iw*${t}:ih*${t}:flags=neighbor[big];[small][big]hstack`;
  const enc = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(loaded.hz), '-i', join(frames, '%05d.png'), '-filter_complex', filter, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', String(pick.crf), '-movflags', '+faststart', at(`${FILM}/${name}`)], { encoding: 'utf8' });
  if (enc.status !== 0) throw new Error(`ffmpeg: ${enc.stderr}`);
  const bytes = statSync(at(`${FILM}/${name}`)).size;
  if (bytes >= pick.most) throw new Error(`the film is ${bytes} bytes`);
  Object.assign(facts, { file: name, bytes, size: [wide, high], pictures: n, seconds: n / loaded.hz });
  writeFileSync(at('assets-src/mount-destrier/proof/wing-beat-film.json'), `${JSON.stringify(facts, null, 1)}\n`);
  console.log(`film: ${FILM}/${name}: ${bytes} bytes, ${n} pictures at ${loaded.hz} a second`);
} catch (e) {
  console.error(String(e?.stack ?? e));
  failed = true;
} finally {
  rmSync(frames, { recursive: true, force: true });
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
