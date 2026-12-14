// THE BLIND GATES OF A RUNNER'S RING, COUNTED (the lead's fb20 of Dec 10, 2026, 5:43 AM MT: "the count of how
// often the opened side of a ring meets a wall of a level (a script over the levels, tests alone, no src)";
// the boss roles builder's order of the same morning, 5:46 AM MT, in three parts, worded below as he worded
// them). The finding it measures: on the iPad, on the riders' ride of LA1.6, the gate of the Runner's ring
// that unbarred opened straight onto the level's own stone wall (assets-src/walls-la1/proof, the fifty-fourth
// sheet, pages 8 to 10). The plan: game-plan/ENEMIES-bosses.md l.540 ("two gates ... at the top and the
// bottom of the ring") and l.542 ("The gate farthest from the knight unbars ... and the Runner rides for it").
//
// (1) THE LOCK, no ride: "on every level that holds a Runner's fight, by its map ..., with the level's props
//     as the field lays them, and bare, the knight on a grid of 1 L over the legal ground; the ring's place by
//     the frame's own ringSpot as lockSpot asks it (ground and gates handed in); for each of the two gates the
//     clear ground straight out from the gate's point to the map's wall or the first solid a body of
//     enemy_boss_body_radius_L would meet. Count a gate BLIND where that is less than boss_arena_band_L +
//     twice enemy_boss_body_radius_L (no room for his whole body beyond the band); give also the least and
//     the median."
// (2) THE UNBARRING: "for each such lock, the knight on a grid of 1 L inside the ring; the gate today's rule
//     unbars (runner.ts toGate: the farthest from the knight, the other where the farthest is shut by
//     runnerGateShut). Count: the unbarred gate blind; of those, the other gate not blind (form A cures it);
//     of those, a spot within the slide's reach with neither gate blind (form B would keep the farthest)."
// (3) RIDDEN: the fights of this file's own rides (no stored ride: the roles' builder's hand of
//     tests/sim/boss/runner-ring.test.ts, a rider put on the field by the seed who never catches the Runner)
//     that ended got away: the level, the gate, the clear ground behind it.
//
// WHAT IS THE TEST'S OWN and no rule of the game: the places (a knight's place is the measure's, not a
// player's); the seed of the fields; how far an open way is swept; the ruler's step; the copy of the rule of
// the unbarring (runner.ts toGate: a COPY, since the rule's own choice is no export; the ridden part reads
// the rule itself and says how often the copy names the same gate). No size of the game is typed: every one
// is read from the data by name.
//
// FORM A (the roles' builder's, his mail of Dec 10, 2026, 6:06 AM MT; agent/boss-2-rows 9b54f20d): the rule
// gains its own word of a blind gate, `runnerGateBlind`, and toGate picks by three ranks (a shut gate 2, a
// blind one 1, neither 0; the other gate unbars only where its rank is less than the farthest's). THE COPY
// FOLLOWS THE TREE IT RUNS ON: where runner.ts exports runnerGateBlind the copy ranks by it, the rule's own
// word and not this file's ruler; where it does not, the ranks are the shut gate's alone, which is the rule
// before form A. The first line printed says which. THE RULER STAYS THE MEASURE on both trees, and the
// rule's word is read beside it at every gate of every lock: where the two differ is printed, not held.
//
// WHAT THE FILE HOLDS AS A TEST: the ruler (a wall and a solid at a known place give that place); on bare
// ground with no wall no gate is blind; on bare ground every blind gate is blind by the map's wall; and a
// ring that lies whole inside its map's walls keeps the band's width of ground behind each gate and no less.
// THE COUNTS ARE PRINTED (BLIND GATES ...) and not held: they are the measure, and they move with the forms.
//
// The sizes: the suite sweeps an open way a short reach and rides one seed a level; the whole measure runs
// with BLIND_GATES=all in the environment (`BLIND_GATES=all npx vitest run tests/world/floors/ring-blind-gates.test.ts`).
import { describe, expect, it } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId, State, Vec } from '../../../src/sim/index';
import { solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Solid } from '../../../src/sim/contract/index';
import { levels, proseNumber } from '../../../src/data/index';
import { ringGates, ringSpot } from '../../../src/sim/boss/index';
import type { RingGates, RingGround } from '../../../src/sim/boss/index';
import { runnerGatePoints, runnerGateShut, runnerOwn } from '../../../src/sim/boss/runner';
import * as runnerRules from '../../../src/sim/boss/runner';
import { OPEN_FIELD, mapShape, wallsOf } from '../../../src/sim/field/maps';
import type { Walls } from '../../../src/sim/field/maps';
import { AwayRider } from '../../sim/integration/bed';

const data = buildData();

/** The test's own choices, no numbers of the game. */
const ALL = process.env['BLIND_GATES'] === 'all';
/** The seed of the fields the lattice lies on: the build's own seed of its pictures. */
const SEED = 20261202;
/** The grid of the knight's places, at the lock and inside the ring (the order's "a grid of 1 L"). */
const GRID_L = 1;
/** Half the side of the lattice along a way with no wall. */
const OPEN_HALF_L = ALL ? 50 : 12;
/** The ruler's step along the way out of a gate, and the halvings that end it. */
const RULER_STEP_L = 1 / 20;
const RULER_HALVINGS = 24;
/** The step of the search for a spot with neither gate blind (form B). */
const SPOT_STEP_L = ALL ? 1 / 4 : 1;
/** The rides a level of the ridden part, and the half side of the ground its hand strews a rider over on an open way. */
const RIDES = Number(process.env['BLIND_GATES_RIDES'] ?? (ALL ? 10 : 1));
const SPREAD_L = 40;
/** The time limits, in milliseconds: named numbers of the test's own. */
const LOCK_MS = ALL ? 3_600_000 : 600_000;
const RIDES_MS = 900_000 * Math.max(1, Math.ceil(RIDES / 10));
/** What counts as on an edge. */
const EDGE = 1e-6;

const R = data.number('boss_arena_radius_runner_L');
const BAND = proseNumber('boss_arena_band_L');
const CLEAR = data.number('way_out_clear_L');
const KEEP = data.number('boss_arena_slide_keep_inside_L');
const RIDER_R = data.number('rider_body_radius_L');
/** The Runner's body in every land (src/sim/boss/runner.ts l.360, runnerKit: the name the lock's own gates are asked with). */
const BODY_R = data.number('enemy_boss_body_radius_L');
/** The order's measure of a blind gate: less ground behind it than the band and his whole body. */
const BLIND_L = BAND + 2 * BODY_R;
/** How far out of a gate the ruler reads: the ring's own radius; a gate with more behind it says so. */
const RULER_REACH_L = R;

/** The rule's own word of a blind gate (form A), as runner.ts exports it; null on a tree that holds none. */
type BlindRule = (g: RingGates['footing'], ring: { x: number; y: number; r: number }, r: number, bandL: number, gate: Vec) => boolean;
const RULE_BLIND: BlindRule | null = ((runnerRules as unknown as Record<string, unknown>)['runnerGateBlind'] as BlindRule | undefined) ?? null;
const RULE_WORD = RULE_BLIND === null
  ? 'the rule BEFORE form A (this tree\'s runner.ts exports no runnerGateBlind): the farthest gate, the other where the farthest alone is shut'
  : 'the rule WITH form A (this tree\'s runner.ts exports runnerGateBlind): a shut gate 2, a blind one by the rule\'s own word 1, neither 0; the other gate where its rank is less than the farthest\'s';

/** Every level that holds a Runner's fight: its id and the fight's place in the level. */
const RUNNER_LEVELS: { id: LevelId; fight: number }[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Runner');
    if (fight >= 0) RUNNER_LEVELS.push({ id: `LA${land.number}.${lv.level}` as LevelId, fight });
  }
}

/** A sim of a level one tick before its Runner's warning, the fights before it written down as done (the frame's own tests' way). */
function simAt(level: { id: LevelId; fight: number }, seed: number) {
  const row = data.level(level.id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, seed, 'computer', modules);
  sim.state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  sim.state.clock.wave = sim.ctx.ticks(row.fights[level.fight]!.atS) - 1;
  return { sim, modules };
}
type Sim = ReturnType<typeof simAt>;

function groundOf(state: State): RingGround | null {
  const bounds = state.field.bounds;
  return bounds === undefined ? null : { bounds, bandL: BAND, bodyR: RIDER_R };
}

/** A solid that stands on the ground: every one but the map's own edge, which is read by the bounds. */
const stands = (s: Solid): boolean => s.class !== 'wall' && s.class !== 'gate';

type Side = 'top' | 'bottom';
/**
 * What the frame said of its gates beside the gate read open, tick by tick of part (3) (row O4001 of work/OWED.md):
 * `read`, the ticks the frame's gates were read on; `fights`, the fights that held such a tick; `not`, the ticks its
 * open gates were not the one read open alone.
 */
interface Said { read: number; fights: number; not: string[] }
/** How many of the ticks not as read a failure names: the test's own. */
const SAID_NAMED = 6;
/** What part (3) asks of that tally, as the faults found: none is the pass. `first` is how many a failure names. */
function saidFaults(said: Said, first: number): string[] {
  if (said.read === 0) return ['the frame\'s gates were read on no tick of no fight: nothing was held against the gate read open'];
  return said.not.length === 0 ? [] : [`${said.not.length} of ${said.read} ticks the frame's open gates were not the gate read open; the first: ${said.not.slice(0, first).join('; ')}`];
}
const SIDES: readonly Side[] = ['top', 'bottom'];
/** The way out of a gate: the top of the screen is where y is least. */
const outOf = (side: Side): number => (side === 'top' ? -1 : 1);

/** What ends the clear ground behind a gate. */
type By = 'the wall' | 'a solid' | 'nothing';
interface Behind { clear: number; by: By }

/** Is a body of the Runner's radius, its middle `d` L straight out of a gate's point, on a solid. */
function onSolid(solids: readonly Solid[], x: number, y: number): boolean {
  for (const s of solids) if (solidGap(s.shape, x, y) < BODY_R - EDGE) return true;
  return false;
}

/**
 * THE RULER: the clear ground straight out from a gate's point of a ring round `c`, to the map's wall or to
 * the first solid a body of the Runner's radius would meet on that line, read no farther than `reach`.
 * To a wall it is the way from the gate's point to the wall's line; to a solid, the way of the body's
 * middle to where it first touches, and the body's radius more (its leading edge); with a solid on the
 * gate's own point, what lies between the point and the solid.
 */
function behind(c: Vec, side: Side, solids: readonly Solid[], bounds: Bounds | null, reach = RULER_REACH_L): Behind {
  const sign = outOf(side);
  const gy = c.y + sign * R;
  const wallAt = bounds === null ? null : sign < 0 ? bounds.y0 : bounds.y1;
  const toWall = wallAt === null ? Infinity : Math.max(0, sign < 0 ? gy - wallAt : wallAt - gy);
  let toSolid = Infinity;
  const far = Math.min(toWall, reach) - BODY_R;
  if (onSolid(solids, c.x, gy)) {
    let gap = Infinity;
    for (const s of solids) gap = Math.min(gap, solidGap(s.shape, c.x, gy));
    toSolid = Math.max(0, gap);
  } else {
    for (let d = RULER_STEP_L; d <= far + RULER_STEP_L; d += RULER_STEP_L) {
      const at = Math.min(d, far);
      if (at <= 0) break;
      if (!onSolid(solids, c.x, gy + sign * at)) continue;
      let lo = Math.max(0, at - RULER_STEP_L);
      let hi = at;
      for (let k = 0; k < RULER_HALVINGS; k += 1) {
        const mid = (lo + hi) / 2;
        if (onSolid(solids, c.x, gy + sign * mid)) hi = mid; else lo = mid;
      }
      toSolid = lo + BODY_R;
      break;
    }
  }
  if (toSolid < toWall) return { clear: Math.min(toSolid, reach), by: toSolid < reach ? 'a solid' : 'nothing' };
  return { clear: Math.min(toWall, reach), by: toWall < reach ? 'the wall' : 'nothing' };
}

const blind = (b: Behind): boolean => b.clear < BLIND_L - EDGE;
/** Is a gate of a ring round `c` blind: the ruler read no farther than the measure. */
const blindAt = (c: Vec, side: Side, solids: readonly Solid[], bounds: Bounds | null): boolean => blind(behind(c, side, solids, bounds, BLIND_L));

/** How far the outer edge of a ring round `c` lies beyond a map's wall: more than nothing where rule 5 has given way. */
function overWall(bounds: Bounds | null, c: Vec): number {
  if (bounds === null) return 0;
  const outer = R + BAND;
  const past = (lo: number | null, hi: number | null, at: number): number => Math.max(lo === null ? 0 : lo - (at - outer), hi === null ? 0 : at + outer - hi);
  return Math.max(0, past(bounds.x0, bounds.x1, c.x), past(bounds.y0, bounds.y1, c.y));
}

/** The places of a grid of 1 L within `reach` of nothing, nearest first: the offsets of the two searches. */
function offsets(reach: number, step: number): Vec[] {
  const out: Vec[] = [];
  const n = Math.ceil(reach / step);
  for (let i = -n; i <= n; i += 1) for (let j = -n; j <= n; j += 1) if (Math.hypot(i * step, j * step) <= reach + EDGE) out.push({ x: i * step, y: j * step });
  return out.sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y) || a.x - b.x || a.y - b.y);
}

/** One level's count, on its ground with its props or bare. */
interface Tally {
  /** (1) the locks, and the gates blind at them. */
  locks: number;
  top: number;
  bottom: number;
  either: number;
  both: number;
  byWall: number;
  bySolid: number;
  /** Of the blind gates: the gate's own point on the map's wall or beyond it (rule 5 has given way; today's rule calls such a gate shut). */
  beyond: number;
  clears: number[];
  /** (2) the unbarrings (a lock and a knight's place in its ring), and the unbarred gate blind at them. */
  unbarrings: number;
  blindOpen: number;
  /** Of those: the other gate not blind (form A); a spot in the slide's reach with neither blind (form B); both; neither. */
  formA: number;
  formB: number;
  formBWide: number;
  formAB: number;
  neither: number;
  /** The rule's own word of a blind gate beside the ruler, a gate of a lock at a time (nothing where the tree holds no such word): read, said blind, and where the two differ, each way. */
  ruleRead: number;
  ruleBlind: number;
  ruleOnly: number;
  rulerOnly: number;
  differs: string[];
}
const noTally = (): Tally => ({ locks: 0, top: 0, bottom: 0, either: 0, both: 0, byWall: 0, bySolid: 0, beyond: 0, clears: [], unbarrings: 0, blindOpen: 0, formA: 0, formB: 0, formBWide: 0, formAB: 0, neither: 0, ruleRead: 0, ruleBlind: 0, ruleOnly: 0, rulerOnly: 0, differs: [] });
/** How many places of a difference a line names. */
const DIFFERS_NAMED = 4;
function add(to: Tally, t: Tally): void {
  for (const k of Object.keys(t) as (keyof Tally)[]) {
    if (k === 'clears') { for (const c of t.clears) to.clears.push(c); }
    else if (k === 'differs') { for (const d of t.differs) if (to.differs.length < DIFFERS_NAMED) to.differs.push(d); }
    else to[k] += t[k];
  }
}

const f2 = (n: number): string => n.toFixed(2);
const pct = (n: number, of: number): string => (of === 0 ? 'none' : `${((100 * n) / of).toFixed(1)}%`);
/** The least of a list, by a loop: a list of a whole measure is longer than a call takes. */
const leastOf = (list: number[]): number => { let m = Infinity; for (const v of list) if (v < m) m = v; return list.length === 0 ? NaN : m; };
const median = (list: number[]): number => { const s = [...list].sort((a, b) => a - b); return s.length === 0 ? NaN : s[Math.floor((s.length - 1) / 2)]!; };
const reachWord = (n: number): string => (n >= RULER_REACH_L - EDGE ? `${f2(RULER_REACH_L)} or more` : f2(n));

function line(what: string, t: Tally): string {
  const least = leastOf(t.clears);
  return `BLIND GATES ${what}: locks ${t.locks}; the top gate blind ${t.top} (${pct(t.top, t.locks)}), the bottom ${t.bottom} (${pct(t.bottom, t.locks)}), either ${t.either} (${pct(t.either, t.locks)}), both ${t.both} (${pct(t.both, t.locks)});`
    + ` of the blind gates ${t.byWall} by the map's wall (${t.beyond} of them with the gate's point on the wall or beyond it), ${t.bySolid} by a solid; the ground behind a gate: least ${f2(least)} L, median ${reachWord(median(t.clears))} L`
    + ` | unbarrings ${t.unbarrings}: the unbarred gate blind ${t.blindOpen} (${pct(t.blindOpen, t.unbarrings)}); of those the other gate not blind (form A) ${t.formA} (${pct(t.formA, t.blindOpen)}),`
    + ` a spot in the slide's reach with neither blind (form B) ${t.formB} (${pct(t.formB, t.blindOpen)}; ${t.formBWide} within the reach that holds his whole body), both forms ${t.formAB}, neither ${t.neither}`
    + (t.ruleRead === 0 ? '' : ` | the rule's own word beside the ruler: ${t.ruleRead} gates read, blind by the rule ${t.ruleBlind}; blind by the rule alone ${t.ruleOnly}, by the ruler alone ${t.rulerOnly}${t.differs.length === 0 ? '' : ` (${t.differs.join('; ')})`}`);
}

/** The lattice of a level's legal ground: the knight's places along each way. */
function lattice(walls: Walls | null): { xs: number[]; ys: number[] } {
  const way = (half: number | null): number[] => {
    const reach = half === null ? OPEN_HALF_L : half - RIDER_R;
    const out: number[] = [];
    for (let k = -Math.floor(reach / GRID_L); k * GRID_L <= reach + EDGE; k += 1) out.push(k * GRID_L + 0);
    return out;
  };
  return { xs: way(walls?.halfX ?? null), ys: way(walls?.halfY ?? null) };
}

/** Is a knight's place on the legal ground: inside the map's walls by his body. */
function onGround(bounds: Bounds | null, p: Vec): boolean {
  if (bounds === null) return true;
  return (bounds.x0 === null || p.x >= bounds.x0 + RIDER_R - EDGE) && (bounds.x1 === null || p.x <= bounds.x1 - RIDER_R + EDGE)
    && (bounds.y0 === null || p.y >= bounds.y0 + RIDER_R - EDGE) && (bounds.y1 === null || p.y <= bounds.y1 - RIDER_R + EDGE);
}

/**
 * How bad a gate is to leave by, as the rule ranks it: a shut one the worst, then a blind one by the rule's
 * own word, then one that is neither. On a tree with no such word no gate is blind to the rule, and the
 * ranks are the rule before form A: the other gate where the farthest alone is shut.
 */
const rank = (shut: boolean, ruleBlind: boolean): number => (shut ? 2 : ruleBlind ? 1 : 0);

const IN_RING = offsets(R - RIDER_R, GRID_L);
const SPOTS = offsets(R - RIDER_R, SPOT_STEP_L);

/**
 * One level swept: the lock at every place of the lattice and the unbarring at every place of the grid
 * inside each ring. `props` false sweeps the same ground bare (the map's walls alone).
 */
function sweep({ sim, modules }: Sim, props: boolean, faults: string[], where: string): Tally {
  const state = sim.state;
  const walls = wallsOf(state, sim.ctx);
  const ground = groundOf(state);
  const bounds = state.field.bounds ?? null;
  const base = ringGates(state, BODY_R);
  const t = noTally();
  // The props lockSpot asks the field for: those a ring in reach can touch.
  const lockReach = R + R - (ground === null ? KEEP : Math.min(KEEP, ground.bodyR));
  // The solids a gate of any spot in the knight's reach can have behind it.
  const wideReach = R + R + R + BLIND_L;
  const { xs, ys } = lattice(walls);
  for (const x of xs) {
    for (const y of ys) {
      const knight = { x, y };
      const near = props ? modules.field.solidsNear?.(state, sim.ctx, knight, lockReach) ?? [] : [];
      // A place inside a solid is no place of a knight.
      if (near.some((s) => solidGap(s.shape, x, y) < RIDER_R)) continue;
      const wide = props ? (modules.field.solidsNear?.(state, sim.ctx, knight, wideReach) ?? []).filter(stands) : [];
      const gates: RingGates = { ...base, footing: { ...base.footing, solids: wide } };
      const spot = ringSpot(near, knight, R, CLEAR, KEEP, ground, gates);
      const at = `${where} at ${x}, ${y}`;
      t.locks += 1;
      const read = { top: behind(spot, 'top', wide, bounds), bottom: behind(spot, 'bottom', wide, bounds) };
      const isBlind = { top: blind(read.top), bottom: blind(read.bottom) };
      for (const side of SIDES) {
        t.clears.push(read[side].clear);
        if (!isBlind[side]) continue;
        t[side] += 1;
        if (read[side].by === 'the wall') t.byWall += 1; else t.bySolid += 1;
        if (read[side].by === 'the wall' && read[side].clear <= EDGE) t.beyond += 1;
        // HELD: on bare ground a gate is blind by the map's wall alone.
        if (!props && read[side].by !== 'the wall') faults.push(`${at}: the ${side} gate is blind on bare ground by ${read[side].by}`);
      }
      if (isBlind.top || isBlind.bottom) t.either += 1;
      if (isBlind.top && isBlind.bottom) t.both += 1;
      // The rule's own word of each gate, where the tree holds one, beside the ruler: printed, not held.
      const ring = { x: spot.x, y: spot.y, r: R };
      const points = runnerGatePoints(ring);
      const ruleSays = RULE_BLIND === null ? null : { top: RULE_BLIND(gates.footing, ring, BODY_R, BAND, points.top), bottom: RULE_BLIND(gates.footing, ring, BODY_R, BAND, points.bottom) };
      if (ruleSays !== null) {
        for (const side of SIDES) {
          t.ruleRead += 1;
          if (ruleSays[side]) t.ruleBlind += 1;
          if (ruleSays[side] === isBlind[side]) continue;
          if (ruleSays[side]) t.ruleOnly += 1; else t.rulerOnly += 1;
          if (t.differs.length < DIFFERS_NAMED) t.differs.push(`${at}, the ${side} gate: the rule ${ruleSays[side] ? 'blind' : 'not blind'}, the ruler ${f2(read[side].clear)} L to ${read[side].by}`);
        }
      }
      // HELD: a ring whole inside its map's walls keeps the band's width behind each gate, and the wall no nearer.
      if (bounds !== null && overWall(bounds, spot) <= EDGE) {
        for (const side of SIDES) if (read[side].by === 'the wall' && read[side].clear < BAND - EDGE) faults.push(`${at}: ${f2(read[side].clear)} L behind the ${side} gate of a ring whole inside the walls`);
      }
      if (!isBlind.top && !isBlind.bottom) {
        // No gate blind: every unbarring of this lock opens a gate with room behind it.
        for (const o of IN_RING) {
          const p = { x: spot.x + o.x, y: spot.y + o.y };
          if (onGround(bounds, p) && !wide.some((s) => solidGap(s.shape, p.x, p.y) < RIDER_R)) t.unbarrings += 1;
        }
        continue;
      }
      // (2) THE UNBARRING. The gates shut by the roles' own word, once a lock: it asks nothing of the knight.
      const shut = { top: runnerGateShut(gates.footing, ring, BODY_R, points.top), bottom: runnerGateShut(gates.footing, ring, BODY_R, points.bottom) };
      // Form B, once a lock: the nearest spot to the knight with neither gate blind, whole inside the walls.
      let nearest = Infinity;
      for (const o of SPOTS) {
        const c = { x: knight.x + o.x, y: knight.y + o.y };
        if (overWall(bounds, c) > EDGE || blindAt(c, 'top', wide, bounds) || blindAt(c, 'bottom', wide, bounds)) continue;
        nearest = Math.hypot(o.x, o.y);
        break;
      }
      // The walls' own nearest such spot, where the lattice of the search steps over it.
      if (bounds !== null) {
        const held = (lo: number | null, hi: number | null, v: number, room: number): number | null => {
          const least = lo === null ? -Infinity : lo + room;
          const most = hi === null ? Infinity : hi - room;
          return least > most ? null : Math.min(most, Math.max(least, v));
        };
        const cx = held(bounds.x0, bounds.x1, knight.x, R + BAND);
        const cy = held(bounds.y0, bounds.y1, knight.y, R + BLIND_L);
        if (cx !== null && cy !== null) {
          const c = { x: cx, y: cy };
          if (!blindAt(c, 'top', wide, bounds) && !blindAt(c, 'bottom', wide, bounds)) nearest = Math.min(nearest, Math.hypot(cx - knight.x, cy - knight.y));
        }
      }
      const formB = nearest <= R - KEEP + EDGE;
      const formBWide = nearest <= R - RIDER_R + EDGE;
      for (const o of IN_RING) {
        const p = { x: spot.x + o.x, y: spot.y + o.y };
        if (!onGround(bounds, p) || wide.some((s) => solidGap(s.shape, p.x, p.y) < RIDER_R)) continue;
        t.unbarrings += 1;
        // THE RULE, COPIED (runner.ts toGate; l.1098 to l.1102 at main 57b00891, by three ranks with form A).
        const farthest: Side = Math.hypot(points.bottom.x - p.x, points.bottom.y - p.y) > Math.hypot(points.top.x - p.x, points.top.y - p.y) ? 'bottom' : 'top';
        const other: Side = farthest === 'bottom' ? 'top' : 'bottom';
        const open: Side = rank(shut[other], ruleSays?.[other] ?? false) < rank(shut[farthest], ruleSays?.[farthest] ?? false) ? other : farthest;
        if (!isBlind[open]) continue;
        t.blindOpen += 1;
        const formA = !isBlind[open === 'top' ? 'bottom' : 'top'];
        if (formA) t.formA += 1;
        if (formB) t.formB += 1;
        if (formBWide) t.formBWide += 1;
        if (formA && formB) t.formAB += 1;
        if (!formA && !formB) t.neither += 1;
      }
    }
  }
  return t;
}

describe('the blind gates of a Runner\'s ring, counted (fb20; ENEMIES-bosses.md l.540, l.542)', () => {
  it('the ruler: a wall and a solid at a known place behind a gate give that place, and bare ground with no wall gives the reach', () => {
    const c = { x: 3, y: -2 };
    // A wall a known way below the bottom gate and above the top one: the test's own places.
    const far = BLIND_L + BAND;
    const bounds: Bounds = { x0: null, x1: null, y0: c.y - R - BAND, y1: c.y + R + far };
    expect(behind(c, 'top', [], bounds).clear).toBeCloseTo(BAND, 6);
    expect(behind(c, 'top', [], bounds).by).toBe('the wall');
    expect(blind(behind(c, 'top', [], bounds))).toBe(true);
    expect(behind(c, 'bottom', [], bounds).clear).toBeCloseTo(far, 6);
    expect(blind(behind(c, 'bottom', [], bounds))).toBe(false);
    // No wall and no solid: the ruler's own reach, and no gate blind.
    expect(behind(c, 'top', [], null)).toEqual({ clear: RULER_REACH_L, by: 'nothing' });
    expect(blindAt(c, 'bottom', [], null)).toBe(false);
    // A round solid straight out of the bottom gate, its near edge a known way from the gate's point.
    const edge = BLIND_L / 2;
    const solid = { id: 1, class: 'pillar', shape: { kind: 'circle', x: c.x, y: c.y + R + edge + BODY_R, r: BODY_R } } as unknown as Solid;
    const read = behind(c, 'bottom', [solid], null);
    expect(read.by).toBe('a solid');
    expect(read.clear).toBeCloseTo(edge, 4);
    expect(blindAt(c, 'bottom', [solid], null)).toBe(true);
    // The same solid a body's width to the side of the line: the body passes it, and the gate is not blind.
    const aside = { ...solid, shape: { kind: 'circle', x: c.x + BODY_R + BODY_R + BODY_R, y: c.y + R + edge + BODY_R, r: BODY_R } } as unknown as Solid;
    expect(behind(c, 'bottom', [aside], null).by).toBe('nothing');
    // A solid on the gate's own point: what lies between the point and the solid, here nothing.
    const on = { ...solid, shape: { kind: 'circle', x: c.x, y: c.y + R, r: BODY_R } } as unknown as Solid;
    expect(behind(c, 'bottom', [on], null).clear).toBe(0);
  });

  it(`(1) and (2): the lock on a grid of ${GRID_L} L over each of the ${RUNNER_LEVELS.length} levels that hold a Runner, and the unbarring on the grid inside each ring: on bare ground a gate is blind by the map's wall alone`, () => {
    expect(RUNNER_LEVELS.length).toBeGreaterThan(0);
    const faults: string[] = [];
    const lines: string[] = [];
    const byShape = new Map<string, { props: Tally; bare: Tally; levels: string[] }>();
    for (const level of RUNNER_LEVELS) {
      const made = simAt(level, SEED);
      const shape = mapShape(made.sim.state);
      const kept = byShape.get(shape) ?? { props: noTally(), bare: noTally(), levels: [] };
      byShape.set(shape, kept);
      kept.levels.push(level.id);
      const props = sweep(made, true, faults, `${level.id} (${shape}), with its props`);
      const bare = sweep(made, false, faults, `${level.id} (${shape}), bare`);
      add(kept.props, props);
      add(kept.bare, bare);
      lines.push(line(`${level.id}, ${shape}, with its props`, props));
      // HELD: with no wall and no solid no gate is blind.
      if (shape === OPEN_FIELD) expect(bare.either, `${level.id}, bare`).toBe(0);
    }
    for (const [shape, kept] of byShape) {
      lines.push(line(`${shape}, ${kept.levels.length} levels (${kept.levels.join(' ')}), with their props`, kept.props));
      lines.push(line(`${shape}, ${kept.levels.length} levels, bare`, kept.bare));
    }
    console.log([
      `BLIND GATES the measure: seed ${SEED}; a gate is blind with less than ${f2(BLIND_L)} L behind it (boss_arena_band_L + twice enemy_boss_body_radius_L); the knight on a grid of ${GRID_L} L, an open way swept ${OPEN_HALF_L} L to each side;`
      + ` form B's spot sought on a grid of ${SPOT_STEP_L} L within ${f2(R - KEEP)} L of the knight (the slide's reach) and within ${f2(R - RIDER_R)} L (his whole body held); the rule of the unbarring is a COPY of runner.ts toGate: ${RULE_WORD}`,
      ...lines,
    ].join('\n'));
    expect(faults.slice(0, 12), `${faults.length} faults`).toEqual([]);
  }, LOCK_MS);

  it(`(3) ridden: ${RIDES} fights a level by a rider who never catches the Runner: a fight that ended got away left by a gate the frame said open`, () => {
    /** A share of the seed, from 0 to 1 (the roles' builder's own mixing, runner-ring.test.ts). */
    const share = (seed: number, salt: number): number => ((seed * salt) % 1000) / 1000;
    const lines: string[] = [];
    /** The copy of the rule of the unbarring (part 2) beside the rule itself, on the tick a gate unbars: printed, not held. */
    const copy = { read: 0, same: 0, not: [] as string[] };
    /** What the frame says of its gates beside the gate read open: held at the end, over every fight (saidFaults). */
    const said: Said = { read: 0, fights: 0, not: [] };
    const byShape = new Map<string, { rides: number; away: number; blind: number; clears: number[]; top: number; bottom: number }>();
    for (const level of RUNNER_LEVELS) {
      for (let seed = 1; seed <= RIDES; seed += 1) {
        const made = simAt(level, seed);
        const { sim, modules } = made;
        const state = sim.state;
        const walls = wallsOf(state, sim.ctx);
        const shape = mapShape(state);
        // THE HUNT'S HAND (runner-ring.test.ts, putRider): the rider somewhere on the field by the seed.
        const u = share(seed, 2654435761);
        const v = share(seed, 40503);
        const a = u * Math.PI * 2;
        const at = walls === null
          ? { x: state.rider.pos.x + Math.cos(a) * v * SPREAD_L, y: state.rider.pos.y + Math.sin(a) * v * SPREAD_L }
          : { x: (u * 2 - 1) * (walls.halfX === null ? SPREAD_L : walls.halfX - RIDER_R), y: (v * 2 - 1) * (walls.halfY === null ? SPREAD_L : walls.halfY - RIDER_R) };
        const free = modules.field.freePlace?.(state, sim.ctx, at, RIDER_R) ?? at;
        state.rider.pos = { x: free.x, y: free.y };
        state.rider.prev = { x: free.x, y: free.y };
        const kiter = new AwayRider(seed, 'far');
        const kept = byShape.get(shape) ?? { rides: 0, away: 0, blind: 0, clears: [], top: 0, bottom: 0 };
        byShape.set(shape, kept);
        kept.rides += 1;
        // Twice the escape time and the level's length are the ride's cap, as the roles' builder's rides have it.
        const cap = 2 * sim.ctx.ticks(data.number('boss_warning_s')) + 2 * sim.ctx.ticks(data.number('runner.escape_s')) + sim.ctx.ticks(data.level(level.id).lengthS);
        let ring: { x: number; y: number } | null = null;
        let open: Side | null = null;
        let away = false;
        let began = false;
        let saidHere = 0;
        for (let i = 0; i < cap && state.run.end === null; i += 1) {
          state.rider.hp = state.rider.maxHp;
          const events = sim.step(kiter.inputs(state)).events;
          if (events.some((e) => e.type === 'bossEscaped')) away = true;
          const fight = state.boss;
          if (fight === null) { if (began) break; continue; }
          began = true;
          if (fight.ring) ring = { x: fight.ring.x, y: fight.ring.y };
          if (fight.stage !== 'fight' || ring === null) continue;
          const own = runnerOwn(fight);
          if (own.gate !== null && open === null) {
            open = own.gate.y < ring.y ? 'top' : 'bottom';
            const circle = { x: ring.x, y: ring.y, r: R };
            const points = runnerGatePoints(circle);
            const footing = ringGates(state, BODY_R).footing;
            const p = state.rider.pos;
            const farthest: Side = Math.hypot(points.bottom.x - p.x, points.bottom.y - p.y) > Math.hypot(points.top.x - p.x, points.top.y - p.y) ? 'bottom' : 'top';
            const other: Side = farthest === 'bottom' ? 'top' : 'bottom';
            const worse = (side: Side): number => rank(runnerGateShut(footing, circle, BODY_R, points[side]), RULE_BLIND?.(footing, circle, BODY_R, BAND, points[side]) ?? false);
            const mine: Side = worse(other) < worse(farthest) ? other : farthest;
            copy.read += 1;
            if (mine === open) copy.same += 1; else copy.not.push(`${level.id}, seed ${seed}`);
          }
          // What the frame says of its gates on the tick one unbars: the one the Runner rides for, open.
          if (open !== null && fight.ring?.gates) {
            const saidOpen = fight.ring.gates.filter((g) => g.open).map((g) => (Math.sin(g.dir) < 0 ? 'top' : 'bottom'));
            said.read += 1;
            saidHere += 1;
            if (saidOpen.length !== 1 || saidOpen[0] !== open) said.not.push(`${level.id}, seed ${seed}, tick ${state.clock.tick}: said open [${saidOpen.join(', ')}], read open ${open}`);
          }
        }
        if (saidHere > 0) said.fights += 1;
        if (!away || ring === null || open === null) {
          lines.push(`BLIND GATES ridden ${level.id}, ${shape}, seed ${seed}: the fight did not end got away (${away ? 'away with no gate read' : state.boss === null && began ? 'ended otherwise' : 'not ended in the cap'})`);
          continue;
        }
        const wide = (modules.field.solidsNear?.(state, sim.ctx, ring, R + R + BLIND_L) ?? []).filter(stands);
        const read = behind(ring, open, wide, state.field.bounds ?? null);
        kept.away += 1;
        kept[open] += 1;
        kept.clears.push(read.clear);
        if (blind(read)) kept.blind += 1;
        lines.push(`BLIND GATES ridden ${level.id}, ${shape}, seed ${seed}: got away by the ${open} gate of a ring at ${f2(ring.x)}, ${f2(ring.y)}; behind it ${reachWord(read.clear)} L to ${read.by}${blind(read) ? ': BLIND' : ''}`);
      }
    }
    for (const [shape, k] of byShape) {
      lines.push(`BLIND GATES ridden ${shape}: ${k.rides} fights, ${k.away} got away (${k.top} by the top gate, ${k.bottom} by the bottom); the gate blind in ${k.blind} (${pct(k.blind, k.away)}); the ground behind it: least ${k.clears.length === 0 ? 'none' : f2(leastOf(k.clears))} L, median ${k.clears.length === 0 ? 'none' : reachWord(median(k.clears))} L`);
    }
    lines.push(`BLIND GATES ridden, the copy (${RULE_BLIND === null ? 'before form A' : 'with form A'}) beside the rule on the tick a gate unbars: the same gate in ${copy.same} of ${copy.read}${copy.not.length === 0 ? '' : `; not in ${copy.not.join('; ')}`}`);
    // printed on every ride, both counts (row O4001): how often the ask of this part was asked at all
    lines.push(`BLIND GATES ridden, the frame's gates beside the gate read open: read on ${said.read} ticks, in ${said.fights} of ${[...byShape.values()].reduce((n, k) => n + k.rides, 0)} fights; not the gate read open on ${said.not.length}`);
    console.log(lines.join('\n'));
    expect(saidFaults(said, SAID_NAMED)).toEqual([]);
    expect([...byShape.values()].reduce((n, k) => n + k.rides, 0)).toBe(RUNNER_LEVELS.length * RIDES);
  }, RIDES_MS);

  // THE CONTROL (row O4001 of work/OWED.md; a find of the floors' builder's own sweep of his tests' teeth, Dec 14,
  // 2026, by reads): the one ask of part (3) stood behind two words (a gate read open, the frame saying its gates);
  // were they true on no tick of no fight, the part passed with nothing asked; CURED: saidFaults asks a tick read.
  // WHO NEEDS IT: the title of part (3),
  // "a fight that ended got away left by a gate the frame said open", and (3) RIDDEN in the head of this file.
  // Made here, of no ride: a tally of no tick read.
  it('THE CONTROL (row O4001): of rides on which the frame\'s gates were read on no tick, part (3) is a fault and no pass', () => {
    expect(saidFaults({ read: 0, fights: 0, not: [] }, SAID_NAMED)).toEqual([expect.stringContaining('read on no tick')]);
  });
});
