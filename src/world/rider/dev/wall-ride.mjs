// MY OWN RIDE TO A RISE AT THE TOP WALL, kept as a replay file (the lead's mail of Dec 4, 2026, 8:19 AM MT: `a
// still of it at the top wall ... how a ring cut by the wall looks`; 8:47 AM: `with the interface ON`). No stored
// ride rises at a wall: LA1.1 is an open field. This rides a level of a walled map by the rules alone: the
// start of a stored ride that bought the Revive, its level changed and its view and cap row the window's own
// (bots/levels-ride.ts, rideWindows, as bots/levels.mjs hands them); the stick held straight up from the first
// step until he has stood in one place through a whole second of the world's ticks (the wall holds him), then
// let go; a hand of cards answered by its first card and a chest collected, each on the first step the rules
// take it; the revive prompt answered Rise again when its guard is over; then `--after` ticks more. The rules
// hand the ride back as a replay (sim.replay()), which `npm run view` draws in the game's own page.
//   node src/world/rider/dev/wall-ride.mjs --level LA1.3 [--replay replays/la1-1-all-seed-0.json] [--window wide] [--after 120] [--limit 40000] [--steer "0,-1;-1,0"] --out out/work/rider/wall/<name>.json
// --steer <x>,<y>[;<x>,<y>...]: the ways the stick is held one after the other, each -1, 0 or 1 of the stick's whole
// tilt (x to the right, y down the screen); the default 0,-1 is straight up, to the top wall. Each way is held until
// he has stood in one place through a whole second, then the next is taken; after the last the stick is let go.
// "0,-1;-1,0" rides up to the top wall and then left along it into the UPPER LEFT CORNER. A thing of the map can hold
// him as a wall does (a diagonal ride of LA1.3 stops at one, 11 L short of the corner): the facts carry the rules' own
// bounds, and the still's script proves which walls hold him. --steer none: the stick is never touched; he stands where the
// level begins, in the open, and the ride needs no wall (the still of the Revive prompt in the open, row O907).
// THE VIEW THE RULES ARE HANDED IS THE APP'S (ride-view.mjs; tests/world/rider/ride-view.test.ts): windowView, with the tray's foot.
// It types no number of the game and reaches no rule and no pixel: a dev tool of the proof.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { args, at } from '../../../../tools/lib.mjs';
import { openTs } from '../../../../tools/load-ts.mjs';
import { rideViewOf } from './ride-view.mjs';

const a = args();
if (typeof a.level !== 'string' || typeof a.out !== 'string') {
  console.error('wall ride: --level <LA<n>.<m>> and --out <file> are needed');
  process.exit(1);
}
const from = typeof a.replay === 'string' ? a.replay : 'replays/la1-1-all-seed-0.json';
const windowName = typeof a.window === 'string' ? a.window : 'wide';
const after = typeof a.after === 'string' ? Number(a.after) : 120;
const limit = typeof a.limit === 'string' ? Number(a.limit) : 40000;
const ways = a.steer === 'none' ? [] : (typeof a.steer === 'string' ? a.steer : '0,-1').split(';').map((one) => one.split(',').map(Number));
if (ways.some((way) => way.length !== 2 || way.some((v) => v !== -1 && v !== 0 && v !== 1) || (way[0] === 0 && way[1] === 0))) {
  console.error('wall ride: --steer is <x>,<y>[;<x>,<y>...], each -1, 0 or 1, no way both 0');
  process.exit(1);
}
const ts = await openTs();
try {
  const levels = await ts.load('bots/levels-ride.ts');
  const sim = await ts.load('src/sim/index.ts');
  const hudTop = await ts.load('src/ui/hud-top.ts');
  const rule = await ts.load('src/ui/window-rule.ts');
  const { stepHz } = await ts.load('src/sim/contract/ticks.ts');
  const grid = await ts.load('src/sim/contract/inputs.ts');
  const io = { read: (file) => fs.readFileSync(at(file), 'utf8') };
  const bar = await ts.load('bots/bar-view.ts');
  const file = JSON.parse(io.read(from));
  const data = sim.buildData();
  // THE VIEW IS THE APP'S (ride-view.mjs: windowView, the tray's foot and the parts over the field with it), and the
  // rules are told the next bar's view as the app's step() tells it: a ride drawn by the game's page under its real
  // interface must have been told of that interface, or the camera stands where no player's stands.
  const { window, start: view, teller: tell } = rideViewOf({ levels, bar, sim, hudTop, rule }, io, data, a.level, windowName);
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).trim();
  const start = { ...structuredClone(file.start), level: a.level, firstRun: false, view };
  const made = sim.createSim(start, file.seed, window.capRow, sim.buildModules(), { data, buildCommit: commit });
  const hz = stepHz();
  const whole = sim.STEER_GRID ?? grid.STEER_GRID;
  const held = (way) => ({ type: 'steer', x: way[0] * whole, y: way[1] * whole });
  const UP = ways.length ? held(ways[0]) : null;
  let phase = 0;
  const state = made.state;
  let played = 0, stood = 0, wallStep = ways.length ? null : 0, promptStep = null, riseStep = null, last = { x: NaN, y: NaN, tick: -1 };
  const facts = { level: a.level, window: windowName, from, seed: file.seed, capRow: window.capRow, view, steer: ways, holds: [], hz: stepHz(), startAt: { x: state.rider.pos.x, y: state.rider.pos.y } };
  // WHERE HE AND THE VIEW STAND NOW, by the rules alone (a still's script lays his place on the still's own pixels from it and
  // needs no guess of his colours): his place, the rectangle shown (its middle, its sides, the zoom), the foot of what hangs from
  // the window's top over the field at that zoom (R96, hudFoot), and the nearest body of the rules.
  const nearest = () => {
    let best = null;
    for (const e of state.enemies) {
      if (e.gone || e.hp <= 0) continue;   // a body that is gone or dead stands nowhere
      const away = Math.hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y);
      // its place, and the word of its own state (`st`) by which the rules' push reads whether it is planted
      if (best === null || away < best.awayL) best = { body: e.body, form: e.form, awayL: away, at: { x: e.pos.x, y: e.pos.y }, st: e.ai?.st ?? null };
    }
    return best;
  };
  const stand = () => ({ step: played, tick: state.clock.tick, rider: { x: state.rider.pos.x, y: state.rider.pos.y },
    view: { x: state.view.x, y: state.view.y, w: state.view.w, h: state.view.h, zoom: state.view.zoom }, hudFootL: sim.hudFoot(state) * state.view.zoom, nearest: nearest() });
  facts.afterRise = [];   // the nearest body on every step from the rise on (the lead's ask of Dec 5, 1:10 AM MT, (c))
  while (played < limit && state.run.end === null && (riseStep === null || state.clock.tick < facts.riseTick + after)) {
    const overlay = state.run.overlay;
    const due = overlay !== null && state.run.gateTick >= overlay.inputFrom;
    const told = tell?.(state) ?? null;   // the app's word of the next bar's view, before the step (bots/play.ts)
    const given = told === null ? [] : [told];
    if (played === 0 && UP !== null) given.push(UP);
    if (due && overlay.kind === 'hand') given.push({ type: 'pick', position: 0 });
    else if (due && overlay.kind === 'chest') given.push({ type: 'prompt', prompt: 'chestCollect' });
    else if (due && overlay.kind === 'revive') { given.push({ type: 'prompt', prompt: 'revive', rise: true }); promptStep = played; facts.atPrompt = stand(); }
    // the wall holds him: one place through a whole second of the world's ticks; the stick is let go on the next step
    if (wallStep === null && state.clock.tick !== last.tick) {
      stood = state.rider.pos.x === last.x && state.rider.pos.y === last.y ? stood + 1 : 0;
      last = { x: state.rider.pos.x, y: state.rider.pos.y, tick: state.clock.tick };
      if (stood >= hz) {
        facts.holds.push({ way: ways[phase], step: played, tick: state.clock.tick, x: last.x, y: last.y });
        phase += 1; stood = 0;
        if (phase < ways.length) given.push(held(ways[phase]));
        else { wallStep = played; given.push({ type: 'steer', x: 0, y: 0 }); facts.wall = { step: played, tick: state.clock.tick, x: last.x, y: last.y }; }
      }
    }
    const report = made.step(given);
    played += 1;
    if (riseStep !== null) facts.afterRise.push({ step: played, tick: state.clock.tick, nearest: nearest() });
    if (report.events.some((e) => e.type === 'revived')) { riseStep = played; facts.riseStep = played; facts.riseTick = state.clock.tick; facts.riseAt = { x: state.rider.pos.x, y: state.rider.pos.y }; facts.safetyUntil = state.rider.safetyUntil; }
  }
  if (!ways.length) facts.wall = { step: 0, tick: 0, x: facts.startAt.x, y: facts.startAt.y };
  if (wallStep === null) throw new Error(`he came to no wall within ${played} steps (at ${JSON.stringify(state.rider.pos)})`);
  if (riseStep === null) throw new Error(`no rise within ${played} steps: wall ${JSON.stringify(facts.wall)}, health ${state.rider.hp}, end ${JSON.stringify(state.run.end)}`);
  // who stands by him at the ride's end: every body of the rules within NEAR of his place (its form, health and where from him),
  // so a still's script can say whose a bar over his head is; NEAR is this tool's own pick, in L, no number of the game
  const NEAR = 3;
  facts.nearAtEnd = state.enemies.filter((e) => Math.hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y) <= NEAR)
    .map((e) => ({ body: e.body, form: e.form, hp: e.hp, maxHp: e.maxHp, dx: e.pos.x - state.rider.pos.x, dy: e.pos.y - state.rider.pos.y }));
  facts.atEnd = stand();
  facts.bounds = state.field.bounds ?? null;   // the rules' own walls, for a still that must prove which walls hold him
  facts.steps = played; facts.endTick = state.clock.tick; facts.promptStep = promptStep; facts.end = state.run.end;
  fs.mkdirSync(path.dirname(at(a.out)), { recursive: true });
  fs.writeFileSync(at(a.out), `${JSON.stringify(made.replay())}\n`);
  fs.writeFileSync(at(a.out.replace(/\.json$/, '.facts.json')), `${JSON.stringify(facts, null, 2)}\n`);
  console.log(`wall ride: ${a.level}, ${windowName}: at the wall on step ${facts.wall.step} (${facts.wall.x.toFixed(2)}, ${facts.wall.y.toFixed(2)} L); risen on step ${riseStep}, tick ${facts.riseTick}, at (${facts.riseAt.x.toFixed(2)}, ${facts.riseAt.y.toFixed(2)}); ${played} steps; replay ${a.out}`);
} finally {
  await ts.close();
}
