/**
 * Where a ring locks on a walled map (ENEMIES-bosses.md l.78 "If that spot would put the ring through a wall
 * or solid edge of the map, it slides the shortest way to the nearest legal spot"; the manager's addendum 007,
 * kit/addenda/007-a-ring-and-the-solids.md, rule 5, "The walled fields", and its order of what yields).
 *
 * THE FINDING THIS CURES (the stores' agent, Dec 3, 2026, on LA8.9): ringSpot read no wall of the map, and
 * from most places of the Walled Courtyard the ring's circle crossed a wall. The red control below is that
 * reading: the same places with no walls handed in.
 *
 * The walls are the field's own (src/sim/field/maps.ts, boundsOf: what it writes to state.field.bounds), on
 * the levels of the data whose map shape the plan walls. Every width is read by name from the data. The
 * grains are the test's.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels, proseNumber } from '../../../src/data/index';
import { ringSpot } from '../../../src/sim/boss/index';
import type { RingGround } from '../../../src/sim/boss/index';
import { solidCircle } from '../../../src/sim/contract/index';
import type { Bounds, LevelId, Solid, Vec } from '../../../src/sim/contract/index';
import { boundsOf, mapShape } from '../../../src/sim/field/maps';
import { NEAR, bossFixture, events, until, warn } from './helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const DATA = bossFixture().data;
const BAND = proseNumber('boss_arena_band_L');
const BODY = DATA.number('rider_body_radius_L');
const CLEAR = DATA.number('way_out_clear_L');
const KEEP = DATA.number('boss_arena_slide_keep_inside_L');
/** The radii of the rings this module locks: the standard ring and the Runner's. */
const RADII = [DATA.number('boss_arena_radius_L'), DATA.number('boss_arena_radius_runner_L')];

/** The grain the knight's places are laid by, and the grain of the lattice a spot is held against. */
const GRAIN_L = 1 / 2;
const FINE_L = 1 / 8;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** A walled map of the data: the first level of each walled shape that holds a fight of a middle boss. */
interface Walled { shape: string; level: LevelId; fight: number; bounds: Bounds }
const WALLED: Walled[] = (() => {
  const out: Walled[] = [];
  for (const land of levels) for (const lv of land.levels) {
    const level: LevelId = `LA${land.number}.${lv.level}`;
    const fight = lv.fights.findIndex((x) => x.lord !== true && (x.role !== undefined || x.giantOf !== undefined));
    if (fight < 0) continue;
    const f = bossFixture({ level });
    const bounds = boundsOf(f.state, f.ctx);
    const shape = mapShape(f.state);
    if (bounds === null || out.some((w) => w.shape === shape)) continue;
    out.push({ shape, level, fight, bounds });
  }
  return out;
})();

const groundOf = (w: Walled): RingGround => ({ bounds: w.bounds, bandL: BAND, bodyR: BODY });

/** How far a place lies outside the ground where a ring's middle keeps `margin` from every wall: nothing inside it. */
function outside(b: Bounds, margin: number, p: Vec): number {
  const over = (lo: number | null, hi: number | null, v: number): number => Math.max(lo === null ? 0 : lo + margin - v, hi === null ? 0 : v - (hi - margin), 0);
  return Math.hypot(over(b.x0, b.x1, p.x), over(b.y0, b.y1, p.y));
}

/** The knight's places on a walled map: a lattice over the ground his body may stand on, the open way cut at a ring's width. */
function places(w: Walled, r: number): Vec[] {
  const span = (lo: number | null, hi: number | null): number[] => {
    const from = lo === null ? -(r + BAND) : lo + BODY;
    const to = hi === null ? r + BAND : hi - BODY;
    const out: number[] = [];
    for (let v = from; v < to; v += GRAIN_L) out.push(v);
    out.push(to);
    return out;
  };
  const out: Vec[] = [];
  for (const x of span(w.bounds.x0, w.bounds.x1)) for (const y of span(w.bounds.y0, w.bounds.y1)) out.push({ x, y });
  return out;
}

/**
 * A medium prop at a place, and how many of such props make a pocket at the wall of a ring (addendum 007,
 * rule 2), by the prop's own circle. `slack` moves the two edges of the count: under nothing it counts a prop
 * that only touches an edge as none (for the spot the rule took, which lies on such an edge), over nothing it
 * counts it as one (for a spot of the lattice, so a spot the lattice calls free is free).
 */
const PROP_R = DATA.number('prop_medium_radius_L');
const prop = (c: Vec, id: number): Solid => ({ id, class: 'medium', shape: solidCircle(c.x, c.y, PROP_R) });
function pockets(props: readonly Vec[], c: Vec, r: number, slack: number): number {
  return props.filter((p) => away(p, c) - PROP_R < r + slack && away(p, c) + PROP_R > r - CLEAR - slack).length;
}

describe('the walled maps of the data (BALANCE-feel.md l.304, l.306) and the rings they hold', () => {
  it('the data holds a Walled Courtyard and a Bridge with a middle boss, and each is wider than every ring with its band', () => {
    expect(WALLED.map((w) => w.shape).sort()).toEqual(['Bridge', 'Walled Courtyard']);
    for (const w of WALLED) for (const r of RADII) {
      if (w.bounds.x0 !== null && w.bounds.x1 !== null) expect(w.bounds.x1 - w.bounds.x0).toBeGreaterThanOrEqual(2 * (r + BAND));
      if (w.bounds.y0 !== null && w.bounds.y1 !== null) expect(w.bounds.y1 - w.bounds.y0).toBeGreaterThanOrEqual(2 * (r + BAND));
    }
  });
});

describe('where a ring locks on a walled map with no prop at its wall (addendum 007, rule 5)', () => {
  for (const w of WALLED) for (const r of RADII) {
    it(`${w.shape} (${w.level}), a ring of ${r} L: the knight is never left outside; the ring lies whole inside the walls wherever a spot there holds him; the 2 L holds wherever a spot inside the walls gives it; the slide is the shortest`, () => {
      const ground = groundOf(w);
      let crossedBefore = 0;
      let whole = 0;
      let slid = 0;
      let gaveTwo = 0;
      let gaveWall = 0;
      const all = places(w, r);
      for (const knight of all) {
        // THE RED CONTROL: with no walls handed in the ring locks round the knight, through the wall.
        const before = ringSpot([], knight, r, CLEAR, KEEP);
        expect(before).toEqual(knight);
        if (outside(w.bounds, r + BAND, before) > NEAR) crossedBefore += 1;

        const spot = ringSpot([], knight, r, CLEAR, KEEP, ground);
        const moved = away(spot, knight);
        // How far the knight stands from the nearest spot where the ring lies whole inside the walls.
        const gap = outside(w.bounds, r + BAND, knight);
        // Kept always: his whole body is inside the ring's wall.
        expect(moved).toBeLessThanOrEqual(r - BODY + NEAR);
        if (gap <= r - KEEP + NEAR) {
          // A spot inside the walls gives the 2 L: the ring is whole inside, the 2 L holds, the way is the shortest.
          expect(outside(w.bounds, r + BAND, spot)).toBeLessThan(NEAR);
          expect(moved).toBeLessThanOrEqual(r - KEEP + NEAR);
          expect(Math.abs(moved - gap)).toBeLessThan(NEAR);
          if (gap > NEAR) slid += 1;
          else whole += 1;
        } else if (gap <= r - BODY + NEAR) {
          // The wall leaves no spot with the 2 L: the ring is still whole inside, at the nearest spot that holds him.
          expect(outside(w.bounds, r + BAND, spot)).toBeLessThan(NEAR);
          expect(Math.abs(moved - gap)).toBeLessThan(NEAR);
          gaveTwo += 1;
        } else {
          // No spot inside the walls holds his whole body: the ring gives way at the wall by the least that holds him.
          expect(Math.abs(moved - (r - BODY))).toBeLessThan(NEAR);
          expect(Math.abs(outside(w.bounds, r + BAND, spot) - (gap - (r - BODY)))).toBeLessThan(NEAR);
          gaveWall += 1;
        }
      }
      // Each case of the rule's order is met on the lattice, and the finding is in the control.
      expect(crossedBefore).toBeGreaterThan(0);
      expect(crossedBefore).toBe(slid + gaveTwo + gaveWall);
      expect(whole).toBeGreaterThan(0);
      expect(slid).toBeGreaterThan(0);
      expect(gaveTwo).toBeGreaterThan(0);
      expect(gaveWall).toBeGreaterThan(0);
      console.log(`READING ring's spot at a map wall, ${w.shape} (${w.level}), ring ${r} L, ${all.length} places of the knight a ${GRAIN_L} L apart: with no walls read the ring crossed a wall at its band's outer edge from ${crossedBefore}; with the walls read: locks round him ${whole}, slides inside the walls with the 2 L kept ${slid}, inside the walls with the 2 L given up ${gaveTwo}, over a wall by the least that holds his whole body ${gaveWall}`);
    });
  }

  it('the manager\'s arithmetic of rule 5: the 2 L gives way where the knight\'s centre is nearer a wall than the band and the 2 L; the wall gives way where his edge is nearer than the band', () => {
    const w = WALLED.find((x) => x.bounds.x1 !== null && x.bounds.y1 !== null)!;
    const r = RADII[0]!;
    const ground = groundOf(w);
    const wall = w.bounds.x1!;
    const from = (d: number): Vec => ({ x: wall - d, y: 0 });
    // Just outside the band and the 2 L from the wall: both hold.
    let spot = ringSpot([], from(BAND + KEEP + NEAR), r, CLEAR, KEEP, ground);
    expect(away(spot, from(BAND + KEEP + NEAR))).toBeLessThanOrEqual(r - KEEP);
    expect(wall - spot.x).toBeGreaterThanOrEqual(r + BAND - NEAR);
    // Just inside it: the ring stays inside the walls and the 2 L yields.
    spot = ringSpot([], from(BAND + KEEP - 2 * NEAR), r, CLEAR, KEEP, ground);
    expect(away(spot, from(BAND + KEEP - 2 * NEAR))).toBeGreaterThan(r - KEEP);
    expect(wall - spot.x).toBeGreaterThanOrEqual(r + BAND - NEAR);
    // His edge nearer the wall than the band: the ring reaches over the wall, by what holds his body and no more.
    spot = ringSpot([], from(BAND + BODY - 2 * NEAR), r, CLEAR, KEEP, ground);
    expect(wall - spot.x).toBeLessThan(r + BAND);
    expect(wall - spot.x).toBeGreaterThan(r + BAND - 3 * NEAR);
    expect(Math.abs(away(spot, from(BAND + BODY - 2 * NEAR)) - (r - BODY))).toBeLessThan(NEAR);
  });
});

describe('a prop at the wall of a ring on a walled map (addendum 007, rules 2, 4 and 5)', () => {
  /**
   * One lock held against the test's own search: over a fine lattice of the spots inside the walls and in
   * `reach` of the knight, none holds fewer props that make a pocket than the spot the rule took, and none
   * with as few is nearer him. Returns the pockets at the spot.
   */
  function holds(w: Walled, knight: Vec, ats: readonly Vec[], r: number, reach: number): number {
    const spot = ringSpot(ats.map((p, i) => prop(p, i + 1)), knight, r, CLEAR, KEEP, groundOf(w));
    expect(outside(w.bounds, r + BAND, spot)).toBeLessThan(NEAR);
    expect(away(spot, knight)).toBeLessThanOrEqual(reach + NEAR);
    const count = pockets(ats, spot, r, -NEAR);
    let seen = 0;
    for (let x = knight.x - reach; x <= knight.x + reach; x += FINE_L) for (let y = knight.y - reach; y <= knight.y + reach; y += FINE_L) {
      const p = { x, y };
      if (away(p, knight) > reach || outside(w.bounds, r + BAND, p) > 0) continue;
      seen += 1;
      const there = pockets(ats, p, r, NEAR);
      expect(there).toBeGreaterThanOrEqual(count);
      if (there === count) expect(away(p, knight)).toBeGreaterThanOrEqual(away(spot, knight) - NEAR);
    }
    expect(seen).toBeGreaterThan(0);
    return count;
  }
  const square = (): Walled => WALLED.find((x) => x.bounds.x1 !== null && x.bounds.y1 !== null)!;
  /** The knight a distance inside one wall of a map, at the middle of that wall: the wall along x where the map has one, else along y. */
  const inside = (w: Walled, d: number): Vec => (w.bounds.x1 !== null ? { x: w.bounds.x1 - d, y: 0 } : { x: 0, y: w.bounds.y1! - d });
  const round = (c: Vec, r: number, k: number): Vec => ({ x: c.x + Math.cos((k * Math.PI) / 4) * r, y: c.y + Math.sin((k * Math.PI) / 4) * r });

  it('where a spot inside the walls gives the 2 L, rules 2 and 4 pick among those spots: the nearest free of pockets, else the fewest; no spot of a lattice inside the walls with the 2 L does better', () => {
    const r = RADII[0]!;
    let free = 0;
    let none = 0;
    for (const w of WALLED) for (const d of [BAND + KEEP + GRAIN_L, r, r + BAND + GRAIN_L]) for (let k = 0; k < 8; k++) {
      const knight = inside(w, d);
      const plain = ringSpot([], knight, r, CLEAR, KEEP, groundOf(w));
      expect(away(plain, knight)).toBeLessThanOrEqual(r - KEEP + NEAR);
      // A prop on the wall of the ring as it would lock with no prop: a pocket there.
      const at = round(plain, r, k);
      expect(pockets([at], plain, r, -NEAR)).toBe([at].length);
      if (holds(w, knight, [at], r, r - KEEP) === 0) free += 1;
      else none += 1;
    }
    // Both ends of rule 4 are met: locks that find a free spot inside the walls, and locks the wall leaves none.
    expect(free).toBeGreaterThan(0);
    expect(none).toBeGreaterThan(0);
  });

  it('where the wall leaves no spot with the 2 L, the ring takes the nearest spot inside the walls that holds his whole body where no prop makes a pocket, else the fewest', () => {
    const r = RADII[0]!;
    let free = 0;
    let none = 0;
    for (const w of WALLED) for (const d of [BODY + BAND + GRAIN_L, (BAND + KEEP) / 2, BAND + KEEP - GRAIN_L]) for (let k = 0; k < 8; k++) {
      const knight = inside(w, d);
      const plain = ringSpot([], knight, r, CLEAR, KEEP, groundOf(w));
      expect(away(plain, knight)).toBeGreaterThan(r - KEEP);
      const at = round(plain, r, k);
      expect(pockets([at], plain, r, -NEAR)).toBe([at].length);
      if (holds(w, knight, [at], r, r - BODY) === 0) free += 1;
      else none += 1;
    }
    expect(free).toBeGreaterThan(0);
    expect(none).toBeGreaterThan(0);
  });

  it('a row of props across the ground: every ring in reach crosses one, and the ring takes a spot with the fewest', () => {
    const w = square();
    const r = RADII[0]!;
    const knight = { x: w.bounds.x1! - (BAND + KEEP) / 2, y: 0 };
    const ats: Vec[] = [];
    for (let x = knight.x - 2 * r - PROP_R; x < knight.x; x += 2 * PROP_R) ats.push({ x, y: knight.y });
    expect(holds(w, knight, ats, r, r - BODY)).toBeGreaterThan(0);
  });
});

describe('in the fight: the warning\'s ring and the locked ring read the walls the field wrote (state.field.bounds)', () => {
  for (const w of WALLED) {
    it(`${w.shape} (${w.level}): with the knight by a wall the ring is shown and locks whole inside the walls; with no bounds in the state it locks round him through the wall`, () => {
      const wall = w.bounds.y1!;
      for (const read of [true, false]) {
        const f = bossFixture({ level: w.level });
        if (read) f.state.field.bounds = { ...w.bounds };
        else expect(f.state.field.bounds).toBeUndefined();
        // A place where a spot inside the walls gives the 2 L, and the ring round him would cross the wall.
        const knight = { x: 0, y: wall - (BAND + KEEP) - GRAIN_L };
        f.state.rider.pos = { ...knight };
        f.state.rider.prev = { ...knight };
        warn(f, w.fight);
        const r = f.state.boss!.ring!.r;
        const shown = { x: f.state.boss!.ring!.x, y: f.state.boss!.ring!.y };
        until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
        const ring = f.state.boss!.ring!;
        expect(ring.locked).toBe(true);
        expect(events(f, 'ringLocked')).toHaveLength([ring].length);
        expect(f.state.rider.pos).toEqual(knight);
        expect({ x: ring.x, y: ring.y }).toEqual(shown);
        if (read) {
          expect(outside(w.bounds, r + BAND, ring)).toBeLessThan(NEAR);
          expect(away(ring, knight)).toBeLessThanOrEqual(r - KEEP + NEAR);
          expect(away(ring, knight)).toBeGreaterThan(0);
        } else {
          expect({ x: ring.x, y: ring.y }).toEqual(knight);
          expect(outside(w.bounds, r + BAND, ring)).toBeGreaterThan(NEAR);
        }
      }
    });
  }
});
