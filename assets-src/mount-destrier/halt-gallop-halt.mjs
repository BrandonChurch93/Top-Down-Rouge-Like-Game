// THE PICTURES OF THE SHEET `Holy stage 3 from the halt to the gallop to the halt` (the lead's order of Dec 9, 2026,
// 3:42 PM MT for the joined gallop arc: `one fresh sheet (computer and upright phone, true size, from halt to gallop
// to halt)`). A SCRATCH DRIVER, the sibling of gallop-arc-film.mjs: it opens the rider's own proof page
// (src/world/rider/dev/level.html) in one of the sheet's windows and RIDES, a picture a tick of the game, from the
// ride's first tick on:
//   he stands `haltSweeps` rounds; a steering is given and he sets off and gallops BY THE RULES `gallopSweeps` rounds;
//   the stick is let go and he comes to a stand BY THE RULES; he stands to the end of that round.
// THE RIDE IS MY OWN, and the sheet says so: the stored ride's own start, seed, data and window's field, and of its
// inputs ONE steering alone, moved to the end of the first round, and the letting go. Which steering: the stored ride
// brings foes onto the field from its first second, so the driver first rides each of the stored ride's ways of
// steering without a picture and keeps the one that holds every foe furthest outside the cut (the first of them in
// the stored ride where two are alike). No way of steering is typed here.
// What the page's hand tells, and nothing else: the Holy stage of the rig's raised wings (the ride holds no Holy
// weapon) and the age of the wing's sweep, a beat after every `restTicks` ticks of rest, from the first picture to the
// last. His speed, his keys, his place, the floor under him and the view are the rules' and the scene's own: no pose,
// no place, no other beat is laid. The rig is not touched. THE SWING OF THE WINGS BETWEEN THE GAITS is the scene's
// own too: its word `gaitFrom` on his item (src/contracts/world.ts), read back from the page as the painter was
// given it for each picture (`riderLevel.gait()`), and the rig's length of the swing.
// It stops unless: the page said no error; he stood at the first and at the last picture; he rode at the rules' whole
// riding speed of this ride on some pictures between; every key of the rig's `halt` and of its `gallop` was laid; no
// hit fell on him; on every picture every foe of the field stood `clearL` L or more outside the cut; the scene told
// a `gaitFrom` when he set off and a later one when he stood again; and the swing was over on the last picture.
//   node assets-src/mount-destrier/halt-gallop-halt.mjs --window <a window of halt-gallop-halt.json> [--base /public/assets/]
// Into out/work/rider/halt-gallop-halt/cuts-<window>/ (scratch, never committed): the pictures and ride.json;
// halt-gallop-halt.py makes the sheet of them.
// THE FILM OF THE SAME RIDE (the lead's kp38 of Dec 10, 2026, 10:57 PM MT, the keeper's row O2003: `a film of the
// gallop at true speed and at a quarter, the computer window`; its rule of 10:39 PM MT: `no look that moves is listed
// on stills alone`):
//   node assets-src/mount-destrier/halt-gallop-halt.mjs --window wide --film [--short <pictures>]
// --film: the same ride, and beside every cut THE WHOLE WINDOW as the game draws it on that tick is kept (a JPEG of the
//   picks' `film.jpeg`), all of it under out/work/rider/halt-gallop-halt/film-<window>/ so that the sheet's cuts stay
//   as they lie. After the checks above two films are cut of those pictures and of no other, into out/work/rider/film/
//   (scratch, never committed; they go with the mail): one at the game's own steps a second, one the picks'
//   `film.slower` times slower, each step of the game held that many pictures and none made up between two steps.
//   It stops unless more than the half of the neighbouring whole pictures differ. The whole pictures are removed after.
//   THE FILM'S RIDE IS THE SHEET'S OWN, one round at the gallop: tried on Dec 10, 2026 with three rounds and with two,
//   the driver stopped both times by its own rule of the foes (a foe stood inside the cut; on three rounds he also
//   rode up against a wall of the field). So the film is the motion of the listed sheet and of nothing longer.
// --short <pictures>: a measure of what the film writes: the ride stops after that many pictures, says their bytes,
//   cuts no film, checks nothing of the ride and writes no ride.json; the whole pictures stay for the measure.
// THE OFFER FOR THE LAID WING THAT READS AS A PALE SKIRT (the lead's order of Dec 10, 2026, 11:56 PM MT: `then one offer
// for the laid wing that reads as a pale skirt`; the pick: wing-over.json):
//   node assets-src/mount-destrier/halt-gallop-halt.mjs --window <key> --wingover
// --wingover: the same ride, and on every tick he is cut ONCE MORE under the offer, handed to the painter by the page's
//   hand for that one picture (`riderLevel.wingOver`; index.ts, WingOver) and taken back at once; all of it under
//   out/work/rider/halt-gallop-halt/over-<window>/ (the offer's cuts in offer/), so that the sheet's cuts stay as they
//   lie. The ride is ONE: the rules are stepped once, and a picture reads the state and changes nothing in it.
//   wing-over.py makes the sheets of them.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
const packBase = typeof a.base === 'string' ? a.base : '/public/assets/';
const pick = JSON.parse(readFileSync(at('assets-src/mount-destrier/halt-gallop-halt.json'), 'utf8'));
if (!pick.windows.includes(a.window)) throw new Error(`--window: one of ${pick.windows.join(', ')}`);
const film = a.film !== undefined, short = a.short === undefined ? null : Number(a.short);
if (short !== null && !(film && Number.isInteger(short) && short > 0)) throw new Error('--short <pictures>: a whole number, with --film');
if (film && !(pick.film && Number.isInteger(pick.film.slower) && pick.film.slower > 1)) throw new Error('halt-gallop-halt.json holds no `film` with a whole `slower` over 1');
const wingOver = a.wingover !== undefined;
if (wingOver && film) throw new Error('--wingover: not with --film');
const overPick = wingOver ? JSON.parse(readFileSync(at('assets-src/mount-destrier/wing-over.json'), 'utf8')) : null;
const OUT = `out/work/rider/halt-gallop-halt/${film ? 'film' : wingOver ? 'over' : 'cuts'}-${a.window}`;
const WHOLE = `${OUT}/whole`, FILM = 'out/work/rider/film';
const rig = JSON.parse(readFileSync(at('src/world/rider/rig.json'), 'utf8'));
const replay = 'replays/la1-1-none-seed-0.json';
const file = JSON.parse(readFileSync(at(replay), 'utf8'));
const w = config().windows[a.window];
if (!w) throw new Error(`no window ${a.window} in config/showcase.json`);
const stage = rig.wing.raised.fromStage;
// the stored ride's ways of steering, each once, in the order the ride first gives them
const ways = [];
for (const i of file.inputs) if (i.type === 'steer' && (i.x !== 0 || i.y !== 0) && !ways.some((w) => w.x === i.x && w.y === i.y)) ways.push({ x: i.x, y: i.y, firstTick: i.tick });
if (!ways.length) throw new Error('the ride holds no steering');

const server = await createServer({
  configFile: false, root: at('.'), logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/rider/dev/level.html'] },
  cacheDir: at('out/work/rider/.vite'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
/** --short: the ride is broken off after its pictures, for the measure alone. */
class Short extends Error {}
/** The bytes of the whole pictures kept: how many, all of them, the largest. */
const kept = () => { const sizes = readdirSync(at(WHOLE)).map((n) => statSync(at(`${WHOLE}/${n}`)).size); return { pictures: sizes.length, bytes: sizes.reduce((to, b) => to + b, 0), largest: Math.max(0, ...sizes) }; };
let failed = false;
try {
  rmSync(at(OUT), { recursive: true, force: true });
  mkdirSync(at(OUT), { recursive: true });
  if (film) mkdirSync(at(WHOLE), { recursive: true });
  if (wingOver) mkdirSync(at(`${OUT}/offer`), { recursive: true });
  const context = await browser.newContext({ viewport: { width: w.width, height: w.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  await page.route('**/*', (route) => (/^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(route.request().url()) ? route.continue() : route.abort()));
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`${base}/src/world/rider/dev/level.html`);
  await page.waitForFunction(() => Boolean(window.riderLevel), null, { timeout: 120000 });
  const hz = (await page.evaluate((f) => window.riderLevel.load(f), file)).hz;
  // the beat as the painter plays it (the rig's shares of the cue)
  const cue = rig.wing.cueS * hz;
  const opened = Math.ceil(rig.wing.beat[0][1] * cue), closing = Math.ceil(rig.wing.beat.slice(0, -1).reduce((to, b) => to + b[1] * cue, 0)), over = Math.ceil(rig.wing.beat.reduce((to, b) => to + b[1] * cue, 0));
  const round = pick.restTicks + over;
  const ageAt = (k) => (k % round < pick.restTicks ? null : k % round - pick.restTicks);
  const setOff = pick.haltSweeps * round, letGoAt = setOff + pick.gallopSweeps * round;
  const rideOf = (way) => ({ ...file, inputs: [{ type: 'steer', x: way.x, y: way.y, tick: setOff }, { type: 'steer', x: 0, y: 0, tick: letGoAt }] });
  /** How far outside the cut, in L, the nearest foe of the field stands now (Infinity: no foe). */
  const clearNow = () => window.riderLevel.near(Infinity).foes.reduce((least, e) => Math.min(least, Math.max(box[0] - e.dx, e.dx - box[2], box[1] - e.dy, e.dy - box[3])), Infinity);
  // each way of steering ridden without a picture, a round past the letting go: the one that keeps the foes furthest out
  const tried = [];
  for (const way of ways) {
    await page.evaluate((f) => window.riderLevel.load(f), rideOf(way));
    const got = await page.evaluate(new Function('[box, to]', `const clearNow = ${clearNow.toString()}; let least = Infinity, hits = 0; for (let s = 0; s <= to; s++) { hits = window.riderLevel.stepTo(s).hits.length; least = Math.min(least, clearNow()); } return { least, hits };`), [pick.boxL, letGoAt + round]);
    tried.push({ ...way, leastClearL: got.least, hits: got.hits });
  }
  const way = tried.reduce((best, t) => ((t.hits === 0 && best.hits !== 0) || (t.hits === best.hits && t.leastClearL > best.leastClearL) ? t : best));
  const loaded = await page.evaluate((f) => window.riderLevel.load(f), rideOf(way));
  const world = await page.evaluate((b) => window.riderLevel.world(b), packBase);
  if (!world.ready || !world.stood || !world.rider) throw new Error(`the world did not stand with a painter for the rider: ${JSON.stringify(world)}`);
  let now = await page.evaluate(() => window.riderLevel.stepTo(0));
  const sha = (url) => createHash('sha256').update(pngBytes(url)).digest('hex');
  const ticks = [], keys = new Set();
  let k = 0, last = await page.evaluate(() => window.riderLevel.where());
  /** One picture of the tick he is at; then one step of the ride. */
  const shoot = async (phase) => {
    const age = ageAt(k);
    const got = await page.evaluate(([stage, age, box]) => { window.riderLevel.wing(stage, age, null); return window.riderLevel.cut(0, box); }, [stage, age, pick.boxL]);
    const name = `${String(k).padStart(4, '0')}.png`;
    writeFileSync(at(`${OUT}/${name}`), pngBytes(got.url));
    let offered = null;
    if (wingOver) {
      // the same tick once more under the offer, by the page's hand for this one picture
      const url = await page.evaluate(([offer, box]) => { window.riderLevel.wingOver(offer); const cut = window.riderLevel.cut(0, box); window.riderLevel.wingOver(null); return cut.url; }, [overPick.offer, pick.boxL]);
      writeFileSync(at(`${OUT}/offer/${name}`), pngBytes(url));
      offered = sha(url);
    }
    let whole = null;
    if (film) {
      // the whole window on the same tick under the same word of the wing (told in the line above)
      const url = await page.evaluate((q) => window.riderLevel.jpeg(0, q), pick.film.jpeg);
      const bytes = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
      writeFileSync(at(`${WHOLE}/${String(k).padStart(4, '0')}.jpg`), bytes);
      whole = createHash('sha256').update(bytes).digest('hex');
    }
    const here = await page.evaluate(() => window.riderLevel.where());
    // the words of the wings' swing as the painter was given them for this picture: the scene's `gaitFrom` and the sink's tick
    const gait = await page.evaluate(() => window.riderLevel.gait());
    const clear = await page.evaluate(new Function('box', `return (${clearNow.toString()})();`), pick.boxL);
    const one = { k, step: now.step, phase, age, key: got.state, movedL: Math.hypot(here.x - last.x, here.y - last.y), foes: now.enemies, clearL: Number.isFinite(clear) ? clear : null, hits: now.hits.length, sha256: sha(got.url), w: got.w, h: got.h, pxPerL: got.pxPerL, gaitFrom: gait?.gaitFrom ?? null, drawnAt: gait?.now ?? null, ...(film ? { whole } : {}) };
    if (wingOver) one.offerSha256 = offered;
    ticks.push(one); keys.add(got.state);
    last = here; k += 1;
    now = await page.evaluate((s) => window.riderLevel.stepTo(s), now.step + 1);
    if (short !== null && k >= short) throw new Short();
    return one;
  };
  // 1. he stands
  while (k < setOff) await shoot('halt');
  // 2. the steering is given: he sets off and gallops
  while (k < letGoAt) await shoot('ride');
  // 3. the stick is let go: he comes to a stand
  for (let i = 0; ; i++) {
    if (i > 20 * loaded.hz) throw new Error('he did not come to a stand');
    const one = await shoot('stop');
    if (i > 0 && one.movedL === 0) break;
  }
  // 4. he stands, to the end of the round
  while (k % round !== 0) await shoot('halt again');
  await page.evaluate(() => window.riderLevel.wing(null, null, null));
  if (errors.length) throw new Error(`the page said: ${errors.slice(0, 5).join(' | ')}`);
  const most = Math.max(...ticks.map((t) => t.movedL));
  const wholeL = ticks.filter((t) => t.movedL === most).length;
  if (ticks[0].movedL !== 0 || ticks[ticks.length - 1].movedL !== 0) throw new Error('he does not stand at the first or at the last picture');
  if (!(most > 0) || wholeL < 2) throw new Error(`the most he moved in a step, ${most} L, stood on ${wholeL} picture(s): no steady gallop`);
  for (const key of [...rig.halt, ...rig.gallop]) if (!keys.has(key)) throw new Error(`the key ${key} was laid on no picture; laid: ${[...keys].join(',')}`);
  const hit = ticks.filter((t) => t.hits !== 0).length;
  if (hit) throw new Error(`${hit} pictures after a hit on him`);
  // THE SWING OF THE WINGS BETWEEN THE GAITS is the scene's word and the rig's length: told on the first picture he
  // rides and on the first he stands again, each time anew, and over before the ride's last picture
  const swing = rig.wing.raised.swingS * loaded.hz;
  const rode = ticks.find((t) => t.k > setOff && t.movedL > 0), stoodAgain = ticks.find((t) => t.k > letGoAt && t.movedL === 0);
  if (!(swing > 0)) throw new Error('the rig tells no length of the swing');
  if (!rode || rode.gaitFrom === null || !stoodAgain || stoodAgain.gaitFrom === null) throw new Error('the scene told the painter no gaitFrom when he set off or when he stood again: the wings would lie by his speed alone');
  if (!(stoodAgain.gaitFrom > rode.gaitFrom)) throw new Error(`the item's gaitFrom did not move when he stood again: ${rode.gaitFrom}, ${stoodAgain.gaitFrom}`);
  const end = ticks[ticks.length - 1];
  if (!(end.drawnAt - end.gaitFrom >= swing)) throw new Error('the swing is not over on the last picture');
  const leastClear = ticks.reduce((least, t) => (t.clearL === null ? least : Math.min(least, t.clearL)), Infinity);
  if (!(leastClear >= pick.clearL)) throw new Error(`a foe stood ${leastClear} L outside the cut, nearer than ${pick.clearL} L; the ways tried: ${JSON.stringify(tried)}`);
  const facts = { note: 'MADE BY assets-src/mount-destrier/halt-gallop-halt.mjs: scratch, never committed.', browser: version, drawing, window: w.name, windowKey: a.window, width: w.width, height: w.height, replay, starter: file.start.loadout.starter, base: packBase, treeData: loaded.treeData, sameData: loaded.sameData, hz: loaded.hz, swingTicks: swing,
    stage, boxL: pick.boxL, cueTicks: cue, opened, closing, over, round, restTicks: pick.restTicks, setOff, letGoAt, steer: { x: way.x, y: way.y, firstTick: way.firstTick }, tried, leastClearL: Number.isFinite(leastClear) ? leastClear : null, clearL: pick.clearL, field: loaded.field, mostL: most, wholeTicks: wholeL, keys: [...keys].sort(), ticks };
  if (wingOver) { facts.wingOver = overPick.offer; facts.painterSha256 = createHash('sha256').update(readFileSync(at('src/world/rider/index.ts'))).digest('hex'); }
  if (film) {
    // THE TWO FILMS, of the whole pictures of this ride and of no other
    const differ = ticks.filter((t, i) => i > 0 && t.whole !== ticks[i - 1].whole).length;
    if (!(differ * 2 > ticks.length - 1)) throw new Error(`only ${differ} of ${ticks.length - 1} neighbouring whole pictures differ: no film of a motion`);
    const size = kept();
    mkdirSync(at(FILM), { recursive: true });
    const words = `Dusk Knight - Holy stage 3 from the halt to the gallop to the halt, the game's own motion`;
    const cutFilm = (name, rate) => {
      const mp4 = `${FILM}/${name} - ${w.width}x${w.height}.mp4`;
      const enc = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(rate), '-i', at(`${WHOLE}/%04d.jpg`), '-r', String(loaded.hz), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', String(pick.film.crf), '-movflags', '+faststart', at(mp4)], { encoding: 'utf8' });
      if (enc.status !== 0) throw new Error(`ffmpeg: ${enc.stderr}`);
      return { file: mp4, bytes: statSync(at(mp4)).size, stepsASecond: rate, seconds: ticks.length / rate };
    };
    facts.film = {
      jpeg: pick.film.jpeg, crf: pick.film.crf, slower: pick.film.slower, wholePictures: size.pictures, wholeBytes: size.bytes, neighboursThatDiffer: differ,
      films: [cutFilm(`${words} at true speed, ${w.name}`, loaded.hz), cutFilm(`${words} ${pick.film.slower} times slower, every step of the game held ${pick.film.slower} pictures, ${w.name}`, loaded.hz / pick.film.slower)],
    };
    if (!a.keep) rmSync(at(WHOLE), { recursive: true, force: true });
    for (const f of facts.film.films) console.log(`film: ${f.file}: ${f.bytes} bytes, ${ticks.length} steps at ${f.stepsASecond} a second, ${f.seconds} s`);
    console.log(`film: ${size.pictures} whole pictures of ${size.bytes} bytes (the largest ${size.largest}), ${differ} of ${ticks.length - 1} neighbours differ; ${a.keep ? 'kept' : 'removed'}`);
  }
  writeFileSync(at(`${OUT}/ride.json`), `${JSON.stringify(facts, null, 1)}\n`);
  console.log(`ride: ${ticks.length} pictures; the beat ${over} ticks (whole from ${opened} to ${closing}), a round ${round}; the most a step ${most} L on ${wholeL} pictures; keys ${facts.keys.join(',')}`);
  await context.close();
} catch (e) {
  if (e instanceof Short) {
    const size = kept();
    console.log(`short: ${size.pictures} whole pictures of ${w.width}x${w.height}, ${size.bytes} bytes together, the largest ${size.largest}; no film cut, nothing of the ride checked, no ride.json`);
  } else {
    console.error(String(e?.stack ?? e));
    failed = true;
  }
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
