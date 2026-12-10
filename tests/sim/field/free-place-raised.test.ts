// freePlace and freePlaceAlong beside a solid laid for a time (Contract 3, S1: field.raise; a Sand Ridge,
// game-plan/ENEMIES-behaviours.md l.561, which asks of a ridge "at least one route around a tip" and so lets
// its other side stand nearer a wall or a solid than a thing's own width and the pad).
//  (1) freePlace on a walled map: a thing pushed out of a raised solid that stands beside a wall is still
//      whole inside the walls (game-plan/BALANCE-build.md l.132, "Breakables exist only while legal on
//      playable floor"; game-plan/BALANCE-feel.md l.398, "strictly inside the map walls"; the field's own word
//      at freePlace: "On a walled map the thing is first held whole inside the walls ... the loop holds that
//      too"). The level's own solids stand prop_min_gap_L from a wall (l.324), so none of them asks this.
//  (2) freePlaceAlong: where the way out of one solid ends in the pad of the next, the place given is free of
//      both, whichever of the two the field lists first (src/sim/contract/modules.ts, FieldModule.
//      freePlaceAlong: "a place it gives is one freePlace leaves as it is. It reads the laid solids and the
//      live barriers within one cell's side of `pos`").
// Found by the sweep of Dec 9, 2026: with the hold after the push taken out of freePlace, with freePlaceAlong
// reading no farther than the thing's own pad, and with its loop cut to one pass, every test was green.
// No number of the game is typed: every length is a setting's, a sum of settings or the level's own bound.
import { describe, expect, it, vi } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { levelId, solidGap } from '../../../src/sim/contract/index';
import type { Bounds, Solid, SolidShape, Vec } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { OPEN_FIELD } from '../../../src/sim/field/maps';
import { freePlace, freePlaceAlong, solidsNear, wayClear } from '../../../src/sim/field/solids';
import { BED_SEEDS } from '../integration/bed';
import { TEST_LIMIT_MS } from '../rider/ride-limit';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
/** The raised solid's radius: a small prop's. */
const R = settingNumber('prop_small_radius_L');
/** The radii of the things placed: a gem's (none), a breakable's, the knight's, an elite's. */
const RADII = [0, R, settingNumber('rider_body_radius_L'), settingNumber('enemy_elite_body_radius_L')];
const WIDEST = Math.max(...RADII);
/** A hair of a length: what the arithmetic of a place may be off by. */
const hair = (size: number): number => Math.sqrt(Number.EPSILON) * Math.max(1, Math.abs(size));
const never = Number.MAX_SAFE_INTEGER;
const circle = (at: Vec): SolidShape => ({ kind: 'circle', x: at.x, y: at.y, r: R });
const raise = (f: FieldFixture, at: Vec): number => field.raise(f.state, f.ctx, { shape: circle(at), until: never, owner: 'enemies' });
const ofEdge = (s: Solid): boolean => s.class === 'wall' || s.class === 'gate';

/** The land whose levels are asked. */
const LAND = 1;
/** The plan's levels and their map shapes (GAME-PLAN-systems.md, How the ten levels differ). */
const SHAPE_OF: ReadonlyMap<number, string> = ((): Map<number, string> => {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  return new Map(table.rows.map((row) => [Number(row[table.header.indexOf('Level')]), row[table.header.indexOf('Map shape')] as string]));
})();
const WALLED = [...SHAPE_OF.keys()].filter((l) => SHAPE_OF.get(l) !== OPEN_FIELD);

describe('freePlace beside a wall, under a solid laid for a time (BALANCE-build.md l.132; BALANCE-feel.md l.398)', () => {
  it('the land asked holds walled levels', () => {
    expect(WALLED.length).toBeGreaterThan(0);
  });

  for (const level of WALLED) {
    it(`level ${level} (${SHAPE_OF.get(level)}): at each wall along x, a thing of each radius pushed out of the raised solid toward the wall is given back whole inside the walls, and from its far side it goes clear of it`, () => {
      const f = fieldFixture({ level: levelId({ land: LAND, level }) }, {}, BED_SEEDS[0]);
      const b = f.state.field.bounds as Bounds;
      const clear = wayClear(f.ctx);
      // The ground between the raised solid's edge and the wall's face: half the pad, less than any thing's pad.
      const ground = clear / TWO;
      const sides = [{ face: b.y0, way: -1 }, { face: b.y1, way: 1 }].filter((s): s is { face: number; way: number } => s.face !== null);
      expect(sides).toHaveLength(TWO);
      for (const side of sides) {
        const y = side.face - side.way * (ground + R);
        // A place along the wall with no solid of the level itself within the widest thing's whole way out.
        const wide = (R + WIDEST + clear) * TWO;
        let x = 0;
        while (solidsNear(f.state, f.ctx, { x, y }, wide).some((s) => !ofEdge(s))) x += wide;
        const at = { x, y };
        raise(f, at);
        for (const radius of RADII) {
          // The bed: with no wall the push would end past where the thing may lie.
          expect(ground, `radius ${radius}: the bed`).toBeLessThan(clear + radius + radius);
          const to = freePlace(f.state, f.ctx, { x: at.x, y: at.y + side.way * hair(at.y) }, radius);
          expect((side.face - to.y) * side.way, `radius ${radius} at the wall ${side.face}: given ${to.x}, ${to.y}`).toBeGreaterThanOrEqual(radius - hair(side.face));
          if (b.x0 !== null && b.x1 !== null) {
            expect(to.x - radius).toBeGreaterThanOrEqual(b.x0 - hair(b.x0));
            expect(to.x + radius).toBeLessThanOrEqual(b.x1 + hair(b.x1));
          }
          // From its far side the thing goes out away from the wall, clear of the solid by the pad.
          const away = freePlace(f.state, f.ctx, { x: at.x, y: at.y - side.way * hair(at.y) }, radius);
          expect(solidGap(circle(at), away.x, away.y, radius)).toBeGreaterThanOrEqual(clear - hair(clear));
          expect((side.face - away.y) * side.way).toBeGreaterThan(ground + R);
        }
      }
    });
  }
});

describe('freePlace where the ground between a raised solid and a wall is narrower than the thing (OWED O2267; BALANCE-feel.md l.326, l.398; BALANCE-build.md l.132)', () => {
  /** How far a place is from another. */
  const apart = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
  /** Whole inside the walls of the level: the thing's edge at a wall's face at the nearest. */
  function inside(b: Bounds, to: Vec, radius: number, word: string): void {
    for (const [lo, hi, v] of [[b.x0, b.x1, to.x], [b.y0, b.y1, to.y]] as const) {
      if (lo !== null) expect(v - radius, word).toBeGreaterThanOrEqual(lo - hair(lo));
      if (hi !== null) expect(v + radius, word).toBeLessThanOrEqual(hi + hair(hi));
    }
  }
  /** A place along a wall at `y` with no solid of the level itself within the widest thing's whole way out. */
  function quietAt(f: FieldFixture, y: number, wide: number): Vec {
    let x = 0;
    while (solidsNear(f.state, f.ctx, { x, y }, wide).some((s) => !ofEdge(s))) x += wide;
    return { x, y };
  }

  for (const level of WALLED) {
    it(`level ${level} (${SHAPE_OF.get(level)}): at each wall along x, a thing of each radius pushed out of the raised solid toward the wall is given back free of the solid by the knight's way, whole inside the walls, no farther off than the solid's far side, and freePlace leaves that place as it is`, () => {
      const f = fieldFixture({ level: levelId({ land: LAND, level }) }, {}, BED_SEEDS[0]);
      const b = f.state.field.bounds as Bounds;
      const clear = wayClear(f.ctx);
      const ground = clear / TWO;
      const sides = [{ face: b.y0, way: -1 }, { face: b.y1, way: 1 }].filter((s): s is { face: number; way: number } => s.face !== null);
      expect(sides).toHaveLength(TWO);
      for (const side of sides) {
        const wide = (R + WIDEST + clear) * TWO;
        const at = quietAt(f, side.face - side.way * (ground + R), wide);
        const id = raise(f, at);
        for (const radius of RADII) {
          const word = `radius ${radius} at the wall ${side.face}`;
          // The bed: the ground between the solid and the wall does not hold the thing and its pad.
          expect(ground, `${word}: the bed`).toBeLessThan(clear + radius + radius);
          const pos = { x: at.x, y: at.y + side.way * hair(at.y) };
          const to = freePlace(f.state, f.ctx, pos, radius);
          expect(solidGap(circle(at), to.x, to.y, radius), `${word}: given ${to.x}, ${to.y}`).toBeGreaterThanOrEqual(clear - hair(clear));
          inside(b, to, radius, word);
          // The nearest of the ways there are: never farther than the solid's far side from the wall.
          expect(apart(to, pos), word).toBeLessThanOrEqual(R + radius + clear + hair(at.x));
          const kept = freePlace(f.state, f.ctx, to, radius);
          expect(apart(kept, to), word).toBeLessThanOrEqual(hair(to.x));
        }
        expect(field.lower(f.state, f.ctx, id)).toBe(true);
      }
    });

    it(`level ${level} (${SHAPE_OF.get(level)}): at every wall of the level a thing that lay to one side of the solid's middle goes along the wall to that side, against the wall still: the nearest of the ways`, () => {
      const f = fieldFixture({ level: levelId({ land: LAND, level }) }, {}, BED_SEEDS[0]);
      const b = f.state.field.bounds as Bounds;
      const clear = wayClear(f.ctx);
      const ground = clear / TWO;
      // Each wall by its face, the way out through it, and whether it runs along x (its face a y) or along y.
      const sides = [
        { face: b.y0, way: -1, alongX: true }, { face: b.y1, way: 1, alongX: true },
        { face: b.x0, way: -1, alongX: false }, { face: b.x1, way: 1, alongX: false },
      ].filter((s): s is { face: number; way: number; alongX: boolean } => s.face !== null);
      expect(sides.length).toBeGreaterThanOrEqual(TWO);
      let held = 0;
      for (const side of sides) {
        // A place by (along the wall, across it).
        const place = (along: number, across: number): Vec => (side.alongX ? { x: along, y: across } : { x: across, y: along });
        const across = (p: Vec): number => (side.alongX ? p.y : p.x);
        const along = (p: Vec): number => (side.alongX ? p.x : p.y);
        const wide = (R + WIDEST + clear) * TWO;
        const middle = side.face - side.way * (ground + R);
        let a = 0;
        while (solidsNear(f.state, f.ctx, place(a, middle), wide).some((s) => !ofEdge(s))) a += wide;
        const at = place(a, middle);
        const id = raise(f, at);
        for (const radius of RADII) {
          for (const to of [-1, 1]) {
            const word = `radius ${radius} at the wall ${side.alongX ? 'y' : 'x'} = ${side.face}, to the side ${to}`;
            // Half the solid's radius to the side and as much toward the wall.
            const pos = place(a + to * R / TWO, middle + side.way * R / TWO);
            const given = freePlace(f.state, f.ctx, pos, radius);
            expect(solidGap(circle(at), given.x, given.y, radius), `${word}: given ${given.x}, ${given.y}`).toBeGreaterThanOrEqual(clear - hair(clear));
            inside(b, given, radius, word);
            expect((along(given) - a) * to, `${word}: given ${given.x}, ${given.y}`).toBeGreaterThan(0);
            // The straight way out of the solid from where it lay: where that ends inside the walls it is the
            // place; where it ends through the wall the thing lies against the wall still, gone along it.
            const reach = (R + radius + clear) / Math.sqrt(TWO);
            const straight = place(a + to * reach, middle + side.way * reach);
            if ((side.face - across(straight)) * side.way >= radius) expect(apart(given, straight), word).toBeLessThanOrEqual(hair(a));
            else {
              held += 1;
              expect((side.face - across(given)) * side.way, word).toBeLessThanOrEqual(radius + hair(side.face));
            }
            // Nearer than the solid's far side from the wall, the way straight off it.
            expect(apart(given, pos), word).toBeLessThan(apart(place(along(pos), middle - side.way * (R + radius + clear)), pos));
          }
        }
        expect(field.lower(f.state, f.ctx, id)).toBe(true);
      }
      // The bed: on both sides of every wall a thing with a body is held by the wall.
      expect(held).toBeGreaterThanOrEqual(sides.length * TWO);
    });

    it(`level ${level} (${SHAPE_OF.get(level)}): a breakable that lies between the wall and a solid as it is raised is moved off the solid, whole inside the walls`, () => {
      const f = fieldFixture({ level: levelId({ land: LAND, level }) }, {}, BED_SEEDS[0]);
      const b = f.state.field.bounds as Bounds;
      const clear = wayClear(f.ctx);
      const ground = clear / TWO;
      const face = b.y1 as number;
      const at = quietAt(f, face - (ground + R), (R + R + clear) * TWO);
      // The breakable lies against the wall, the solid's middle under its edge.
      const prop = { id: 0, pos: { x: at.x, y: face - R }, kind: 'standard', hp: 0, radius: R };
      f.state.field.props.push(prop);
      raise(f, at);
      const lies = f.state.field.props[0]!.pos;
      expect(solidGap(circle(at), lies.x, lies.y, R), `it lies at ${lies.x}, ${lies.y}`).toBeGreaterThanOrEqual(clear - hair(clear));
      inside(b, lies, R, 'the breakable');
    });
  }

  it('in each corner of a walled yard a thing of each radius under a solid raised in the corner is given back free of it and whole inside the walls', () => {
    const yards = WALLED.filter((l) => {
      const b = fieldFixture({ level: levelId({ land: LAND, level: l }) }).state.field.bounds as Bounds;
      return b.x0 !== null && b.x1 !== null && b.y0 !== null && b.y1 !== null;
    });
    expect(yards.length).toBeGreaterThan(0);
    for (const level of yards) {
      const f = fieldFixture({ level: levelId({ land: LAND, level }) }, {}, BED_SEEDS[0]);
      const b = f.state.field.bounds as Bounds;
      const clear = wayClear(f.ctx);
      const ground = clear / TWO;
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          const at = { x: (sx > 0 ? b.x1! : b.x0!) - sx * (ground + R), y: (sy > 0 ? b.y1! : b.y0!) - sy * (ground + R) };
          // The bed: no solid of the level itself in the corner.
          expect(solidsNear(f.state, f.ctx, at, (R + WIDEST + clear) * TWO).filter((s) => !ofEdge(s)), `level ${level}, corner ${sx}, ${sy}: the bed`).toEqual([]);
          const id = raise(f, at);
          for (const radius of RADII) {
            const word = `level ${level}, corner ${sx}, ${sy}, radius ${radius}`;
            const to = freePlace(f.state, f.ctx, { x: at.x + sx * hair(at.x), y: at.y + sy * hair(at.y) }, radius);
            expect(solidGap(circle(at), to.x, to.y, radius), `${word}: given ${to.x}, ${to.y}`).toBeGreaterThanOrEqual(clear - hair(clear));
            inside(b, to, radius, word);
          }
          expect(field.lower(f.state, f.ctx, id)).toBe(true);
        }
      }
    }
  });
});

describe('freePlaceAlong where the way out of one solid ends in the pad of the next (Contract 3B, FieldModule.freePlaceAlong)', () => {
  for (const farFirst of [false, true]) {
    for (const radius of RADII) {
      it(`a thing of radius ${radius} under the near one, the ${farFirst ? 'far' : 'near'} one raised first: the place given is free of both, lies on the way, and freePlace leaves it as it is`, () => {
        const f = fieldFixture();
        const clear = wayClear(f.ctx);
        const rho = radius + clear;
        // A place of the open field with no solid of the level within the whole of what is asked.
        const wide = (R + rho) * TWO * TWO;
        const at = freePlace(f.state, f.ctx, { x: f.state.view.w, y: 0 }, wide);
        expect(solidsNear(f.state, f.ctx, at, wide)).toEqual([]);
        // The far one: past the thing's own pad from where it lies, and nearer than the two pads together.
        const apart = ((R + rho) * (TWO + 1)) / TWO;
        const far = { x: at.x + apart, y: at.y };
        for (const p of farFirst ? [far, at] : [at, far]) raise(f, p);
        const pos = { x: at.x + hair(at.x), y: at.y };
        // The bed: the far one is not within the thing's own pad of where it lies, and the near one's way out ends in the far one's pad.
        expect(solidGap(circle(far), pos.x, pos.y, 0)).toBeGreaterThan(rho);
        expect(solidGap(circle(far), at.x + R + rho, at.y, rho)).toBeLessThan(0);
        const to = freePlaceAlong(f.state, f.ctx, pos, radius, 1, 0);
        expect(to.y).toBe(pos.y);
        expect(to.x).toBeGreaterThan(pos.x);
        for (const p of [at, far]) expect(solidGap(circle(p), to.x, to.y, radius), `given ${to.x}, ${to.y}`).toBeGreaterThanOrEqual(clear - hair(clear));
        const kept = freePlace(f.state, f.ctx, to, radius);
        expect(Math.abs(kept.x - to.x) + Math.abs(kept.y - to.y)).toBeLessThanOrEqual(hair(to.x));
      });
    }
  }
});

describe('freePlace where the way out of one raised solid ends in the pad of the next (Contract 3B, FieldModule.freePlace: "free of every solid")', () => {
  for (const farFirst of [false, true]) {
    for (const radius of RADII) {
      it(`a thing of radius ${radius} under the near one, the ${farFirst ? 'far' : 'near'} one raised first: the place given is free of both by the knight's way, and freePlace leaves it as it is`, () => {
        const f = fieldFixture();
        const clear = wayClear(f.ctx);
        const rho = radius + clear;
        // A place of the open field with no solid of the level within the whole of what is asked.
        const wide = (R + rho) * TWO * TWO;
        const at = freePlace(f.state, f.ctx, { x: f.state.view.w, y: 0 }, wide);
        expect(solidsNear(f.state, f.ctx, at, wide)).toEqual([]);
        // The far one: past the thing's own pad from where it lies, and nearer than the two pads together.
        const apart = ((R + rho) * (TWO + 1)) / TWO;
        const far = { x: at.x + apart, y: at.y };
        for (const p of farFirst ? [far, at] : [at, far]) raise(f, p);
        // The thing lies half the near one's radius toward the far one: its nearest way out is toward it.
        const pos = { x: at.x + R / TWO, y: at.y };
        // The bed: the far one is not within the thing's own pad of where it lies, and the near one's way out ends in the far one's pad.
        expect(solidGap(circle(far), pos.x, pos.y, 0)).toBeGreaterThan(rho);
        expect(solidGap(circle(far), at.x + R + rho, at.y, rho)).toBeLessThan(0);
        const to = freePlace(f.state, f.ctx, pos, radius);
        for (const p of [at, far]) expect(solidGap(circle(p), to.x, to.y, radius), `given ${to.x}, ${to.y}`).toBeGreaterThanOrEqual(clear - hair(clear));
        // No farther off, by the straight line, than the way out of the near one on its other side, past the place it lay.
        expect(Math.sqrt((to.x - pos.x) * (to.x - pos.x) + (to.y - pos.y) * (to.y - pos.y))).toBeLessThanOrEqual(R + rho + R / TWO + hair(at.x));
        const kept = freePlace(f.state, f.ctx, to, radius);
        expect(Math.abs(kept.x - to.x) + Math.abs(kept.y - to.y)).toBeLessThanOrEqual(hair(to.x));
      });
    }
  }
});
