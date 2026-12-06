// Stills of the REAL game with its interface ON, at a wall of a level: the built site (dist/, built again when
// older than its sources) in the driven drive, read through window.showcase alone (src/capture/
// game-interface.ts: startRun, gameState, queueInputs, advance, gamePng). No dev page and no second drawing
// path: what is written is the game's own picture, the interface over the field.
//   node tests/world/floors/dev/game-still.mjs --level LA1.5 --windows wide,ipad,phoneUpright,phoneSideways
//   --along 24       how far along x from the start the rider's goal lies, in L
//   --in 2           how far inside the wall the goal lies, in L        --lower   the wall of the greater y
//   --near 0.3       how near the goal the ride ends, in L              --seconds 40   the most seconds of the rules' clock
//   --wait 0         then stand for so many seconds of the rules' clock (what falls lies where it fell)
//   --mark [share]   the stand of --wait ends at the first tick at which an enemy's danger mark in its tell reaches
//                    past the wall's line (O1348: "a still when a danger mark falls on a wall's foot") by --past L
//                    (default 0.3) or more, once that share of its tell has run (default 0.6; the tell counted
//                    from the tick the stand first saw the mark) and its middle stands inside the view's width.
//                    FACTS says which mark (`mark`), or none and the nearest any came (`nearest`).
//   --round T,R      before the ride to the goal, a ring of radius R L ridden until the rules' clock reads T s (its
//                    middle R and a length more inside the wall than the goal): the level's later bodies come
//   --patrol L       the stand of --wait is a ride back and forth along the wall, L to each side of the goal, the
//                    goal's own length inside it (a knight who stands is dead before a later body's mark falls)
//   --side           the wall of the least x: the goal lies --in inside it, --along from the start along y
//   --name <word>    a word in the files' names (two rides of one level)
//   --seed 20261202  --row computer   --out out/work/floors/game-still   --interface off (the field alone, too)
// THE RIDE IS THIS SCRIPT'S OWN (no committed replay): from the level's start the rider steers straight at
// the goal each step and answers an open reward with its first choice, as the walls' dev page rides. The
// lengths and the seconds are the rider's way, no number of the game. It reads no clock of the machine but to
// say how long it took, which reaches no picture. FACTS.json says the tick, the knight's place, the view and
// the legal ground as the rules hold them at the picture: STATED, until read from the still.
import { mkdirSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../../../tools/lib.mjs';
import { ensureBuilt, launch, pngBytes, serveDist } from '../../../../tools/browser.mjs';
import { call, openGamePage, sha256, windowsAsked } from '../../../../tools/lib/game-page.mjs';
import { openRules } from '../../../../tools/lib/replay-run.mjs';

const a = args();
const cfg = config();
const level = typeof a.level === 'string' ? a.level : null;
if (level === null) { console.error('game still: name the level, --level <id>'); process.exit(1); }
const windows = windowsAsked(typeof a.windows === 'string' ? a.windows.split(',') : null);
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const row = typeof a.row === 'string' ? a.row : 'computer';
const along = typeof a.along === 'string' ? Number(a.along) : 0;
const inside = typeof a.in === 'string' ? Number(a.in) : 2;
const near = typeof a.near === 'string' ? Number(a.near) : 0.3;
const seconds = typeof a.seconds === 'string' ? Number(a.seconds) : 40;
const lower = Boolean(a.lower);
const side = Boolean(a.side);
const wait = typeof a.wait === 'string' ? Number(a.wait) : 0;
/** --mark: the share of a mark's tell that has run when the stand ends; -1 where no mark is waited for. */
const markShare = a.mark ? (typeof a.mark === 'string' ? Number(a.mark) : 0.6) : -1;
const past = typeof a.past === 'string' ? Number(a.past) : 0.3;
const [roundS, roundL] = typeof a.round === 'string' ? a.round.split(',').map(Number) : [0, 0];
const patrol = typeof a.patrol === 'string' ? Number(a.patrol) : 0;
const OUT = typeof a.out === 'string' ? a.out : 'out/work/floors/game-still';
const NEEDS = ['startRun', 'gameState', 'queueInputs', 'advance', 'gamePng', 'run', 'layout'];

/** The ride, in the page: steer at the goal, a step at a time; the same answers to an open reward as the walls' dev page gives. */
const RIDE = ([alongX, inY, nearL, maxS, low, grid, hz, waitS, sideWall, markAt, pastL, ringS, ringL, patrolL]) => {
  const show = window.showcase;
  const answer = (state, overlay) => {
    if (state.run.gateTick < overlay.inputFrom) return [];
    if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
    if (overlay.kind === 'chest') return overlay.stage === 'reveal' ? [{ type: 'skip' }] : overlay.stage === 'choice' ? [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }] : [{ type: 'prompt', prompt: 'chestCollect' }];
    if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
    if (overlay.cards.length === 0) return [{ type: 'skip' }];
    return [{ type: 'pick', position: 0 }];
  };
  const first = show.gameState();
  const bound = low ? first.field.bounds.y1 : first.field.bounds.y0;
  if (bound === null) throw new Error('the legal ground has no such wall');
  const goal = sideWall ? { x: first.field.bounds.x0 + inY, y: first.rider.pos.y + alongX } : { x: first.rider.pos.x + alongX, y: low ? bound - inY : bound + inY };
  const steerAt = (gx, gy) => { const d = Math.hypot(gx, gy) || 1; return { type: 'steer', x: Math.round((gx / d) * grid) + 0, y: Math.round((gy / d) * grid) + 0 }; };
  // --round: a ring by the goal, inside the wall, until the clock reads ringS (the way the clock's hand turns on the screen).
  if (ringS > 0) {
    const mid = sideWall ? { x: goal.x + ringL + 1, y: goal.y } : { x: goal.x, y: low ? goal.y - ringL - 1 : goal.y + ringL + 1 };
    for (let steps = 0; steps < 2 * ringS * hz; steps++) {
      const state = show.gameState();
      if (state === null || state.run.end !== null || state.clock.tick >= ringS * hz) break;
      const p = state.rider.pos;
      const ahead = Math.atan2(p.y - mid.y, p.x - mid.x) + 0.08 * 2 * Math.PI;
      const overlay = state.run.overlay;
      const inputs = overlay === null ? [steerAt(mid.x + ringL * Math.cos(ahead) - p.x, mid.y + ringL * Math.sin(ahead) - p.y)] : answer(state, overlay);
      show.queueInputs(inputs.map((i) => ({ ...i, tick: 0 })));
      show.advance(1);
    }
  }
  let end = 'stepCap';
  for (let steps = 0; steps < 2 * (maxS + ringS) * hz; steps++) {
    const state = show.gameState();
    if (state === null || state.run.end !== null) { end = 'runOver'; break; }
    const p = state.rider.pos;
    const left = Math.hypot(goal.x - p.x, goal.y - p.y);
    if (left <= nearL) { end = 'reached'; break; }
    if (state.clock.tick >= (maxS + ringS) * hz) { end = 'clock'; break; }
    const overlay = state.run.overlay;
    const inputs = overlay === null ? [{ type: 'steer', x: Math.round(((goal.x - p.x) / left) * grid) + 0, y: Math.round(((goal.y - p.y) / left) * grid) + 0 }] : answer(state, overlay);
    show.queueInputs(inputs.map((i) => ({ ...i, tick: 0 })));
    show.advance(1);
  }
  // Then stand for `waitS` seconds of the rules' clock (no steer), answering an open reward as above: what falls lies where it fell.
  // How far a hazard's shape reaches past the wall's line, in L (under 0: it does not reach it). A sector is read
  // at its middle, its two corners and along its arc; a box is not read (no mark of the first land's regulars is one).
  const reach = (shape) => {
    const pts = [];
    if (shape.kind === 'circle') pts.push([shape.x - shape.r, shape.y - shape.r], [shape.x + shape.r, shape.y + shape.r]);
    else if (shape.kind === 'ring') pts.push([shape.x - shape.rOuter, shape.y - shape.rOuter], [shape.x + shape.rOuter, shape.y + shape.rOuter]);
    else if (shape.kind === 'capsule') pts.push([Math.min(shape.x0, shape.x1) - shape.r, Math.min(shape.y0, shape.y1) - shape.r], [Math.max(shape.x0, shape.x1) + shape.r, Math.max(shape.y0, shape.y1) + shape.r]);
    else if (shape.kind === 'sector') { for (let k = 0; k <= 16; k++) { const t = shape.dir - shape.halfAngle + (2 * shape.halfAngle * k) / 16; pts.push([shape.x + shape.rOuter * Math.cos(t), shape.y + shape.rOuter * Math.sin(t)], [shape.x + shape.rInner * Math.cos(t), shape.y + shape.rInner * Math.sin(t)]); } }
    else return -1;
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    return sideWall ? first.field.bounds.x0 - Math.min(...xs) : low ? Math.max(...ys) - bound : bound - Math.min(...ys);
  };
  const firstSeen = new Map();
  let turn = 1;
  let mark = null;
  /** The farthest any enemy's mark in its tell reached toward (under 0) or past the wall's line during the stand. */
  let nearest = null;
  const until = show.gameState().clock.tick + waitS * hz;
  for (let steps = 0; steps < 2 * waitS * hz && show.gameState().clock.tick < until && show.gameState().run.end === null; steps++) {
    const state = show.gameState();
    if (markAt >= 0) {
      for (const h of state.hazards) {
        if (!firstSeen.has(h.id)) firstSeen.set(h.id, state.clock.tick);
        if (h.owner !== 'enemies' || h.phase !== 'tell') continue;
        const from = firstSeen.get(h.id);
        const over = reach(h.shape);
        if (nearest === null || over > nearest.pastTheLineL) nearest = { attack: h.attack, kind: h.shape.kind, tick: state.clock.tick, pastTheLineL: over };
        const v = state.view;
        const inWidth = sideWall ? Math.abs(h.shape.y - v.y) < v.h / 2 : Math.abs(h.shape.x - v.x) < v.w / 2;
        if (over >= pastL && inWidth && h.liveAt > from && (state.clock.tick - from) / (h.liveAt - from) >= markAt) { mark = { id: h.id, attack: h.attack, shape: { ...h.shape }, phase: h.phase, firstSeen: from, liveAt: h.liveAt, endAt: h.endAt, pastTheLineL: over, tellShare: (state.clock.tick - from) / (h.liveAt - from) }; break; }
      }
      if (mark !== null) break;
    }
    const overlay = state.run.overlay;
    // --patrol: back and forth along the wall about the goal, held at the goal's length inside it.
    const p = state.rider.pos;
    const s = sideWall ? p.y - goal.y : p.x - goal.x;
    if (s > patrolL) turn = -1;
    if (s < -patrolL) turn = 1;
    const walk = sideWall ? steerAt(goal.x - p.x, turn * 2) : steerAt(turn * 2, goal.y - p.y);
    const inputs = overlay === null ? [patrolL > 0 ? walk : { type: 'steer', x: 0, y: 0 }] : answer(state, overlay);
    show.queueInputs(inputs.map((i) => ({ ...i, tick: 0 })));
    show.advance(1);
  }
  const s = show.gameState();
  return {
    end, goal, mark, nearest, hp: s.rider.hp, runEnd: s.run.end === null ? null : s.run.end.route, tick: s.clock.tick, step: s.run.gateTick, clockS: s.clock.tick / hz, enemies: s.enemies.length, overlay: s.run.overlay === null ? null : s.run.overlay.kind,
    // The two timers of a hit (src/sim/rider/index.ts, ruling O13), so that a still can say whether its tick lies inside the safety of a hit.
    safetyUntil: s.rider.safetyUntil ?? null, contactUntil: s.rider.contactUntil ?? null,
    rider: { x: s.rider.pos.x, y: s.rider.pos.y }, view: { x: s.view.x, y: s.view.y, w: s.view.w, h: s.view.h, zoom: s.view.zoom, hudTop: s.view.base.hudTop }, bounds: { ...s.field.bounds },
    gates: (s.field.solids ?? []).filter((q) => q.class === 'gate').map((q) => ({ id: q.id, x: q.shape.x, y: q.shape.y })),
    gems: s.field.gems.map((q) => ({ id: q.id, x: q.pos.x, y: q.pos.y, tier: q.tier })),
    coins: s.field.coins.map((q) => ({ id: q.id, x: q.pos.x, y: q.pos.y, line: q.line })),
    pickups: s.field.pickups.map((q) => ({ id: q.id, x: q.pos.x, y: q.pos.y, kind: q.kind })),
    bodies: s.enemies.map((q) => ({ id: q.id, body: q.body, x: q.pos.x, y: q.pos.y })),
  };
};

const rules = await openRules();
let start, grid, hz;
try {
  start = { ...rules.sim.firstRideStart(rules.data), level };
  grid = rules.sim.STEER_GRID;
  hz = rules.data.stepHz;
} finally { await rules.close(); }
ensureBuilt();
const site = await serveDist();
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const facts = { made: `node tests/world/floors/dev/game-still.mjs ${process.argv.slice(2).join(' ')}`, level, seed, row, browser: version, drawing, ride: 'this script\'s own rider; no committed replay', stills: [] };
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const win of windows) {
    const p = await openGamePage(browser, site.url, win, { needs: NEEDS });
    try {
      await call(p.page, 'startRun', start, seed, row);
      // startRun's start carries the rules' default view (a square). The game on a screen starts a ride with the
      // window's own view (src/app/core.ts, viewNow): told here the app's own way, by laying the window again
      // (setWindow: the run rests, then the app sends its `view` input with the strip's depth). Without it the
      // camera holds a square at the wall and a wide window never shows the wall at all (MEASURED, Dec 4).
      await p.page.evaluate((name) => window.game.setWindow(name), win.name);
      const ride = await p.page.evaluate(RIDE, [along, inside, near, seconds, lower, grid, hz, wait, side, markShare, past, roundS, roundL, patrol]);
      if (markShare >= 0) console.log(`game still: ${win.name}: ${ride.mark === null ? `NO mark reached past the wall's line within the stand (the nearest: ${JSON.stringify(ride.nearest)})` : `the mark "${ride.mark.attack}" (${ride.mark.shape.kind}) reaches ${ride.mark.pastTheLineL.toFixed(2)} L past the wall's line at ${(ride.mark.tellShare * 100).toFixed(0)} percent of its tell`}; the knight's health ${ride.hp}, the run ${ride.runEnd ?? 'goes on'}`);
      for (const on of a.interface === 'off' ? [true, false] : [true]) {
        const bytes = pngBytes(await p.page.evaluate((o) => window.showcase.gamePng({ interface: o }), on));
        const name = `game-${level}-${typeof a.name === 'string' ? `${a.name}-` : ''}${lower ? 'lower-' : ''}${win.name}${on ? '' : '-plain'}.png`;
        writeFileSync(at(`${OUT}/${name}`), bytes);
        facts.stills.push({ file: name, window: win.name, width: win.width, height: win.height, interface: on, sha256: sha256(bytes), ...ride, layout: on ? await call(p.page, 'layout') : undefined });
        console.log(`game still: ${OUT}/${name}  ${ride.end} at ${ride.clockS.toFixed(2)} s, the knight at ${ride.rider.x.toFixed(2)}, ${ride.rider.y.toFixed(2)} L, ${ride.enemies} enemies${ride.overlay ? `, the ${ride.overlay} open` : ''}`);
      }
      if (p.faults.length) console.log(`game still: the page said: ${p.faults.join('; ')}`);
    } finally { await p.close(); }
  }
  writeFileSync(at(`${OUT}/FACTS.json`), `${JSON.stringify(facts, null, 1)}\n`);
} finally {
  await browser.close();
  await site.close();
}
