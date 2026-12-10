// A ride of the real rules with the Saint's Ray as the starter, for a sheet of the look in the GAME's own page
// (the lead's order of Dec 9, 2026, 3:57 AM MT: "ONE sheet of stills of the game"). The rider is the riders' own
// (bots/policy.ts, decide) who holds the Saint's Ray (MindOptions.holds: he takes the weapon and its relic
// whenever a hand offers them), so that it reaches its evolved form, the Eye of Dawn, at a chest where the
// rules give it one. The replay is KEPT under out/ (a folder git ignores) and stored nowhere: it is read by the
// page's own call for a still (assets-src/fx-pyre/pyre_views.mjs, by ray_stills.py). The falcons' ride
// (assets-src/fx-falcon/falcon_ride.mjs) with another weapon and another reading.
//
//   node assets-src/fx-ray/ray_ride.mjs --level LA1.1 --window wide --out out/work/ray/rides
//   --seed 20261202        the run's seed
//   --rider none|expected|all   the start's ranks (bots/riders.ts, riderStart; default none: a new save)
//   --kept                 the contract's switch of a test (RunStart.keptAlive): he is hurt and does not die
//   --until 3000           the ride is cut after that many steps (a ride with no end; the name says so)
//
// Beside the replay: <name>.scan.json, a line for every step on which the rules list a LIVE box of the weapon
// (a beam; the tell of the wind-up is left out) and for the few steps after a beam's last: the step, the world's tick, the weapon's form, every beam as
// the rules list it (its middle, its half-length vector, its half width, the ticks of its circle), the knight's
// place, the view, and for each beam the bodies whose hurt circle touches its box, the bodies inside its reach
// about the knight, and the foes' DANGER marks its box crosses (points along its middle line that lie in the
// mark). No number of the game is typed here: every size is read from the state.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../tools/lib.mjs';
import { openRules } from '../../tools/lib/replay-run.mjs';
import { windowStart, BOTS } from '../../tools/lib/judged-ride.mjs';

const a = args();
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const windowName = typeof a.window === 'string' ? a.window : 'wide';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const riderName = typeof a.rider === 'string' ? a.rider : 'none';
const weapon = 'saints_ray';
const out = typeof a.out === 'string' ? a.out : 'out/work/ray/rides';
/** The points along a beam's middle line a mark is asked at (a PICK of the reading, no number of the game). */
const SAMPLES = 15;
/** The steps after a beam's last that are still read, with no beam listed (a PICK of the reading). */
const TRAIL = 6;
const until = typeof a.until === 'string' ? Number(a.until) : Infinity;
const kept = a.kept !== undefined;

/** Whether a point lies in a shape of the contract (Shape and the box). */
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

/**
 * The words of a hazard's mark that are NO danger mark: none, and the neutral families (src/sim/contract/types.ts
 * l.1279, NEUTRAL_MARK_KINDS: the Captain's rally aura and its like, drawn in no danger colour). A foe's
 * DANGER mark is what the sheet is asked to show the look under.
 */
const NOT_A_DANGER = new Set(['none', 'spark', 'aura', 'spot', 'bracket']);

const rules = await openRules();
try {
  const cfg = config();
  const { sim, data } = rules;
  const io = { read: (file) => readFileSync(at(file), 'utf8') };
  const bots = await rules.load(BOTS);
  const start0 = await windowStart(rules, cfg, windowName);
  const score = bots.readCardScore(io.read(bots.MODEL_FILE)).value;
  const recipes = bots.readRecipes(io.read(bots.SYSTEMS_FILE), io.read(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;
  const barView = bots.barViewOf(start0.hudTop, data, level, start0.viewOfKind);
  const start = bots.riderStart(riderName, { level, view: barView.start, modelWay: false, data });
  start.loadout = { ...start.loadout, starter: weapon };
  start.firstRun = true;
  if (kept) start.keptAlive = true;
  const run = sim.createSim(structuredClone(start), seed, start0.capRow, sim.buildModules(), { data, buildCommit: '' });
  const mind = bots.makeMind({ ...bots.RIDES_WITH, data, seed, score, recipes, modelWay: false, lord: bots.levelFactsOf(level, data).lord, holds: weapon });
  const tell = barView.teller();
  const state = run.state;
  const lines = [];
  const forms = [];
  let steps = 0;
  let lastForm = null;
  let sinceBeam = Infinity;
  while (state.run.end === null && steps < until) {
    const told = tell ? tell(state) : null;
    const inputs = bots.decide(state, mind);
    run.step(told === null || told === undefined ? inputs : [...inputs, told]);
    steps++;
    const slot = state.build.weapons.find((w) => w.item === weapon) ?? null;
    const form = slot ? `${slot.form}/${slot.rank}` : 'none';
    if (form !== lastForm) { forms.push({ step: steps, tick: state.clock.tick, form, relics: state.build.relics.map((r) => `${r.item}/${r.rank}`) }); lastForm = form; }
    const mine = state.shapes.filter((s) => s.weapon === weapon && s.phase !== 'tell' && s.shape.kind === 'box');
    // The steps just after a beam ended are read too, with no beam (the scene lists a shape let go a short time more: the sheet's last column).
    sinceBeam = mine.length > 0 ? 0 : sinceBeam + 1;
    if (sinceBeam > TRAIL) continue;
    const rider = state.rider;
    const v = state.view;
    const inView = state.enemies.filter((e) => Math.abs(e.pos.x - v.x) <= v.w / 2 && Math.abs(e.pos.y - v.y) <= v.h / 2).length;
    const shapes = mine.map((s) => {
      const c = s.shape;
      const length = 2 * Math.hypot(c.hx, c.hy);
      const ux = (2 * c.hx) / length; const uy = (2 * c.hy) / length;
      const rx = c.x - c.hx; const ry = c.y - c.hy;
      // The bodies whose hurt circle touches the box (as the rules' inBeam reads it), and those inside the beam's reach about the knight.
      let touched = 0; let inReach = 0;
      for (const e of state.enemies) {
        const dx = e.pos.x - rx; const dy = e.pos.y - ry;
        const along = dx * ux + dy * uy; const across = Math.abs(dy * ux - dx * uy);
        if (along >= -e.hurtRadius && along <= length + e.hurtRadius && across <= c.w + e.hurtRadius) touched++;
        if (Math.hypot(dx, dy) <= length + e.hurtRadius) inReach++;
      }
      // The foes' danger marks the box crosses: of SAMPLES points along its middle line, those in the mark.
      const marks = [];
      for (const h of state.hazards) {
        // A hazard with an effect never hurts and is no danger mark, whatever its word (src/sim/contract/types.ts, THE RULE under NEUTRAL_MARK_KINDS).
        if (h.phase === 'spent' || h.effect !== undefined || (h.mark && NOT_A_DANGER.has(h.mark.kind))) continue;
        let inside = 0;
        for (let i = 1; i <= SAMPLES; i++) if (inShape(h.shape, rx + (ux * length * i) / (SAMPLES + 1), ry + (uy * length * i) / (SAMPLES + 1))) inside++;
        if (inside > 0) marks.push({ id: h.id, attack: h.attack, phase: h.phase, kind: h.shape.kind, mark: h.mark ? h.mark.kind : null, points: inside });
      }
      return { id: s.id, phase: s.phase, from: s.from, until: s.until, kind: c.kind, x: c.x, y: c.y, hx: c.hx, hy: c.hy, w: c.w, touched, inReach, marks };
    });
    lines.push({
      step: steps, tick: state.clock.tick, phase: state.run.phase, overlay: state.run.overlay ? state.run.overlay.kind ?? true : null, form: slot ? slot.form : null, rank: slot ? slot.rank : null,
      shapes, x: rider.pos.x, y: rider.pos.y, hp: rider.hp, inView, view: { x: v.x, y: v.y, w: v.w, h: v.h },
    });
  }
  const replay = run.replay();
  const name = `ray-${level.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${windowName}-seed-${seed}-${riderName}${kept ? '-kept' : ''}${Number.isFinite(until) ? `-until-${until}` : ''}`;
  mkdirSync(at(out), { recursive: true });
  writeFileSync(at(out, `${name}.json`), JSON.stringify(replay));
  writeFileSync(at(out, `${name}.scan.json`), JSON.stringify({ level, window: windowName, seed, rider: riderName, kept, until: Number.isFinite(until) ? until : null, weapon, steps, end: state.run.end, forms, view: { w: state.view.w, h: state.view.h }, lines }));
  console.log(`ray ride: ${out}/${name}.json  ${steps} steps, end ${JSON.stringify(state.run.end)}, forms ${forms.map((f) => `${f.form}@${f.step}`).join(' ')}; ${lines.length} steps with a shape`);
} finally {
  await rules.close();
}
