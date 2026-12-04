// THE LOCK OF A RUNNER'S RING AND ITS TWO GATES (the manager's BUILD-57, point 1 (c), work/manager/BUILD-57.md
// l.10, RULED IN BRANDON'S PLACE: "A RUNNER'S RING IS NOT LOCKED WHERE A SOLID MAKES THE RUNNER LEAVE OUTSIDE
// THE DRAWN GAP OF A GATE. The ring slides as rule 2 of addendum 007 slides it from a pocket (the props stay,
// the knight is never moved); where no spot in the slide's reach is free, rule 4's way stands and the reading
// of 47aa7c11 is what is left").
//
// The plan: ENEMIES-bosses.md l.540 "two gates on opposite sides, at the top and the bottom of the ring
// (LR277), drawn as barred gaps in the wall". Where the Runner passes the wall at a gate is the roles'
// builder's own word (src/sim/boss/runner.ts, runnerLeaves and runnerGatePoints): the lock asks it and
// copies nothing of it.
//
// THE CASE rule 2 leaves (the roles' builder's finding of Dec 4, 2026, 10:27 AM MT): a prop inside the ring,
// on a gate's axis, with its edge way_out_clear_L from the wall, makes no pocket, and the Runner's body does
// not fit between it and the gate's point.
//
// The drawn gap's width is its painter's to state (BUILD-57 1 (b)) and is not in the data: the frame's
// stand-in is read here from the frame (ringGates), typed nowhere. Every other width is read by its name.
import { describe, expect, it, vi } from 'vitest';
import { NEAR, bossBody, bossFixture, events, until, warn } from './helpers';
import type { BossFixture } from './helpers';
import { levels, proseNumber } from '../../../src/data/index';
import { ringGates, ringSpot } from '../../../src/sim/boss/index';
import type { RingGround } from '../../../src/sim/boss/index';
import { footingOf } from '../../../src/sim/boss/role';
import { runnerGatePoints, runnerLeaves } from '../../../src/sim/boss/runner';
import { solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, LevelId, Solid, Vec } from '../../../src/sim/contract/index';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of
 * the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The first fight of the data of each kind the boss module plays: a role by its name, a giant as 'a giant'. Its level and its place in it. */
const FIRST = new Map<string, { level: LevelId; fight: number }>();
for (const land of levels) {
  for (const lv of land.levels) {
    lv.fights.forEach((x, fight) => {
      if (x.lord === true) return;
      const kind = x.giantOf !== undefined ? 'a giant' : x.role;
      if (kind !== undefined && !FIRST.has(kind)) FIRST.set(kind, { level: `LA${land.number}.${lv.level}` as LevelId, fight });
    });
  }
}

const RUNNER = FIRST.get('Runner')!;
/** Every kind of fight that is no Runner's. */
const OTHERS = [...FIRST].filter(([kind]) => kind !== 'Runner');

/** The Runner's fixture, its warning begun: the knight stands where the fixture put him. */
function warned(where = RUNNER): BossFixture {
  const f = bossFixture({ level: where.level });
  warn(f, where.fight);
  return f;
}

/** The widths of a Runner's lock, by name; the Runner's body as it stands in its ring in a fight with no prop. */
const W = (() => {
  const f = warned();
  until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
  return {
    r: f.state.boss!.ring!.r, bodyR: bossBody(f).radius, clear: f.data.number('way_out_clear_L'), keep: f.data.number('boss_arena_slide_keep_inside_L'),
    small: f.data.number('prop_small_radius_L'), medium: f.data.number('prop_medium_radius_L'),
  };
})();

type Gate = 'top' | 'bottom';
const GATES: Gate[] = ['top', 'bottom'];
/** The way from a ring's middle to a gate: the top of the screen is where y is least (runner.ts, runnerGatePoints). */
const wayOf = (gate: Gate): number => (gate === 'top' ? -1 : 1);

/**
 * THE CASE: a round prop on a gate's axis of the ring round the knight, inside, its far edge way_out_clear_L
 * from the wall and a hair more: no pocket of rule 2.
 */
function onAxis(knight: Vec, gate: Gate, propR: number, cls: 'small' | 'medium'): Solid {
  const middle = W.r - W.clear - propR - NEAR;
  return { id: 1, class: cls, shape: solidCircle(knight.x, knight.y + wayOf(gate) * middle, propR) };
}

/** The place a body of the Runner's size stands on when it touches the wall at a gate's point: the point drawn in by its radius. */
function standOf(ring: Vec, gate: Gate): Vec {
  return { x: ring.x, y: ring.y + wayOf(gate) * (W.r - W.bodyR) };
}

/** How far from a gate's own place the Runner passes the wall there, by the roles' own word, on the fixture's ground with these props. */
function leavesOff(f: BossFixture, solids: readonly Solid[], ring: Vec, gate: Gate): number {
  const whole = { x: ring.x, y: ring.y, r: W.r };
  const leaves = runnerLeaves({ ...footingOf(f.state), solids }, whole, W.bodyR, runnerGatePoints(whole)[gate]);
  return away(leaves, standOf(ring, gate));
}

/** The test's own count of the round props that make a pocket at a ring's wall (rule 2's two cases), by the prop's middle and radius. */
function pockets(solids: readonly Solid[], c: Vec): number {
  let count = 0;
  for (const s of solids) {
    const d = away(s.shape, c);
    if (d - s.shape.r >= W.r - NEAR) continue;
    if (d + s.shape.r <= W.r - W.clear + NEAR) continue;
    count += 1;
  }
  return count;
}

/** The gates of a ring at a spot that a solid shuts, by the roles' own word and the frame's stand-in for the gap. */
function shut(f: BossFixture, solids: readonly Solid[], c: Vec): number {
  const g = ringGates(f.state, W.bodyR);
  return GATES.filter((gate) => leavesOff(f, solids, c, gate) > g.halfGapL - g.bodyR + NEAR).length;
}

/** The places of a lattice over the slide's reach round the knight: the test's own, a width far under any the game tells apart. */
function lattice(knight: Vec, reach = W.r - W.keep): Vec[] {
  const step = reach / 40;
  const out: Vec[] = [];
  for (let x = -reach; x <= reach; x += step) for (let y = -reach; y <= reach; y += step) if (Math.hypot(x, y) <= reach) out.push({ x: knight.x + x, y: knight.y + y });
  return out;
}

const CASES: [string, Gate, 'small' | 'medium'][] = [
  ['a small prop before the top gate', 'top', 'small'], ['a small prop before the bottom gate', 'bottom', 'small'],
  ['a medium prop before the top gate', 'top', 'medium'], ['a medium prop before the bottom gate', 'bottom', 'medium'],
];

describe('BUILD-57 1 (c): a Runner\'s ring is not locked where a solid makes the Runner leave outside the drawn gap of a gate', () => {
  it.each(CASES)('the law (ringSpot with the gates), %s with its edge way_out_clear_L from the wall: rule 2 alone leaves the ring round the knight and the gate shut; with the gates the ring slides the shortest way to a spot where both gates are open, no prop makes a pocket and the knight is kept inside', (_name, gate, cls) => {
    const f = warned();
    const knight = { ...f.state.rider.pos };
    const solids = [onAxis(knight, gate, W[cls], cls)];
    // The test's own teeth: rule 2 finds nothing to slide from, and the Runner cannot pass at the gate.
    expect(pockets(solids, knight)).toBe(0);
    expect(ringSpot(solids, knight, W.r, W.clear, W.keep)).toEqual(knight);
    expect(leavesOff(f, solids, knight, gate)).toBeGreaterThan(NEAR);
    const spot = ringSpot(solids, knight, W.r, W.clear, W.keep, null, ringGates(f.state, W.bodyR));
    const slid = away(spot, knight);
    expect(slid).toBeGreaterThan(0);
    expect(slid).toBeLessThanOrEqual(W.r - W.keep + NEAR);
    expect(shut(f, solids, spot)).toBe(0);
    expect(pockets(solids, spot)).toBe(0);
    // The shortest way: no place of the lattice nearer the knight is free of a pocket and of a shut gate.
    const nearer = lattice(knight).filter((p) => away(p, knight) < slid - W.r / 40 && pockets(solids, p) === 0 && shut(f, solids, p) === 0);
    expect(nearer).toEqual([]);
  });

  it.each(CASES)('in the fight, %s: the ring locks at that spot, the knight and the prop stay where they are, and the Runner passes the wall at each gate\'s own place', (_name, gate, cls) => {
    const f = bossFixture({ level: RUNNER.level });
    const knight = { ...f.state.rider.pos };
    const solids = [onAxis(knight, gate, W[cls], cls)];
    f.state.field.solids = solids;
    const before = JSON.stringify(solids);
    const spot = ringSpot(solids, knight, W.r, W.clear, W.keep, null, ringGates(f.state, W.bodyR));
    // From the warning's first tick the would-be ring is where it will lock.
    warn(f, RUNNER.fight);
    expect({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y }).toEqual(spot);
    until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
    const ring = f.state.boss!.ring!;
    expect(f.state.rider.pos).toEqual(knight);
    expect(JSON.stringify(f.state.field.solids)).toBe(before);
    expect(ring.locked).toBe(true);
    expect(events(f, 'ringLocked').length).toBe(1);
    expect({ x: ring.x, y: ring.y }).toEqual(spot);
    expect(away(ring, knight)).toBeGreaterThan(0);
    expect(away(ring, knight)).toBeLessThanOrEqual(W.r - W.keep + NEAR);
    expect(bossBody(f).radius).toBe(W.bodyR);
    for (const g of GATES) expect(leavesOff(f, solids, ring, g), g).toBeLessThanOrEqual(NEAR);
    // No body is born in the prop: the Runner stands inside the wall, clear of it.
    expect(solidGap(solids[0]!.shape, bossBody(f).pos.x, bossBody(f).pos.y, W.bodyR)).toBeGreaterThanOrEqual(-NEAR);
  });

  it('a prop that shuts no gate and makes no pocket moves nothing: the Runner\'s ring locks round the knight, with the gates as without', () => {
    const f = warned();
    const knight = { ...f.state.rider.pos };
    // On the axis across the gates', as deep inside: before no gate.
    const middle = W.r - W.clear - W.medium - NEAR;
    const solids: Solid[] = [{ id: 1, class: 'medium', shape: solidCircle(knight.x + middle, knight.y, W.medium) }];
    expect(shut(f, solids, knight)).toBe(0);
    expect(ringSpot(solids, knight, W.r, W.clear, W.keep, null, ringGates(f.state, W.bodyR))).toEqual(knight);
    f.state.field.solids = solids;
    until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
    expect({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y }).toEqual(knight);
  });

  it.each(OTHERS)('a ring that is no Runner\'s has no gate, %s: the same prop on the same axis of its own ring moves nothing', (_kind, where) => {
    for (const gate of GATES) {
      const f = warned(where);
      const knight = { ...f.state.rider.pos };
      const r = f.state.boss!.ring!.r;
      const middle = r - W.clear - W.medium - NEAR;
      f.state.field.solids = [{ id: 1, class: 'medium', shape: solidCircle(knight.x, knight.y + wayOf(gate) * middle, W.medium) }];
      until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
      expect({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y }, gate).toEqual(knight);
    }
  });

  it.each(['wall', 'gate'] as const)('the walls\' seam: a solid of the map\'s own edge (class %s) shuts no gate of a ring, which reads a map\'s wall by the bounds alone; the same solid as a prop does', (cls) => {
    const f = warned();
    const knight = { ...f.state.rider.pos };
    const prop = onAxis(knight, 'top', W.medium, 'medium');
    const gates = ringGates(f.state, W.bodyR);
    expect(ringSpot([prop], knight, W.r, W.clear, W.keep, null, gates)).not.toEqual(knight);
    expect(ringSpot([{ ...prop, class: cls }], knight, W.r, W.clear, W.keep, null, gates)).toEqual(knight);
  });

  it('the data holds a fight of another role than the Runner\'s, of the Breaker and of a giant', () => {
    expect(OTHERS.length).toBeGreaterThan(2);
  });

  it.each(CASES.filter(([, , cls]) => cls === 'small'))('rule 4\'s own count comes first, %s a map\'s wall that lets the ring no nearer that gate and a reach too short to slide the prop out of the ring: the one spot where the prop makes no pocket is the knight\'s, the gate is shut there, and the ring stays; it takes no pocket to open a gate', (_name, gate, cls) => {
    const f = warned();
    const knight = { ...f.state.rider.pos };
    const solids = [onAxis(knight, gate, W[cls], cls)];
    // The map's wall beyond that gate, where the ring round the knight lies whole inside it with its band and no nearer.
    const band = proseNumber('boss_arena_band_L');
    const bounds: Bounds = { x0: null, x1: null, y0: gate === 'top' ? knight.y - W.r - band : null, y1: gate === 'bottom' ? knight.y + W.r + band : null };
    const ground: RingGround = { bounds, bandL: band, bodyR: f.data.number('rider_body_radius_L') };
    const g = ringGates(f.state, W.bodyR);
    const gates = { ...g, footing: { ...g.footing, bounds } };
    const inside = (p: Vec): boolean => (gate === 'top' ? p.y >= knight.y : p.y <= knight.y);
    // The test's own reach, by the law's own word for it (keep): the prop's width, so that no slide puts the
    // prop outside the ring (that takes its width and way_out_clear_L more).
    const reach = 2 * W[cls];
    const keep = W.r - reach;
    const places = lattice(knight, reach).filter(inside);
    const shutOf = (p: Vec): number => GATES.filter((way) => {
      const whole = { x: p.x, y: p.y, r: W.r };
      const leaves = runnerLeaves({ ...gates.footing, solids }, whole, W.bodyR, runnerGatePoints(whole)[way]);
      return away(leaves, standOf(p, way)) > gates.halfGapL - gates.bodyR + NEAR;
    }).length;
    // The test's own teeth: no place inside the wall is free; some open both gates and take a pocket for it.
    expect(places.filter((p) => pockets(solids, p) === 0 && shutOf(p) === 0)).toEqual([]);
    expect(places.filter((p) => pockets(solids, p) > 0 && shutOf(p) === 0).length).toBeGreaterThan(0);
    expect([pockets(solids, knight), shutOf(knight)]).toEqual([0, 1]);
    expect(ringSpot(solids, knight, W.r, W.clear, keep, ground, gates)).toEqual(knight);
  });

  it('rule 4\'s way where no spot in the slide\'s reach is free: the ring takes a spot with the fewest props that make a pocket, of those one with the fewest shut gates, and holds the knight; nothing is moved', () => {
    const f = warned();
    const knight = { ...f.state.rider.pos };
    // One round solid about the top gate's own place of the ring round the knight, so wide that the gate's
    // place of every ring in the slide's reach lies in it: its edge is half the keep-inside from the knight.
    const about = standOf(knight, 'top');
    const solids: Solid[] = [{ id: 1, class: 'medium', shape: solidCircle(about.x, about.y, W.r - W.bodyR - W.keep / 2) }];
    expect(solidGap(solids[0]!.shape, knight.x, knight.y)).toBeGreaterThan(0);
    const places = lattice(knight);
    // The test's own teeth: no place of the lattice is free.
    expect(places.filter((p) => pockets(solids, p) === 0 && shut(f, solids, p) === 0)).toEqual([]);
    const spot = ringSpot(solids, knight, W.r, W.clear, W.keep, null, ringGates(f.state, W.bodyR));
    expect(away(spot, knight)).toBeLessThanOrEqual(W.r - W.keep + NEAR);
    const mine = [pockets(solids, spot), shut(f, solids, spot)] as const;
    for (const p of places) {
      const its = [pockets(solids, p), shut(f, solids, p)] as const;
      expect(its[0] < mine[0] || (its[0] === mine[0] && its[1] < mine[1]), `${p.x}, ${p.y}`).toBe(false);
    }
    f.state.field.solids = solids;
    until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
    expect(f.state.rider.pos).toEqual(knight);
    expect({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y }).toEqual(spot);
  });
});
