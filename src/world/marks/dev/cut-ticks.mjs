// The ticks of a replay at which a wall would cut a danger mark's paint (MARKS 22; src/contracts/world.ts,
// WorldItem.paintCut): the replay is played headless on the rules of this tree (tools/lib/replay-run.mjs),
// and on every step each hazard is held against the ring wall's face while it stands locked
// (state.boss.ring) and against the walls that cut a mark (src/sim/contract/clip.ts, clipWalls), by the
// contract's own circle: the circle about the hazard's place whose radius is the grown mark's farthest reach.
// A step is listed where that circle passes the ring's face or reaches a wall's body; how far it passes is
// said in L (`past`), the deepest first. The cut sheet's stills are taken at such a step (--dump, then dev/cut-still.mjs).
//   node src/world/marks/dev/cut-ticks.mjs --replay <file> [--attack <word>] [--kept <n>] [--out <file.json>]
//        [--dump <step> --state <file.json>]
// `--dump <step> --state <file>`: the rules' state after that step is written as JSON (`{ state }`), for the
// dev page of the cut (dev/cut.ts) to draw, and the play ends there.
// `--attack`: only hazards whose attack's name holds the word. It types no number of the game: the paint's
// outset is read by its name of the data.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { args, at } from '../../../../tools/lib.mjs';
import { openRules, readReplay } from '../../../../tools/lib/replay-run.mjs';

const a = args();
if (typeof a.replay !== 'string') {
  console.error('marks cut ticks: --replay <file> is needed');
  process.exit(1);
}
const word = typeof a.attack === 'string' ? a.attack : null;
const KEPT = a.kept === undefined ? 12 : Number(a.kept);
const dump = a.dump === undefined ? null : Number(a.dump);
if (dump !== null && typeof a.state !== 'string') {
  console.error('marks cut ticks: --dump <step> is asked with --state <file.json>');
  process.exit(1);
}

/** A hazard's place as its item says it and its grown shape's farthest reach from there. */
function circleOf(s, outset) {
  if (s.kind === 'circle') return { x: s.x, y: s.y, r: s.r + outset };
  if (s.kind === 'ring' || s.kind === 'sector') return { x: s.x, y: s.y, r: s.rOuter + outset };
  if (s.kind === 'capsule') return { x: s.x0, y: s.y0, r: Math.hypot(s.x1 - s.x0, s.y1 - s.y0) + s.r + outset };
  if (s.kind === 'box') return { x: s.x - s.hx, y: s.y - s.hy, r: Math.hypot(2 * Math.hypot(s.hx, s.hy), s.w) + outset * Math.SQRT2 };
  if (s.kind === 'holed') return circleOf(s.of, outset);
  return null;
}

/** How far a place lies from a wall's spine. */
function fromSpine(x, y, w) {
  if (w.kind === 'circle') return Math.hypot(x - w.x, y - w.y);
  const ax = w.x - w.hx, ay = w.y - w.hy, bx = w.x + w.hx, by = w.y + w.hy;
  const dx = bx - ax, dy = by - ay;
  const len = dx * dx + dy * dy;
  const t = len > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len)) : 0;
  return Math.hypot(x - ax - dx * t, y - ay - dy * t);
}

const rules = await openRules();
try {
  const { replay } = readReplay(a.replay);
  const { sim, data } = rules;
  sim.refuseReplay(replay, data);
  const outset = data.number('mark_paint_outset_L');
  if (!(outset > 0)) throw new Error('The paint\'s outset (mark_paint_outset_L) is not read from the data');
  const inputs = new Map();
  for (const input of replay.inputs) {
    const { tick, ...body } = input;
    if (inputs.has(tick)) inputs.get(tick).push(body); else inputs.set(tick, [body]);
  }
  const run = sim.createSim(replay.start, replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit ?? '' });
  const rows = [];
  let lockedSteps = 0;
  let walledSteps = 0;
  const clips = new Map();
  for (let step = 0; step < replay.steps; step++) {
    run.step(inputs.get(step) ?? []);
    const state = run.state;
    if (step === dump) {
      mkdirSync(dirname(at(a.state)), { recursive: true });
      writeFileSync(at(a.state), JSON.stringify({ state, replay: a.replay, step }));
      console.log(`marks cut ticks: the state after step ${step} of ${a.replay} (tick ${state.clock.tick}; ${state.hazards.length} hazards, ${state.enemies.length} bodies) is written to ${a.state}`);
      break;
    }
    const ring = state.boss && state.boss.ring && state.boss.ring.locked ? state.boss.ring : null;
    const walls = sim.clipWalls(state);
    if (ring) lockedSteps++;
    if (walls.length > 0) walledSteps++;
    for (const h of state.hazards) {
      if (h.phase === 'spent') continue;
      if (h.clip !== undefined) clips.set(h.attack, (clips.get(h.attack) ?? 0) + 1);
      if (word !== null && !h.attack.includes(word)) continue;
      const c = circleOf(h.shape, outset);
      if (!c) continue;
      if (ring) {
        const past = Math.hypot(c.x - ring.x, c.y - ring.y) + c.r - ring.r;
        if (past > 0) rows.push({ step, by: 'ring', past, id: h.id, attack: h.attack, shape: h.shape.kind, phase: h.phase, clip: h.clip ?? null, owner: h.owner, at: { x: c.x, y: c.y, r: c.r }, rider: { x: state.rider.pos.x, y: state.rider.pos.y } });
      }
      for (const w of walls) {
        const past = c.r + w.shape.r - fromSpine(c.x, c.y, w.shape);
        if (past > 0) rows.push({ step, by: `wall ${w.class} ${w.id}`, past, id: h.id, attack: h.attack, shape: h.shape.kind, phase: h.phase, clip: h.clip ?? null, owner: h.owner, at: { x: c.x, y: c.y, r: c.r }, rider: { x: state.rider.pos.x, y: state.rider.pos.y } });
      }
    }
  }
  if (dump === null) {
  console.log(`marks cut ticks: ${a.replay}: ${replay.steps} steps; a ring stands locked on ${lockedSteps}; a wall that cuts a mark stands on ${walledSteps}; hazards that carry the walls' clip: ${clips.size === 0 ? 'none' : [...clips].map(([k, v]) => `${k} (${v} steps)`).join(', ')}`);
    // One line a hazard and what cuts it: the step it is cut deepest on, by phase.
    const best = new Map();
    for (const r of rows) {
      const key = `${r.id}|${r.by.split(' ')[0]}|${r.phase}`;
      const b = best.get(key);
      if (!b) best.set(key, { ...r, first: r.step, last: r.step, steps: 1 });
      else { b.last = r.step; b.steps++; if (r.past > b.past) Object.assign(b, { step: r.step, past: r.past, at: r.at, rider: r.rider, by: r.by }); }
    }
    const list = [...best.values()].sort((p, q) => q.past - p.past);
    const byAttack = new Map();
    for (const r of list) {
      const key = `${r.attack}|${r.by.split(' ')[0]}|${r.phase}`;
      byAttack.set(key, (byAttack.get(key) ?? 0) + 1);
    }
    console.log(`marks cut ticks: ${list.length} cut marks by phase; by attack: ${[...byAttack].map(([k, v]) => `${k} ${v}`).join('; ') || 'none'}`);
    for (const r of list.slice(0, KEPT)) console.log(`  step ${r.step} ${r.phase} ${r.attack} (${r.shape}, id ${r.id}, ${r.owner}${r.clip ? `, clip ${r.clip}` : ''}) by ${r.by}: ${r.past.toFixed(2)} L past; steps ${r.first} to ${r.last}; rider ${Math.hypot(r.rider.x - r.at.x, r.rider.y - r.at.y).toFixed(1)} L from its place`);
    if (typeof a.out === 'string') {
      mkdirSync(dirname(at(a.out)), { recursive: true });
      writeFileSync(at(a.out), JSON.stringify({ replay: a.replay, steps: replay.steps, lockedSteps, walledSteps, marks: list }, null, 1));
    }
  }
} finally {
  await rules.close();
}
