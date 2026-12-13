// EVERY KEY OF CASTELLAN VANE THE GAME LAYS IN ONE FIGHT, EACH IN ONE STILL OF THE GAME (my own order under rule 24,
// Dec 10, 2026; the mapper's rows O1650 and O1704). WHY: twice on Dec 10 a record of mine said where a player meets a
// key and was wrong, because the game's own stills held only the keys a look row asked for. The tools' builder's
// tools/keys-laid.mjs COUNTS the keys a fight lays; this script SHOWS each once, as the game draws it.
// It drives the bodies' dev page as clip-stills.mjs beside it does (src/world/bodies/dev/, read here and not changed):
// the real rules of his level, the seed, the game's painted floor and marks, the page's rider kept alive, the lord as
// the code lays him (src/world/bodies/lord.ts) from the pack the page makes of assets-src/. Nothing of the rules is
// touched, no picture is laid by this script, and it reads the state and changes nothing in it.
//   node assets-src/body-la1-castellan-vane/every-key-stills.mjs --way at --windows wide --out out/work/bodies-q4/every/at-wide
//        [--way round] [--seed 1] [--level LA1.10] [--within 1500] [--peek 8] [--most 120000] [--nopack] [--norider]
// THE WAY: `at`, the page's own `meet` (at a lord where no painted elite lives); `round`, the page's `meet` until the
// first step at which the page lays him, then the page's slow `round` (as clip-stills.mjs --round). The record names it.
// HOW: from the first step at which the page lays him it rides on a tick at a time to the run's end, draws each tick
// and asks the page which key his painter laid (where().key) and whether a hit's flash lies on him (where().flash).
// A fight of his is tens of thousands of ticks and a tick drawn costs the most, so A STEP OF HIS FIGHT THAT WAS READ
// WHOLE BEFORE IS PASSED: a step is the fight's own card and pose (fightBody(), read and not drawn) with the key laid
// at its first tick; once such a step was drawn at every tick and every key it laid is stilled, a later step of the
// same name is ridden by the rules alone, drawn only every `--peek` ticks, and the pass ends at the first tick of
// another step or at a peek that shows a key not yet stilled. So a key laid for fewer ticks than the peek, inside a
// step whose first read did not lay it, can be missed: the record says how many steps were read whole and passed, and
// the keys the tools' count names that this ride did not still are named by the sheet, not hidden.
// A KEY IS STILLED ONCE, at the first tick drawn at which (1) the page says no hit's flash lies on him, (2) the key's
// own cell (the box of keys/index.json about the place the page gives for his feet, with the floor the sheets keep
// about it) lies whole in the window, and (3) the picture holds no white flash in the box over his feet. Only that
// cell is written (a small PNG, pixel for pixel), so a ride of ninety keys leaves little on the disk.
// THE PAGE'S RIDER NOT DRAWN (`--norider`, Dec 10, 2026, 6:55 PM MT): in the first sheets the page's plain rider stood
// over him in eleven cells of the upright phone's. With this word the ride is of src/world/rider/dev/bodies-unseen.html,
// which loads the bodies' page as it stands and names, for the knight's own line of the register and his mount's bar of health alone, a painter that
// lays nothing (src/world/rider/dev/unseen.ts). The rules ride the same and the rider still stands where he stood: he
// is not drawn, and the record says so (`riderDrawn`). His weapon's pictures, the marks and the numbers are laid as before.
// Writes <out>/key-<window>-<way>-<key>.png and <out>/EVERY.json: each key seen, the ticks it was drawn at, its first,
// how many of them lay under a flash or not whole in the window, and its still (tick, his place, the cell).
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';
import { pageRowOf } from '../../src/world/bodies/dev/rows.mjs';
import { crop, decodePng, encodePng } from '../../tools/lib/png.mjs';

const a = args();
const cfg = config();
const HERE = 'assets-src/body-la1-castellan-vane';
const WAYS = { at: 'meet', round: 'meet to the first step the page lays him at, then round' };
const WAY = typeof a.way === 'string' ? a.way : 'at';
if (!Object.hasOwn(WAYS, WAY)) { console.error(`vane every key: there is no way "${WAY}": ${Object.keys(WAYS).join(', ')}`); process.exit(1); }
const OUT = typeof a.out === 'string' ? a.out : `out/work/bodies-q4/every/${WAY}`;
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const level = typeof a.level === 'string' ? a.level : 'LA1.10';
const within = typeof a.within === 'string' ? Number(a.within) : 1500;
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
/** Whether the page's rider is drawn: not with the word `--norider` (the head of this file). */
const RIDER_DRAWN = !a.norider;
/** The page ridden: the bodies' own, or my page that loads it and adds the hand that hides the knight. */
const PAGE = RIDER_DRAWN ? 'src/world/bodies/dev/index.html' : 'src/world/rider/dev/bodies-unseen.html';
/** The script's own peek and stop, in ticks of the rules' clock: no number of the game. A step passed is still drawn every PEEK ticks. */
const PEEK = typeof a.peek === 'string' ? Number(a.peek) : 8;
const MOST = typeof a.most === 'string' ? Number(a.most) : 120000;
/** After this many askings in a row at which the page lays him not at all, the ride is over (he has fallen and faded). The script's own stop. */
const NONE_MOST = 600;
/** A step of his fight is read whole (every tick drawn) this many times before a later one of its name may be passed undrawn. The script's own. */
const WHOLE = 1;
/** The script's own: the page's rideTo(seconds) steps while `tick < seconds * hz`, and a whole tick asked as seconds may
 *  round a hair over and step one tick further, undrawn (MEASURED Dec 10: 43 ticks of 55,240 on the round, 3 of 16,088
 *  at him, in the first rides of this script). So the next tick is asked HALF a tick short, and a ride that jumps a tick fails. */
const HALF = 0.5;
/** PICKS, the sheets' own (look-stills-sheet.py, `PAD_L` and `BELOW_L`: the floor kept about a cell and under his feet, in L); a test holds them as one. */
const PAD_L = 0.2;
const BELOW_L = 0.45;
/** PICKS, clip-stills.mjs's own: the box over his feet read for a white flash, in L, and the share of wholly white px over which he is called flashed; a test holds them as one. */
const BOX_HALF_L = 1.2, BOX_TOP_L = 2.4, BOX_BOTTOM_L = 0.3;
const WHITE_SHARE = 0.03;

const part = JSON.parse(readFileSync(at(`${HERE}/part.json`), 'utf8'));
const spec = JSON.parse(readFileSync(at(`${HERE}/keys.json`), 'utf8'));
const index = JSON.parse(readFileSync(at(`${HERE}/keys/index.json`), 'utf8'));
const KEY_PX_A_L = part.size.px / part.size.L;
const FOOT = { x: spec.canvas.footX, y: spec.canvas.footY };

/** The key's cell in px of the window, as the sheets cut it (rec-stills-sheet.py): its box of keys/index.json about his feet, the sheets' floor about it. */
function cellOf(where, key) {
  const k = index.keys[key];
  if (!k) return null;
  const [bx, by, bw, bh] = k.box;
  void bh;
  const per = where.pxPerL, f = per / KEY_PX_A_L;
  let left = FOOT.x - bx, right = bx + bw - FOOT.x;
  const top = FOOT.y - by;
  if (where.facing < 0) [left, right] = [right, left];
  return [Math.round(where.px - left * f - PAD_L * per), Math.round(where.py - top * f - PAD_L * per), Math.round(where.px + right * f + PAD_L * per), Math.round(where.py + BELOW_L * per)];
}

if (!a.nopack) {
  const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
  if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
}
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: [PAGE] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const rides = [];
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
    await page.goto(`${base}/${PAGE}`);
    await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 120000 });
    await page.evaluate(() => window.bodiesDev.load());
    if (!RIDER_DRAWN && (await page.evaluate(() => window.riderUnseen.hide())) !== true) { failed = true; console.error(`vane every key: ${name}: the page did not hide its rider`); await context.close(); continue; }
    await page.evaluate(() => { window.bodiesDev.floorOn(); window.bodiesDev.marksOn(); });
    const hz = await page.evaluate(() => window.bodiesDev.setting('sim_step_hz'));
    await page.evaluate(([s, r, l]) => { window.bodiesDev.ride('meet'); window.bodiesDev.startRun(r, s, true, null, l); window.bodiesDev.paint('on'); }, [seed, row, level]);
    // to the first step at which the page lays HIM (a giant of the level before him gives steps too and lays no key of his)
    let entry = null;
    for (;;) {
      const step = await page.evaluate(([w]) => window.bodiesDev.rideToPose(w, 0), [within]);
      if (!step) break;
      const laid = await page.evaluate((i) => { window.bodiesDev.show(0); return window.bodiesDev.where(i); }, step.id);
      if (laid) { entry = step; break; }
    }
    if (!entry) { failed = true; console.error(`vane every key: ${name}: the run ended before the page laid him`); await context.close(); continue; }
    if (WAY === 'round') await page.evaluate(() => window.bodiesDev.ride('round'));
    const id = entry.id;
    const seen = {};
    const stills = [];
    /** A step of his fight as this script names it: the fight's own card and pose (fightBody, read and not drawn) and the key laid at the step's first tick. */
    const steps = {};
    let tick = entry.tick, none = 0, drawn = 0, passed = 0, peeks = 0, jumped = 0, ended = `the script's own stop, ${MOST} ticks after his first step: he still stood`;
    let now = null;      // the step being read: { word, name, keys, whole }
    let next = null;     // a tick already drawn by a pass, to be read as any other
    const began = Date.now();
    const closeStep = () => {
      if (now === null) return;
      if (now.whole) {
        const st = steps[now.name] ??= { readWhole: 0, passedUndrawn: 0, keys: [] };
        st.readWhole++;
        for (const key of now.keys) if (!st.keys.includes(key)) st.keys.push(key);
      }
      now = null;
    };
    /** A step is passed only when it was read whole before, every tick drawn, at least WHOLE times, and every key it then laid is stilled. */
    const known = (name) => steps[name] !== undefined && steps[name].readWhole >= WHOLE && steps[name].keys.every((key) => seen[key].stilledAt !== null);
    while (tick - entry.tick < MOST) {
      // one tick on, drawn: the key his painter laid at it, and the fight's own word for the step
      const r = next ?? await page.evaluate(([sec, i]) => {
        const d = window.bodiesDev, to = d.rideTo(sec);
        d.show(0);
        const f = d.fightBody();
        return { end: to.end, tick: to.tick, at: d.where(i), word: f && f.hp > 0 ? `${f.card}/${f.pose}` : '' };
      }, [(tick + HALF) / hz, id]);
      if (next === null && r.tick === tick && r.end !== 'runOver') { ended = `the ride stood at tick ${tick} (${r.end})`; failed = true; break; }
      if (next === null && r.tick === tick) { ended = `the run ended at tick ${tick}`; break; }
      if (next === null && r.tick !== tick + 1) { jumped += r.tick - tick - 1; ended = `tick ${tick}: the page rode ${r.tick - tick} ticks at one asking, and the ticks between were not drawn`; failed = true; break; }
      next = null;
      tick = r.tick;
      drawn++;
      if (drawn % 1000 === 0) console.log(`vane every key: ${name}, ${WAY}: tick ${tick}, ${drawn} ticks drawn, ${passed} passed, ${Object.keys(seen).length} keys seen, ${stills.length} stilled, ${Math.round((Date.now() - began) / 1000)} s`);
      const key = r.at ? r.at.key : '';
      if (key === '') {
        closeStep();
        none++;
        if (r.end === 'runOver') { ended = `the run ended at tick ${tick}`; break; }
        if (none > NONE_MOST) { ended = `the page laid him no more from tick ${tick - none}`; break; }
        continue;
      }
      none = 0;
      const k = seen[key] ??= { drawnAt: 0, firstTick: tick, lastTick: tick, underAFlash: 0, notWhole: 0, white: 0, stilledAt: null };
      k.drawnAt++;
      k.lastTick = tick;
      if (k.stilledAt === null) {
        const cell = cellOf(r.at, key);
        if (r.at.flash === true) k.underAFlash++;
        else if (cell === null || cell[0] < 0 || cell[1] < 0 || cell[2] > width || cell[3] > height) k.notWhole++;
        else {
          // the picture is read back only at a tick that may be stilled: the same tick drawn again
          const s = await page.evaluate((i) => ({ url: window.bodiesDev.png(0), at: window.bodiesDev.where(i) }), id);
          const p = decodePng(pngBytes(s.url));
          if (p.width !== width || p.height !== height || !s.at || s.at.key !== key || s.at.flash === true) { failed = true; ended = `tick ${tick}: the picture read back is not of the key asked (${s.at?.key}) or not the window's size`; break; }
          const x0 = Math.max(0, Math.round(s.at.px - BOX_HALF_L * s.at.pxPerL)), x1 = Math.min(p.width, Math.round(s.at.px + BOX_HALF_L * s.at.pxPerL));
          const y0 = Math.max(0, Math.round(s.at.py - BOX_TOP_L * s.at.pxPerL)), y1 = Math.min(p.height, Math.round(s.at.py - BOX_BOTTOM_L * s.at.pxPerL));
          let white = 0;
          for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * p.width + x) * 4; if (p.data[o] === 255 && p.data[o + 1] === 255 && p.data[o + 2] === 255) white++; }
          const share = (x1 > x0 && y1 > y0) ? white / ((x1 - x0) * (y1 - y0)) : 0;
          if (share > WHITE_SHARE) k.white++;
          else {
            const file = `${OUT}/key-${name}-${WAY}-${key}.png`;
            writeFileSync(at(file), encodePng(crop(p, { x: cell[0], y: cell[1], w: cell[2] - cell[0], h: cell[3] - cell[1] })));
            k.stilledAt = tick;
            stills.push({ file, key, tick, keyFirstTick: k.firstTick, whiteShare: Number(share.toFixed(4)), cell, at: s.at });
          }
        }
      }
      if (r.end === 'runOver') { ended = `the run ended at tick ${tick}`; break; }
      // the step this tick stands in; a step met in its midst (after a pass a peek broke) is read on and not counted as read whole
      if (now === null || now.word !== r.word) { const whole = r.whole !== false; closeStep(); now = { word: r.word, name: `${r.word}/${key}`, keys: [key], whole }; }
      else if (!now.keys.includes(key)) now.keys.push(key);
      // A STEP READ WHOLE BEFORE, with every key of it stilled, IS PASSED: the rules ride on a tick at a time, drawn only
      // every PEEK ticks; the fight's own word says when another step stands, and a peek that shows a key not yet stilled
      // (or none) ends the pass at that tick. The tick the pass ends at is drawn and read as any other.
      if (r.word !== '' && now.whole && now.keys.length === 1 && known(now.name)) {
        const name0 = now.name;
        const done = Object.keys(seen).filter((x) => seen[x].stilledAt !== null);
        const to = await page.evaluate(([w, i, from, mostTicks, hzNow, peek, stilled, half]) => {
          const d = window.bodiesDev;
          const wordNow = () => { const f = d.fightBody(); return f && f.hp > 0 ? `${f.card}/${f.pose}` : ''; };
          let t = from, end = '', why = 'most', looked = 0, jump = 0;
          for (let n = 1; n <= mostTicks; n++) {
            const r1 = d.rideTo((t + half) / hzNow);
            if (r1.tick === t) { end = r1.end; why = r1.end === 'runOver' ? 'runOver' : 'stood'; break; }
            if (r1.tick !== t + 1) { jump += r1.tick - t - 1; t = r1.tick; why = 'jump'; break; }
            t = r1.tick; end = r1.end;
            if (end === 'runOver') { why = 'runOver'; break; }
            if (wordNow() !== w) { why = 'step'; break; }
            if (n % peek === 0) {
              d.show(0); looked++;
              const a1 = d.where(i);
              if (!a1 || !stilled.includes(a1.key)) { why = 'peek'; break; }
            }
          }
          d.show(0);
          return { tick: t, end, why, looked, jump, at: d.where(i), word: wordNow() };
        }, [r.word, id, tick, MOST - (tick - entry.tick), hz, PEEK, done, HALF]);
        if (to.why === 'stood') { ended = `the ride stood at tick ${tick} (${to.end})`; failed = true; break; }
        if (to.why === 'jump') { jumped += to.jump; ended = `tick ${to.tick}: the page rode ${to.jump + 1} ticks at one asking in a pass`; failed = true; break; }
        steps[name0].passedUndrawn++;
        peeks += to.looked;
        passed += to.tick - tick - 1;
        now = null;
        // read as any other tick; a step met in its midst by a peek is not one read whole
        next = { end: to.end, tick: to.tick, at: to.at, word: to.word, whole: to.why !== 'peek' };
      }
    }
    closeStep();
    const lack = Object.keys(seen).filter((key) => seen[key].stilledAt === null).sort();
    console.log(`vane every key: ${name}, ${WAY}: from tick ${entry.tick} to ${tick} (${ended}); ${Object.keys(seen).length} keys seen, ${stills.length} stilled; not stilled: ${lack.join(', ') || 'none'}; ${Math.round((Date.now() - began) / 1000)} s`);
    if (errors.length) { failed = true; console.error(`vane every key: the page said: ${errors.join(' | ')}`); }
    rides.push({ window: name, width, height, capRow: row, firstStepTick: entry.tick, lastTick: tick, ended, ticksDrawn: drawn, ticksPassed: passed, ticksJumped: jumped, peeks, steps, keys: Object.fromEntries(Object.keys(seen).sort().map((key) => [key, seen[key]])), stills });
    await context.close();
  }
  writeFileSync(at(`${OUT}/EVERY.json`), JSON.stringify({ browser: version, drawing, seed, level, way: WAY, rider: WAYS[WAY], riderDrawn: RIDER_DRAWN, page: PAGE, keptAlive: true, peek: PEEK, readWholeBeforeAPass: WHOLE, windows: WINDOWS, rides }, null, 2) + '\n');
  console.log(`vane every key: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
