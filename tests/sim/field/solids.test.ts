// The solids of the Open Field (game-plan/BALANCE-feel.md l.310 to l.332; the lead's frame of Dec 2, 2026,
// 9:45 PM MT): where they stand is a pure function of the seed, the level and the place; the density and the
// least gap are held by where they stand; none near the start; the list near the view; the free places of
// the things the knight must reach. Every expected number is read from the data or computed from it.
import { describe, expect, it, vi } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { STEER_GRID, levelId, pushOut, solidGap, solidsOf, solidsReach, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, FieldModule, Fixture, Solid, SolidShape, Vec } from '../../../src/sim/contract/index';
import { PICKUP, field } from '../../../src/sim/field/index';
import { BRIDGE, heldIn, wallsOf } from '../../../src/sim/field/maps';
import { OPEN_FIELD, cellId, cellSide, freePlace, freePlaceAlong, longSize, mapShape, solidsNear, wayClear } from '../../../src/sim/field/solids';
import { rider } from '../../../src/sim/rider/index';
import { body } from '../rider/helpers';
import { BED_SEEDS } from '../integration/bed';
import { fieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const GAP = settingNumber('prop_min_gap_L');
const DENSITY = settingNumber('prop_density_per_100L2');
const START_CLEAR = settingNumber('prop_start_clear_L');
const SMALL_R = settingNumber('prop_small_radius_L');
const MEDIUM_R = settingNumber('prop_medium_radius_L');
const BODY = settingNumber('rider_body_radius_L');
/** The three bodies wider than the knight's way: a giant's, a boss's and a lord's (BALANCE-feel.md l.497 to l.501). */
const WIDE_BODIES = [settingNumber('enemy_giant_body_radius_L'), settingNumber('enemy_boss_body_radius_L'), settingNumber('enemy_lord_body_radius_L')];
const FULL = settingNumber('knight_ride_speed_L_s');
const RING_R = settingNumber('boss_arena_radius_L');
/** How far past the rectangle shown the contract promises the list to its readers (CONTRACT 2, solidsReach). */
const FAR = solidsReach(fieldFixture().ctx.data);
/** The ground the density is counted over: the number in the plan's own words for the setting. */
const PER_L2 = ((): number => {
  const row = planTable('BALANCE-feel').tables.flatMap((t) => t.rows).find((r) => r[0] === '`prop_density_per_100L2`');
  return Number(/per (\d+) L\^2/.exec(row!.join(' '))![1]);
})();
/** The Long solid's size, by the plan's own row (BALANCE-feel.md l.318). */
const LONG = ((): { length: number; depth: number } => {
  const table = planTable('BALANCE-feel').tables.find((t) => t.header[0] === 'Prop class')!;
  const cell = table.rows.find((r) => r[0] === 'Long solid')![table.header.indexOf('Start size (L)')]!;
  const [length, depth] = [...cell.matchAll(/`([0-9.]+) L`/g)].map((m) => Number(m[1]));
  return { length: length!, depth: depth! };
})();
const SEEDS: readonly number[] = [...BED_SEEDS, BED_SEEDS[0] + BED_SEEDS[1]];
/** One world tick with his move in it: step 5 (the rider, the camera), then the field's steps 9 and 15. */
function ride(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    f.state.clock.wave += 1;
    rider.move(f.state, f.ctx);
    field.collect(f.state, f.ctx);
    field.cleanUp(f.state, f.ctx);
  }
}

const fixture = (seed?: number, level?: number): Fixture =>
  fieldFixture(level === undefined ? {} : { level: levelId({ land: 1, level }) }, {}, seed);
const SIDE = cellSide(fixture().ctx);
/** How many cells out from the start the wide field of these tests goes: as far as he rides in a quarter of the level. */
const OUT = Math.floor((FULL * fixture().ctx.data.level(fixture().state.meta.start.level).quarterMarksS[0]!) / SIDE);
/** Every solid of the square of cells from -OUT to OUT each way: the disc about the start that holds the square. */
function wide(f: Fixture): Solid[] {
  const half = (OUT + 1 / 2) * SIDE;
  return solidsNear(f.state, f.ctx, { x: 0, y: 0 }, half * Math.SQRT2).filter((s) => Math.abs(s.shape.x) <= half && Math.abs(s.shape.y) <= half);
}
/** The rounding of a few sums of places of the wide field's size. */
const SMALL = Number.EPSILON * OUT * SIDE * OUT * SIDE;

/** The two ends of a shape's middle (a circle: its centre twice). */
function ends(s: SolidShape): [Vec, Vec] {
  return s.kind === 'circle' ? [{ x: s.x, y: s.y }, { x: s.x, y: s.y }] : [{ x: s.x - s.hx, y: s.y - s.hy }, { x: s.x + s.hx, y: s.y + s.hy }];
}
const turn = (a: Vec, b: Vec, c: Vec): number => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
/** The clear ground between the edges of two solids: the least way between their middles less both radii. */
function between(a: SolidShape, b: SolidShape): number {
  const [a0, a1] = ends(a);
  const [b0, b1] = ends(b);
  if (a.kind === 'capsule' && b.kind === 'capsule' && turn(a0, a1, b0) !== turn(a0, a1, b1) && turn(b0, b1, a0) !== turn(b0, b1, a1)) return -a.r - b.r;
  return Math.min(solidGap(b, a0.x, a0.y, a.r), solidGap(b, a1.x, a1.y, a.r), solidGap(a, b0.x, b0.y, b.r), solidGap(a, b1.x, b1.y, b.r));
}
/** A solid of a class, the nearest the start that the wide field holds. */
function oneOf(f: Fixture, cls: Solid['class']): Solid {
  return wide(f).filter((s) => s.class === cls).sort((a, b) => a.shape.x * a.shape.x + a.shape.y * a.shape.y - (b.shape.x * b.shape.x + b.shape.y * b.shape.y))[0]!;
}
const CLASSES: readonly Solid['class'][] = ['small', 'medium', 'long'];
/** The eight ways of the compass, by whole steps. */
const WAYS: readonly (readonly [number, number])[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
/** The least clear ground about a place for a thing of a radius, over every solid near it. */
function clearAbout(f: Fixture, pos: Vec, radius: number): number {
  return Math.min(Infinity, ...solidsNear(f.state, f.ctx, pos, SIDE).map((s) => solidGap(s.shape, pos.x, pos.y, radius)));
}

describe('where the solids stand', () => {
  it('the map shape is the plan\'s: the first level is an Open Field; a Bridge has its own solids; a Walled Courtyard holds its pinned pillars and no solid of a cell', () => {
    expect(mapShape(fixture().state)).toBe(OPEN_FIELD);
    const shapes = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
    let open = 0;
    let other = 0;
    for (const row of shapes.rows) {
      const level = Number(row[shapes.header.indexOf('Level')]);
      const f = fixture(undefined, level);
      const shape = row[shapes.header.indexOf('Map shape')];
      expect(mapShape(f.state)).toBe(shape);
      // The solids of the ground: a walled map's walls, laid as solids of class 'wall' past its bounds, are
      // held by ./map-walls.test.ts.
      const all = wide(f).filter((s) => s.class !== 'wall' && s.class !== 'gate');
      if (shape === OPEN_FIELD) {
        open += 1;
        expect(all.length).toBeGreaterThan(0);
        expect(solidsOf(f.state).length).toBeGreaterThan(0);
      } else if (shape === BRIDGE) {
        // The Bridge has its own solids, near its rails (./bridge.test.ts).
        other += 1;
        expect(all.length).toBeGreaterThan(0);
      } else {
        // The Walled Courtyard: the plan's pinned pillars, of the class 'pillar' and the Small size, and nothing else
        // (BALANCE-feel.md l.305; ./pillars.test.ts). No solid of a cell stands there.
        other += 1;
        expect(all.length).toBe(settingNumber('courtyard_pillar_count'));
        for (const s of all) expect(s).toEqual({ id: s.id, class: 'pillar', shape: { kind: 'circle', x: s.shape.x, y: s.shape.y, r: SMALL_R } });
        expect(all.map((s) => s.id)).toEqual(all.map((_, i) => i));
        // Far from every pillar no solid moves a place; the walls alone hold it (./walls.test.ts).
        for (const s of all) expect(solidGap(s.shape, SIDE, 0, BODY)).toBeGreaterThan(GAP);
        const held = heldIn(wallsOf(f.state, f.ctx), SIDE, 0, BODY);
        expect(freePlace(f.state, f.ctx, { x: SIDE, y: 0 }, BODY)).toEqual({ x: held.x, y: held.y });
      }
    }
    expect(open).toBeGreaterThan(0);
    expect(other).toBeGreaterThan(0);
  });

  it('the sizes are the plan\'s: the small and the medium radius, the Long solid 2.60 L long and 1.00 L deep with its round ends in the length', () => {
    expect(longSize()).toEqual(LONG);
    const all = wide(fixture());
    for (const s of all) {
      if (s.class === 'small') expect(s.shape).toMatchObject({ kind: 'circle', r: SMALL_R });
      else if (s.class === 'medium') expect(s.shape).toMatchObject({ kind: 'circle', r: MEDIUM_R });
      else {
        if (s.shape.kind !== 'capsule') throw new Error('a Long solid is a capsule');
        expect(s.shape.r).toBe(LONG.depth / (1 + 1));
        const half = Math.sqrt(s.shape.hx * s.shape.hx + s.shape.hy * s.shape.hy);
        expect(half + half + s.shape.r + s.shape.r).toBeCloseTo(LONG.length, 12);
      }
    }
  });

  it('the density is the plan\'s by the cells: one cell is 100 / prop_density_per_100L2 L^2, and every cell but the start\'s holds one solid, inside it', () => {
    expect((SIDE * SIDE * DENSITY)).toBeCloseTo(PER_L2, 9);
    // The start's clearing reaches no cell but its own: a solid of the next cell stands half the gap inside its cell.
    expect(SIDE / (1 + 1) + GAP / (1 + 1)).toBeGreaterThanOrEqual(START_CLEAR);
    for (const seed of SEEDS) {
      const f = fixture(seed);
      const byId = new Map(wide(f).map((s) => [s.id, s]));
      let cells = 0;
      for (let j = -OUT; j <= OUT; j++) {
        for (let i = -OUT; i <= OUT; i++) {
          const s = byId.get(cellId(i, j));
          if (i === 0 && j === 0) {
            expect(s).toBeUndefined();
            continue;
          }
          cells += 1;
          expect(s).toBeDefined();
          // Its edge is half the gap inside its own cell, on every side.
          const [a, b] = ends(s!.shape);
          for (const p of [a, b]) {
            expect(Math.abs(p.x - i * SIDE) + s!.shape.r).toBeLessThanOrEqual(SIDE / (1 + 1) - GAP / (1 + 1) + SMALL);
            expect(Math.abs(p.y - j * SIDE) + s!.shape.r).toBeLessThanOrEqual(SIDE / (1 + 1) - GAP / (1 + 1) + SMALL);
          }
        }
      }
      expect(byId.size).toBe(cells);
      // Over the whole square: the plan's density, less the one cell of the start.
      const ground = (OUT + OUT + 1) * SIDE * ((OUT + OUT + 1) * SIDE);
      expect((byId.size + 1) / (ground / PER_L2)).toBeCloseTo(DENSITY, 9);
    }
  });

  it('the edges of two solids are never nearer than prop_min_gap_L, over the wide field, whatever their classes and angles', () => {
    for (const seed of SEEDS) {
      const f = fixture(seed);
      const all = wide(f);
      const byId = new Map(all.map((s) => [s.id, s]));
      let least = Infinity;
      let pairs = 0;
      for (let j = -OUT; j <= OUT; j++) {
        for (let i = -OUT; i <= OUT; i++) {
          const s = byId.get(cellId(i, j));
          if (!s) continue;
          // The solids of the cells about its own: no other can be near it.
          for (const [di, dj] of WAYS) {
            const o = byId.get(cellId(i + di, j + dj));
            if (!o) continue;
            pairs += 1;
            least = Math.min(least, between(s.shape, o.shape));
          }
        }
      }
      expect(pairs).toBeGreaterThan(all.length);
      expect(least).toBeGreaterThanOrEqual(GAP - SMALL);
      // And the gap is used: somewhere two stand nearer than a cell's side less the widest two.
      expect(least).toBeLessThan(SIDE);
    }
  });

  it('none stands with its edge within prop_start_clear_L of the start, on any seed', () => {
    for (const seed of SEEDS) {
      const f = fixture(seed);
      for (const s of wide(f)) expect(solidGap(s.shape, 0, 0, 0)).toBeGreaterThanOrEqual(START_CLEAR);
      expect(solidsNear(f.state, f.ctx, { x: 0, y: 0 }, START_CLEAR)).toEqual([]);
      expect(f.state.rider.pos).toEqual({ x: 0, y: 0 });
    }
  });

  it('the three classes all stand, none far from a third of the field, and the Long solids lie at many angles', () => {
    for (const seed of SEEDS) {
      const all = wide(fixture(seed));
      const classes = new Set(all.map((s) => s.class));
      expect([...classes].sort()).toEqual([...CLASSES].sort());
      for (const cls of CLASSES) {
        const share = all.filter((s) => s.class === cls).length / all.length;
        // Nearer a third than a sixth or a half.
        expect(Math.abs(share - 1 / CLASSES.length)).toBeLessThan(1 / (CLASSES.length + CLASSES.length) / (1 + 1));
      }
      const long = all.filter((s) => s.class === 'long').map((s) => s.shape as SolidShape & { kind: 'capsule' });
      const lying = long.filter((s) => Math.abs(s.hx) > Math.abs(s.hy)).length;
      const leaning = long.filter((s) => s.hx * s.hy > 0).length;
      // About half lie more along x than along y, and about half lean each way: no angle is the rule.
      expect(Math.abs(lying / long.length - 1 / (1 + 1))).toBeLessThan(1 / (CLASSES.length + CLASSES.length));
      expect(Math.abs(leaning / long.length - 1 / (1 + 1))).toBeLessThan(1 / (CLASSES.length + CLASSES.length));
      expect(new Set(long.map((s) => s.hx)).size).toBe(long.length);
    }
  });

  it('is a pure function of the seed, the level and the place: the same again, in any order, at any tick; another seed or level stands elsewhere; no stream is drawn', () => {
    const a = fixture(SEEDS[0]);
    const b = fixture(SEEDS[0]);
    const first = wide(a);
    expect(wide(a)).toEqual(first);
    // Asked piece by piece and backward, after a ride and many ticks: the same solids.
    rider.steer(b.state, b.ctx, { type: 'steer', x: -STEER_GRID, y: STEER_GRID, tick: b.state.run.gateTick });
    ride(b, ticksOf(START_CLEAR));
    const again = new Map<number, Solid>();
    for (let j = OUT; j >= -OUT; j--) {
      for (const s of solidsNear(b.state, b.ctx, { x: 0, y: j * SIDE }, (OUT + 1) * SIDE)) again.set(s.id, s);
    }
    for (const s of first) expect(again.get(s.id)).toEqual(s);
    // In id order, and no id twice.
    expect(first.map((s) => s.id)).toEqual([...new Set(first.map((s) => s.id))].sort((x, y) => x - y));
    // Another seed, and the next Open Field level on the same seed: other places.
    const places = (list: Solid[]): string => JSON.stringify(list.map((s) => s.shape));
    expect(places(wide(fixture(SEEDS[1])))).not.toBe(places(first));
    const levels = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
    const next = levels.rows.map((r) => ({ level: Number(r[levels.header.indexOf('Level')]), shape: r[levels.header.indexOf('Map shape')] }))
      .find((r) => r.shape === OPEN_FIELD && r.level !== a.state.meta.level.level)!;
    expect(places(wide(fixture(SEEDS[0], next.level)))).not.toBe(places(first));
    // No stream of the rules is drawn for them.
    const c = fixture(SEEDS[0]);
    const before = JSON.stringify(c.state.rng);
    wide(c);
    freePlace(c.state, c.ctx, { x: first[0]!.shape.x, y: first[0]!.shape.y }, BODY);
    expect(JSON.stringify(c.state.rng)).toBe(before);
  });
});

describe('state.field.solids: the solids near the view', () => {
  /** The clear ground between a solid's edge and the rectangle shown (zero where it reaches into it). */
  function offView(f: Fixture, s: SolidShape): number {
    const v = f.state.view;
    return Math.min(...ends(s).map((p) => {
      const dx = Math.max(0, Math.abs(p.x - v.x) - v.w / (1 + 1));
      const dy = Math.max(0, Math.abs(p.y - v.y) - v.h / (1 + 1));
      return Math.max(0, Math.sqrt(dx * dx + dy * dy) - s.r);
    }));
  }
  /** Every solid within the contract's reach of the rectangle shown (solidsReach). */
  function owed(f: Fixture): Solid[] {
    const v = f.state.view;
    return solidsNear(f.state, f.ctx, { x: v.x, y: v.y }, v.w + v.h + FAR + SIDE).filter((s) => offView(f, s.shape) <= FAR);
  }
  function holds(f: Fixture): void {
    const list = solidsOf(f.state);
    const ids = list.map((s) => s.id);
    expect(ids).toEqual([...ids].sort((a, b) => a - b));
    for (const s of owed(f)) expect(list).toContainEqual(s);
    // And none from far away: every one stands within two cells of the rectangle, each way.
    const v = f.state.view;
    for (const s of list) {
      expect(Math.abs(s.shape.x - v.x) - v.w / (1 + 1)).toBeLessThanOrEqual(SIDE + SIDE);
      expect(Math.abs(s.shape.y - v.y) - v.h / (1 + 1)).toBeLessThanOrEqual(SIDE + SIDE);
    }
  }

  it('at the start it holds every solid within the contract\'s reach of the rectangle shown, in id order', () => {
    for (const seed of SEEDS) {
      const f = fixture(seed);
      expect(solidsOf(f.state).length).toBeGreaterThan(0);
      holds(f);
    }
  });

  it('it follows the view as he rides, tick by tick', () => {
    const f = fixture(SEEDS[0]);
    rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: -STEER_GRID, tick: f.state.run.gateTick });
    const seen = new Set<number>();
    const start = new Set(solidsOf(f.state).map((s) => s.id));
    // Long enough to ride past a few cells.
    for (let i = 0; i < ticksOf((SIDE + SIDE + SIDE + SIDE) / FULL); i++) {
      ride(f);
      holds(f);
      for (const s of solidsOf(f.state)) seen.add(s.id);
    }
    expect([...seen].some((id) => !start.has(id))).toBe(true);
    expect([...start].some((id) => !solidsOf(f.state).some((s) => s.id === id))).toBe(true);
  });

  it('the solids stay when a ring forms: the list is the same with a locked ring about him as without', () => {
    const plain = fixture(SEEDS[0]);
    const ringed = fixture(SEEDS[0]);
    const { x, y } = ringed.state.rider.pos;
    const fight: BossFight = {
      fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: ringed.state.clock.tick,
      ring: { x, y, r: RING_R, locked: true }, open: false, openUntil: 0, own: {},
    };
    ringed.state.boss = fight;
    for (const f of [plain, ringed]) field.solidsWindow(f.state, f.ctx);
    // The view of the ring is wider (the zoom), so it shows no fewer: every solid of the plain list is there, as it stood.
    for (const s of solidsOf(plain.state)) expect(solidsOf(ringed.state)).toContainEqual(s);
    ride(ringed, ticksOf(settingNumber('boss_camera_ease_s')));
    holds(ringed);
    for (const s of solidsOf(plain.state)) expect(solidsNear(ringed.state, ringed.ctx, { x: s.shape.x, y: s.shape.y }, 0)).toEqual([s]);
    // And the solids inside the ring itself are still asked for and still given.
    const inRing = solidsNear(plain.state, plain.ctx, { x, y }, RING_R);
    expect(solidsNear(ringed.state, ringed.ctx, { x, y }, RING_R)).toEqual(inRing);
  });

  it('solidsNear gives every solid whose edge is within the reach and no other, in id order', () => {
    const f = fixture(SEEDS[1]);
    const all = wide(f);
    for (const at of [{ x: SIDE, y: -SIDE }, { x: -SIDE * CLASSES.length, y: SIDE / (1 + 1) }, { x: 0, y: 0 }]) {
      for (const reach of [0, BODY, GAP, SIDE, SIDE + SIDE]) {
        const want = all.filter((s) => solidGap(s.shape, at.x, at.y, 0) <= reach);
        expect(solidsNear(f.state, f.ctx, at, reach)).toEqual(want);
      }
    }
  });
});

describe('the places of the things the knight must reach are free of the solids', () => {
  const CLEAR = wayClear(fixture().ctx);

  it('the clear is no less than his body, and two solids are too far apart for the way out of one to end in another', () => {
    expect(CLEAR).toBe(settingNumber('way_out_clear_L') / (1 + 1));
    expect(CLEAR).toBeGreaterThanOrEqual(BODY);
    expect(GAP).toBeGreaterThan(CLEAR + CLEAR + SMALL_R + SMALL_R);
    // The widest body there is to place (the manager's B2 of Dec 2, 2026, 10:43 PM MT).
    for (const wide of WIDE_BODIES) expect(GAP).toBeGreaterThan(CLEAR + CLEAR + wide + wide);
  });

  it('the clear leaves the plan\'s pad to a body handed as a mark up to the elite\'s, and to none of the three wider ones: those are handed their own radius', () => {
    // The pad of BALANCE-feel.md l.191 has no setting: it is what the knight's way leaves the elite's body
    // (the manager's reading, the same number), so the two wider classes are judged against that.
    const pad = CLEAR - settingNumber('enemy_elite_body_radius_L');
    expect(pad).toBeGreaterThan(0);
    for (const wide of WIDE_BODIES) expect(CLEAR - wide).toBeLessThan(pad);
  });

  for (const cls of CLASSES) {
    it(`freePlace about a ${cls} solid: a place inside it or too near it goes straight out to the clear and no further; a free place comes back as it is`, () => {
      const f = fixture(SEEDS[0]);
      const s = oneOf(f, cls).shape;
      for (const [wx, wy] of WAYS) {
        const len = Math.sqrt(wx * wx + wy * wy);
        for (const deep of [s.r / (1 + 1), s.r, s.r + CLEAR / (1 + 1)]) {
          // A mark, a breakable, and a giant's, a boss's and a lord's body: the clear is added to the radius
          // handed, whatever it is, and nothing caps the sum.
          for (const radius of [0, SMALL_R, ...WIDE_BODIES]) {
            const from = { x: s.x + (wx / len) * deep, y: s.y + (wy / len) * deep };
            const to = freePlace(f.state, f.ctx, from, radius);
            expect(solidGap(s, to.x, to.y, radius)).toBeCloseTo(CLEAR, 9);
            // The body itself is out of the solid by the whole clear: its centre by its radius and the clear.
            expect(solidGap(s, to.x, to.y, 0)).toBeCloseTo(radius + CLEAR, 9);
            expect(clearAbout(f, to, radius)).toBeGreaterThanOrEqual(CLEAR - SMALL);
            // Straight out: the same as the shape's own way out.
            const t = pushOut(s, from.x, from.y, radius, CLEAR);
            expect(to.x).toBeCloseTo(t.x, 12);
            expect(to.y).toBeCloseTo(t.y, 12);
            // Asked again it stays (but for the rounding of the way out).
            const again = freePlace(f.state, f.ctx, to, radius);
            expect(again.x).toBeCloseTo(to.x, 12);
            expect(again.y).toBeCloseTo(to.y, 12);
          }
        }
        const free = { x: s.x + (wx / len) * (s.r + LONG.length + CLEAR), y: s.y + (wy / len) * (s.r + LONG.length + CLEAR) };
        expect(freePlace(f.state, f.ctx, free, SMALL_R)).toEqual(free);
      }
    });

    it(`freePlaceAlong about a ${cls} solid: the place goes on along its way to the solid's far side, never back, and stops at the clear`, () => {
      const f = fixture(SEEDS[0]);
      const s = oneOf(f, cls).shape;
      for (const [wx, wy] of WAYS) {
        const len = Math.sqrt(wx * wx + wy * wy);
        const ux = wx / len;
        const uy = wy / len;
        for (const [ox, oy] of WAYS) {
          const from = { x: s.x + (ox * s.r) / (1 + 1), y: s.y + (oy * s.r) / (1 + 1) };
          const to = freePlaceAlong(f.state, f.ctx, from, SMALL_R, ux, uy);
          const along = (to.x - from.x) * ux + (to.y - from.y) * uy;
          expect(along).toBeGreaterThan(0);
          expect((to.x - from.x) * -uy + (to.y - from.y) * ux).toBeCloseTo(0, 9);
          expect(solidGap(s, to.x, to.y, SMALL_R)).toBeCloseTo(CLEAR, 9);
          expect(clearAbout(f, to, SMALL_R)).toBeGreaterThanOrEqual(CLEAR - SMALL);
          // The first such place: a little short of it is not free.
          expect(solidGap(s, to.x - ux * CLEAR, to.y - uy * CLEAR, SMALL_R)).toBeLessThan(CLEAR);
        }
        const free = { x: s.x + ux * (s.r + LONG.length + CLEAR), y: s.y + uy * (s.r + LONG.length + CLEAR) };
        expect(freePlaceAlong(f.state, f.ctx, free, SMALL_R, ux, uy)).toEqual(free);
      }
    });

    it(`the field module's freePlaceAlong is that function (contract 3B, FieldModule.freePlaceAlong): about a ${cls} solid the module's call gives the function's place, a new point`, () => {
      expect(field.freePlaceAlong).toBe(freePlaceAlong);
      const viaContract: FieldModule = field;
      const f = fixture(SEEDS[0]);
      const s = oneOf(f, cls).shape;
      for (const [wx, wy] of WAYS) {
        const len = Math.sqrt(wx * wx + wy * wy);
        const from = { x: s.x + (wx * s.r) / (1 + 1), y: s.y + (wy * s.r) / (1 + 1) };
        const kept = { ...from };
        const to = viaContract.freePlaceAlong!(f.state, f.ctx, from, SMALL_R, wx / len, wy / len);
        expect(to).toEqual(freePlaceAlong(f.state, f.ctx, from, SMALL_R, wx / len, wy / len));
        expect(to).not.toBe(from);
        expect(from).toEqual(kept);
        expect(solidGap(s, to.x, to.y, SMALL_R)).toBeCloseTo(CLEAR, 9);
        expect(viaContract.freePlaceAlong!(f.state, f.ctx, from, SMALL_R, 0, 0)).toEqual(from);
      }
    });

    it(`freePlaceAlong about a ${cls} solid with a way of no length: the place comes back as it is, a new point, in the solid or free of it`, () => {
      const f = fixture(SEEDS[0]);
      const s = oneOf(f, cls).shape;
      for (const [ox, oy] of WAYS) {
        for (const from of [{ x: s.x + (ox * s.r) / (1 + 1), y: s.y + (oy * s.r) / (1 + 1) }, { x: s.x, y: s.y }, { x: s.x + ox * (s.r + LONG.length + CLEAR), y: s.y + oy * (s.r + LONG.length + CLEAR) }]) {
          const kept = { ...from };
          const to = freePlaceAlong(f.state, f.ctx, from, SMALL_R, 0, 0);
          expect(to).toEqual(kept);
          expect(to).not.toBe(from);
          expect(from).toEqual(kept);
        }
      }
    });

    it(`a gem, a coin and a pickup put on a ${cls} solid lie where he can ride to them; put on free ground they lie where they were put`, () => {
      const f = fixture(SEEDS[0]);
      const s = oneOf(f, cls).shape;
      const on = { x: s.x + s.r / (1 + 1), y: s.y - s.r / (1 + 1) };
      const off = { x: s.x + s.r + LONG.length + CLEAR, y: s.y };
      for (const pos of [on, off]) {
        f.state.field.gems = [];
        f.state.field.coins = [];
        f.state.field.pickups = [];
        field.place(f.state, f.ctx, { kind: 'gem', pos, xp: 1 });
        field.place(f.state, f.ctx, { kind: 'coin', pos, gold: 1, line: 'coin' });
        field.place(f.state, f.ctx, { kind: 'pickup', pos, pickup: PICKUP.food, amount: settingNumber('food_heal') });
        const lain = [f.state.field.gems[0]!.pos, f.state.field.coins[0]!.pos, f.state.field.pickups[0]!.pos];
        for (const p of lain) {
          expect(solidGap(s, p.x, p.y, 0)).toBeGreaterThanOrEqual(CLEAR - SMALL);
          // His body's circle stands on the thing's own place clear of the solid.
          expect(solidGap(s, p.x, p.y, BODY)).toBeGreaterThanOrEqual(-SMALL);
          if (pos === off) expect(p).toEqual(off);
          else expect(p).not.toEqual(on);
        }
      }
      expect(on).toEqual({ x: s.x + s.r / (1 + 1), y: s.y - s.r / (1 + 1) });
    });

    it(`what a body leaves over a ${cls} solid (a flyer dies above it) lies free of it`, () => {
      const f = fixture(SEEDS[0]);
      const s = oneOf(f, cls).shape;
      const e = body(f, s.x, s.y);
      field.drop(f.state, f.ctx, e, true);
      expect(f.state.field.gems.length).toBe(1);
      const p = f.state.field.gems[0]!.pos;
      expect(solidGap(s, p.x, p.y, 0)).toBeCloseTo(CLEAR, 9);
    });
  }

  it('every breakable laid while he rides the field stands free of the solids by the clear, its whole box out of the rectangle shown by the margin or more', () => {
    const margin = settingNumber('spawn_ring_margin_L');
    let laid = 0;
    for (const seed of SEEDS) {
      const f = fixture(seed);
      rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: STEER_GRID, tick: f.state.run.gateTick });
      const seen = new Set<number>();
      const breakTicks = ticksOf(settingNumber('breakable_every_s'));
      for (let i = 0; i < breakTicks * WAYS.length; i++) {
        ride(f);
        const v = f.state.view;
        for (const p of f.state.field.props) {
          if (seen.has(p.id)) continue;
          seen.add(p.id);
          expect(clearAbout(f, p.pos, p.radius)).toBeGreaterThanOrEqual(CLEAR - SMALL);
          const out = Math.max(Math.abs(p.pos.x - v.x) - p.radius - v.w / (1 + 1), Math.abs(p.pos.y - v.y) - p.radius - v.h / (1 + 1));
          expect(out).toBeGreaterThanOrEqual(margin - SMALL);
        }
      }
      laid += seen.size;
    }
    expect(laid).toBeGreaterThanOrEqual(SEEDS.length * WAYS.length);
  });

  it('the field module gives the three calls of contract 2, and they are the same functions', () => {
    const f = fixture(SEEDS[1]);
    const s = oneOf(f, 'medium').shape;
    expect(field.solidsNear(f.state, f.ctx, { x: s.x, y: s.y }, 0).map((x) => x.shape)).toEqual([s]);
    expect(field.freePlace(f.state, f.ctx, { x: s.x + s.r, y: s.y }, 0)).toEqual(freePlace(f.state, f.ctx, { x: s.x + s.r, y: s.y }, 0));
    f.state.field.solids = [];
    field.solidsWindow(f.state, f.ctx);
    expect(solidsOf(f.state).length).toBeGreaterThan(0);
    expect(stepSeconds()).toBeGreaterThan(0);
  });
});
