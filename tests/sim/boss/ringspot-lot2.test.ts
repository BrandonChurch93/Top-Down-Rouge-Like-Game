/**
 * A sweep of the bosses' builder's own rules, lot 2: where a ring locks (src/sim/boss/index.ts: pocketProps,
 * ringSpot, shutGates, wallRoom, lockSpot, ringGates). The lead's bb57 of Dec 10, 2026, 10:08 PM MT and his
 * bb63 of Dec 11: one rule line changed at a time in a scratch copy, a test written for each change that
 * stood green.
 *
 * FOUR CHANGES STOOD GREEN under the files of the lock, and each is red under a test of this file:
 *   1. wallRoom: a room too narrow is not set to its middle          (the two walls, across and up)
 *   2. wallRoom: a room too narrow sits at its least wall            (the same two tests)
 *   3. shutGates: the open road keeps the map's walls                (a gate beyond a wall of the map)
 *   4. lockSpot: the props are asked as far as the knight's room alone         (the props a ring by a wall can touch)
 *
 * WHAT THE PLAN AND THE RULINGS SAY:
 *   - ENEMIES-bosses.md l.78: "If that spot would put the ring through a wall or solid edge of the map, it
 *     slides the shortest way to the nearest legal spot"; kit/addenda/007-a-ring-and-the-solids.md, rule 5.
 *   - The PICK of ringSpot (addendum 007 names no map narrower than a ring with its band): between two walls
 *     nearer each other than the ring with its band is wide, the middle is held to the line midway between
 *     them. The plan's two walled maps are wider than every ring (tests/sim/boss/ringspot-walls.test.ts holds
 *     that), so the narrow maps here are the test's own.
 *   - The lead's ruling of Dec 4, 2026, 10:11 PM MT on ENEMIES-bosses.md l.542: a gate is shut where it lies
 *     "beyond a wall of the map, or a solid stands on its place"; work/manager/BUILD-57.md l.10: "A RUNNER'S
 *     RING IS NOT LOCKED WHERE A SOLID MAKES THE RUNNER LEAVE OUTSIDE THE DRAWN GAP OF A GATE".
 *   - Addendum 007, rule 5: where the wall leaves no spot with the knight's room the ring takes a spot that holds the
 *     knight's whole body, so its far wall can lie the radius less his body's beyond the middle.
 *
 * SAID PLAINLY of test 3: the lock hands the same walls to the ring's ground and to the gates' footing, and the
 * ground keeps a ring its band inside every wall, so on the plan's two maps no gate of a locked ring lies
 * beyond a wall. The test hands the wall to the footing alone (ringSpot's own arguments), which is the one
 * way the reading of shutGates is seen from outside. It holds the reading, not a ride.
 *
 * Every width is read by name from the data. The grains and the made maps are the test's.
 */
import { describe, expect, it, vi } from 'vitest';
import { levels, proseNumber } from '../../../src/data/index';
import { ringGates, ringSpot } from '../../../src/sim/boss/index';
import type { RingGround } from '../../../src/sim/boss/index';
import { runnerGatePoints, runnerGateShut } from '../../../src/sim/boss/runner';
import { solidCircle } from '../../../src/sim/contract/index';
import type { Bounds, LevelId, Solid, Vec } from '../../../src/sim/contract/index';
import { boundsOf, mapShape } from '../../../src/sim/field/maps';
import { NEAR, bossFixture, enter, until, warn } from './helpers';
import { fightOf } from './role-helpers';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own). The tests play the boss's fixture, not the real loop. No number of the
 * game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

const DATA = bossFixture().data;
const BAND = proseNumber('boss_arena_band_L');
const BODY = DATA.number('rider_body_radius_L');
const CLEAR = DATA.number('way_out_clear_L');
const KEEP = DATA.number('boss_arena_slide_keep_inside_L');
const PROP_R = DATA.number('prop_medium_radius_L');
/** The radii of the rings this module locks: the standard ring and the Runner's. */
const RING_R = DATA.number('boss_arena_radius_L');
const RUNNER_R = DATA.number('boss_arena_radius_runner_L');
const RADII = [RING_R, RUNNER_R];

/** The grains of the test: the step of a lattice of the knight's places, and the parts a turn is cut in. */
const GRAIN_L = 1 / 2;
const TURN_PARTS = 16;
/** How far a prop of the test crosses a ring's wall: a width of the test, no width of the game. */
const SHAVE_L = 1 / 16;
/** A place of the test's made maps: no place of the game. */
const MADE_AT = 40;

const away = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const prop = (c: Vec, id: number): Solid => ({ id, class: 'medium', shape: solidCircle(c.x, c.y, PROP_R) });
/** Does a medium prop at a place make a pocket at the wall of a ring (addendum 007, rule 2): its circle crosses the wall or lies inside nearer the wall than the way out's width; one that only touches an edge of the count makes none. */
const pocket = (at: Vec, c: Vec, r: number): boolean => away(at, c) - PROP_R < r - NEAR && away(at, c) + PROP_R > r - CLEAR + NEAR;
const round = (c: Vec, r: number, k: number): Vec => ({ x: c.x + Math.cos((k * 2 * Math.PI) / TURN_PARTS) * r, y: c.y + Math.sin((k * 2 * Math.PI) / TURN_PARTS) * r });

/** The numbers from one to another by the grain, both ends in. */
function span(from: number, to: number): number[] {
  const out: number[] = [];
  for (let v = from; v < to; v += GRAIN_L) out.push(v);
  out.push(to);
  return out;
}

describe('between two walls nearer each other than the ring with its band is wide, the ring\'s middle is held to the line midway (the PICK of ringSpot; addendum 007, rule 5)', () => {
  for (const r of RADII) {
    // A map as wide as the ring with no band: narrower than the ring with its band, and wide enough that the
    // midline holds the whole body of a knight who stands anywhere on it.
    const least = MADE_AT;
    const most = MADE_AT + 2 * r;
    const mid = (least + most) / 2;

    it(`a ring of ${r} L between two walls across: the middle lies on the midline, level with the knight, wherever he stands; with no walls handed in it lies round him`, () => {
      const ground: RingGround = { bounds: { x0: least, x1: most, y0: null, y1: null }, bandL: BAND, bodyR: BODY };
      expect(most - least).toBeLessThan(2 * (r + BAND));
      let off = 0;
      for (const x of span(least + BODY, most - BODY)) {
        const knight = { x, y: MADE_AT };
        // THE RED CONTROL: no walls, and the ring locks round him.
        expect(ringSpot([], knight, r, CLEAR, KEEP)).toEqual(knight);
        const spot = ringSpot([], knight, r, CLEAR, KEEP, ground);
        expect(spot.x).toBeCloseTo(mid);
        expect(spot.y).toBe(knight.y);
        // Kept always: his whole body is inside the ring's wall.
        expect(away(spot, knight)).toBeLessThanOrEqual(r - BODY + NEAR);
        if (away(knight, { x: mid, y: knight.y }) > NEAR) off += 1;
      }
      // Not held of the midline's own places alone: the knight stood off it.
      expect(off).toBeGreaterThan(0);
    });

    it(`a ring of ${r} L between two walls up: the middle lies on the midline, in line with the knight; between walls just wide enough the same; between wider walls it follows him off the midline`, () => {
      const narrow: RingGround = { bounds: { x0: null, x1: null, y0: least, y1: most }, bandL: BAND, bodyR: BODY };
      for (const y of span(least + BODY, most - BODY)) {
        const knight = { x: MADE_AT, y };
        const spot = ringSpot([], knight, r, CLEAR, KEEP, narrow);
        expect(spot.x).toBe(knight.x);
        expect(spot.y).toBeCloseTo(mid);
      }
      // Just wide enough: the one line where the ring keeps its band from both walls is the midline.
      const just: RingGround = { bounds: { x0: null, x1: null, y0: mid - (r + BAND), y1: mid + (r + BAND) }, bandL: BAND, bodyR: BODY };
      expect(ringSpot([], { x: MADE_AT, y: mid + GRAIN_L }, r, CLEAR, KEEP, just).y).toBeCloseTo(mid);
      // Wider by a grain each side: a knight a grain off the midline keeps the ring round him.
      const wider: RingGround = { bounds: { x0: null, x1: null, y0: mid - (r + BAND) - GRAIN_L, y1: mid + (r + BAND) + GRAIN_L }, bandL: BAND, bodyR: BODY };
      expect(ringSpot([], { x: MADE_AT, y: mid + GRAIN_L }, r, CLEAR, KEEP, wider)).toEqual({ x: MADE_AT, y: mid + GRAIN_L });
    });
  }
});

describe('a gate of a Runner\'s ring that lies beyond a wall of the map is shut to the lock (the lead\'s ruling of Dec 4, 2026, 10:11 PM MT on l.542; BUILD-57, point 1 (c))', () => {
  it('with a free spot in the slide\'s reach where both gates are open, the ring is not locked round the knight with its top gate beyond the wall; with no wall on the footing it is', () => {
    const where = fightOf('Runner', false);
    const f = bossFixture({ level: where.level });
    const bodyR = enter(f, where.fight).radius;
    const r = RUNNER_R;
    const knight = { x: MADE_AT, y: MADE_AT };
    // The wall of the made map: across the top gate's own place, a grain inside the ring's wall beyond the Runner's body.
    const wall = knight.y - r + 2 * bodyR + GRAIN_L;
    const walled: Bounds = { x0: null, x1: null, y0: wall, y1: null };
    const ringAt = (c: Vec): { x: number; y: number; r: number } => ({ x: c.x, y: c.y, r });

    let moved = 0;
    for (let k = 0; k < TURN_PARTS; k++) {
      // A prop outside the ring round the knight, clear of its wall: no pocket there, and edges for the search.
      const at = round(knight, r + PROP_R + (r - KEEP) / 2, k);
      const solids = [prop(at, k + 1)];
      expect(pocket(at, knight, r)).toBe(false);

      // THE RED CONTROL: the same prop and the same gates on a footing with no wall: the ring locks round him.
      delete f.state.field.bounds;
      const open = ringGates(f.state, bodyR);
      expect(open.footing.bounds).toBeNull();
      expect(ringSpot(solids, knight, r, CLEAR, KEEP, null, open)).toEqual(knight);

      f.state.field.bounds = walled;
      const gates = ringGates(f.state, bodyR);
      expect(gates.footing.bounds).toEqual(walled);
      const footing = { ...gates.footing, solids };
      const gatesOf = runnerGatePoints(ringAt(knight));
      // Round the knight the top gate lies beyond the wall, by the roles' own word; the bottom one does not.
      expect(runnerGateShut(footing, ringAt(knight), bodyR, gatesOf.top)).toBe(true);
      expect(runnerGateShut(footing, ringAt(knight), bodyR, gatesOf.bottom)).toBe(false);

      const spot = ringSpot(solids, knight, r, CLEAR, KEEP, null, gates);
      const there = runnerGatePoints(ringAt(spot));
      const shut = [there.top, there.bottom].filter((gate) => runnerGateShut(footing, ringAt(spot), bodyR, gate)).length;
      // The knight is never moved out of his room, whatever the gates.
      expect(away(spot, knight)).toBeLessThanOrEqual(r - KEEP + NEAR);
      if (shut === 0) {
        // A free spot was in reach: the ring slid to it, away from the wall, and no prop makes a pocket there.
        expect(away(spot, knight)).toBeGreaterThan(0);
        expect(spot.y).toBeGreaterThan(knight.y);
        expect(pocket(at, spot, r)).toBe(false);
        moved += 1;
      }
    }
    // The clause is not held of nothing: for some prop the search found the free spot.
    expect(moved).toBeGreaterThan(0);
  });
});

/** A walled map of the data: the first level of each walled shape that holds a fight of a boss that is no lord. */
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

describe('by a wall of the map the lock asks the field for every prop its ring can touch (addendum 007, rule 5: the ring may lie the radius less the knight\'s body from him)', () => {
  it('the data holds a walled map with a fight that is no lord\'s, and the knight\'s body is narrower than his room inside a slid ring (boss_arena_slide_keep_inside_L)', () => {
    expect(WALLED.length).toBeGreaterThan(0);
    expect(BODY).toBeLessThan(KEEP);
  });

  for (const w of WALLED) {
    it(`${w.shape} (${w.level}): a prop at the far wall of a ring that gave up the knight's ${KEEP} L at the map's wall is asked for and moves the lock; a field that gives the props only as far as the ${KEEP} L would reach leaves the ring on it`, () => {
      const ground: RingGround = { bounds: w.bounds, bandL: BAND, bodyR: BODY };
      const wall = w.bounds.y1!;
      let seen = 0;
      // The knight where the wall leaves no spot with the knight's room and one that holds his whole body.
      for (const d of span(BAND + BODY + GRAIN_L, BAND + KEEP - GRAIN_L)) {
        const knight = { x: 0, y: wall - d };
        const f = bossFixture({ level: w.level });
        f.state.field.bounds = { ...w.bounds };
        f.state.rider.pos = { ...knight };
        f.state.rider.prev = { ...knight };
        let solids: Solid[] = [];
        const asked: number[] = [];
        // The field's word (src/sim/contract/modules.ts, solidsNear): every solid whose shape comes within `reach` of `pos`.
        f.ctx.modules.field.solidsNear = (_state, _ctx, pos, reach) => {
          asked.push(reach);
          return solids.filter((s) => away(s.shape, pos) - PROP_R <= reach);
        };
        warn(f, w.fight);
        const r = f.state.boss!.ring!.r;
        const plain = ringSpot([], knight, r, CLEAR, KEEP, ground);
        expect(away(plain, knight)).toBeGreaterThan(r - KEEP);

        // A prop on the far wall of that ring, farther from the knight than a reach of his room asks, that moves the lock.
        let at: Vec | null = null;
        for (let k = 0; k < TURN_PARTS && at === null; k++) {
          // Its circle crosses the ring's wall from outside by the test's shave: a short slide clears it.
          const c = round(plain, r + PROP_R - SHAVE_L, k);
          if (away(c, knight) - PROP_R <= 2 * r - KEEP) continue;
          expect(pocket(c, plain, r)).toBe(true);
          if (away(ringSpot([prop(c, 1)], knight, r, CLEAR, KEEP, ground), plain) > NEAR) at = c;
        }
        if (at === null) continue;
        seen += 1;
        solids = [prop(at, 1)];
        // THE RED CONTROL: the props as far as the knight's room alone would reach hold no such prop.
        expect(solids.filter((s) => away(s.shape, knight) - PROP_R <= 2 * r - KEEP)).toEqual([]);

        until(f, () => f.state.boss!.stage === 'fight', 'the fight starts');
        const ring = f.state.boss!.ring!;
        expect(f.state.rider.pos).toEqual(knight);
        for (const reach of asked) expect(reach).toBeGreaterThanOrEqual(away(at, knight) - PROP_R);
        expect({ x: ring.x, y: ring.y }).toEqual(ringSpot(solids, knight, r, CLEAR, KEEP, ground));
        expect(away(ring, plain)).toBeGreaterThan(NEAR);
      }
      expect(seen).toBeGreaterThan(0);
    });
  }
});
