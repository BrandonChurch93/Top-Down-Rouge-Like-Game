// THE SCAN OF A STILLWATER PHIAL'S STEPS (the bodies builder, Dec 6, 2026): which stored ride of the repo touches a
// Phial, at which step, and how many bodies the rules hold then; and each ride's fullest view. It plays each ride with
// THE RULES ALONE (tools/lib/replay-run.mjs: the game's own sim, no page, no picture) and reads the state; it writes
// nothing. The cases of src/world/bodies/dev/ice-phial.mjs (CASES: a ride and a step) are found with it, and found
// AGAIN whenever the rides are made anew: the probe stops and says so where its step is no touch of a Phial.
//   node src/world/bodies/dev/phial-scan.mjs [ride.json ...]      (no ride named: every ride of replays/ and judged/)
// A line a ride: its steps, its cap row, the most bodies in view and the step of it, the ticks at which a Phial was
// laid; then a line for every step at which the held bodies grew by more than three (a Freeze), the step being the
// one AFTER which the bodies are held (ice-phial.mjs plays to it), with the held in view.
// ice-phial.mjs asks `scanRide` itself for each of its cases, so that no step of a ride is typed there.
import { readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { openRules, readReplay } from '../../../../tools/lib/replay-run.mjs';

/** By how many the held bodies must grow in one step to be called a Freeze. The scan's own, no number of the game. */
const GROWN = 3;

/**
 * One stored ride played with the rules alone: its steps and cap row, the most bodies in view and the step of it, the
 * ticks at which a Phial was laid, and every Freeze (the step AFTER which the bodies are held, its tick, the held
 * before and after, the held in view and the bodies in view, and `lasts`: for how many steps after that one a body is
 * still held in view, without a break: a Freeze at a level's end is cut short by it).
 */
export function scanRide(rules, path) {
  const { sim, data } = rules;
  const file = readReplay(path).replay;
  const inputs = new Map();
  for (const i of file.inputs) { const { tick, ...body } = i; if (!inputs.has(tick)) inputs.set(tick, []); inputs.get(tick).push(body); }
  const run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' });
  const freezes = [], born = [];
  let most = { n: 0, step: 0 };
  let open = null;
  for (let s = 0; s < file.steps; s++) {
    const st0 = run.state;
    const p0 = st0.field.pickups.filter((p) => p.kind === 'phial').length;
    const h0 = st0.enemies.filter((e) => !e.gone && e.hp > 0 && e.stunUntil > st0.clock.tick).length;
    run.step(inputs.get(s) ?? []);
    const st = run.state, now = st.clock.tick, v = st.view;
    const live = st.enemies.filter((e) => !e.gone && e.hp > 0);
    const inView = (e) => Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2;
    const p1 = st.field.pickups.filter((p) => p.kind === 'phial').length;
    const held = live.filter((e) => e.stunUntil > now);
    const nv = live.filter(inView).length;
    if (nv > most.n) most = { n: nv, step: s + 1 };
    if (p1 > p0) born.push(now);
    const heldInView = held.filter(inView).length;
    if (held.length > h0 + GROWN) { open = { step: s + 1, tick: now, before: h0, held: held.length, heldInView, inView: nv, phialsBefore: p0, phials: p1, lasts: 0 }; freezes.push(open); }
    else if (open !== null) { if (heldInView > 0) open.lasts = s + 1 - open.step; else open = null; }
  }
  return { path, steps: file.steps, capRow: file.capRow, most, born, freezes };
}

/** The fullest Freeze of a scan by a Phial's touch (a Phial fewer on the field): the most held in view; null where the ride touches none. */
export function fullestFreeze(scan) {
  const touched = scan.freezes.filter((f) => f.phials < f.phialsBefore);
  return touched.length === 0 ? null : touched.reduce((best, f) => (f.heldInView > best.heldInView ? f : best));
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const NAMED = process.argv.slice(2);
  const RIDES = NAMED.length > 0 ? NAMED : ['replays', 'judged'].flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.json')).sort().map((f) => `${d}/${f}`));
  const rules = await openRules();
  try {
    for (const path of RIDES) {
      const r = scanRide(rules, path);
      console.log(`${path}: steps ${r.steps}, cap row ${r.capRow}, most in view ${r.most.n} at step ${r.most.step}; phials born at ${r.born.join(', ') || 'never'}`);
      for (const f of r.freezes) console.log(`  step ${f.step} tick ${f.tick}: held ${f.before} -> ${f.held} (${f.heldInView} in view of ${f.inView}); phials ${f.phialsBefore} -> ${f.phials}`);
    }
  } finally { await rules.close(); }
}
