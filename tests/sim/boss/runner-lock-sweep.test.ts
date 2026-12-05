// THE LOCK OF A RUNNER'S RING, MEASURED (the manager's BUILD-57, point 1 (d), work/manager/BUILD-57.md l.11:
// "MEASURED as rule 9 of addendum 007, one line each when they exist: the locks of a Runner's ring that find
// no such spot, by field shape"). The other line of (d), the hunt with the drawn gap, is the roles' builder's.
//
// THE SWEEP: no ride. On every level of the data that holds a Runner's fight, its real field (the real
// modules, seed 1), a knight's place at every step of a lattice, and at each the spot the frame's own law
// gives a Runner's ring there with its two gates (ringSpot with ringGates, what lockSpot hands it) beside the
// spot rule 2 alone gave it (ringSpot with no gates). The places are the measure's own, not a player's.
//
// What is read at a place: whether a gate is shut at rule 2's spot; whether the ring slides for it; whether
// a spot with both gates open and no pocket is found; and where none is, what is left: a shut gate (by a
// solid that stands, or by a map's wall alone) or a pocket. A gate is shut by the roles' own word (runner.ts, runnerLeaves)
// and the frame's stand-in for the drawn gap (ringGates); a pocket is counted by the test's own reading of
// rule 2's two cases.
//
// The lines are printed (RUNNER LOCK ...). What the file holds as a test: the knight is never farther from
// the ring's middle than the radius less his body; and the gates never cost a pocket (rule 4's own count
// comes first): the spot with the gates has no more props that make a pocket than the spot without, and
// where it has as many, no more shut gates; and a map's own edge in the list of solids moves no ring (the
// walls' seam: the ring reads a map's wall by the bounds); and what the ruling on a gate left shut rests on:
// on the Open Field a free spot is found at every place, and on the Walled Courtyard a gate is left shut by
// the map's wall alone. The other counts are printed and not held.
//
// The sizes: the suite sweeps a coarse lattice; the whole measure runs with RUNNER_LOCK=all in the
// environment (`RUNNER_LOCK=all npx vitest run tests/sim/boss/runner-lock-sweep.test.ts`).
import { describe, expect, it } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId, State, Vec } from '../../../src/sim/index';
import { solidGap } from '../../../src/sim/contract/index';
import type { Solid, SolidShape } from '../../../src/sim/contract/index';
import { levels, proseNumber } from '../../../src/data/index';
import { ringGates, ringSpot } from '../../../src/sim/boss/index';
import type { RingGates, RingGround } from '../../../src/sim/boss/index';
import { runnerGatePoints, runnerLeaves } from '../../../src/sim/boss/runner';
import { OPEN_FIELD, WALLED_COURTYARD, mapShape, wallsOf } from '../../../src/sim/field/maps';
import { AwayRider } from '../integration/bed';

const data = buildData();

/** The test's own choices, no numbers of the game. */
const ALL = process.env['RUNNER_LOCK'] === 'all';
/** The sweep: half the side of the lattice on an open way, its step there, and its step across a walled way. */
const SWEEP_HALF_L = 50;
const SWEEP_STEP_L = ALL ? 1 : 10;
const SWEEP_WALLED_STEP_L = ALL ? 1 / 2 : 3;
/**
 * The time limit, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the test's
 * own). The sweep asks ringSpot over a lattice of each level's field and rides nothing.
 */
const SWEEP_MS = 600_000;
/** What counts as no slide and as a place on an edge: the test's own. */
const EDGE = 1e-6;

const R = data.number('boss_arena_radius_runner_L');
const BAND = proseNumber('boss_arena_band_L');
const CLEAR = data.number('way_out_clear_L');
const KEEP = data.number('boss_arena_slide_keep_inside_L');
const RIDER_R = data.number('rider_body_radius_L');

/** Every level that holds a Runner's fight: its id and the fight's place in the level. */
const RUNNER_LEVELS: { id: LevelId; fight: number; land: number }[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Runner');
    if (fight >= 0) RUNNER_LEVELS.push({ id: `LA${land.number}.${lv.level}` as LevelId, fight, land: land.number });
  }
}

/** A sim of a level one tick before its Runner's warning, the fights before it written down as done. */
function simAt(level: { id: LevelId; fight: number }) {
  const row = data.level(level.id);
  const modules = buildModules();
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, 1, 'computer', modules);
  sim.state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  sim.state.clock.wave = sim.ctx.ticks(row.fights[level.fight]!.atS) - 1;
  return { sim, modules };
}

/** The Runner's body as it stands in its ring, read from a fight of the real loop begun on the first of those levels. */
function runnerR(): number {
  const { sim } = simAt(RUNNER_LEVELS[0]!);
  const cap = 4 * sim.ctx.ticks(data.number('boss_warning_s'));
  const rider = new AwayRider(1, 'far');
  for (let i = 0; i < cap; i += 1) {
    sim.state.rider.hp = sim.state.rider.maxHp;
    sim.step(rider.inputs(sim.state));
    const body = sim.state.enemies.find((e) => e.id === sim.state.boss?.enemyId);
    if (body) return body.radius;
  }
  throw new Error('the Runner never stood in its ring');
}

function groundOf(state: State): RingGround | null {
  const bounds = state.field.bounds;
  return bounds === undefined ? null : { bounds, bandL: BAND, bodyR: RIDER_R };
}

function ends(shape: SolidShape): { x: number; y: number; r: number }[] {
  if (shape.kind === 'circle') return [{ x: shape.x, y: shape.y, r: shape.r }];
  return [
    { x: shape.x - shape.hx, y: shape.y - shape.hy, r: shape.r },
    { x: shape.x + shape.hx, y: shape.y + shape.hy, r: shape.r },
  ];
}

/** A solid that stands on the ground: every one but the map's own edge (the walls' seam: a wall and a gate in its line). */
const stands = (s: Solid): boolean => s.class !== 'wall' && s.class !== 'gate';

/** The props that make a pocket at the wall of a ring round `c` (rule 2's two cases): the test's own reading. */
function pockets(props: readonly Solid[], c: Vec): number {
  let count = 0;
  for (const s of props) {
    if (solidGap(s.shape, c.x, c.y) >= R - EDGE) continue;
    let far = 0;
    for (const e of ends(s.shape)) far = Math.max(far, Math.hypot(e.x - c.x, e.y - c.y) + e.r);
    if (far > R - CLEAR + EDGE) count += 1;
  }
  return count;
}

/** The gates of a ring round `c` that are shut on a ground with these solids: by the roles' own word and the frame's stand-in for the gap. */
function shut(gates: RingGates, solids: readonly Solid[], c: Vec): number {
  const ring = { x: c.x, y: c.y, r: R };
  const points = runnerGatePoints(ring);
  let count = 0;
  for (const gate of [points.top, points.bottom]) {
    const open = runnerLeaves({ ...gates.footing, solids: [], bounds: null }, ring, gates.bodyR, gate);
    const leaves = runnerLeaves({ ...gates.footing, solids }, ring, gates.bodyR, gate);
    if (Math.hypot(leaves.x - open.x, leaves.y - open.y) > gates.halfGapL - gates.bodyR + EDGE) count += 1;
  }
  return count;
}

/** One map shape's count. */
interface Tally {
  places: number;
  /** A gate is shut at rule 2's own spot. */
  shutBefore: number;
  /** The ring slides for a gate: the spot with the gates is not rule 2's. */
  slid: number;
  slides: number[];
  /** No spot in reach with both gates open and no pocket. */
  none: number;
  /** Of those: a gate is left shut; by a map's wall alone; a pocket is left. */
  shutLeft: number;
  byWall: number;
  pocketLeft: number;
}

const f2 = (n: number): string => n.toFixed(2);
const pct = (n: number, of: number): string => (of === 0 ? 'none' : `${((100 * n) / of).toFixed(1)}%`);

describe('BUILD-57 1 (d): the locks of a Runner\'s ring that find no spot with both gates open, by field shape', () => {
  it('the sweep: at every place of a lattice over each Runner level\'s field the ring holds the knight, and the gates never cost a pocket', () => {
    const bodyR = runnerR();
    const byShape = new Map<string, Tally>();
    let asked = 0;
    for (const level of RUNNER_LEVELS) {
      const { sim, modules } = simAt(level);
      const state = sim.state;
      const walls = wallsOf(state, sim.ctx);
      const ground = groundOf(state);
      const gates = ringGates(state, bodyR);
      const shape = mapShape(state);
      const tally = byShape.get(shape) ?? { places: 0, shutBefore: 0, slid: 0, slides: [], none: 0, shutLeft: 0, byWall: 0, pocketLeft: 0 };
      byShape.set(shape, tally);
      const way = (half: number | null): { half: number; step: number } =>
        half === null ? { half: SWEEP_HALF_L, step: SWEEP_STEP_L } : { half: half - RIDER_R, step: SWEEP_WALLED_STEP_L };
      const wx = way(walls?.halfX ?? null);
      const wy = way(walls?.halfY ?? null);
      // The props lockSpot asks the field for: those a ring in reach can touch.
      const reach = R + R - (ground === null ? KEEP : Math.min(KEEP, ground.bodyR));
      for (let x = -wx.half; x <= wx.half; x += wx.step) {
        for (let y = -wy.half; y <= wy.half; y += wy.step) {
          const knight = { x, y };
          const near = modules.field.solidsNear?.(state, sim.ctx, knight, reach) ?? [];
          // A place inside a solid is no place of a knight.
          if (near.some((s) => solidGap(s.shape, x, y) < RIDER_R)) continue;
          const props = near.filter(stands);
          const where = `${level.id} at ${x}, ${y}`;
          const plain = ringSpot(near, knight, R, CLEAR, KEEP, ground);
          const spot = ringSpot(near, knight, R, CLEAR, KEEP, ground, gates);
          asked += 1;
          // The walls' seam: a map's own edge in the list of solids moves no ring (the ring reads it by the bounds).
          expect(ringSpot(props, knight, R, CLEAR, KEEP, ground, gates), where).toEqual(spot);
          // Kept always: the knight's whole body inside the wall.
          expect(Math.hypot(spot.x - knight.x, spot.y - knight.y), where).toBeLessThanOrEqual(R - RIDER_R + EDGE);
          const before = [pockets(props, plain), shut(gates, props, plain)] as const;
          const after = [pockets(props, spot), shut(gates, props, spot)] as const;
          // The gates never cost a pocket, and where the pockets are as many, never a gate.
          expect(after[0], where).toBeLessThanOrEqual(before[0]);
          if (after[0] === before[0]) expect(after[1], where).toBeLessThanOrEqual(before[1]);
          tally.places += 1;
          if (before[1] > 0) tally.shutBefore += 1;
          const moved = Math.hypot(spot.x - plain.x, spot.y - plain.y);
          if (moved > EDGE) {
            tally.slid += 1;
            tally.slides.push(Math.hypot(spot.x - knight.x, spot.y - knight.y));
          }
          if (after[0] > 0 || after[1] > 0) {
            tally.none += 1;
            if (after[1] > 0) tally.shutLeft += 1;
            if (after[1] > 0 && shut(gates, [], spot) >= after[1]) tally.byWall += 1;
            if (after[0] > 0) tally.pocketLeft += 1;
          }
        }
      }
    }
    for (const [shape, t] of byShape) {
      const s = t.slides.sort((a, b) => a - b);
      console.log(
        `RUNNER LOCK THE SWEEP (ringSpot with the gates at a lattice of places, seed 1 a level; the Runner's body ${f2(bodyR)} L, half the gap ${f2(ringGates(simAt(RUNNER_LEVELS[0]!).sim.state, bodyR).halfGapL)} L), ${shape}: ${t.places} places`
        + `; a gate is shut at rule 2's own spot at ${t.shutBefore} (${pct(t.shutBefore, t.places)})`
        + `; the ring slides for a gate at ${t.slid} (${pct(t.slid, t.places)}), from the knight ${f2(s[Math.floor(s.length / 2)] ?? 0)} L at the median and ${f2(s[s.length - 1] ?? 0)} L at the most`
        + `; NO SPOT in reach with both gates open and no pocket at ${t.none} (${pct(t.none, t.places)}): a gate is left shut at ${t.shutLeft} (by a map's wall alone at ${t.byWall}), a pocket is left at ${t.pocketLeft}`,
      );
    }
    expect(asked).toBeGreaterThan(0);
    // What the ruling on a gate left shut rests on (the lead, Dec 4, 2026, 6:52 PM MT: "A gate left shut by a
    // map's wall alone stands as rule 5 has it, the walls first; nothing built"). Held at every size of the
    // sweep, with no count typed:
    // - the Open Field has no wall: a spot with both gates open and no pocket is found at every place;
    // - on the Walled Courtyard a gate is left shut by the map's wall alone and by no solid that stands.
    const open = byShape.get(OPEN_FIELD);
    const yard = byShape.get(WALLED_COURTYARD);
    expect(open?.places ?? 0, 'the data holds a Runner on an Open Field').toBeGreaterThan(0);
    expect(yard?.places ?? 0, 'the data holds a Runner on a Walled Courtyard').toBeGreaterThan(0);
    expect(open!.none, 'Open Field: places with no free spot').toBe(0);
    expect(yard!.shutLeft, 'Walled Courtyard: a gate is left shut somewhere, or the pin holds nothing').toBeGreaterThan(0);
    expect(yard!.shutLeft - yard!.byWall, 'Walled Courtyard: gates left shut by a solid that stands').toBe(0);
  }, SWEEP_MS);
});
