// THE LOCK OF A RUNNER'S RING KEEPS IT A GATE TO LEAVE BY (form B of row O2683 of work/OWED.md, "WHERE BOTH
// GATES OF A RUNNER'S RING ARE BLIND BY A SOLID, NOTHING IS BUILT"; the lead's bb45 of Dec 10, 2026, 3:28 PM
// MT: "Form B (O2683): YES"; his bb46 of 3:38 PM MT: "the order of addendum 007 stands (its rule 4: the fewest
// pockets first, a confirmed pick): a gate to leave by is not bought with a pocket more for the knight").
//
// The plan: ENEMIES-bosses.md l.540 "two gates on opposite sides, at the top and the bottom of the ring
// (LR277), drawn as barred gaps in the wall"; l.542 "The gate farthest from the knight unbars"; l.543 "it
// rides through the gate and is gone". A gate is BLIND where the ground behind it holds no room for the
// Runner's whole body beyond the ring's band: the roles' builder's own word (src/sim/boss/runner.ts,
// runnerGateBlind), asked here and copied nowhere. Where one gate is blind the role rides for the other
// (tests/sim/boss/runner-gate-blind.test.ts, his). Where NEITHER gate is free (each shut or blind) the role
// has nothing to pick: that is the lock's, and this file's.
//
// THE LAW (src/sim/boss/index.ts, ringSpot): the spot found as it always was stands where it has a gate to
// leave by. Where it has none, the ring slides the shortest way to a spot that has one, with no more props
// that make a pocket and no more shut gates than the spot it leaves; where no such spot is in the slide's
// reach, the ring stays where it was. The props stay, and the knight is never moved.
//
// Every width is read by its name; the drawn gap's width is the frame's stand-in (ringGates), typed nowhere.
import { describe, expect, it, vi } from 'vitest';
import { NEAR, bossBody, bossFixture, events, until, warn } from './helpers';
import type { BossFixture } from './helpers';
import { levels, proseNumber } from '../../../src/data/index';
import { ringGates, ringSpot } from '../../../src/sim/boss/index';
import type { RingGates, RingGround } from '../../../src/sim/boss/index';
import { footingOf } from '../../../src/sim/boss/role';
import { runnerGateBlind, runnerGatePoints, runnerGateShut, runnerGates, runnerLeaves, runnerOwn } from '../../../src/sim/boss/runner';
import { solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, LevelId, Solid, Vec } from '../../../src/sim/contract/index';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop, and look at a
 * lattice of places with the roles' own words at each. No number of the game.
 */
const FIXTURE_TEST_MS = 120_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The first fight of the data of each kind the boss module plays: a role by its name, a giant as 'a giant'. */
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

/** A fixture with its warning begun: the knight stands where the fixture put him. */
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
    band: proseNumber('boss_arena_band_L'), small: f.data.number('prop_small_radius_L'), medium: f.data.number('prop_medium_radius_L'),
  };
})();

type Gate = 'top' | 'bottom';
const GATES: Gate[] = ['top', 'bottom'];
/** The way from a ring's middle to a gate: the top of the screen is where y is least (runner.ts, runnerGatePoints). */
const wayOf = (gate: Gate): number => (gate === 'top' ? -1 : 1);

/**
 * THE CASE: a round prop behind a gate of the ring round `c`, on the gate's axis, its near edge at the outer
 * edge of the ring's band. The wall clears it by the band's width, so it makes no pocket and shuts no gate;
 * the Runner's whole body does not fit between the band and it.
 */
function behindGate(c: Vec, gate: Gate, id: number, cls: 'small' | 'medium'): Solid {
  return { id, class: cls, shape: solidCircle(c.x, c.y + wayOf(gate) * (W.r + W.band + W[cls]), W[cls]) };
}

/** The ground a gate is asked on: the fixture's, with these solids and, where the test makes one, this map's wall. */
function groundOf(f: BossFixture, solids: readonly Solid[], bounds: Bounds | null) {
  const footing = footingOf(f.state);
  return { ...footing, solids, bounds: bounds ?? footing.bounds };
}

/** Is a gate of the ring round `c` shut, by the roles' own word and the frame's stand-in for the gap. */
function shut(f: BossFixture, solids: readonly Solid[], c: Vec, gate: Gate, bounds: Bounds | null = null): boolean {
  const ring = { x: c.x, y: c.y, r: W.r };
  const g = ringGates(f.state, W.bodyR);
  const leaves = runnerLeaves(groundOf(f, solids, bounds), ring, W.bodyR, runnerGatePoints(ring)[gate]);
  return away(leaves, { x: c.x, y: c.y + wayOf(gate) * (W.r - W.bodyR) }) > g.halfGapL - g.bodyR + NEAR;
}

/** Is a gate of the ring round `c` blind, by the roles' own word. */
function blind(f: BossFixture, solids: readonly Solid[], c: Vec, gate: Gate, bounds: Bounds | null = null): boolean {
  const ring = { x: c.x, y: c.y, r: W.r };
  return runnerGateBlind(groundOf(f, solids, bounds), ring, W.bodyR, W.band, runnerGatePoints(ring)[gate]);
}

/** The gates of the ring round `c` that a solid shuts. */
const shutCount = (f: BossFixture, solids: readonly Solid[], c: Vec, bounds: Bounds | null = null): number => GATES.filter((gate) => shut(f, solids, c, gate, bounds)).length;

/** The gates of the ring round `c` the Runner can leave by: neither shut nor blind. */
const free = (f: BossFixture, solids: readonly Solid[], c: Vec, bounds: Bounds | null = null): Gate[] => GATES.filter((gate) => !shut(f, solids, c, gate, bounds) && !blind(f, solids, c, gate, bounds));

/** The round ends of a solid: a circle's one, a capsule's two. */
function endsOf(s: Solid): { x: number; y: number; r: number }[] {
  const shape = s.shape;
  if (shape.kind !== 'capsule') return [{ x: shape.x, y: shape.y, r: shape.r }];
  return [{ x: shape.x - shape.hx, y: shape.y - shape.hy, r: shape.r }, { x: shape.x + shape.hx, y: shape.y + shape.hy, r: shape.r }];
}

/** The test's own count of the props that make a pocket at a ring's wall (addendum 007, rule 2's two cases). */
function pockets(solids: readonly Solid[], c: Vec): number {
  let count = 0;
  for (const s of solids) {
    if (solidGap(s.shape, c.x, c.y) >= W.r - NEAR) continue;
    if (Math.max(...endsOf(s).map((end) => away(end, c) + end.r)) <= W.r - W.clear + NEAR) continue;
    count += 1;
  }
  return count;
}

/** How many steps the lattice lays across the slide's reach: a number of the test, none of the game. */
const LATTICE_STEPS = 40;
/** The width of a step of the lattice: far under any the game tells apart. */
const STEP = (W.r - W.keep) / LATTICE_STEPS;

/** The places of a lattice over the slide's reach round the knight. */
function lattice(knight: Vec): Vec[] {
  const reach = W.r - W.keep;
  const out: Vec[] = [];
  for (let x = -reach; x <= reach; x += STEP) for (let y = -reach; y <= reach; y += STEP) if (Math.hypot(x, y) <= reach) out.push({ x: knight.x + x, y: knight.y + y });
  return out;
}

/** The lock's gates as they were before form B: no band handed, so no gate is asked whether it is blind (the law's own undo). */
function gatesBefore(f: BossFixture): RingGates {
  const g = ringGates(f.state, W.bodyR);
  delete g.bandL;
  return g;
}

const CLASSES: ['small' | 'medium'][] = [['small'], ['medium']];

describe('form B of O2683: a Runner\'s ring is not locked where neither gate is free, if a spot in the slide\'s reach has a free gate and no pocket more', () => {
  it.each(CLASSES)('the law (ringSpot with the gates), a %s prop behind each gate at the outer edge of the band: before form B the ring locks round the knight with both gates blind; with it the ring slides the shortest way to a spot with a gate that is neither shut nor blind', (cls) => {
    const f = warned();
    const knight = { ...f.state.rider.pos };
    const solids = [behindGate(knight, 'top', 1, cls), behindGate(knight, 'bottom', 2, cls)];
    // The test's own teeth: no pocket and no shut gate round the knight, so the old law has nothing to slide from; both gates blind.
    expect(pockets(solids, knight)).toBe(0);
    expect(shutCount(f, solids, knight)).toBe(0);
    for (const gate of GATES) expect(blind(f, solids, knight, gate), gate).toBe(true);
    expect(free(f, [], knight).length).toBe(GATES.length);
    expect(ringSpot(solids, knight, W.r, W.clear, W.keep, null, gatesBefore(f))).toEqual(knight);
    const spot = ringSpot(solids, knight, W.r, W.clear, W.keep, null, ringGates(f.state, W.bodyR));
    const slid = away(spot, knight);
    expect(slid).toBeGreaterThan(0);
    expect(slid).toBeLessThanOrEqual(W.r - W.keep + NEAR);
    expect(pockets(solids, spot)).toBe(0);
    expect(shutCount(f, solids, spot)).toBe(0);
    expect(free(f, solids, spot).length).toBeGreaterThan(0);
    // The shortest way: no place of the lattice nearer the knight has no pocket, no shut gate and a free gate.
    const nearer = lattice(knight).filter((p) => away(p, knight) < slid - STEP && pockets(solids, p) === 0 && shutCount(f, solids, p) === 0 && free(f, solids, p).length > 0);
    expect(nearer).toEqual([]);
  });

  it.each(GATES)('a prop behind the %s gate alone moves nothing: the other gate is free, the role rides for it, and the ring locks round the knight', (gate) => {
    const f = warned();
    const knight = { ...f.state.rider.pos };
    const solids = [behindGate(knight, gate, 1, 'small')];
    expect(blind(f, solids, knight, gate)).toBe(true);
    expect(free(f, solids, knight)).toEqual(GATES.filter((g) => g !== gate));
    expect(ringSpot(solids, knight, W.r, W.clear, W.keep, null, ringGates(f.state, W.bodyR))).toEqual(knight);
  });

  it.each(GATES)('a wall of the map behind the %s gate and a prop behind the other: the ring slides the shortest way to a spot inside the wall with a free gate', (gate) => {
    const f = warned();
    const knight = { ...f.state.rider.pos };
    const other = GATES.find((g) => g !== gate)!;
    const solids = [behindGate(knight, other, 1, 'small')];
    // The map's wall beyond that gate, where the ring round the knight lies whole inside it with its band and no nearer.
    const bounds: Bounds = { x0: null, x1: null, y0: gate === 'top' ? knight.y - W.r - W.band : null, y1: gate === 'bottom' ? knight.y + W.r + W.band : null };
    const ground: RingGround = { bounds, bandL: W.band, bodyR: f.data.number('rider_body_radius_L') };
    const withWall = (g: RingGates): RingGates => ({ ...g, footing: { ...g.footing, bounds } });
    const inside = (p: Vec): boolean => (gate === 'top' ? p.y >= knight.y - NEAR : p.y <= knight.y + NEAR);
    // The test's own teeth: the wall makes its gate blind and the prop the other; the old law stays round the knight.
    expect([pockets(solids, knight), shutCount(f, solids, knight, bounds)]).toEqual([0, 0]);
    for (const g of GATES) expect(blind(f, solids, knight, g, bounds), g).toBe(true);
    expect(blind(f, [], knight, other, bounds)).toBe(false);
    expect(ringSpot(solids, knight, W.r, W.clear, W.keep, ground, withWall(gatesBefore(f)))).toEqual(knight);
    const spot = ringSpot(solids, knight, W.r, W.clear, W.keep, ground, withWall(ringGates(f.state, W.bodyR)));
    const slid = away(spot, knight);
    expect(slid).toBeGreaterThan(0);
    expect(slid).toBeLessThanOrEqual(W.r - W.keep + NEAR);
    expect(inside(spot)).toBe(true);
    expect(pockets(solids, spot)).toBe(0);
    expect(shutCount(f, solids, spot, bounds)).toBe(0);
    expect(free(f, solids, spot, bounds).length).toBeGreaterThan(0);
    const nearer = lattice(knight).filter((p) => inside(p) && away(p, knight) < slid - STEP && pockets(solids, p) === 0 && shutCount(f, solids, p, bounds) === 0 && free(f, solids, p, bounds).length > 0);
    expect(nearer).toEqual([]);
  });

  it('addendum 007\'s order stands (the lead\'s bb46): a long prop behind each gate, so that every spot in the slide\'s reach with a free gate takes a pocket for it: the ring stays round the knight, as before form B', () => {
    const f = warned();
    const knight = { ...f.state.rider.pos };
    // Each as long as the ring is wide and as deep as a small prop is wide, along the wall's line at the gate,
    // its near side at the outer edge of the band: no slide across reaches its end, and a slide toward one
    // gate that frees the other puts the wall on the prop behind the first.
    const depth = 2 * W.small;
    const solids: Solid[] = GATES.map((gate, k) => ({ id: k + 1, class: 'long', shape: solidCapsule(knight.x, knight.y + wayOf(gate) * (W.r + W.band + W.small), 2 * W.r, depth, 0) }));
    expect(pockets(solids, knight)).toBe(0);
    expect(shutCount(f, solids, knight)).toBe(0);
    expect(free(f, solids, knight)).toEqual([]);
    const places = lattice(knight);
    // The test's own teeth: no place of the lattice has a free gate without a pocket; some have one with a pocket.
    expect(places.filter((p) => pockets(solids, p) === 0 && free(f, solids, p).length > 0)).toEqual([]);
    expect(places.filter((p) => pockets(solids, p) > 0 && free(f, solids, p).length > 0).length).toBeGreaterThan(0);
    expect(ringSpot(solids, knight, W.r, W.clear, W.keep, null, gatesBefore(f))).toEqual(knight);
    expect(ringSpot(solids, knight, W.r, W.clear, W.keep, null, ringGates(f.state, W.bodyR))).toEqual(knight);
  });

  it.each(CLASSES)('in the fight, a %s prop behind each gate: the ring locks at the law\'s spot, the knight and the props stay where they are, and the Runner has a gate to leave by', (cls) => {
    const f = bossFixture({ level: RUNNER.level });
    const knight = { ...f.state.rider.pos };
    const solids = [behindGate(knight, 'top', 1, cls), behindGate(knight, 'bottom', 2, cls)];
    f.state.field.solids = solids;
    const before = JSON.stringify(solids);
    const spot = ringSpot(solids, knight, W.r, W.clear, W.keep, null, ringGates(f.state, W.bodyR));
    expect(away(spot, knight)).toBeGreaterThan(0);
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
    expect(bossBody(f).radius).toBe(W.bodyR);
    expect(free(f, solids, ring).length).toBeGreaterThan(0);
  });

  it.each(OTHERS)('a ring that is no Runner\'s has no gate, %s: the same two props behind the top and the bottom of its own ring move nothing', (_kind, where) => {
    const f = warned(where);
    const knight = { ...f.state.rider.pos };
    const r = f.state.boss!.ring!.r;
    f.state.field.solids = GATES.map((gate, k) => ({ id: k + 1, class: 'small' as const, shape: solidCircle(knight.x, knight.y + wayOf(gate) * (r + W.band + W.small), W.small) }));
    until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
    expect({ x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y }).toEqual(knight);
  });

  it('the data holds a fight of another role than the Runner\'s', () => {
    expect(OTHERS.length).toBeGreaterThan(0);
  });
});

// THE GATES LIE LEFT AND RIGHT WHERE THE LOCK HAS NO TOP AND NO BOTTOM GATE TO LEAVE BY (the lead's bb59 of
// Dec 10, 2026, 10:39 PM MT, a working pick of his on row O2683, ONLY THERE: "where no spot the lock may take
// has a top or a bottom gate to leave by without a pocket more for the knight, the two gates lie left and
// right. Everywhere else LR277 stands to the letter, and the order of bb46 stands"). The place is the one of
// bb46's own clause above: a long prop behind each gate, so that every spot in the slide's reach with a free
// gate takes a pocket for it. WRITTEN RED on f9e5be82: the wall rose there with its gates at the top and the
// bottom, and the one that unbarred was blind.
describe('the lead\'s bb59 (row O2683): where the lock has no top and no bottom gate to leave by, the two gates of a Runner\'s ring lie left and right', () => {
  /** A long prop behind each gate of the ring round `c`, as bb46's clause lays them. */
  const longBehind = (c: Vec): Solid[] => GATES.map((gate, k) => ({ id: k + 1, class: 'long', shape: solidCapsule(c.x, c.y + wayOf(gate) * (W.r + W.band + W.small), 2 * W.r, 2 * W.small, 0) }));

  /** The points of a ring's gates on its wall, off the contract's own list: each at its angle from the ring's middle. */
  const pointsOf = (ring: { x: number; y: number; r: number; gates?: { dir: number; open: boolean }[] }): Vec[] => (ring.gates ?? []).map((g) => ({ x: ring.x + Math.cos(g.dir) * ring.r, y: ring.y + Math.sin(g.dir) * ring.r }));

  /** A Runner's fight locked on `solids` laid round the knight's place; the fixture and where he stands. */
  function locked(lay: (knight: Vec) => Solid[]): { f: BossFixture; knight: Vec; solids: Solid[] } {
    const f = bossFixture({ level: RUNNER.level });
    const knight = { ...f.state.rider.pos };
    const solids = lay(knight);
    f.state.field.solids = solids;
    warn(f, RUNNER.fight);
    until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
    return { f, knight, solids };
  }

  it('a long prop behind each gate: the ring locks round the knight as it did, and from the lock\'s tick its two gates stand at its left and right, the left first, both barred, each one to leave by', () => {
    const { f, knight, solids } = locked(longBehind);
    const ring = f.state.boss!.ring!;
    // The place is the ruling's: no top and no bottom gate to leave by, and the lock's spot is the knight's own.
    expect(free(f, solids, knight)).toEqual([]);
    expect({ x: ring.x, y: ring.y }).toEqual(knight);
    expect(f.state.rider.pos).toEqual(knight);
    expect(ring.gates!.map((g) => g.open)).toEqual([false, false]);
    const points = pointsOf(ring);
    expect(points.length).toBe(GATES.length);
    for (const p of points) expect(Math.abs(p.y - ring.y)).toBeLessThan(NEAR);
    expect(points[0]!.x).toBeLessThan(ring.x);
    expect(points[1]!.x).toBeGreaterThan(ring.x);
    const ground = groundOf(f, solids, null);
    for (const p of points) {
      expect(runnerGateBlind(ground, ring, W.bodyR, W.band, p)).toBe(false);
      expect(runnerGateShut(ground, ring, W.bodyR, p)).toBe(false);
    }
  });

  it('a long prop behind each gate, the Runner\'s time run out: one gate unbars, the one it rides for, at the ring\'s side, neither blind nor shut', () => {
    const { f, solids } = locked(longBehind);
    const fight = f.state.boss!;
    const ring = fight.ring!;
    const out = f.ctx.ticks(f.data.number('runner.escape_s'));
    until(f, () => {
      runnerOwn(fight).lived = out;
      return runnerOwn(fight).phase === 'gate';
    }, 'the ride for the gate');
    const points = pointsOf(ring);
    const open = ring.gates!.map((g, k) => (g.open ? k : -1)).filter((k) => k >= 0);
    expect(open.length).toBe(1);
    const gate = points[open[0]!]!;
    expect(away(gate, runnerOwn(fight).gate!)).toBeLessThan(NEAR);
    expect(Math.abs(gate.y - ring.y)).toBeLessThan(NEAR);
    const ground = groundOf(f, solids, null);
    expect(runnerGateBlind(ground, ring, W.bodyR, W.band, gate)).toBe(false);
    expect(runnerGateShut(ground, ring, W.bodyR, gate)).toBe(false);
  });

  /** The places where a top or a bottom gate can be left by, at the lock's own spot or a slide away. */
  const ELSEWHERE: [string, (knight: Vec) => Solid[]][] = [
    ['no prop', () => []],
    ['a small prop behind the top gate alone', (c) => [behindGate(c, 'top', 1, 'small')]],
    ['a small prop behind the bottom gate alone', (c) => [behindGate(c, 'bottom', 1, 'small')]],
    ['a small prop behind each gate (the ring slides to a free gate, form B)', (c) => [behindGate(c, 'top', 1, 'small'), behindGate(c, 'bottom', 2, 'small')]],
    ['a medium prop behind each gate (the ring slides to a free gate, form B)', (c) => [behindGate(c, 'top', 1, 'medium'), behindGate(c, 'bottom', 2, 'medium')]],
  ];

  it.each(ELSEWHERE)('everywhere else LR277 stands to the letter, %s: the two gates stand at the top and the bottom, as the role says them', (_name, lay) => {
    const { f, solids } = locked(lay);
    const ring = f.state.boss!.ring!;
    expect(free(f, solids, ring).length).toBeGreaterThan(0);
    expect(ring.gates).toEqual(runnerGates());
    const points = pointsOf(ring);
    for (const p of points) expect(Math.abs(p.x - ring.x)).toBeLessThan(NEAR);
    expect(points[0]!.y).toBeLessThan(ring.y);
    expect(points[1]!.y).toBeGreaterThan(ring.y);
  });
});
