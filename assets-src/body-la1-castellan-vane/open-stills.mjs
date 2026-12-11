// THE GAME'S OWN STILL OF THE GATE THRUST'S OPEN RECOVERY IN PHASE III (the key p3-v2-recopen-1, the gasp), beside
// the guard of the phase: the lead's word of Dec 10, 2026, 9:50 AM MT, `the still of the open recovery`.
//
// WHY IT NEEDS A RIDE OF ITS OWN (READ in the rules, nothing of them touched): his order in Phase III is the Banner,
// the thrust, the Last Gate (src/sim/boss/lords/vane.ts, the head of the file), and a card opens him only in the
// loop's last slot or as his signature (src/sim/boss/lords/frame.ts, the step `strike`). The thrust stands in the
// last slot only as the fallback for the Last Gate. THE RULES' ROADS TO IT (frame.ts, startTell and the steps
// `approach` and `wait`): a Last Gate that has no run, `fits` of the run's card (src/sim/boss/lords/cards.ts,
// runCard) being false where the wall cuts his run to no tick, which is where he stands at the ring's wall and the
// rider stands on its far side of him; a Last Gate that leaves the rider no room to answer (`answerable`, at once or
// after the wait on held marks); an approach that fails. THIS SCRIPT STEERS TO THE FIRST. SET RIGHT Dec 10, 2026:
// I had read the first alone and written that a player meets the key only at the wall; the tools' builder's
// tools/keys-laid.mjs (his rides under Node) counts it laid often for a rider who goes at him always. On the bodies'
// dev page clip-stills.mjs never met the key (a probe of mine, STATED: the page's 'meet' eight loops to his death
// and the page's round 27 loops, the key never laid). WHY the page's 'meet' did not lay it where his rider at him
// does, and which road his rider takes: UNKNOWN, not traced.
//
// HOW (the page is read and not changed: src/world/bodies/dev/dev.ts): the page's rider has two ways of riding that
// this script may choose between at every tick, 'meet' (at him) and 'round' (the page's slow round, a bearing that
// turns with the tick). Nothing else steers him and no input is made here.
//   HOLD   from Phase III's first step: at every tick the way whose bearing lies nearer `BEARING` (the wall the
//          rider is steered to). He comes to stand at that wall; Vane's runs end at it; once Vane stands at the
//          wall with the rider beyond him, his Last Gate has no run and the thrust takes the last slot.
//   LEAVE  from the tell of a thrust that follows a thrust (the fallback in the last slot follows the order's own
//          thrust): the round alone, so that the rider stands off when the open recovery is laid. A card early
//          where the first slot fell back too; at the card's end he is steered back.
//   STILL  the key's first tick at which THE PAGE SAYS no hit's flash lies on him (where().flash), the picture
//          holds no white flash either (clip-stills.mjs, the same box and share) and the rider stands `CLEAR_L` or
//          more from him; then the guard he picks up at the recovery's end, by the same rule. Where a playing gives
//          no such tick the rider is steered back and the next playing is taken.
//   node assets-src/body-la1-castellan-vane/open-stills.mjs --out out/work/bodies-q4/open/<name>
//        [--seed 1] [--level LA1.10] [--windows wide,phoneUpright] [--nopack]
// Writes <out>/clip-<window>-1-<n>-<key>.png and <out>/CLIPS.json in clip-stills.mjs's own form (each still: its
// clip, its tick, the key laid, his place in px, the px a L, his facing, the key's first tick, the page's word of
// the flash) and, of this script alone, how far the rider stood (riderOffL) and the steps of the phase.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';
import { pageRowOf } from '../../src/world/bodies/dev/rows.mjs';
import { decodePng } from '../../pipeline/art/lib/png.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies-q4/open/stills';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const level = typeof a.level === 'string' ? a.level : 'LA1.10';
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
/** The clip: open-stills.json beside this script (its name, its guard's key, its card's beginning of a key's name, the key stilled). */
const CLIPS_FILE = 'assets-src/body-la1-castellan-vane/open-stills.json';
const SAID = JSON.parse(readFileSync(at(CLIPS_FILE), 'utf8'));
const CLIP = SAID.clips[0];
const WANT = CLIP.keys[0];
/** His phase, by the key's own name (pN-...). */
const PHASE = Number((/^p([0-9]+)-/.exec(WANT) ?? [])[1]);
/** The card's code in the rules, by the beginning of its keys' names (pN-vM- is card VM). */
const CARD = ((/^p[0-9]+-([a-z0-9]+)-/.exec(CLIP.card) ?? [])[1] ?? '').toUpperCase();
/** PICKS of this script, none a number of the game. The wall the rider is steered to, in degrees of the window (0 to the right, 90 down): DOWN, the ring's south, where his whole figure stands inside the wide window and the upright phone (MEASURED Dec 10, 2026, a probe: at the north wall the wide window's top edge cuts his head off, his feet 106 px under it). */
const BEARING = 90;
/** PICK: how far from him, in L, the page's rider stands before a still is taken (the page's rider is a stand-in of that page and stood in front of him in the first stills). */
const CLEAR_L = 2.5;
/** The most playings of his loop ridden in Phase III, and the most seconds of the rules' clock ridden to a step: the script's own stops. */
const MOST_LOOPS = 14, WITHIN_S = 1500;
/** The same box over his feet and the same share of wholly white px as clip-stills.mjs reads for a flash. */
const BOX_HALF_L = 1.2, BOX_TOP_L = 2.4, BOX_BOTTOM_L = 0.3, WHITE_SHARE = 0.03;
/** A PICK of this script, no number of the game: the floor under his feet that must lie inside the window for a still
 *  to be called WHOLE (look-stills-sheet.py's `BELOW_L`, the floor its cell keeps there; a test holds the two as one).
 *  In the sideways phone the view follows the rider away and his feet leave the window's bottom edge: a still that is
 *  not whole is kept only until a tick of the same key at which he stands whole, if the key holds so long. */
const BELOW_L = 0.45;
/** The page's own round, in seconds a turn: READ from the page's file, not typed here (dev.ts, `const ROUND_S`). */
const ROUND_S = Number((/const ROUND_S = ([0-9.]+);/.exec(readFileSync(at('src/world/bodies/dev/dev.ts'), 'utf8')) ?? [])[1]);
if (!(ROUND_S > 0)) { console.error('open stills: the page names no ROUND_S any more'); process.exit(1); }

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
    // what the page lays at this tick, with no picture read back: his key, the flag of a hit, and how far the rider stands from him in L
    const look = (id) => page.evaluate((i) => {
      const B = window.bodiesDev; B.show(0);
      const f = B.fightBody(), s = B.solids();
      return { at: B.where(i), riderOffL: f ? Math.hypot(s.rider.px - f.px, s.rider.py - f.py) / f.pxPerL : 0 };
    }, id);
    // the picture of this tick, and the share of wholly white px in the box over his feet
    const shot = async (s) => {
      const url = await page.evaluate(() => window.bodiesDev.png(0));
      const p = decodePng(pngBytes(url));
      const x0 = Math.max(0, Math.round(s.at.px - BOX_HALF_L * s.at.pxPerL)), x1 = Math.min(p.width, Math.round(s.at.px + BOX_HALF_L * s.at.pxPerL));
      const y0 = Math.max(0, Math.round(s.at.py - BOX_TOP_L * s.at.pxPerL)), y1 = Math.min(p.height, Math.round(s.at.py - BOX_BOTTOM_L * s.at.pxPerL));
      let white = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * p.width + x) * 4; if (p.data[o] === 255 && p.data[o + 1] === 255 && p.data[o + 2] === 255) white++; }
      return { ...s, url, white: (x1 > x0 && y1 > y0) ? white / ((x1 - x0) * (y1 - y0)) : 0 };
    };
    // On the page, tick by tick, to his next step (or one tick where `one`): at every tick the page's rider is told
    // one of the page's two ways of riding. 'hold': the way whose bearing lies nearer BEARING; 'leave': the round.
    const rideOn = (how, one) => page.evaluate(([how, one, roundS, hz, bearing, most]) => {
      const B = window.bodiesDev;
      const wx = Math.cos((bearing * Math.PI) / 180), wy = Math.sin((bearing * Math.PI) / 180);
      for (let i = 0; i < most; i++) {
        const f = B.fightBody();
        if (!f) return { over: 'the page holds no lord of the fight' };
        const s = B.solids();
        // the two bearings: the round's (dev.ts, inputs: the tick over the round's ticks, a whole turn) and the one at him
        const turn = (f.tick / (roundS * hz)) * 2 * Math.PI;
        const mx = f.px - s.rider.px, my = f.py - s.rider.py, m = Math.hypot(mx, my) || 1;
        B.ride(how === 'leave' || Math.cos(turn) * wx + Math.sin(turn) * wy >= (mx / m) * wx + (my / m) * wy ? 'round' : 'meet');
        const r = B.rideTo((f.tick + 1) / hz), g = B.fightBody();
        if (r.end === 'runOver') return { over: 'the run is over' };
        if (!g) return { over: `he is gone after tick ${f.tick}, his hp ${f.hp} a tick before` };
        if (one || g.pose !== f.pose) return { tick: g.tick, pose: g.pose, id: g.id, card: g.act ? g.act.card : '' };
      }
      return { over: 'the most ticks of a step' };
    }, [how, one, ROUND_S, hz, BEARING, 2 * WITHIN_S * hz]);

    // to Phase III as clip-stills.mjs rides: the page's meeting rider, from step to step of the fight
    let step = null;
    do { step = await page.evaluate(([w]) => window.bodiesDev.rideToPose(w, 0), [WITHIN_S]); } while (step && step.phase !== PHASE);
    const steps = [];
    let got = null, how = 'hold', loops = 0, lastTell = '', over = '';
    while (step && !got && loops < MOST_LOOPS) {
      const r = await rideOn(how, false);
      if (r.over) { over = r.over; break; }
      let s = await look(r.id);
      // the page lays him only where he stands in the window (the upright phone's view follows the rider): the rider
      // is steered by the rules' own card of the step, which needs no picture
      const key = s.at ? s.at.key : '';
      steps.push(`${r.tick}:${r.pose}:${r.card}:${key || 'outside the window'}:${how}`);
      if (r.pose === 'tell') {
        // a thrust told after a thrust: the fallback in the last slot (or, a card early, the order's own after a first slot that fell back)
        how = r.card === CARD && lastTell === CARD ? 'leave' : 'hold';
        // a loop of his is counted where another card is told after a thrust (once a loop, whichever slot fell back)
        if (lastTell === CARD && r.card !== CARD) loops++;
        lastTell = r.card;
      } else if (r.pose !== 'strike' && r.pose !== 'recovery') how = 'hold';
      if (key !== WANT) continue;
      // through the open recovery and the guard he picks up at its end, a tick at a time
      const hold = {};
      // whole: the box over his feet and the floor under them lie inside the window (the sheet's script is the judge of its own cell)
      const whole = (t) => t.at.px - BOX_HALF_L * t.at.pxPerL >= 0 && t.at.px + BOX_HALF_L * t.at.pxPerL <= width
        && t.at.py - BOX_TOP_L * t.at.pxPerL >= 0 && t.at.py + BELOW_L * t.at.pxPerL <= height;
      let tick = r.tick, first = tick, now = key;
      for (;;) {
        if (s.at.key !== now) { now = s.at.key; first = tick; }
        if (now !== WANT && now !== CLIP.guard) break;
        const w = whole(s);
        if ((!hold[now] || (!hold[now].whole && w)) && s.at.flash !== true && s.riderOffL >= CLEAR_L) {
          const p = await shot(s);
          if (p.white <= WHITE_SHARE) hold[now] = { ...p, tick, first, pose: s.at.state, card: s.at.card, whole: w };
        }
        if (hold[WANT] && hold[CLIP.guard] && hold[CLIP.guard].whole) break;
        const n = await rideOn('leave', true);
        if (n.over) { over = n.over; break; }
        tick = n.tick;
        s = await look(r.id);
        if (!s.at) break;
      }
      console.log(`vane open stills: ${name}: ${WANT} from tick ${r.tick}: ${hold[WANT] && hold[CLIP.guard] ? 'whole' : `let go, no still of ${[WANT, CLIP.guard].filter((k) => !hold[k]).join(', ')}`}`);
      if (hold[WANT] && hold[CLIP.guard]) got = hold;
      how = 'hold';
    }
    said[name] = steps;
    if (!got) { failed = true; console.error(`vane open stills: ${name}: ${WANT} was not stilled in ${loops} loops${over ? ` (${over})` : ''}; the steps: ${steps.slice(-40).join(' ')}`); }
    else {
      [CLIP.guard, WANT].forEach((k, i) => {
        const m = got[k];
        const file = `${OUT}/clip-${name}-1-${i + 1}-${k}.png`;
        writeFileSync(at(file), pngBytes(m.url));
        stills.push({ file, clip: CLIP.name, window: name, width, height, capRow: row, seed, level, tick: m.tick, keyFirstTick: m.first, whiteShare: Number(m.white.toFixed(4)), riderOffL: Number(m.riderOffL.toFixed(3)), wholeInTheWindow: m.whole, pose: m.pose, phase: PHASE, card: m.card, at: m.at });
      });
      console.log(`vane open stills: ${name}: ${[CLIP.guard, WANT].map((k) => `${got[k].tick}(${got[k].tick - got[k].first} passed, the rider ${got[k].riderOffL.toFixed(2)} L off, ${got[k].whole ? 'whole in the window' : 'NOT WHOLE in the window'}):${k}`).join(' ')} after ${loops} loops of the phase`);
    }
    if (errors.length) { failed = true; console.error(`vane open stills: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/CLIPS.json`), JSON.stringify({ browser: version, drawing, seed, level, rider: 'steered', bearing: BEARING, clearL: CLEAR_L, keptAlive: true, windows: WINDOWS, clipsFile: CLIPS_FILE, clips: SAID.clips, steps: said, stills }, null, 1));
  console.log(`vane open stills: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
