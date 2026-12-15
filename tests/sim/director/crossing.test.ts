// THE CROSSINGS AT A WALL (the lead's word (e) of Dec 4, 2026, 12:18 AM MT; the manager's BUILD-41A 4 (a),
// 12:42 AM MT): "a crossing is told only where both ends lie inside the walls, else the next edge by pick
// (1), else it waits unsaid"; "at the crossing's end EVERY body of the group stands past the far view edge as
// locked (a body's radius plus spawn_ring_margin_L past it, the near end's true mirror) and strictly inside
// the walls, so the head row's end place lies the group's own depth further out"; "no body of a crossing is
// ever in view pressed to a wall, and none stands at a wall heading kept until killed".
// ENEMIES-behaviours.md l.118: "Recovery: 0.40 s after crossing, harmless and outside the screen."
// The two crossings: the Crow Sweep's flock (the director's sweep.ts forms it, the enemies' crow.ts flies
// it) and a stampede's ground group (the director lands it, the enemies run its lane). The walls of these
// tests are bounds written on the state by the test, from the settings of the two walled maps and the bed's
// own view. Every expected number is a setting, the view, or what the director's own plan gives.
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { insideBounds, levelId } from '../../../src/sim/contract/index';
import type { Bounds, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { bodyRadius, stampedeLaneWidthL } from '../../../src/sim/director/index';
import { SWEEP_EDGES, pickSweep, planSweep, sweepBody, sweepLaneWidthL } from '../../../src/sim/director/sweep';
import { makeBed, mine } from './driver';
import type { Bed } from './driver';

/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** How many seeds a test of a drawn bearing rides: a count of the test, no number of the game. */
const SEEDS = 12;
/** The seconds a test waits for a crossing to end: a limit of the test, no number of the game. */
const WAIT_S = 30;

const data = makeBed().sim.data;
const MARGIN = settingNumber('spawn_ring_margin_L');
const COURT = settingNumber('courtyard_size_L') / 2;
const BRIDGE = settingNumber('bridge_width_L') / 2;
const IDS: LevelId[] = levels.flatMap((land) => land.levels.map((l) => levelId({ land: land.number, level: l.level })));
const SWEEP_LEVEL = IDS.find((x) => sweepBody(data, data.level(x)) !== null)!;

interface Own { next: Record<string, number>; pending: { kind: string; size: number; angle: number }[]; sweepDue?: { size: number; edge: number }; noPlace?: string[] }
const ownOf = (state: State): Own => state.director.own as unknown as Own;
const second = (bed: Bed): number => bed.sim.data.stepHz;

/** How far past the edge of a view the whole of a body lies (under 0: some of it is in the view). */
const pastView = (view: { x: number; y: number; w: number; h: number }, at: Vec, r: number): number =>
  Math.max(Math.abs(at.x - view.x) - view.w / 2, Math.abs(at.y - view.y) - view.h / 2) - r;

interface Crossing {
  said: number;
  /** The bodies of the group, in the order they were born: where each was born, where it last stood, its radius, whether it left. */
  bodies: { id: number; born: Vec; last: Vec; r: number; left: boolean; heading: Vec }[];
  /** A body that was not strictly inside the walls at the end of a tick, or stood in view while it touched one. */
  faults: string[];
  /** The view as it stood on the tick the crossing was told (the lock). */
  view: { x: number; y: number; w: number; h: number };
}

/** A bed with the walls `walls` gives for its rider, every event far off but the stampede's turn, which is due now. */
function due(level: LevelId | undefined, seed: number, walls: (state: State) => Bounds | undefined): Bed {
  const bed = makeBed(level === undefined ? { seed } : { seed, start: { level } });
  bed.steps(1);
  const own = ownOf(bed.state);
  const never = bed.sim.data.level(bed.state.meta.start.level).lengthS;
  for (const k of Object.keys(own.next)) own.next[k] = never + never;
  for (const e of mine(bed.state)) bed.sim.modules.enemies.remove(bed.state, bed.sim.ctx, e.id, 'silent');
  const b = walls(bed.state);
  if (b) bed.state.field.bounds = b;
  own.next['stampede'] = bed.state.clock.wave / bed.sim.data.stepHz;
  return bed;
}

/** The stampede's turn that is due, ridden from its telling until every body of its group has left (or the limit). */
function cross(bed: Bed): Crossing {
  const state = bed.state;
  const from = bed.events.length;
  const got: Crossing = { said: 0, bodies: [], faults: [], view: { ...state.view } };
  const b = state.field.bounds;
  let began = false;
  for (let i = 0; i < WAIT_S * second(bed); i++) {
    const before = bed.events.length;
    bed.steps(1);
    const said = bed.events.slice(from).filter((e) => e.type === 'eventStarted' && e.kind === 'stampede').length;
    if (said > 0 && got.said === 0) got.view = { ...state.view };
    got.said = said;
    for (const ev of bed.events.slice(before)) {
      if (ev.type !== 'enemySpawned' || ev.form !== 'event') continue;
      const e = state.enemies.find((x) => x.id === ev.id)!;
      const ai = e.ai as unknown as { fx: number; fy: number };
      got.bodies.push({ id: ev.id, born: { ...ev.pos }, last: { ...ev.pos }, r: e.radius, left: false, heading: { x: ai.fx, y: ai.fy } });
      began = true;
    }
    for (const body of got.bodies) {
      const e = state.enemies.find((x) => x.id === body.id && !x.gone);
      if (!e) {
        body.left = true;
        continue;
      }
      body.last = { ...e.pos };
      if (!insideBounds(b, e.pos.x, e.pos.y, e.radius)) got.faults.push(`tick ${state.clock.tick}: body ${e.id} at (${e.pos.x.toFixed(3)}, ${e.pos.y.toFixed(3)}) r ${e.radius} is not strictly inside the walls${pastView(state.view, e.pos, e.radius) < 0 ? ', in view' : ''}`);
    }
    if (began && got.bodies.every((x) => x.left)) break;
    // A turn that is not told in a second waits: nothing more is asked of it here.
    if (got.said === 0 && i > second(bed)) break;
  }
  return got;
}

/** What the lead's test asks of a crossing that was told. */
function holds(got: Crossing, b: Bounds | undefined): void {
  expect(got.faults).toEqual([]);
  expect(got.bodies.length).toBeGreaterThan(0);
  for (const body of got.bodies) {
    const what = `body ${body.id} born at (${body.born.x.toFixed(2)}, ${body.born.y.toFixed(2)}), last at (${body.last.x.toFixed(2)}, ${body.last.y.toFixed(2)})`;
    // None stands at a wall with its heading kept: every body of the group has left.
    expect(body.left, what).toBe(true);
    // Both ends inside the walls, strictly.
    expect(insideBounds(b, body.born.x, body.born.y, body.r), what).toBe(true);
    expect(insideBounds(b, body.last.x, body.last.y, body.r), what).toBe(true);
    // The crossing's end: the whole of the body the spawn margin past the view as locked, as it was born.
    expect(pastView(got.view, body.born, body.r), what).toBeGreaterThanOrEqual(MARGIN - ROUND);
    expect(pastView(got.view, body.last, body.r), what).toBeGreaterThanOrEqual(MARGIN - ROUND);
  }
  // The group kept its ranks: every body went the same way from where it was born, and the hindmost of
  // them ends the margin past the far edge, no further (the near end's mirror).
  const way = got.bodies.map((x) => (x.last.x - x.born.x) * x.heading.x + (x.last.y - x.born.y) * x.heading.y);
  for (const w of way) expect(w).toBeCloseTo(way[0]!);
  expect(Math.min(...got.bodies.map((x) => pastView(got.view, x.last, x.r)))).toBeCloseTo(MARGIN);
}

/** A Bridge's walls with the rider in its middle; one whose south parapet he stands against; a Courtyard round him. */
const riderR = settingNumber('rider_body_radius_L');
const midBridge = (state: State): Bounds => ({ x0: null, y0: state.rider.pos.y - BRIDGE, x1: null, y1: state.rider.pos.y + BRIDGE });
const atParapet = (state: State): Bounds => ({ x0: null, y0: state.rider.pos.y + settingNumber('rider_body_radius_L') - BRIDGE - BRIDGE, x1: null, y1: state.rider.pos.y + settingNumber('rider_body_radius_L') });
const court = (state: State): Bounds => ({ x0: state.rider.pos.x - COURT, y0: state.rider.pos.y - COURT, x1: state.rider.pos.x + COURT, y1: state.rider.pos.y + COURT });
/** A wall across the east, the spawn margin past the screen's east edge: nothing ends or is born east of the screen. */
const eastWall = (state: State): Bounds => ({ x0: null, y0: null, x1: state.view.x + state.view.w / 2 + MARGIN, y1: null });
/** Walls so near the screen on every side that no crossing has both its ends inside. */
const shut = (state: State): Bounds => ({ x0: state.view.x - state.view.w / 2 - MARGIN, y0: state.view.y - state.view.h / 2 - MARGIN, x1: state.view.x + state.view.w / 2 + MARGIN, y1: state.view.y + state.view.h / 2 + MARGIN });

describe('the Crow Sweep\'s crossing: where the director\'s plan ends it (sweep.ts, planSweep)', () => {
  const view = makeBed().state.view;
  const r = bodyRadius(data, 'Fodder', 'event');
  const width = sweepLaneWidthL(data);
  const sizes = data.tables.settings['ev_stampede_size'].value as { from: number; to: number };

  it('the far end is the near end\'s mirror for the whole flock: one way for every body, the hindmost rank the margin past the far edge as the head row stood before the near one', () => {
    for (const dir of SWEEP_EDGES) {
      for (const size of [sizes.from, sizes.to]) {
        const plan = planSweep(view, { x: view.x, y: view.y }, dir, size, r, MARGIN, width);
        expect(plan.ends.length).toBe(size);
        const way = plan.places.map((p, i) => (plan.ends[i]!.x - p.x) * dir.x + (plan.ends[i]!.y - p.y) * dir.y);
        for (const w of way) expect(w).toBeCloseTo(way[0]!);
        // Across the lane nothing moves.
        plan.places.forEach((p, i) => expect((plan.ends[i]!.x - p.x) * dir.y - (plan.ends[i]!.y - p.y) * dir.x).toBeCloseTo(0));
        expect(Math.min(...plan.places.map((p) => pastView(view, p, r)))).toBeCloseTo(MARGIN);
        expect(Math.min(...plan.ends.map((p) => pastView(view, p, r)))).toBeCloseTo(MARGIN);
        // The head row's end lies the flock's own depth further out than the hindmost rank's.
        const along = (p: Vec): number => p.x * dir.x + p.y * dir.y;
        const depth = Math.max(...plan.places.map(along)) - Math.min(...plan.places.map(along));
        expect(Math.max(...plan.ends.map((p) => pastView(view, p, r))) - MARGIN).toBeCloseTo(depth);
      }
    }
  });

  it('an edge whose far end has a place past a wall is passed over, though every place it forms at is inside: the next edge in order, and none when every edge has one', () => {
    const first = planSweep(view, { x: view.x, y: view.y }, SWEEP_EDGES[0]!, sizes.from, r, MARGIN, width);
    const isEnd = (p: Vec): boolean => first.ends.some((q) => q.x === p.x && q.y === p.y);
    expect(first.places.some(isEnd)).toBe(false);
    expect(pickSweep(view, { x: view.x, y: view.y }, 0, sizes.from, r, MARGIN, width, [], (p) => !isEnd(p))?.dir).toEqual(SWEEP_EDGES[1]);
    expect(pickSweep(view, { x: view.x, y: view.y }, 0, sizes.from, r, MARGIN, width, [])?.dir).toEqual(SWEEP_EDGES[0]);
    // Only the far ends denied, of every edge: no crossing.
    const far = SWEEP_EDGES.flatMap((d) => planSweep(view, { x: view.x, y: view.y }, d, sizes.from, r, MARGIN, width).ends);
    const near = SWEEP_EDGES.flatMap((d) => planSweep(view, { x: view.x, y: view.y }, d, sizes.from, r, MARGIN, width).places);
    const farOnly = (p: Vec): boolean => far.some((q) => q.x === p.x && q.y === p.y) && !near.some((q) => q.x === p.x && q.y === p.y);
    expect(far.some(farOnly)).toBe(true);
    expect(pickSweep(view, { x: view.x, y: view.y }, 0, sizes.from, r, MARGIN, width, [], (p) => !farOnly(p))).toBeNull();
  });
});

describe('the Crow Sweep\'s crossing on a level with walls, flown by the enemies', () => {
  it('a level of the plan meets the flock', () => {
    expect(SWEEP_LEVEL).toBeDefined();
  });

  for (const [name, walls] of [['a Bridge, the rider in its middle', midBridge], ['a Bridge, the rider against its south parapet', atParapet], ['a Courtyard round the rider', court], ['an Open Field', (): undefined => undefined]] as const) {
    it(`${name}: every body of the flock is strictly inside the walls on every tick, ends where the director's plan ends it, the whole flock past the far edge as locked, and leaves`, () => {
      let told = 0;
      for (let seed = 1; seed <= SEEDS; seed++) {
        const bed = due(SWEEP_LEVEL, seed, walls);
        const rider = { ...bed.state.rider.pos };
        const got = cross(bed);
        if (got.said === 0) continue;
        told += 1;
        holds(got, bed.state.field.bounds ?? undefined);
        // The enemies fly what the director planned: each body's last place is its end of the plan.
        const dir = got.bodies[0]!.heading;
        const edge = SWEEP_EDGES.findIndex((d) => d.x === dir.x && d.y === dir.y);
        const plan = pickSweep(got.view, rider, edge, got.bodies.length, got.bodies[0]!.r, MARGIN, sweepLaneWidthL(data), [], () => true, bed.state.field.bounds)!;
        expect(plan.dir).toEqual(dir);
        // The lane is the rider's: the place he stood at the lock lies within the flock's width.
        const off = (p: Vec): number => (p.y - rider.y) * dir.x - (p.x - rider.x) * dir.y;
        const offs = plan.places.map(off);
        expect(Math.min(...offs) - got.bodies[0]!.r).toBeLessThan(riderR);
        expect(Math.max(...offs) + got.bodies[0]!.r).toBeGreaterThan(0 - riderR);
        got.bodies.forEach((body, i) => {
          expect(body.born).toEqual(plan.places[i]);
          expect(body.last.x).toBeCloseTo(plan.ends[i]!.x);
          expect(body.last.y).toBeCloseTo(plan.ends[i]!.y);
        });
      }
      expect(told).toBeGreaterThan(0);
    });
  }

  it('a wall past the screen\'s east edge: no flock crosses to the east or from it; the next edge in order is taken, with no draw more', () => {
    for (const [drawn, taken] of [[0, 1], [1, 1], [SWEEP_EDGES.length / 2, SWEEP_EDGES.length - 1]] as const) {
      const bed = due(SWEEP_LEVEL, 1, eastWall);
      const sizes = data.tables.settings['ev_stampede_size'].value as { from: number; to: number };
      ownOf(bed.state).sweepDue = { size: sizes.from, edge: drawn };
      const got = cross(bed);
      expect(got.said).toBe(1);
      expect(got.bodies[0]!.heading).toEqual(SWEEP_EDGES[taken]);
      holds(got, bed.state.field.bounds ?? undefined);
    }
  });

  it('walls that leave no crossing both its ends: no flock forms, nothing is said, and the turn waits', () => {
    const bed = due(SWEEP_LEVEL, 1, shut);
    const got = cross(bed);
    expect(got.said).toBe(0);
    expect(got.bodies).toEqual([]);
    expect(ownOf(bed.state).noPlace).toEqual(['stampede']);
  });
});

describe('a stampede\'s ground group on a level with walls, run by the enemies', () => {
  for (const [name, walls] of [['a Bridge, the rider in its middle', midBridge], ['a Bridge, the rider against its south parapet', atParapet], ['a Courtyard round the rider', court]] as const) {
    it(`${name}: the group is born whole, every body strictly inside the walls on every tick, the whole group past the view as locked at the crossing's end, and none stays`, () => {
      let told = 0;
      for (let seed = 1; seed <= SEEDS; seed++) {
        const bed = due(undefined, seed, walls);
        const rider = { ...bed.state.rider.pos };
        const got = cross(bed);
        if (got.said === 0) continue;
        told += 1;
        holds(got, bed.state.field.bounds ?? undefined);
        // The lane is the rider's: the place he stood at the warning lies within the lane's width of the
        // group's middle line, slid as it may be to lie inside the walls.
        const dir = got.bodies[0]!.heading;
        const offs = got.bodies.map((x) => (x.born.y - rider.y) * dir.x - (x.born.x - rider.x) * dir.y);
        expect(Math.abs((Math.min(...offs) + Math.max(...offs)) / 2)).toBeLessThanOrEqual(stampedeLaneWidthL() / 2 + ROUND);
      }
      expect(told).toBeGreaterThan(0);
    });
  }

  it('walls that leave no crossing both its ends: no warning, nothing said, and the turn waits', () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      const bed = due(undefined, seed, shut);
      const got = cross(bed);
      expect(got.said).toBe(0);
      expect(got.bodies).toEqual([]);
      expect(ownOf(bed.state).pending).toEqual([]);
      expect(ownOf(bed.state).noPlace).toEqual(['stampede']);
    }
  });

  it('on an Open Field a stampede\'s body is given no end: it runs on with its heading, as before the walls', () => {
    const bed = due(undefined, 1, () => undefined);
    const got = cross(bed);
    expect(got.said).toBe(1);
    expect(got.bodies.length).toBeGreaterThan(0);
    expect((bed.state.director.own as { crossing?: unknown }).crossing).toBeUndefined();
    // Row O4333. A line stood here that asked the bodies that stand once `cross` has come back, that each bears no
    // length of a crossing; `cross` rides the turn until every body of it has left, so on an Open Field it asked
    // none and could not fall: it is out. In its place, the same turn once more (the same seed, the same steps,
    // one at a time), and each body of the event is asked on every tick it stands.
    const again = due(undefined, 1, () => undefined);
    let asked = 0;
    const lengths = new Set<number | undefined>();
    for (let i = 0; i < WAIT_S * second(again); i++) {
      again.steps(1);
      const standing = mine(again.state).filter((x) => x.form === 'event');
      for (const e of standing) lengths.add((e.ai as { laneLeft?: number }).laneLeft);
      asked += standing.length;
      if (asked > 0 && standing.length === 0) break;
    }
    expect(asked).toBeGreaterThan(0);
    expect([...lengths]).toEqual([undefined]);
  });
});
