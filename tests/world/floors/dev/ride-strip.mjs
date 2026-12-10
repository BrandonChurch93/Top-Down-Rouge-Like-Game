// A STRIP OF STILLS OF ONE RIDE OF THE REAL GAME, STRAIGHT ACROSS THE FIELD: for the look at the base tile's
// REPEAT, which a single still hides (the lead's ruling of Dec 6, 2026, 7:23 AM MT: "a look at the REPEAT on a
// ride, since stills hide it: the full view, the computer and the upright phone, 10 s of riding straight across
// the open field, as a film or a strip of six stills a second apart"). The built site (dist/, built again when
// older than its sources) in the driven drive, read through window.showcase alone (src/capture/
// game-interface.ts: startRun, gameState, queueInputs, advance, gamePng), as game-still.mjs reads it. No dev
// page and no second drawing path: what is written is the game's own picture.
//   node tests/world/floors/dev/ride-strip.mjs --level LA1.1 --windows wide,phoneUpright
//   --seconds 10     the seconds of the rules' clock the ride takes        --stills 6   how many stills, the last at the ride's end
//   --apart 1        the seconds of the rules' clock between two stills
//   --way 1,0        the way he steers, as x,y (the screen's: y grows downward)
//   --view full      the field's view the ride starts at: `full` the greatest row of the data's list of starts
//                    (the whole field in view), `data` the data's own start
//   --interface on   the interface over the field (default off: the field alone)
//   --seed 20261202  --row computer   --out out/work/floors/ride-strip
// THE RIDE IS THIS SCRIPT'S OWN (no committed replay): from the level's start the rider steers one way each step
// and answers an open reward with its first choice, as game-still.mjs rides. The seconds and the way are the
// rider's, no number of the game. It reads no clock of the machine. FACTS.json says, for each still, the tick,
// the knight's place, the view and the legal ground as the rules hold them: STATED, until read from the still.
import { mkdirSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../../../tools/lib.mjs';
import { ensureBuilt, launch, pngBytes, serveDist } from '../../../../tools/browser.mjs';
import { call, openGamePage, sha256, windowsAsked } from '../../../../tools/lib/game-page.mjs';
import { openRules } from '../../../../tools/lib/replay-run.mjs';

const a = args();
const cfg = config();
const level = typeof a.level === 'string' ? a.level : null;
if (level === null) { console.error('ride strip: name the level, --level <id>'); process.exit(1); }
const windows = windowsAsked(typeof a.windows === 'string' ? a.windows.split(',') : null);
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const row = typeof a.row === 'string' ? a.row : 'computer';
const seconds = typeof a.seconds === 'string' ? Number(a.seconds) : 10;
const stills = typeof a.stills === 'string' ? Number(a.stills) : 6;
const apart = typeof a.apart === 'string' ? Number(a.apart) : 1;
const [wayX, wayY] = typeof a.way === 'string' ? a.way.split(',').map(Number) : [1, 0];
const VIEW = a.view === 'data' ? 'data' : 'full';
const INTERFACE = a.interface === 'on';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/floors/ride-strip';
const NEEDS = ['startRun', 'gameState', 'queueInputs', 'advance', 'gamePng', 'run'];
if (!(stills >= 1) || !(apart > 0) || (stills - 1) * apart > seconds) { console.error('ride strip: the stills do not fit into the ride'); process.exit(1); }

/** In the page: ride one way until the rules' clock reads `untilS`; the same answers to an open reward as game-still.mjs gives. */
const RIDE = ([sx, sy, untilS, grid, hz]) => {
  const show = window.showcase;
  const answer = (state, overlay) => {
    if (state.run.gateTick < overlay.inputFrom) return [];
    if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
    if (overlay.kind === 'chest') return overlay.stage === 'reveal' ? [{ type: 'skip' }] : overlay.stage === 'choice' ? [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }] : [{ type: 'prompt', prompt: 'chestCollect' }];
    if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
    if (overlay.cards.length === 0) return [{ type: 'skip' }];
    return [{ type: 'pick', position: 0 }];
  };
  const d = Math.hypot(sx, sy) || 1;
  const steer = { type: 'steer', x: Math.round((sx / d) * grid) + 0, y: Math.round((sy / d) * grid) + 0 };
  let end = 'clock';
  for (let steps = 0; steps < 4 * untilS * hz; steps++) {
    const state = show.gameState();
    if (state === null || state.run.end !== null) { end = 'runOver'; break; }
    if (state.clock.tick >= untilS * hz) break;
    const overlay = state.run.overlay;
    show.queueInputs((overlay === null ? [steer] : answer(state, overlay)).map((i) => ({ ...i, tick: 0 })));
    show.advance(1);
  }
  const s = show.gameState();
  return {
    end, tick: s.clock.tick, clockS: s.clock.tick / hz, hp: s.rider.hp, enemies: s.enemies.length, overlay: s.run.overlay === null ? null : s.run.overlay.kind,
    rider: { x: s.rider.pos.x, y: s.rider.pos.y }, view: { x: s.view.x, y: s.view.y, w: s.view.w, h: s.view.h, zoom: s.view.zoom }, bounds: { ...s.field.bounds },
    // where each body stands, as the rules hold it (STATED, as the rest): for a proof that seeks the bodies over a thing of the floor
    bodies: s.enemies.map((e) => [e.pos.x, e.pos.y]),
  };
};

const rules = await openRules();
let start, grid, hz;
try {
  start = { ...rules.sim.firstRideStart(rules.data), level };
  // the full view: the greatest row of the data's own list of starts, as the data holds it (no figure of a view typed)
  if (VIEW === 'full') start.fieldZoomStart = Math.max(...rules.data.numbers('field_zoom_start_choices'));
  grid = rules.sim.STEER_GRID;
  hz = rules.data.stepHz;
} finally { await rules.close(); }
ensureBuilt();
const site = await serveDist();
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const facts = { made: `node tests/world/floors/dev/ride-strip.mjs ${process.argv.slice(2).join(' ')}`, level, seed, row, view: VIEW, start, browser: version, drawing, ride: 'this script\'s own rider; no committed replay', stills: [] };
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const win of windows) {
    const p = await openGamePage(browser, site.url, win, { needs: NEEDS });
    try {
      await call(p.page, 'startRun', start, seed, row);
      // the window's own view, told the app's own way (game-still.mjs says why)
      await p.page.evaluate((name) => window.game.setWindow(name), win.name);
      for (let k = 0; k < stills; k++) {
        const untilS = seconds - (stills - 1 - k) * apart;
        const ride = await p.page.evaluate(RIDE, [wayX, wayY, untilS, grid, hz]);
        if (ride.end !== 'clock' || ride.overlay !== null) { failed = true; console.error(`ride strip: ${win.name}: still ${k + 1}: the ride ended as "${ride.end}"${ride.overlay ? `, the ${ride.overlay} open` : ''}`); }
        const bytes = pngBytes(await p.page.evaluate((o) => window.showcase.gamePng({ interface: o }), INTERFACE));
        const name = `ride-${level}-${win.name}-${String(k + 1).padStart(2, '0')}.png`;
        writeFileSync(at(`${OUT}/${name}`), bytes);
        facts.stills.push({ file: name, window: win.name, width: win.width, height: win.height, interface: INTERFACE, sha256: sha256(bytes), ...ride });
        console.log(`ride strip: ${OUT}/${name}  at ${ride.clockS.toFixed(2)} s, the knight at ${ride.rider.x.toFixed(2)}, ${ride.rider.y.toFixed(2)} L, the view ${ride.view.w.toFixed(2)} by ${ride.view.h.toFixed(2)} L (zoom ${ride.view.zoom}), ${ride.enemies} enemies`);
      }
      if (p.faults.length) console.log(`ride strip: the page said: ${p.faults.join('; ')}`);
    } finally { await p.close(); }
  }
  writeFileSync(at(`${OUT}/FACTS.json`), `${JSON.stringify(facts, null, 1)}\n`);
} finally {
  await browser.close();
  await site.close();
}
if (failed) process.exit(1);
