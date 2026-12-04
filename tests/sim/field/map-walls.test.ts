// The map's walls as solids of the field (the walls' seam: the contract's words of Dec 3, 2026, 10:48 and
// 10:49 PM MT; the lead's rulings of 10:49 and 10:51 PM MT; game-plan/BALANCE-feel.md l.304, l.306, l.326,
// l.332). On a walled map the field lays one solid of class 'wall' for each bound of the level, a capsule
// whose flat inner face lies on the bound's line; on an Open Field none. Every expected number is a
// setting, a number computed from settings, or what the field's own bounds give; none is typed.
import { describe, expect, it, vi } from 'vitest';
import { levels, planTable, settingNumber } from '../../../src/data/index';
import { levelId, solidGap, solidsOf, solidsReach } from '../../../src/sim/contract/index';
import type { Bounds, Solid, SolidShape } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { BRIDGE, WALLED_COURTYARD, boundsOf, gatesOf, heldIn, shapeOfLevel, wallGap, walledLevel, wallsOf } from '../../../src/sim/field/maps';
import { OPEN_FIELD, freePlace, solidsNear } from '../../../src/sim/field/solids';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const HALF = settingNumber('courtyard_size_L') / TWO;
const WIDE = settingNumber('bridge_width_L') / TWO;
const SPACING = settingNumber('bridge_escape_gate_spacing_L');
const DEPTH = settingNumber('camera_wall_overscan_L');
const BODY = settingNumber('rider_body_radius_L');
const GIANT = settingNumber('enemy_giant_body_radius_L');
const PILLARS = settingNumber('courtyard_pillar_count');
/** The rounding of a few sums of places of the yard's size. */
const SMALL = Number.EPSILON * HALF * HALF;
/** How many stretches of a parapet a test looks at each way. */
const OUT = TWO + TWO;

const SHAPE_OF: ReadonlyMap<number, string> = ((): Map<number, string> => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
})();
const levelsOf = (shape: string): number[] => [...SHAPE_OF].filter(([, s]) => s === shape).map(([l]) => l);
const fixture = (level: number, land = 1, seed?: number): FieldFixture => fieldFixture({ level: levelId({ land, level }) }, {}, seed);
const court = (): FieldFixture => fixture(levelsOf(WALLED_COURTYARD)[0]!);
const bridge = (): FieldFixture => fixture(levelsOf(BRIDGE)[0]!);

const isWall = (s: Solid): boolean => s.class === 'wall';
/** The walls of a list, which must hold some: a test that reads none tests nothing. */
function wallsIn(list: readonly Solid[]): Solid[] {
  const walls = list.filter(isWall);
  expect(walls.length).toBeGreaterThan(0);
  return walls;
}
/** Every solid of the yard and its walls: the disc about the start that holds them whole. */
const allOfCourt = (f: FieldFixture): Solid[] => solidsNear(f.state, f.ctx, { x: 0, y: 0 }, (HALF + DEPTH + DEPTH) * TWO);
/** Every solid of the Bridge within some stretches of the start, each way. */
const allOfBridge = (f: FieldFixture): Solid[] => solidsNear(f.state, f.ctx, { x: 0, y: 0 }, OUT * SPACING);

type Capsule = Extract<SolidShape, { kind: 'capsule' }>;
const capsule = (s: Solid): Capsule => {
  if (s.shape.kind !== 'capsule') throw new Error(`the wall ${s.id} is no capsule`);
  return s.shape;
};
/** The side of the bounds a wall lies on, by its spine and its place: 'x0', 'x1', 'y0' or 'y1'. */
function sideOf(s: Solid): keyof Bounds {
  const c = capsule(s);
  if (c.hx === 0) return c.x < 0 ? 'x0' : 'x1';
  return c.y < 0 ? 'y0' : 'y1';
}
/** The wall's inner face: the line of its edge that looks at the start. */
function face(s: Solid): number {
  const c = capsule(s);
  const side = sideOf(s);
  if (side === 'x0') return c.x + c.r;
  if (side === 'x1') return c.x - c.r;
  return side === 'y0' ? c.y + c.r : c.y - c.r;
}
/** The two ends of a wall's spine along its own line, the lesser first. */
function span(s: Solid): [number, number] {
  const c = capsule(s);
  const along = c.hx === 0 ? c.y : c.x;
  const half = Math.abs(c.hx === 0 ? c.hy : c.hx);
  return [along - half, along + half];
}
const boundOf = (f: FieldFixture, side: keyof Bounds): number => boundsOf(f.state, f.ctx)![side] as number;

describe('an Open Field lays no wall', () => {
  it('no solid of class wall or gate on any Open Field level of any land, near the start or far, in the list or by solidsNear', () => {
    let seen = 0;
    for (const land of levels) {
      for (const level of levelsOf(OPEN_FIELD)) {
        const f = fixture(level, land.number);
        expect(boundsOf(f.state, f.ctx)).toBeNull();
        for (const at of [{ x: 0, y: 0 }, { x: HALF, y: -HALF }, { x: -SPACING * OUT, y: WIDE }]) {
          const near = solidsNear(f.state, f.ctx, at, HALF + SPACING);
          expect(near.length).toBeGreaterThan(0);
          expect(near.filter((s) => s.class === 'wall' || s.class === 'gate')).toEqual([]);
        }
        expect(solidsOf(f.state).filter((s) => s.class === 'wall' || s.class === 'gate')).toEqual([]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
});

describe('the Walled Courtyard\'s four walls (BALANCE-feel.md l.304)', () => {
  it('one solid of class wall for each bound of the level, on every Courtyard level of every land, with the pillars as they were', () => {
    for (const land of levels) {
      for (const level of levelsOf(WALLED_COURTYARD)) {
        const f = fixture(level, land.number);
        const all = allOfCourt(f);
        const walls = all.filter(isWall);
        expect(walls.map(sideOf).sort()).toEqual(Object.keys(boundsOf(f.state, f.ctx)!).sort());
        expect(all.filter((s) => s.class === 'pillar').length).toBe(PILLARS);
        expect(all.length).toBe(PILLARS + walls.length);
        // No gate is laid in this cut (the contract's part 2 (iii)): the wall is whole through each gate's place.
        expect(all.filter((s) => s.class === 'gate')).toEqual([]);
        for (const w of walls) expect(w.passableBy).toBeUndefined();
      }
    }
  });

  it('each wall\'s flat inner face lies on its bound\'s line', () => {
    const f = court();
    for (const w of wallsIn(allOfCourt(f))) expect(Math.abs(face(w) - boundOf(f, sideOf(w)))).toBeLessThanOrEqual(Number.EPSILON * HALF);
  });

  it('each wall is as deep as the most of it the camera ever shows (camera_wall_overscan_L)', () => {
    for (const w of wallsIn(allOfCourt(court()))) expect(capsule(w).r * TWO).toBe(DEPTH);
  });

  it('each wall\'s spine runs past both corners of its side by its own radius or more', () => {
    for (const w of wallsIn(allOfCourt(court()))) {
      const [a, b] = span(w);
      expect(a).toBeLessThanOrEqual(-HALF - capsule(w).r);
      expect(b).toBeGreaterThanOrEqual(HALF + capsule(w).r);
    }
  });

  it('the ground past the walls\' faces is wall, whole, to the depth: along every side and in every corner', () => {
    const walls = allOfCourt(court()).filter(isWall);
    const steps = TWO * TWO * TWO;
    for (let i = -steps; i <= steps; i++) {
      for (let j = 0; j <= steps; j++) {
        const along = ((HALF + DEPTH) * i) / steps;
        const past = HALF + (DEPTH * j) / steps;
        for (const p of [{ x: past, y: along }, { x: -past, y: along }, { x: along, y: past }, { x: along, y: -past }]) {
          expect(Math.min(...walls.map((w) => solidGap(w.shape, p.x, p.y, 0)))).toBeLessThanOrEqual(SMALL);
        }
      }
    }
  });

  it('a circle is clear of the walls by just what the bounds leave it: the solid and the bounds say one thing', () => {
    const f = court();
    const walls = allOfCourt(f).filter(isWall);
    const ground = wallsOf(f.state, f.ctx);
    const steps = TWO * TWO * TWO;
    for (const r of [0, BODY, GIANT]) {
      for (let i = -steps; i <= steps; i++) {
        for (let j = -steps; j <= steps; j++) {
          const x = (HALF * i) / steps;
          const y = (HALF * j) / steps;
          const gap = Math.min(...walls.map((w) => solidGap(w.shape, x, y, r)));
          expect(Math.abs(gap - wallGap(ground, x, y, r))).toBeLessThanOrEqual(SMALL);
        }
      }
    }
  });
});

describe('the Bridge\'s two parapets (BALANCE-feel.md l.306; ENEMIES-behaviours.md l.25)', () => {
  it('no wall across the bridge: every wall lies along x, on one of the two bounds along y', () => {
    for (const land of levels) {
      for (const level of levelsOf(BRIDGE)) {
        const f = fixture(level, land.number);
        const walls = allOfBridge(f).filter(isWall);
        expect(new Set(walls.map(sideOf))).toEqual(new Set(['y0', 'y1']));
        for (const w of walls) expect(capsule(w).hy).toBe(0);
        expect(allOfBridge(f).filter((s) => s.class === 'gate')).toEqual([]);
      }
    }
  });

  it('each stretch\'s flat inner face lies on its bound\'s line, and it is as deep as a Courtyard\'s wall', () => {
    const f = bridge();
    for (const w of wallsIn(allOfBridge(f))) {
      expect(Math.abs(face(w) - boundOf(f, sideOf(w)))).toBeLessThanOrEqual(Number.EPSILON * WIDE);
      expect(capsule(w).r * TWO).toBe(DEPTH);
    }
  });

  it('each parapet is laid by stretches of bridge_escape_gate_spacing_L, end to end', () => {
    const f = bridge();
    for (const side of ['y0', 'y1'] as const) {
      const spans = allOfBridge(f).filter((w) => isWall(w) && sideOf(w) === side).map(span).sort((a, b) => a[0] - b[0]);
      expect(spans.length).toBeGreaterThanOrEqual(OUT);
      for (const [a, b] of spans) expect(b - a).toBe(SPACING);
      for (let i = 1; i < spans.length; i++) expect(spans[i]![0]).toBe(spans[i - 1]![1]);
    }
  });

  it('each escape gate\'s middle lies on a joint of its own parapet (the later gates fall on the joints)', () => {
    const f = bridge();
    const walls = allOfBridge(f).filter(isWall);
    const gates = gatesOf(f.state, f.ctx, -SPACING * TWO, SPACING * TWO);
    expect(gates.length).toBeGreaterThan(0);
    for (const g of gates) {
      const side = g.y < 0 ? 'y0' : 'y1';
      const joints = walls.filter((w) => sideOf(w) === side).flatMap(span);
      expect(joints).toContain(g.x);
    }
  });

  it('a circle on the bridge is clear of the parapets by just what the bounds leave it, wherever it is along x', () => {
    const f = bridge();
    const ground = wallsOf(f.state, f.ctx);
    const steps = TWO * TWO * TWO;
    for (const r of [0, BODY, GIANT]) {
      for (let i = -steps; i <= steps; i++) {
        for (let j = -steps; j <= steps; j++) {
          const x = (SPACING * TWO * i) / steps;
          const y = (WIDE * j) / steps;
          const near = solidsNear(f.state, f.ctx, { x, y }, WIDE + WIDE + r).filter(isWall);
          const gap = Math.min(...near.map((w) => solidGap(w.shape, x, y, r)));
          expect(Math.abs(gap - wallGap(ground, x, y, r))).toBeLessThanOrEqual(SMALL);
        }
      }
    }
  });
});

describe('a wall\'s id is its own', () => {
  it('no two solids of a Courtyard share an id, and none is under zero (a barrier\'s)', () => {
    for (const level of levelsOf(WALLED_COURTYARD)) {
      const all = allOfCourt(fixture(level));
      wallsIn(all);
      const ids = all.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(Number.isInteger(id) && id >= 0).toBe(true);
    }
  });

  it('no two solids of a Bridge share an id, none is under zero, and a stretch has the same id wherever it is asked from', () => {
    for (const level of levelsOf(BRIDGE)) {
      const f = fixture(level);
      const all = allOfBridge(f);
      const ids = all.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(Number.isInteger(id) && id >= 0).toBe(true);
      for (const w of wallsIn(all)) {
        const [a, b] = span(w);
        const again = solidsNear(f.state, f.ctx, { x: (a + b) / TWO, y: capsule(w).y }, capsule(w).r);
        expect(again.filter(isWall)).toContainEqual(w);
      }
    }
  });

  it('the solids come in id order, by solidsNear and in the list', () => {
    for (const f of [court(), bridge()]) {
      for (const list of [solidsNear(f.state, f.ctx, { x: 0, y: 0 }, SPACING * OUT), solidsOf(f.state)]) {
        wallsIn(list);
        const ids = list.map((s) => s.id);
        expect(ids).toEqual([...ids].sort((a, b) => a - b));
      }
    }
  });
});

describe('a long wall is found by its nearest part, not by its middle', () => {
  it('solidsNear gives a wall to a place at its far end, within the reach of its face, and gives none beyond the reach', () => {
    const f = court();
    // In the corner, a body's width from two walls: far from both walls' middles.
    const at = { x: HALF - BODY, y: HALF - BODY };
    const near = solidsNear(f.state, f.ctx, at, BODY).filter(isWall);
    expect(near.map(sideOf).sort()).toEqual(['x1', 'y1']);
    expect(solidsNear(f.state, f.ctx, at, BODY / TWO).filter(isWall)).toEqual([]);
    // At the middle of the yard, no wall within a body's width.
    expect(solidsNear(f.state, f.ctx, { x: 0, y: 0 }, BODY).filter(isWall)).toEqual([]);
  });

  it('the list holds every wall within the contract\'s reach of the rectangle shown, wherever the view stands in the yard', () => {
    const f = court();
    const far = solidsReach(f.ctx.data);
    const v = f.state.view;
    const walls = allOfCourt(f).filter(isWall);
    /** The clear ground between a wall and the rectangle shown, at the least: by the wall's box. */
    const off = (w: Solid): number => {
      const c = capsule(w);
      const dx = Math.max(0, Math.abs(c.x - v.x) - v.w / TWO - Math.abs(c.hx) - c.r);
      const dy = Math.max(0, Math.abs(c.y - v.y) - v.h / TWO - Math.abs(c.hy) - c.r);
      return Math.sqrt(dx * dx + dy * dy);
    };
    let held = 0;
    for (const x of [-HALF, 0, HALF]) {
      for (const y of [-HALF, 0, HALF]) {
        v.x = x;
        v.y = y;
        field.solidsWindow(f.state, f.ctx);
        const list = solidsOf(f.state);
        for (const w of walls) {
          if (off(w) > far) continue;
          expect(list).toContainEqual(w);
          held += 1;
        }
      }
    }
    expect(held).toBeGreaterThan(walls.length);
  });

  it('on the Bridge the list holds the stretches of both parapets about the view, and no stretch from far along', () => {
    const f = bridge();
    const far = solidsReach(f.ctx.data);
    const v = f.state.view;
    for (const x of [0, SPACING / TWO, -SPACING * OUT]) {
      v.x = x;
      v.y = 0;
      field.solidsWindow(f.state, f.ctx);
      const walls = solidsOf(f.state).filter(isWall);
      for (const side of ['y0', 'y1'] as const) {
        const spans = walls.filter((w) => sideOf(w) === side).map(span).sort((a, b) => a[0] - b[0]);
        expect(spans.length).toBeGreaterThan(0);
        // Whole from one edge of the reach to the other.
        expect(spans[0]![0]).toBeLessThanOrEqual(x - v.w / TWO - far);
        expect(spans[spans.length - 1]![1]).toBeGreaterThanOrEqual(x + v.w / TWO + far);
        for (let i = 1; i < spans.length; i++) expect(spans[i]![0]).toBe(spans[i - 1]![1]);
        // And none whose near end is more than the view's width and a stretch away.
        for (const [a, b] of spans) expect(Math.min(Math.abs(a - x), Math.abs(b - x))).toBeLessThanOrEqual(v.w + far + SPACING);
      }
    }
  });
});

describe('the field\'s own readers leave the walls to the bounds', () => {
  it('freePlace lets a thing lie against a wall\'s face, as before the wall was a solid: held in by the bounds alone', () => {
    for (const f of [court(), bridge()]) {
      const ground = wallsOf(f.state, f.ctx);
      const most = (ground!.halfY as number) - BODY;
      // A place on the middle line along x, against the wall at y1: no pillar and no solid of a rail is that near the middle.
      for (const r of [0, BODY]) {
        const at = { x: SPACING / TWO / TWO, y: (ground!.halfY as number) - r };
        if (solidsNear(f.state, f.ctx, at, GIANT).some((s) => !isWall(s))) throw new Error('the place of the test is near a solid that is no wall');
        expect(freePlace(f.state, f.ctx, at, r)).toEqual(at);
        // And a place past the wall comes back to its face, as heldIn gives it.
        const past = { x: at.x, y: most + DEPTH };
        const held = heldIn(ground, past.x, past.y, r);
        expect(freePlace(f.state, f.ctx, past, r)).toEqual({ x: held.x, y: held.y });
      }
    }
  });
});

describe('which levels are walled, by the level\'s number alone (walledLevel): for a reader that builds no field', () => {
  it('on every level of every land it is the field\'s own answer: the state has bounds, and walls are laid, exactly where it says so', () => {
    let walled = 0;
    let open = 0;
    for (const land of levels) {
      for (const row of land.levels) {
        const f = fixture(row.level, land.number);
        const says = walledLevel(row.level);
        expect(boundsOf(f.state, f.ctx) !== null).toBe(says);
        expect(f.state.field.bounds !== undefined && f.state.field.bounds !== null).toBe(says);
        expect(solidsOf(f.state).some(isWall)).toBe(says);
        expect(shapeOfLevel(row.level)).toBe(SHAPE_OF.get(row.level));
        if (says) walled += 1;
        else open += 1;
      }
    }
    expect(walled).toBeGreaterThan(0);
    expect(open).toBeGreaterThan(0);
    expect(walled + open).toBe(levels.reduce((n, land) => n + land.levels.length, 0));
  });

  it('a level the plan gives no shape is an error, not an open field', () => {
    expect(() => walledLevel(0)).toThrow();
  });
});
