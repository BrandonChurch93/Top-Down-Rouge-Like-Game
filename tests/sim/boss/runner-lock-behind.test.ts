// TWO PLACES OF THE LOCK OF A RUNNER'S RING THAT NO FILE OF THE FOLDER HELD (row O3041, the sweep of the
// frame's lines, seed 19; form B of row O2683 and the lead's bb59 of Dec 10, 2026, 10:39 PM MT).
//
// The plan: ENEMIES-bosses.md l.540 "two gates on opposite sides, at the top and the bottom of the ring
// (LR277), drawn as barred gaps in the wall"; l.543 "it rides through the gate and is gone". A gate is BLIND
// where the ground behind it holds no room for the Runner's whole body beyond the ring's band
// (src/sim/boss/runner.ts, runnerGateBlind, asked here and copied nowhere). The law of the lock is the
// frame's (src/sim/boss/index.ts, ringSpot, ringSides, ringGates) and its own tests are
// tests/sim/boss/runner-lock-blind.test.ts; this file adds what the sweep found unheld there:
//
// (1) THE SOLIDS BEHIND A GATE ARE THE ONES HANDED AS `behind` (RingGates.behind: "The solids that can stand
//     behind a gate of a ring in the slide's reach: they lie farther from the knight than those the wall can
//     meet. With none handed the lock asks the solids it was handed"). Every file handed the same solids
//     twice, so the word read the wrong way round (the near list where the far one is handed) stood.
// (2) HOW FAR A RING SLIDES FROM A WALL OF THE MAP BEHIND A GATE: to where the Runner's whole body beyond the
//     band clears the wall, which is its own width. The files that slide a ring from a wall have a round prop
//     behind the other gate, and the shortest way there is aside of the prop; the wall's own line was never
//     the one taken, and the length it is drawn at (the body's radius and the band's width) stood with its
//     sign turned. Here a long prop lies behind the other gate, so no slide aside frees it.
//
// Every width is read by its name; the drawn gap's width is the frame's stand-in (ringGates), typed nowhere.
import { describe, expect, it, vi } from 'vitest';
import { NEAR, bossBody, bossFixture, until, warn } from './helpers';
import type { BossFixture } from './helpers';
import { proseNumber } from '../../../src/data/index';
import { ringGates, ringSides, ringSpot } from '../../../src/sim/boss/index';
import type { RingGates, RingGround } from '../../../src/sim/boss/index';
import { footingOf } from '../../../src/sim/boss/role';
import { runnerGateBlind, runnerGatePoints, runnerLeaves } from '../../../src/sim/boss/runner';
import { solidCapsule, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Solid, Vec } from '../../../src/sim/contract/index';
import { fightOf } from './role-helpers';

/**
 * This file's own limit for a test, in milliseconds: the tests play the boss's fixture to the lock, not the
 * real loop, and look at a lattice of places with the roles' own words at each. No number of the game.
 */
const BEHIND_TEST_MS = 120_000;
vi.setConfig({ testTimeout: BEHIND_TEST_MS });

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

const RUNNER = fightOf('Runner', false);

/** A fixture of the Runner's fight with its warning begun: the knight stands where the fixture put him. */
function warned(): BossFixture {
  const f = bossFixture({ level: RUNNER.level });
  warn(f, RUNNER.fight);
  return f;
}

/** The widths of a Runner's lock, by name; the Runner's body as it stands in its ring in a fight with no prop. */
const W = (() => {
  const f = warned();
  until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
  return {
    r: f.state.boss!.ring!.r, bodyR: bossBody(f).radius, clear: f.data.number('way_out_clear_L'), keep: f.data.number('boss_arena_slide_keep_inside_L'),
    band: proseNumber('boss_arena_band_L'), small: f.data.number('prop_small_radius_L'), knightR: f.data.number('rider_body_radius_L'),
  };
})();

type Gate = 'top' | 'bottom';
const GATES: Gate[] = ['top', 'bottom'];
/** The way from a ring's middle to a gate: the top of the screen is where y is least (runner.ts, runnerGatePoints). */
const wayOf = (gate: Gate): number => (gate === 'top' ? -1 : 1);

/** A small round prop behind a gate of the ring round `c`, on the gate's axis, its near edge at the outer edge of the band. */
function behindGate(c: Vec, gate: Gate, id: number): Solid {
  return { id, class: 'small', shape: solidCircle(c.x, c.y + wayOf(gate) * (W.r + W.band + W.small), W.small) };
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

/** The gates of the ring round `c` the Runner can leave by: neither shut nor blind. */
const free = (f: BossFixture, solids: readonly Solid[], c: Vec, bounds: Bounds | null = null): Gate[] => GATES.filter((gate) => !shut(f, solids, c, gate, bounds) && !blind(f, solids, c, gate, bounds));

/** The test's own word for a prop that makes a pocket at the wall of a ring round `c` (addendum 007, rule 2): the wall meets it and it does not lie whole inside the clear way. */
function pockets(solids: readonly Solid[], c: Vec): number {
  let count = 0;
  for (const s of solids) {
    if (solidGap(s.shape, c.x, c.y) >= W.r - NEAR) continue;
    const shape = s.shape;
    const ends = shape.kind !== 'capsule' ? [{ x: shape.x, y: shape.y, r: shape.r }] : [{ x: shape.x - shape.hx, y: shape.y - shape.hy, r: shape.r }, { x: shape.x + shape.hx, y: shape.y + shape.hy, r: shape.r }];
    if (Math.max(...ends.map((end) => away(end, c) + end.r)) <= W.r - W.clear + NEAR) continue;
    count += 1;
  }
  return count;
}

/** How many steps the lattice lays across the slide's reach: a number of the test, none of the game. */
const LATTICE_STEPS = 40;
/** The width of a step of the lattice. */
const STEP = (W.r - W.keep) / LATTICE_STEPS;

/** The places of a lattice over the slide's reach round the knight. */
function lattice(knight: Vec): Vec[] {
  const reach = W.r - W.keep;
  const out: Vec[] = [];
  for (let x = -reach; x <= reach; x += STEP) for (let y = -reach; y <= reach; y += STEP) if (Math.hypot(x, y) <= reach) out.push({ x: knight.x + x, y: knight.y + y });
  return out;
}

describe('the solids behind a gate of a Runner\'s ring are the ones handed as `behind` (RingGates.behind; form B of O2683, the lead\'s bb59)', () => {
  it('a prop behind each gate handed as `behind` alone, none among the solids the wall can meet: both gates are blind by it, the lock slides the ring to a gate to leave by, and round the knight the gates would lie left and right', () => {
    const f = warned();
    const knight = { ...f.state.rider.pos };
    const far = GATES.map((gate, k) => behindGate(knight, gate, k + 1));
    // The test's own teeth: the two make no pocket and shut no gate, and each gate is blind by them alone.
    expect(pockets(far, knight)).toBe(0);
    for (const gate of GATES) {
      expect(shut(f, far, knight, gate), gate).toBe(false);
      expect(blind(f, far, knight, gate), gate).toBe(true);
      expect(blind(f, [], knight, gate), gate).toBe(false);
    }
    // Handed as the far list, with no near solid at all.
    const gates = ringGates(f.state, W.bodyR, far);
    expect(gates.behind).toEqual(far);
    expect(ringSides([], knight, W.r, gates), 'the gates of a ring locked round the knight').toBe(true);
    const spot = ringSpot([], knight, W.r, W.clear, W.keep, null, gates);
    const slid = away(spot, knight);
    expect(slid).toBeGreaterThan(0);
    expect(slid).toBeLessThanOrEqual(W.r - W.keep + NEAR);
    expect(free(f, far, spot).length).toBeGreaterThan(0);
    expect(ringSides([], spot, W.r, gates), 'the gates of the ring where the lock puts it').toBe(false);
  });

  it('the other way round: the same two props among the solids the wall can meet and an empty list handed as `behind`: no gate is blind by the lock\'s reading, the ring stays round the knight and no gate is turned', () => {
    const f = warned();
    const knight = { ...f.state.rider.pos };
    const near = GATES.map((gate, k) => behindGate(knight, gate, k + 1));
    const gates = ringGates(f.state, W.bodyR, []);
    expect(gates.behind).toEqual([]);
    expect(ringSides(near, knight, W.r, gates)).toBe(false);
    expect(ringSpot(near, knight, W.r, W.clear, W.keep, null, gates)).toEqual(knight);
    // With no far list handed the lock asks the solids it was handed: both gates blind, the gates turned.
    expect(ringSides(near, knight, W.r, ringGates(f.state, W.bodyR))).toBe(true);
  });
});

describe('a wall of the map behind one gate of a Runner\'s ring and a long prop behind the other: the ring slides straight from the wall by the Runner\'s own width (form B of O2683)', () => {
  it.each(GATES)('the wall behind the %s gate: no slide aside frees the other gate, and the ring slides from the wall to the first spot where the Runner\'s whole body beyond the band clears it', (gate) => {
    const f = warned();
    const knight = { ...f.state.rider.pos };
    const other = GATES.find((g) => g !== gate)!;
    const width = 2 * W.bodyR;
    // The long prop: as long as two rings are wide and as deep as a small prop is wide, across the other
    // gate's way, its near side a step of the lattice inside the room the Runner's whole body needs beyond
    // the band: that gate is blind round the knight and stays blind at every spot farther from the wall.
    const depth = 2 * W.small;
    const nearSide = W.r + W.band + width - STEP;
    const solids: Solid[] = [{ id: 1, class: 'long', shape: solidCapsule(knight.x, knight.y + wayOf(other) * (nearSide + W.small), 4 * W.r, depth, 0) }];
    // The map's wall beyond the gate, where the ring round the knight lies whole inside it with its band and no nearer.
    const bounds: Bounds = { x0: null, x1: null, y0: gate === 'top' ? knight.y - W.r - W.band : null, y1: gate === 'bottom' ? knight.y + W.r + W.band : null };
    const ground: RingGround = { bounds, bandL: W.band, bodyR: W.knightR };
    const withWall = (g: RingGates): RingGates => ({ ...g, footing: { ...g.footing, bounds } });
    const inside = (p: Vec): boolean => (gate === 'top' ? p.y >= knight.y - NEAR : p.y <= knight.y + NEAR);
    // The test's own teeth: the slide reaches the Runner's width; round the knight nothing is a pocket or
    // shut and both gates are blind, the one by the wall and the other by the prop.
    expect(W.r - W.keep).toBeGreaterThan(width + STEP);
    expect(STEP).toBeLessThan(W.band);
    expect([pockets(solids, knight), shut(f, solids, knight, gate, bounds), shut(f, solids, knight, other, bounds)]).toEqual([0, false, false]);
    for (const g of GATES) expect(blind(f, solids, knight, g, bounds), g).toBe(true);
    expect(blind(f, solids, knight, gate, null)).toBe(false);
    expect(blind(f, [], knight, other, bounds)).toBe(false);
    const spot = ringSpot(solids, knight, W.r, W.clear, W.keep, ground, withWall(ringGates(f.state, W.bodyR)));
    const slid = away(spot, knight);
    // Straight from the wall, by the Runner's own width: there its whole body beyond the band clears the wall.
    expect(Math.abs(spot.x - knight.x)).toBeLessThan(NEAR);
    expect((spot.y - knight.y) * wayOf(other)).toBeGreaterThan(0);
    expect(Math.abs(slid - width)).toBeLessThan(NEAR);
    expect(inside(spot)).toBe(true);
    expect(pockets(solids, spot)).toBe(0);
    expect(free(f, solids, spot, bounds)).toEqual([gate]);
    // The shortest way: no place of the lattice inside the wall and nearer the knight has no pocket and a free gate.
    const nearer = lattice(knight).filter((p) => inside(p) && away(p, knight) < slid - STEP && pockets(solids, p) === 0 && free(f, solids, p, bounds).length > 0);
    expect(nearer).toEqual([]);
  });
});
