// WHERE A RIDE HOLDS THE RALLY PENNANT (the mapper's row O1683: "a still of the Rally pennant on the built
// page of main"): a stored ride played by the rules alone, no page, and a line for every step on which a
// living body in the view has the rules' own rallyUntil past now (src/sim/contract/types.ts, E5: the body the
// scene lists the pennant for, src/scenes/level/model.ts, STATUS_RALLIED). Nothing is changed in the ride and
// nothing is stored: the lines go under out/ (a folder git ignores).
//
//   node assets-src/fx-banner/pennant_scan.mjs --replay judged/la1-1-none-seed-20261202-wide.json --out out/work/pennant/scan
//
// Writes <out>/<replay's name>.rallies.json: the ride's steps, the camera's size, and a line a step: the
// step, the world's tick, the camera, the knight's place, the bodies in the view, the rallied ones (id, form,
// place, radius, until, the tick of the refresh's pulse), and the foes' DANGER marks that hold a rallied
// body's place; and, on the step after a rally ends, a line `after` with the bodies it stood on a step ago
// (`was`), for the sheet's twin with no pennant. No number of the game is typed here: every size and tick is
// read from the state.
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { args, at } from '../../tools/lib.mjs';
import { openRules, readReplay, replayFaults } from '../../tools/lib/replay-run.mjs';

const a = args();
if (typeof a.replay !== 'string' || typeof a.out !== 'string') { console.error('pennant scan: --replay <file> --out <dir>'); process.exit(1); }

/** Whether a point lies in a shape of the contract (as assets-src/fx-pyre/pyre_ride.mjs reads it). */
function inShape(s, px, py) {
  switch (s.kind) {
    case 'circle': return Math.hypot(px - s.x, py - s.y) <= s.r;
    case 'ring': { const d = Math.hypot(px - s.x, py - s.y); return d >= s.rInner && d <= s.rOuter; }
    case 'sector': {
      const d = Math.hypot(px - s.x, py - s.y);
      if (d < s.rInner || d > s.rOuter) return false;
      let t = Math.atan2(py - s.y, px - s.x) - s.dir;
      t = Math.atan2(Math.sin(t), Math.cos(t));
      return Math.abs(t) <= s.halfAngle;
    }
    case 'capsule': {
      const dx = s.x1 - s.x0; const dy = s.y1 - s.y0; const l2 = dx * dx + dy * dy;
      const u = l2 > 0 ? Math.max(0, Math.min(1, ((px - s.x0) * dx + (py - s.y0) * dy) / l2)) : 0;
      return Math.hypot(px - (s.x0 + u * dx), py - (s.y0 + u * dy)) <= s.r;
    }
    case 'box': {
      const l = Math.hypot(s.hx, s.hy); if (!(l > 0)) return false;
      const ux = s.hx / l; const uy = s.hy / l;
      const along = (px - s.x) * ux + (py - s.y) * uy; const across = -(px - s.x) * uy + (py - s.y) * ux;
      return Math.abs(along) <= l && Math.abs(across) <= s.w;
    }
    default: return false;
  }
}
/** The words of a hazard's mark that are NO danger mark (src/sim/contract/types.ts, NEUTRAL_MARK_KINDS, and none). */
const NOT_A_DANGER = new Set(['none', 'spark', 'aura', 'spot', 'bracket']);
const r2 = (v) => Math.round(v * 100) / 100;

const rules = await openRules();
try {
  const { sim, data } = rules;
  const found = readReplay(a.replay);
  const file = found.replay;
  sim.refuseReplay(file, data);
  const faults = replayFaults(file);
  if (faults.length) throw new Error(`This replay is not played: ${faults.join('; ')}.`);
  const inputs = new Map();
  for (const input of file.inputs) { const { tick, ...body } = input; const l = inputs.get(tick); if (l) l.push(body); else inputs.set(tick, [body]); }
  const run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' });
  const state = run.state;
  const lines = [];
  let most = 0;
  let was = [];
  for (let played = 0; played < file.steps; played++) {
    run.step(inputs.get(played) ?? []);
    const now = state.clock.tick;
    const v = state.view;
    const seen = state.enemies.filter((e) => Math.abs(e.pos.x - v.x) <= v.w / 2 && Math.abs(e.pos.y - v.y) <= v.h / 2);
    const rallied = seen.filter((e) => e.rallyUntil !== undefined && e.rallyUntil > now);
    if (rallied.length === 0) {
      // the step after a rally ends: the bodies it stood on a step ago, where they stand now, for the sheet's twin with no pennant
      if (was.length > 0) {
        const still = was.map((id) => seen.find((e) => e.id === id)).filter((e) => e !== undefined);
        lines.push({ step: played + 1, tick: now, phase: state.run.phase, overlay: state.run.overlay ? state.run.overlay.kind ?? true : null, after: true,
          view: { x: v.x, y: v.y, w: v.w, h: v.h }, knight: { x: r2(state.rider.pos.x), y: r2(state.rider.pos.y) }, inView: seen.length, rallied: [],
          was: still.map((e) => ({ id: e.id, form: e.form, x: e.pos.x, y: e.pos.y, r: e.radius })) });
      }
      was = [];
      continue;
    }
    was = rallied.map((e) => e.id);
    most = Math.max(most, rallied.length);
    const danger = state.hazards.filter((h) => h.phase !== 'spent' && !(h.mark && NOT_A_DANGER.has(h.mark.kind)));
    lines.push({
      step: played + 1, tick: now, phase: state.run.phase, overlay: state.run.overlay ? state.run.overlay.kind ?? true : null,
      view: { x: v.x, y: v.y, w: v.w, h: v.h }, knight: { x: r2(state.rider.pos.x), y: r2(state.rider.pos.y) }, inView: seen.length,
      rallied: rallied.map((e) => ({
        id: e.id, form: e.form, x: e.pos.x, y: e.pos.y, r: e.radius, until: e.rallyUntil, ...(e.rallyRefreshedAt !== undefined ? { refreshedAt: e.rallyRefreshedAt } : {}),
        ...(e.pose !== undefined ? { pose: e.pose } : {}),
        inMark: danger.filter((h) => inShape(h.shape, e.pos.x, e.pos.y)).map((h) => ({ id: h.id, attack: h.attack, phase: h.phase, kind: h.shape.kind })),
      })),
    });
  }
  const name = basename(found.path).replace(/\.json$/, '');
  mkdirSync(at(a.out), { recursive: true });
  writeFileSync(at(a.out, `${name}.rallies.json`), JSON.stringify({ replay: a.replay, steps: file.steps, end: state.run.end, stepHz: data.stepHz, lines }));
  const spans = [];
  for (const l of lines) { if (l.after) continue; const s = spans[spans.length - 1]; if (s && l.step === s[1] + 1) s[1] = l.step; else spans.push([l.step, l.step]); }
  console.log(`pennant scan: ${a.replay}: ${file.steps} steps; ${lines.filter((l) => !l.after).length} steps with a rallied body in the view, the most at once ${most}; spans ${spans.map((s) => `${s[0]}-${s[1]}`).join(' ')}`);
} finally {
  await rules.close();
}
