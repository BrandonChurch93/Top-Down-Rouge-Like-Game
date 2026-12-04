// The ticks of a replay at which each danger mark of the level is on the ground: the replay is played
// headless on the rules of this tree (tools/lib/replay-run.mjs) and every hazard is listed by its attack:
// its shape, how often it was laid, and the first three layings with the step it was first seen as a tell,
// the step it goes live and the step it ends. Also the boss's ring: the steps its warning starts, it locks
// and it ends. The proof's stills are taken at these steps (still.mjs).
//   node src/world/marks/dev/ticks.mjs [--replay replays/la1-1-none-seed-0.json]
// Writes out/work/marks-paint/ticks.json and prints one line an attack. It types no number of the game.
import { mkdirSync, writeFileSync } from 'node:fs';
import { args, at } from '../../../../tools/lib.mjs';
import { openRules, readReplay } from '../../../../tools/lib/replay-run.mjs';

const a = args();
const name = typeof a.replay === 'string' ? a.replay : 'replays/la1-1-none-seed-0.json';
const KEPT = 3;
const rules = await openRules();
try {
  const { replay } = readReplay(name);
  const { sim, data } = rules;
  sim.refuseReplay(replay, data);
  const inputs = new Map();
  for (const input of replay.inputs) {
    const { tick, ...body } = input;
    if (inputs.has(tick)) inputs.get(tick).push(body); else inputs.set(tick, [body]);
  }
  const run = sim.createSim(replay.start, replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit ?? '' });
  const attacks = new Map();
  const seen = new Map();
  const rings = [];
  let ring = null;
  for (let step = 0; step < replay.steps; step++) {
    run.step(inputs.get(step) ?? []);
    const state = run.state;
    for (const h of state.hazards) {
      if (seen.has(h.id)) { const s = seen.get(h.id); if (h.phase === 'live' && s.liveStep === null) s.liveStep = step; s.lastStep = step; continue; }
      const shot = h.once === true && h.shape.kind === 'capsule';
      // The printed footprint's word (Hazard.mark.kind) and the hazard's effect: a lane, a round line, a
      // strip and a box are told apart by the first, a solid and a slow patch by the second.
      const printed = h.mark ? h.mark.kind : '';
      const effect = h.effect ?? '';
      const key = `${h.owner}|${h.attack}|${h.shape.kind}|${h.class}${shot ? '|shot' : ''}|${printed}|${effect}`;
      let row = attacks.get(key);
      if (!row) attacks.set(key, row = { owner: h.owner, attack: h.attack, shape: h.shape.kind, class: h.class, shot, printed, effect, count: 0, first: [] });
      row.count++;
      const rec = { id: h.id, step, tick: state.tick, phase: h.phase, mark: h.mark ? { kind: h.mark.kind, shape: h.mark.shape } : null, liveAt: h.liveAt, endAt: h.endAt, liveStep: h.phase === 'live' ? step : null, lastStep: step, shape: h.shape, rider: { x: state.rider.pos.x, y: state.rider.pos.y }, own: Object.keys(h.own ?? {}) };
      seen.set(h.id, rec);
      if (row.first.length < KEPT) row.first.push(rec);
    }
    const fight = state.boss;
    const stage = fight && fight.ring ? `${fight.stage}${fight.ring.locked ? '+locked' : ''}` : null;
    if (stage !== ring) { rings.push({ step, tick: state.tick, stage, ring: fight && fight.ring ? { ...fight.ring } : null, warningUntil: fight ? fight.warningUntil : null }); ring = stage; }
  }
  const rows = [...attacks.values()].sort((p, q) => p.first[0].step - q.first[0].step);
  mkdirSync(at('out/work/marks-paint'), { recursive: true });
  writeFileSync(at('out/work/marks-paint/ticks.json'), JSON.stringify({ replay: name, steps: replay.steps, stepHz: data.stepHz, attacks: rows, rings }, null, 1));
  for (const r of rows) {
    const f = r.first[0];
    console.log(`${r.owner} ${r.attack} ${r.shape} ${r.class}${r.shot ? ' shot' : ''}${r.printed ? ` printed ${r.printed}` : ''}${r.effect ? ` effect ${r.effect}` : ''}: ${r.count} laid; first seen step ${f.step} (${f.phase}), live at tick ${f.liveAt} (step ${f.liveStep}), last step ${f.lastStep}`);
  }
  for (const r of rings) console.log(`ring: step ${r.step} ${r.stage}`);
} finally {
  await rules.close();
}
