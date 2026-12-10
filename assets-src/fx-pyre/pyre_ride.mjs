// A ride of the real rules with the Pyre Nova as the starter, for a sheet of the look in the GAME's own page
// (the lead's order of Dec 9, 2026, 3:57 AM MT: "as the GAME draws it ... the games own page, not a stand-in
// of the dev page"). The rider is the riders' own (bots/policy.ts, decide) who holds the Pyre Nova
// (MindOptions.holds: he takes the weapon and its relic whenever a hand offers them), so that the weapon
// reaches its evolved form at a chest where the rules give it one. The replay is KEPT under out/ (a folder
// git ignores) and stored nowhere: it is read by `npm run view`.
//
//   node assets-src/fx-pyre/pyre_ride.mjs --level LA1.1 --window wide --out out/work/pyre/rides
//   --seed 20261202        the run's seed
//   --rider none|expected|all   the start's ranks (bots/riders.ts, riderStart; default none: a new save)
//   --kept                 the contract's switch of a test (RunStart.keptAlive): he is hurt and does not die
//   --stand 0,400          the steer let go (0, 0) on the steps from the first to before the second: he stands
//                          (another ride from the first step on; the name says so)
//   --until 3000           the ride is cut after that many steps (a ride with no end; the name says so)
//   --weapon pyre_nova     the starter held (default pyre_nova)
//   --name pyre            the word the files are named by (the Frostfire Maelstrom's sheet: --weapon frostfire_maelstrom --name maelstrom; assets-src/fx-maelstrom)
//
// Beside the replay: <name>.scan.json, a line for every step on which the rules list a shape of the weapon:
// the step, the world's tick, the weapon's form, the ring (inner, outer), the knight's place and speed, the
// bodies on the ring's ground and in the view, and the foes' marks that cross the ring. No number of the
// game is typed here: every size is read from the state.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../tools/lib.mjs';
import { openRules } from '../../tools/lib/replay-run.mjs';
import { windowStart, BOTS } from '../../tools/lib/judged-ride.mjs';

const a = args();
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const windowName = typeof a.window === 'string' ? a.window : 'wide';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const riderName = typeof a.rider === 'string' ? a.rider : 'none';
const weapon = typeof a.weapon === 'string' ? a.weapon : 'pyre_nova';
const fileWord = typeof a.name === 'string' ? a.name : 'pyre';
const out = typeof a.out === 'string' ? a.out : 'out/work/pyre/rides';
const stand = typeof a.stand === 'string' ? a.stand.split(',').map(Number) : null;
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
 * DANGER mark is what the sheet is asked to show across the ring.
 */
const NOT_A_DANGER = new Set(['none', 'spark', 'aura', 'spot', 'bracket']);

/** The share of the ring's band (points on its middle line, all the way round) that lies in a shape. */
function shareOfRingIn(ring, shape) {
  const n = 96; let hit = 0; const r = (ring.rInner + ring.rOuter) / 2;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    if (inShape(shape, ring.x + Math.cos(t) * r, ring.y + Math.sin(t) * r)) hit++;
  }
  return hit / n;
}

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
  while (state.run.end === null && steps < until) {
    const told = tell ? tell(state) : null;
    let inputs = bots.decide(state, mind);
    if (stand && steps >= stand[0] && steps < stand[1] && inputs.length === 1 && inputs[0].type === 'steer') inputs = [{ type: 'steer', x: 0, y: 0 }];
    // a ride whose starter is a FUSION dies where a chest draws the fusion a rank (src/sim/cards/pool.ts): the step is said, and the ride is made again with --until one step before it
    try { run.step(told === null || told === undefined ? inputs : [...inputs, told]); } catch (e) { console.log(`DIED AT STEP ${steps + 1}: ${e.message}`); throw e; }
    steps++;
    const slot = state.build.weapons.find((w) => w.item === weapon) ?? null;
    const form = slot ? `${slot.form}/${slot.rank}` : 'none';
    if (form !== lastForm) { forms.push({ step: steps, tick: state.clock.tick, form, relics: state.build.relics.map((r) => `${r.item}/${r.rank}`) }); lastForm = form; }
    const mine = state.shapes.filter((s) => s.weapon === weapon);
    if (mine.length === 0) continue;
    const rider = state.rider;
    const rings = mine.filter((s) => s.shape.kind === 'ring');
    const big = rings.reduce((m, s) => Math.max(m, s.shape.rOuter), 0);
    const v = state.view;
    const inView = state.enemies.filter((e) => Math.abs(e.pos.x - v.x) <= v.w / 2 && Math.abs(e.pos.y - v.y) <= v.h / 2).length;
    const near = state.enemies.filter((e) => Math.hypot(e.pos.x - rider.pos.x, e.pos.y - rider.pos.y) <= big).length;
    // The bodies' gaps from the knight, the nearest first, to the view's half height: a reader counts those on the ring's whole ground.
    const gaps = state.enemies.map((e) => Math.hypot(e.pos.x - rider.pos.x, e.pos.y - rider.pos.y)).filter((g) => g <= v.h / 2).sort((p, q) => p - q).map((g) => Math.round(g * 100) / 100);
    const marks = [];
    for (const h of state.hazards) {
      if (h.phase === 'spent' || (h.mark && NOT_A_DANGER.has(h.mark.kind))) continue;
      let share = 0;
      for (const s of rings) share = Math.max(share, shareOfRingIn(s.shape, h.shape));
      if (share > 0) marks.push({ id: h.id, attack: h.attack, phase: h.phase, kind: h.shape.kind, share: Math.round(share * 1000) / 1000 });
    }
    lines.push({
      step: steps, tick: state.clock.tick, phase: state.run.phase, overlay: state.run.overlay ? state.run.overlay.kind ?? true : null, form: slot ? slot.form : null, rank: slot ? slot.rank : null,
      shapes: mine.map((s) => ({ id: s.id, phase: s.phase, from: s.from, until: s.until, show: s.show === true, kind: s.shape.kind, rInner: s.shape.rInner, rOuter: s.shape.rOuter, ...(s.what !== undefined ? { what: s.what } : {}) })),
      x: rider.pos.x, y: rider.pos.y, speed: Math.hypot(rider.vel.x, rider.vel.y), hp: rider.hp, inView, near, gaps, marks, view: { x: v.x, y: v.y, w: v.w, h: v.h },
    });
  }
  const replay = run.replay();
  const name = `${fileWord}-${level.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${windowName}-seed-${seed}-${riderName}${kept ? '-kept' : ''}${stand ? `-stand-${stand[0]}-${stand[1]}` : ''}${Number.isFinite(until) ? `-until-${until}` : ''}`;
  mkdirSync(at(out), { recursive: true });
  writeFileSync(at(out, `${name}.json`), JSON.stringify(replay));
  writeFileSync(at(out, `${name}.scan.json`), JSON.stringify({ level, window: windowName, seed, rider: riderName, kept, stand, until: Number.isFinite(until) ? until : null, weapon, steps, end: state.run.end, forms, view: { w: state.view.w, h: state.view.h }, lines }));
  console.log(`${fileWord} ride: ${out}/${name}.json  ${steps} steps, end ${JSON.stringify(state.run.end)}, forms ${forms.map((f) => `${f.form}@${f.step}`).join(' ')}; ${lines.length} steps with a shape`);
} finally {
  await rules.close();
}
