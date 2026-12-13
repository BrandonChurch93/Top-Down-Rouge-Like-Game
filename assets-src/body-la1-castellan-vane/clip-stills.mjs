// THE GAME'S OWN STILLS OF CLIPS OF CASTELLAN VANE, each beside the guard of its phase: the clips cure2.json names
// (the lead's word of Dec 5, 2026, 7:06 PM MT on the trial of the keys whose helm stands under the guard's: `the
// games own stills beside the guard, wide and upright phone, 100 and 300 percent, as cure 1 had`). It is
// sweep-stills.mjs made to ride on through his phases for any clip: it drives the bodies' dev page as its owner's
// own lord-still.mjs does (src/world/bodies/dev/, read here and not changed): the real rules of his level, the seed,
// the game's painted floor and marks, the page's meeting rider kept alive, and the lord as the code lays him
// (src/world/bodies/lord.ts) from the pack the page makes of assets-src/. Nothing of the rules is touched and no
// picture is laid by this script.
//   node assets-src/body-la1-castellan-vane/clip-stills.mjs --out out/work/bodies-q4/vane-cure2/<name>
//        [--seed 1] [--level LA1.10] [--windows wide,phoneUpright] [--within 1500] [--nopack] [--clips <a file of clips>] [--round]
// `--round` (rec-stills.json): the page's rider rides 'meet' until the first step at which the page lays him, then the page's slow
// round to the end (the page's own two ways, src/world/bodies/dev/dev.ts, nothing else steers him): a rider who does
// not come into a card's range is played that card's fallback. The record names the way under `rider`. On the round
// the view follows a rider who is far from him, so a still is taken with `--round` only at a tick at which he stands
// WHOLE in the window (the box read for a flash and the floor the sheets keep under his feet lie inside it); a card
// with no such tick of a key is let go as one whose every tick flashed, and the next playing is taken.
// HOW: it rides from step to step of the fight (the page's rideToPose) and asks the page which key his painter laid
// (where().key). The latest step that shows a clip's guard key is held as that guard's still; where no step of a
// phase begins with its guard (the rider's hits keep him flinching between his cards), the guard is stilled as he
// picks it up at the end of the card's own recovery. At the first step
// that shows a key of a clip's card (the keys' names begin with it) it rides on a tick at a time for as long as his
// key is of that card and takes a still of each key the clip names, AT THE KEY'S FIRST TICK AT WHICH NO HIT'S FLASH
// LIES ON HIM (the meeting rider strikes him; for the ticks of a hit's flash the game lays his white shape over the
// key). THE PAGE IS ASKED FIRST (where().flash, the flag of a hit as the scene hands it to his painter: under the
// game's hit look he is laid pale and not wholly white), then the picture, as sweep-stills.mjs says: each still is
// decoded and the share of wholly white px in a box over his feet is taken; a still over `WHITE_SHARE` is passed over. A key the clip names under
// `maybe` is stilled where the game lays it in that playing and is not waited for. A card that ends with a key
// of the clip unstilled (every tick of it flashed, or the card broken off) is let go and the next time the card
// comes is taken. The ride ends when every clip is whole.
// Writes <out>/clip-<window>-<c>-<n>-<key>.png and <out>/CLIPS.json (each still: its clip, its tick, the key laid,
// his place in px, the px a L, his facing, the key's first tick).
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';
import { pageRowOf } from '../../src/world/bodies/dev/rows.mjs';
import { decodePng } from '../../pipeline/art/lib/png.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies-q4/vane-cure2/stills';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const level = typeof a.level === 'string' ? a.level : 'LA1.10';
const within = typeof a.within === 'string' ? Number(a.within) : 1500;
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
/** The clips: cure2.json beside this script, or the file `--clips` names (singles.json, the mapper's row O1705) (each: its name, its guard's key, its card's beginning of a key's name, the keys stilled), names of his part and no number of the game. */
const CLIPS_FILE = typeof a.clips === 'string' ? a.clips : 'assets-src/body-la1-castellan-vane/cure2.json';
const CLIPS = JSON.parse(readFileSync(at(CLIPS_FILE), 'utf8')).clips;
/** The way the page's rider rides, as the record names it. */
const ROUND = Boolean(a.round);
const RIDER = ROUND ? 'meet to the first step the page lays him at, then round' : 'meet';
/** The most ticks ridden one by one through one card: the script's own stop, no number of the game. */
const MOST_TICKS = 2000;
/** PICKS of this script: the box over his feet that is read for a flash, in L (half its breadth, its top and its bottom over the feet), and the share of wholly white px in it over which he is called flashed. */
const BOX_HALF_L = 1.2, BOX_TOP_L = 2.4, BOX_BOTTOM_L = 0.3;
const WHITE_SHARE = 0.03;
/** With `--round`: the floor under his feet, in L, that lies inside the window where he is called whole (look-stills-sheet.py's `BELOW_L`, the floor its cell keeps there; a test holds the two as one). */
const BELOW_L = 0.45;

if (!a.nopack) {
  const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
  if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
}
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const stills = [];
const said = {};
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
    const row = pageRowOf(name);
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${base}/src/world/bodies/dev/index.html`);
    await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 120000 });
    await page.evaluate(() => window.bodiesDev.load());
    await page.evaluate(() => { window.bodiesDev.floorOn(); window.bodiesDev.marksOn(); });
    const hz = await page.evaluate(() => window.bodiesDev.setting('sim_step_hz'));
    await page.evaluate(([s, r, l]) => { window.bodiesDev.ride('meet'); window.bodiesDev.startRun(r, s, true, null, l); window.bodiesDev.paint('on'); }, [seed, row, level]);
    const shot = async (id) => {
      const s = await page.evaluate((i) => { const url = window.bodiesDev.png(0); return { url, at: window.bodiesDev.where(i) }; }, id);
      if (!s.at) return s;
      // the share of wholly white px in the box over his feet
      const p = decodePng(pngBytes(s.url));
      const x0 = Math.max(0, Math.round(s.at.px - BOX_HALF_L * s.at.pxPerL)), x1 = Math.min(p.width, Math.round(s.at.px + BOX_HALF_L * s.at.pxPerL));
      const y0 = Math.max(0, Math.round(s.at.py - BOX_TOP_L * s.at.pxPerL)), y1 = Math.min(p.height, Math.round(s.at.py - BOX_BOTTOM_L * s.at.pxPerL));
      let white = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * p.width + x) * 4; if (p.data[o] === 255 && p.data[o + 1] === 255 && p.data[o + 2] === 255) white++; }
      return { ...s, white: (x1 > x0 && y1 > y0) ? white / ((x1 - x0) * (y1 - y0)) : 0 };
    };
    // THE PAGE'S OWN WORD FIRST (where().flash: the scene handed his painter the flag of a hit), then the picture:
    // under the game's hit look a lord is laid pale, not wholly white, and the share of white px alone lets him pass
    // (MEASURED Dec 10, 2026: the sweep's fourth tell of look-stills.json was stilled pale by the picture's word alone).
    const lit = (s) => s.at.flash === true || s.white > WHITE_SHARE;
    // `--round` alone: he stands whole in the window (without it every tick is taken as before)
    const stands = (s) => !ROUND || (s.at.px - BOX_HALF_L * s.at.pxPerL >= 0 && s.at.px + BOX_HALF_L * s.at.pxPerL <= width
      && s.at.py - BOX_TOP_L * s.at.pxPerL >= 0 && s.at.py + BELOW_L * s.at.pxPerL <= height);
    // what the page lays at this tick, with no picture read back: his key and the flag (show() draws, where() answers)
    const look = (id) => page.evaluate((i) => { window.bodiesDev.show(0); return { at: window.bodiesDev.where(i) }; }, id);
    const steps = [];
    const guards = {};
    const whole = {};
    let rounding = false;
    while (CLIPS.some((c) => !whole[c.name])) {
      const step = await page.evaluate(([w]) => window.bodiesDev.rideToPose(w, 0), [within]);
      if (!step) break;
      let s = await shot(step.id);
      // `--round`: from the first step at which the page lays HIM (a giant of the level before him gives steps too and lays no key of his)
      if (ROUND && !rounding && s.at) { rounding = true; await page.evaluate(() => window.bodiesDev.ride('round')); }
      steps.push(`${step.since}:p${step.phase}-${step.pose}:${s.at?.key ?? ''}`);
      if (!s.at) continue;
      if (CLIPS.some((c) => c.guard === s.at.key)) { if (!lit(s) && stands(s)) guards[s.at.key] = { ...s, tick: step.tick, first: step.tick, pose: step.pose, phase: step.phase, card: step.card }; continue; }
      const clip = CLIPS.find((c) => !whole[c.name] && s.at.key.startsWith(c.card));
      if (!clip) continue;
      const got = {};
      const wanted = [...clip.keys, ...(clip.maybe ?? [])];
      let tick = step.tick, key = '', first = tick;
      // on through the card and through the guard he picks up at its recovery's end (lord.ts): a phase whose guard no step begins with is stilled there
      for (let n = 0; n < MOST_TICKS && s.at && (s.at.key.startsWith(clip.card) || s.at.key === clip.guard); n++) {
        if (s.at.key !== key) { key = s.at.key; first = tick; }
        if ((wanted.includes(key) || key === clip.guard) && !got[key] && s.at.flash !== true && stands(s)) {
          // the picture is read back only at a tick that may be stilled
          if (s.url === undefined) s = await shot(step.id);
          if (!lit(s)) got[key] = { ...s, tick, first, pose: s.at.state, phase: step.phase, card: step.card };
        }
        tick = (await page.evaluate((sec) => window.bodiesDev.rideTo(sec), (tick + 1) / hz)).tick;
        s = await look(step.id);
      }
      const guard = guards[clip.guard] ?? got[clip.guard];
      const lack = [...clip.keys.filter((k) => !got[k]), ...(guard ? [] : [clip.guard])];
      console.log(`vane clip stills: ${name}: ${clip.name} from tick ${step.tick}: ${lack.length ? `let go, no still of ${lack.join(', ')}` : 'whole'}`);
      if (lack.length === 0) whole[clip.name] = [guard, ...wanted.filter((k) => got[k]).map((k) => got[k])];
    }
    said[name] = steps;
    CLIPS.forEach((c, ci) => {
      const mine = whole[c.name];
      if (!mine) { failed = true; console.error(`vane clip stills: ${name}: ${c.name} was not reached whole; the steps: ${steps.slice(-60).join(' ')}`); return; }
      mine.forEach((m, i) => {
        const file = `${OUT}/clip-${name}-${ci + 1}-${i + 1}-${m.at.key}.png`;
        writeFileSync(at(file), pngBytes(m.url));
        stills.push({ file, clip: c.name, window: name, width, height, capRow: row, seed, level, tick: m.tick, keyFirstTick: m.first, whiteShare: Number(m.white.toFixed(4)), pose: m.pose, phase: m.phase, card: m.card, at: m.at });
      });
      console.log(`vane clip stills: ${name}: ${c.name}: ${mine.map((m) => `${m.tick}(${m.tick - m.first} passed, white ${m.white.toFixed(3)}):${m.at.key}`).join(' ')}`);
    });
    if (errors.length) { failed = true; console.error(`vane clip stills: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/CLIPS.json`), JSON.stringify({ browser: version, drawing, seed, level, rider: RIDER, keptAlive: true, windows: WINDOWS, clipsFile: CLIPS_FILE, clips: CLIPS, steps: said, stills }, null, 2) + '\n');
  console.log(`vane clip stills: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
