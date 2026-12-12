// A ride of the real rules with the Storm Falcons as the starter, for a sheet of the look in the GAME's own
// page (the lead's order of Dec 9, 2026, 3:57 AM MT: "ONE sheet of stills of the game"). The rider is the
// riders' own (bots/policy.ts, decide) who holds the Storm Falcons (MindOptions.holds: he takes the weapon
// and its relic whenever a hand offers them), so that the flock reaches its evolved form, the Storm Eagles,
// at a chest where the rules give it one. The replay is KEPT under out/ (a folder git ignores) and stored
// nowhere: it is read by the page's own call for a still (assets-src/fx-pyre/pyre_views.mjs, by falcon_stills.py).
//
//   node assets-src/fx-falcon/falcon_ride.mjs --level LA1.1 --window wide --out out/work/falcon/rides
//   --seed 20261202        the run's seed
//   --rider none|expected|all   the start's ranks (bots/riders.ts, riderStart; default none: a new save)
//   --kept                 the contract's switch of a test (RunStart.keptAlive): he is hurt and does not die
//   --stand 0,400          the steer let go (0, 0) on the steps from the first to before the second
//   --until 3000           the ride is cut after that many steps (a ride with no end; the name says so)
//
// Beside the replay: <name>.scan.json, a line for every step on which the rules list a shape of the weapon:
// the step, the world's tick, the weapon's form, every shape as the rules list it (the dive's circle with its
// phase and its word of a shot in flight, the tell at the foe, the lightning's one-tick circle), the knight's
// place and speed, the view, and for each shape the bodies about it and the foes' DANGER marks its middle
// lies in. A capsule (an arrow of The Wild Hunt: assets-src/fx-hunt) is read at its far end and written with its
// two ends (x0, y0, x1, y1). A box (a beam of the Cathedral of Dawn's star: assets-src/fx-cathedral) is written with its half
// length as a way (hx, hy) and its half width (w) as well. A ride whose starter is a FUSION dies where a chest
// draws the fusion a rank (src/sim/cards/pool.ts: a fusion is no base weapon of the catalogue): the script says
// the step it died on, and the ride is made again with --until one step before it.
// A shape that says a word of what it is (WeaponShape.what: the Stormward Snares' bolt says `bolt`, its snares say none:
// assets-src/fx-snare/stormward_moments.py) is written with the word; a shape that says none is written as it ever was.
// No number of the game is typed here: every size is read from the state.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { args, at, config } from '../../tools/lib.mjs';
import { openRules } from '../../tools/lib/replay-run.mjs';
import { windowStart, BOTS } from '../../tools/lib/judged-ride.mjs';

const a = args();
const level = typeof a.level === 'string' ? a.level : 'LA1.1';
const windowName = typeof a.window === 'string' ? a.window : 'wide';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 20261202;
const riderName = typeof a.rider === 'string' ? a.rider : 'none';
// --weapon <id> --name <word>: the same ride for another weapon's sheet (the Iron Snares: assets-src/fx-snare); the files are named by the word
const weapon = typeof a.weapon === 'string' ? a.weapon : 'storm_falcons';
const fileWord = typeof a.name === 'string' ? a.name : 'falcon';
const out = typeof a.out === 'string' ? a.out : 'out/work/falcon/rides';
const stand = typeof a.stand === 'string' ? a.stand.split(',').map(Number) : null;
const until = typeof a.until === 'string' ? Number(a.until) : Infinity;
const kept = a.kept !== undefined;
// --dangers: each line of the scan names every foe's DANGER mark not spent with the rules' own shape of it, and the places
// of the things on the ground in the view (gems, coins, pickups, chests, props), for a sheet that must know where a mark
// lies on a still and where a trap lies bare (assets-src/fx-snare/snare_offer.py). Without the word the scan is as it ever was.
const withDangers = a.dangers !== undefined;
// --look mutation_frost: the scan holds the shapes of THAT look in place of the starter's own (a line of the mount's mutations, which the rules
// lay under the id `mutation_<line>`: src/sim/weapons/mutation.ts; assets-src/fx-frost/line_strip.py). The ride is the same ride: the rider still
// holds the starter. A sector (the frost's breath) is written with its outer radius as r, its way (dir) and its half angle. The scan says `look`.
// Every step then has its line, a lean one (no gaps, no dangers) where the look lays nothing; a line with a shape says the mount's stages (`mutation`).
const lookOf = typeof a.look === 'string' ? a.look : weapon;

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
  while (state.run.end === null && steps < until) {
    const told = tell ? tell(state) : null;
    let inputs = bots.decide(state, mind);
    if (stand && steps >= stand[0] && steps < stand[1] && inputs.length === 1 && inputs[0].type === 'steer') inputs = [{ type: 'steer', x: 0, y: 0 }];
    try { run.step(told === null || told === undefined ? inputs : [...inputs, told]); } catch (e) { console.log(`DIED AT STEP ${steps + 1}: ${e.message}`); throw e; }
    steps++;
    const slot = state.build.weapons.find((w) => w.item === weapon) ?? null;
    const form = slot ? `${slot.form}/${slot.rank}` : 'none';
    if (form !== lastForm) { forms.push({ step: steps, tick: state.clock.tick, form, relics: state.build.relics.map((r) => `${r.item}/${r.rank}`) }); lastForm = form; }
    const mine = state.shapes.filter((s) => s.weapon === lookOf);
    if (mine.length === 0) {
      // with --look every step has its line (a lean one where the look lays nothing): a strip of a shape of ONE tick needs the view and the knight on the ticks about it
      // --every: the same for the starter's own look (assets-src/fx-fireball/over_knight.py: the ticks after the blast, when the weapon lists nothing)
      if (lookOf !== weapon || a.every !== undefined) lines.push({ step: steps, tick: state.clock.tick, phase: state.run.phase, overlay: state.run.overlay ? state.run.overlay.kind ?? true : null, shapes: [], x: state.rider.pos.x, y: state.rider.pos.y, view: { x: state.view.x, y: state.view.y, w: state.view.w, h: state.view.h } });
      continue;
    }
    const rider = state.rider;
    const v = state.view;
    const inView = state.enemies.filter((e) => Math.abs(e.pos.x - v.x) <= v.w / 2 && Math.abs(e.pos.y - v.y) <= v.h / 2).length;
    const shapes = mine.map((s) => {
      const c0 = s.shape;
      // a capsule (an arrow of The Wild Hunt in flight: assets-src/fx-hunt) is read at its far end, where the arrow is on this step; its two ends are written as well
      const c = c0.kind === 'capsule' ? { ...c0, x: c0.x1, y: c0.y1 } : c0;
      // The bodies' gaps from the shape's middle, the nearest first, to an eighth of the view's height.
      const gaps = state.enemies.map((e) => Math.hypot(e.pos.x - c.x, e.pos.y - c.y)).filter((g) => g <= v.h / 8).sort((p, q) => p - q).map((g) => Math.round(g * 100) / 100);
      const marks = [];
      // every hazard not spent whose shape holds the middle, a danger or not (a sheet's row named ALONE stands under none of them)
      const under = state.hazards.filter((h) => h.phase !== 'spent' && inShape(h.shape, c.x, c.y)).length;
      for (const h of state.hazards) {
        // A hazard with an effect never hurts and is no danger mark, whatever its word (src/sim/contract/types.ts, THE RULE under NEUTRAL_MARK_KINDS).
        if (h.phase === 'spent' || h.effect !== undefined || (h.mark && NOT_A_DANGER.has(h.mark.kind))) continue;
        if (inShape(h.shape, c.x, c.y)) marks.push({ id: h.id, attack: h.attack, phase: h.phase, kind: h.shape.kind, mark: h.mark ? h.mark.kind : null });
      }
      return { id: s.id, phase: s.phase, from: s.from, until: s.until, ...(s.what !== undefined ? { what: s.what } : {}), flight: s.flight === true, show: s.show === true, sinceTurn: s.sinceTurn ?? null, kind: c.kind, x: c.x, y: c.y, r: c.r, ...(c.kind === 'capsule' ? { x0: c.x0, y0: c.y0, x1: c.x1, y1: c.y1 } : {}), ...(c.kind === 'box' ? { hx: c.hx, hy: c.hy, w: c.w } : {}), ...(c.kind === 'sector' ? { r: c.rOuter, dir: c.dir, halfAngle: c.halfAngle } : {}), gaps, marks, under };
    });
    lines.push({
      step: steps, tick: state.clock.tick, phase: state.run.phase, overlay: state.run.overlay ? state.run.overlay.kind ?? true : null, form: slot ? slot.form : null, rank: slot ? slot.rank : null,
      shapes, x: rider.pos.x, y: rider.pos.y, ...(lookOf !== weapon ? { mutation: { ...state.build.mutation } } : {}), speed: Math.hypot(rider.vel.x, rider.vel.y), hp: rider.hp, inView, view: { x: v.x, y: v.y, w: v.w, h: v.h },
      ...(withDangers ? { dangers: state.hazards.filter((h) => h.phase !== 'spent' && h.effect === undefined && !(h.mark && NOT_A_DANGER.has(h.mark.kind))).map((h) => ({ id: h.id, attack: h.attack, phase: h.phase, mark: h.mark ? h.mark.kind : null, shape: h.shape })),
        things: ['gems', 'coins', 'pickups', 'chests', 'props'].flatMap((k) => (state.field?.[k] ?? []).filter((t) => t.pos && Math.abs(t.pos.x - v.x) <= v.w / 2 && Math.abs(t.pos.y - v.y) <= v.h / 2).map((t) => [Math.round(t.pos.x * 100) / 100, Math.round(t.pos.y * 100) / 100])) } : {}),
    });
  }
  const replay = run.replay();
  const name = `${fileWord}-${level.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${windowName}-seed-${seed}-${riderName}${kept ? '-kept' : ''}${stand ? `-stand-${stand[0]}-${stand[1]}` : ''}${Number.isFinite(until) ? `-until-${until}` : ''}`;
  mkdirSync(at(out), { recursive: true });
  writeFileSync(at(out, `${name}.json`), JSON.stringify(replay));
  writeFileSync(at(out, `${name}.scan.json`), JSON.stringify({ level, window: windowName, seed, rider: riderName, kept, stand, until: Number.isFinite(until) ? until : null, weapon, ...(lookOf !== weapon ? { look: lookOf } : {}), steps, end: state.run.end, forms, view: { w: state.view.w, h: state.view.h }, lines }));
  console.log(`${fileWord} ride: ${out}/${name}.json  ${steps} steps, end ${JSON.stringify(state.run.end)}, forms ${forms.map((f) => `${f.form}@${f.step}`).join(' ')}; ${lines.filter((l) => l.shapes.length > 0).length} steps with a shape`);
} finally {
  await rules.close();
}
