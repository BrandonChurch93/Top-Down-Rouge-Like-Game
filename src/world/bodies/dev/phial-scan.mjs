// THE SCAN OF A STILLWATER PHIAL'S STEPS (the bodies builder, Dec 6, 2026): which stored ride of the repo touches a
// Phial, at which step, and how many bodies the rules hold then; and each ride's fullest view. It plays each ride with
// THE RULES ALONE (tools/lib/replay-run.mjs: the game's own sim, no page, no picture) and reads the state; it writes
// nothing. The cases of src/world/bodies/dev/ice-phial.mjs (CASES: a ride and a step) are found with it, and found
// AGAIN whenever the rides are made anew: the probe stops and says so where its step is no touch of a Phial.
//   node src/world/bodies/dev/phial-scan.mjs [ride.json ...]      (no ride named: every ride of replays/ and judged/)
// A line a ride: its steps, its cap row, the most bodies in view and the step of it, the ticks at which a Phial was
// laid; then a line for every step at which the held bodies grew by more than three (a Freeze), the step being the
// one AFTER which the bodies are held (ice-phial.mjs plays to it), with the held in view.
import { readdirSync } from 'node:fs';
import { openRules, readReplay } from '../../../../tools/lib/replay-run.mjs';
const NAMED = process.argv.slice(2);
const RIDES = NAMED.length > 0 ? NAMED : ['replays', 'judged'].flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.json')).sort().map((f) => `${d}/${f}`));
const rules = await openRules();
try {
  const { sim, data } = rules;
  for (const path of RIDES) {
    const file = readReplay(path).replay;
    const inputs = new Map();
    for (const i of file.inputs) { const { tick, ...body } = i; if (!inputs.has(tick)) inputs.set(tick, []); inputs.get(tick).push(body); }
    const run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' });
    const out = []; const born = [];
    let most = { n: 0, step: 0 };
    for (let s = 0; s < file.steps; s++) {
      const st0 = run.state; const p0 = st0.field.pickups.filter((p) => p.kind === 'phial').length; const h0 = st0.enemies.filter((e) => !e.gone && e.hp > 0 && e.stunUntil > st0.clock.tick).length;
      run.step(inputs.get(s) ?? []);
      const st = run.state, now = st.clock.tick, v = st.view;
      const live = st.enemies.filter((e) => !e.gone && e.hp > 0);
      const inView = (e) => Math.abs(e.pos.x - v.x) < v.w / 2 && Math.abs(e.pos.y - v.y) < v.h / 2;
      const p1 = st.field.pickups.filter((p) => p.kind === 'phial').length; const held = live.filter((e) => e.stunUntil > now);
      const nv = live.filter(inView).length; if (nv > most.n) most = { n: nv, step: s + 1 };
      if (p1 > p0) born.push(now);
      if (held.length > h0 + 3) out.push(`step ${s + 1} tick ${now}: held ${h0} -> ${held.length} (${held.filter(inView).length} in view of ${nv}); phials ${p0} -> ${p1}`);
    }
    console.log(`${path}: steps ${file.steps}, cap row ${file.capRow}, most in view ${most.n} at step ${most.step}; phials born at ${born.join(', ') || 'never'}`);
    for (const l of out.slice(0, 20)) console.log('  ' + l);
  }
} finally { await rules.close(); }
