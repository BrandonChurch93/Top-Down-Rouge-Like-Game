// The solids a lord's ring clears (kit/addenda/009-a-lords-ring.md, rule 2: "At the tick of the lock, every
// solid prop of which any part lies inside the outer edge of the locked ring stops blocking every body, and
// it does not block again in that level"; rule 4: "A prop that stands whole outside the outer edge stays as
// it is"; the lead's second mail of Dec 3, 2026: the field keeps the clearing, the list carries clearedAt,
// solidsNear leaves the cleared out). Every expected number is read from the data or computed from it.
import { describe, expect, it, vi } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId, solidGap, solidsOf, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Fixture, Solid, State } from '../../../src/sim/contract/index';
import { PICKUP, field } from '../../../src/sim/field/index';
import { cellSide, freePlace, solidsNear } from '../../../src/sim/field/solids';
import { rider } from '../../../src/sim/rider/index';
import { BED_SEEDS } from '../integration/bed';
import { fieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const BODY = settingNumber('rider_body_radius_L');
const FULL = settingNumber('knight_ride_speed_L_s');
const ACCEL = ticksOf(settingNumber('rider_accel_s'));
const DT = stepSeconds();
/** A ring's radius of the plan, for a circle of a ring's size: the widest the data names. */
const RING = settingNumber('boss_arena_radius_runner_L');
/** The level of a land where a lord's ring locks: the last of its levels (BALANCE-feel.md l.303). */
const LAST = Math.max(...levels[0]!.levels.map((l) => l.level));
const fixture = (seed: number = BED_SEEDS[0]): Fixture => fieldFixture({ level: levelId({ land: 1, level: LAST }) }, {}, seed);
const SIDE = cellSide(fixture().ctx);
const SMALL = Number.EPSILON * SIDE * SIDE * SIDE * SIDE;

/** Every solid about a place, far past the circle, as the field gives them now. */
function about(f: Fixture, x: number, y: number): Solid[] {
  return solidsNear(f.state, f.ctx, { x, y }, RING + SIDE + SIDE);
}
/** A place with a solid inside the circle, one across its edge and one whole outside, among the cells about the start. */
function place(f: Fixture): { x: number; y: number } {
  for (let j = -LAST; j <= LAST; j++) {
    for (let i = -LAST; i <= LAST; i++) {
      const x = i * SIDE / (1 + 1);
      const y = j * SIDE / (1 + 1);
      const gaps = about(f, x, y).map((s) => solidGap(s.shape, x, y, 0));
      const reach = (k: number): number => (about(f, x, y)[k]!.shape.r + about(f, x, y)[k]!.shape.r);
      if (gaps.some((g) => g < RING / (1 + 1)) && gaps.some((g, k) => g < RING && g + reach(k) > RING) && gaps.some((g) => g > RING)) return { x, y };
    }
  }
  throw new Error('no place of the test has a solid inside the circle, one across its edge and one outside');
}
function ride(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    f.state.clock.wave += 1;
    rider.move(f.state, f.ctx);
    field.collect(f.state, f.ctx);
    field.cleanUp(f.state, f.ctx);
  }
}
function stand(f: Fixture, x: number, y: number): void {
  f.state.rider.pos = { x, y };
  f.state.rider.prev = { x, y };
}
/**
 * The list bare, as the field keeps it and the picture reads it (state.field.solids). The contract's solidsOf
 * is what blocks: from Contract 3 it leaves a cleared entry out, so it cannot show the mark the list keeps.
 */
const listed = (state: State): readonly Solid[] => (state.field.solids ?? []) as Solid[];
const marked = (state: State): Solid[] => listed(state).filter((s) => s.clearedAt !== undefined);

describe('addendum 009: the solids inside a lord\'s ring stop blocking for the rest of the level', () => {
  it('every solid any part of which lies inside the circle is cleared, in id order, with the tick; one whole outside stays', () => {
    for (const seed of BED_SEEDS) {
      const f = fixture(seed);
      const at = place(f);
      f.state.clock.tick += LAST;
      const before = about(f, at.x, at.y);
      const inside = before.filter((s) => solidGap(s.shape, at.x, at.y, 0) < RING);
      const outside = before.filter((s) => !(solidGap(s.shape, at.x, at.y, 0) < RING));
      expect(inside.length).toBeGreaterThan(1);
      expect(outside.length).toBeGreaterThan(0);
      const got = field.clearSolids(f.state, f.ctx, at.x, at.y, RING);
      expect(got).toEqual(inside.map((s) => ({ ...s, clearedAt: f.state.clock.tick })));
      expect(got.map((s) => s.id)).toEqual([...got.map((s) => s.id)].sort((a, b) => a - b));
      // What blocks now: every solid that was outside, and none that was inside.
      expect(about(f, at.x, at.y)).toEqual(outside);
    }
  });

  it('a solid that only touches the circle from outside has no part inside and stays; a hair more and it goes', () => {
    const f = fixture();
    const at = place(f);
    const far = about(f, at.x, at.y).map((s) => solidGap(s.shape, at.x, at.y, 0)).sort((a, b) => a - b)[0]!;
    expect(field.clearSolids(f.state, f.ctx, at.x, at.y, far)).toEqual([]);
    expect(field.clearSolids(f.state, f.ctx, at.x, at.y, far + SMALL).length).toBe(1);
  });

  it('the list keeps a cleared solid with clearedAt, from the tick of the clearing, on every tick after and when the view comes back to it', () => {
    const f = fixture();
    const at = place(f);
    stand(f, at.x, at.y);
    // The camera comes up with him: until the list holds every solid of the circle.
    const inside = about(f, at.x, at.y).filter((s) => solidGap(s.shape, at.x, at.y, 0) < RING);
    for (let i = 0; !inside.every((s) => listed(f.state).some((x) => x.id === s.id)); i++) {
      ride(f);
      expect(i).toBeLessThan(ticksOf((SIDE * LAST) / FULL));
    }
    const lockTick = f.state.clock.tick;
    const got = field.clearSolids(f.state, f.ctx, at.x, at.y, RING);
    const inView = got.filter((s) => listed(f.state).some((x) => x.id === s.id));
    expect(inView.length).toBeGreaterThan(0);
    expect(marked(f.state)).toEqual(inView);
    // Every other entry of the list is as it was: no mark.
    for (const s of listed(f.state)) expect(s.clearedAt).toBe(got.some((x) => x.id === s.id) ? lockTick : undefined);
    // What blocks (solidsOf) holds every entry that carries no mark, in the list's order, and none besides
    // but a cleared one where the contract still gives it.
    expect((solidsOf(f.state) as Solid[]).filter((s) => s.clearedAt === undefined)).toEqual(listed(f.state).filter((s) => s.clearedAt === undefined));
    for (const s of solidsOf(f.state)) expect(listed(f.state)).toContain(s);
    // He rides away until none of them is in the list, and back.
    rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: 0, tick: f.state.run.gateTick });
    let away = 0;
    while (marked(f.state).length > 0) {
      ride(f);
      for (const s of marked(f.state)) expect(s.clearedAt).toBe(lockTick);
      away += 1;
      expect(away).toBeLessThan(ticksOf((RING + f.state.view.w + SIDE * LAST) / FULL));
    }
    rider.steer(f.state, f.ctx, { type: 'steer', x: -STEER_GRID, y: 0, tick: f.state.run.gateTick });
    ride(f, away + ACCEL + ACCEL);
    expect(marked(f.state).length).toBeGreaterThan(0);
    for (const s of marked(f.state)) expect(got).toContainEqual(s);
    // And still none of them blocks.
    for (const s of about(f, at.x, at.y)) expect(got.some((x) => x.id === s.id)).toBe(false);
  });

  it('a second clearing gives only what it newly clears, and the first tick stands', () => {
    const f = fixture();
    const at = place(f);
    stand(f, at.x, at.y);
    // Row O4332: with the view at the start the list held no solid of the first clearing, and the last line
    // of this case then held each against itself. The camera comes up with him, as in the case above: until
    // the list holds every solid of the circle, and so every solid of the first clearing.
    const inside = about(f, at.x, at.y).filter((s) => solidGap(s.shape, at.x, at.y, 0) < RING);
    for (let i = 0; !inside.every((s) => listed(f.state).some((x) => x.id === s.id)); i++) {
      ride(f);
      expect(i).toBeLessThan(ticksOf((SIDE * LAST) / FULL));
    }
    const first = field.clearSolids(f.state, f.ctx, at.x, at.y, RING / (1 + 1));
    expect(first.length).toBeGreaterThan(0);
    f.state.clock.tick += LAST;
    const second = field.clearSolids(f.state, f.ctx, at.x, at.y, RING);
    expect(second.length).toBeGreaterThan(0);
    for (const s of second) {
      expect(first.some((x) => x.id === s.id)).toBe(false);
      expect(s.clearedAt).toBe(f.state.clock.tick);
    }
    expect(field.clearSolids(f.state, f.ctx, at.x, at.y, RING)).toEqual([]);
    // The premise of the line below: the list bears a solid of the first clearing, with its mark.
    expect(first.some((s) => marked(f.state).some((x) => x.id === s.id))).toBe(true);
    for (const s of first) expect(marked(f.state).find((x) => x.id === s.id) ?? s).toEqual(s);
  });

  it('the knight rides through the place where a cleared solid stood, and is stopped there before', () => {
    for (const cleared of [false, true]) {
      const f = fixture();
      const at = place(f);
      const s = about(f, at.x, at.y).filter((x) => x.class !== 'long' && solidGap(x.shape, at.x, at.y, 0) < RING)[0]!.shape;
      if (cleared) field.clearSolids(f.state, f.ctx, at.x, at.y, RING);
      stand(f, s.x - s.r - BODY - BODY, s.y);
      rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: 0, tick: f.state.run.gateTick });
      ride(f, ACCEL + Math.ceil((BODY + s.r) / (FULL * DT)));
      const gap = solidGap(s, f.state.rider.pos.x, f.state.rider.pos.y, BODY);
      if (cleared) expect(gap).toBeLessThan(-BODY);
      else expect(gap).toBeGreaterThanOrEqual(-SMALL);
    }
  });

  it('a thing is put on the ground where a cleared solid stood: its place is free', () => {
    const f = fixture();
    const at = place(f);
    const s = about(f, at.x, at.y).filter((x) => solidGap(x.shape, at.x, at.y, 0) < RING)[0]!.shape;
    const mid = { x: s.x, y: s.y };
    expect(freePlace(f.state, f.ctx, mid, 0)).not.toEqual(mid);
    field.clearSolids(f.state, f.ctx, at.x, at.y, RING);
    expect(freePlace(f.state, f.ctx, mid, 0)).toEqual(mid);
    expect(field.freePlace(f.state, f.ctx, mid, BODY)).toEqual(mid);
    field.place(f.state, f.ctx, { kind: 'pickup', pos: mid, pickup: PICKUP.food, amount: settingNumber('food_heal') });
    expect(f.state.field.pickups.at(-1)!.pos).toEqual(mid);
  });

  it('a copy of the state (a save, a replay) keeps the clearing; a new level starts with none', () => {
    const f = fixture();
    const at = place(f);
    const before = about(f, at.x, at.y);
    const got = field.clearSolids(f.state, f.ctx, at.x, at.y, RING);
    const copy = JSON.parse(JSON.stringify(f.state)) as State;
    expect(solidsNear(copy, f.ctx, at, RING + SIDE + SIDE)).toEqual(about(f, at.x, at.y));
    field.solidsWindow(copy, f.ctx);
    expect(copy.field.solids).toEqual(f.state.field.solids);
    expect(field.clearSolids(copy, f.ctx, at.x, at.y, RING)).toEqual([]);
    // The level again from its start: the same solids, all of them blocking.
    field.init(f.state, f.ctx);
    expect(about(f, at.x, at.y)).toEqual(before);
    expect(marked(f.state)).toEqual([]);
    expect(got.length).toBeGreaterThan(0);
  });

  it('with no clearing nothing carries the mark and the field is as it was', () => {
    for (const seed of BED_SEEDS) {
      const f = fixture(seed);
      rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: STEER_GRID, tick: f.state.run.gateTick });
      for (let i = 0; i < ticksOf(SIDE / FULL); i++) {
        ride(f);
        expect(marked(f.state)).toEqual([]);
        for (const s of solidsOf(f.state)) expect(Object.keys(s).sort()).toEqual(['class', 'id', 'shape']);
      }
    }
  });

  // Row O4332: every case above reads the list after a clean-up or a clearing, and each of those lays it
  // anew. This one reads it straight after the init, which lays it first (state.field.solids is absent
  // until the field fills it): about the start the list holds a solid.
  it('the init lays the list: straight after it, before any clean-up or clearing, the list holds a solid', () => {
    const f = fixture();
    expect(listed(f.state).length).toBeGreaterThan(0);
  });
});
