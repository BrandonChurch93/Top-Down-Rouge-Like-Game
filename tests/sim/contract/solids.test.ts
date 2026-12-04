// Contract 2, the one shared helper of the solids (src/sim/contract/solids.ts; game-plan/BALANCE-feel.md
// l.316 to l.332). No number of the game is typed: the sizes are the settings prop_small_radius_L and
// prop_medium_radius_L and the Long solid's row of the plan's own table; the bodies are the rider's radius
// and his speed as the state holds it. Places are built from those sizes.
import { describe, expect, it } from 'vitest';
import { cos, hypot, sin, PI } from '../../../src/core/math';
import { planTable, settingNumber } from '../../../src/data/index';
import {
  firstHit, makeFixture, moveRound, nearestSolid, placeFree, pushOut, slideStep, solidCapsule, solidCircle, solidGap, solidNormal,
  solidTouch, solidsReach, stepSeconds, SOLIDS_REACH_SETTING,
} from '../../../src/sim/contract/index';
import type { Solid, SolidShape } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** The rounding of sums of lengths in L: no size of the game. */
const NEAR = 12;
const EPS = 1 / 10 ** NEAR;

const SMALL = settingNumber('prop_small_radius_L');
const MEDIUM = settingNumber('prop_medium_radius_L');
const BODY = settingNumber('rider_body_radius_L');
const GAP = settingNumber('prop_min_gap_L');

/** The Long solid's two sizes, from the plan's table of the footprint classes (BALANCE-feel.md l.318). */
function longSizes(): { length: number; depth: number } {
  const table = planTable('BALANCE-feel').tables.find((t) => t.header.includes('Prop class') && t.header.includes('Collision shape'));
  if (!table) throw new Error('the plan holds no table of the prop classes');
  const row = table.rows.find((r) => r[table.header.indexOf('Prop class')] === 'Long solid');
  if (!row) throw new Error('the table of the prop classes holds no Long solid');
  const sizes = [...row[table.header.indexOf('Start size (L)')]!.matchAll(/`([0-9.]+) L`/g)].map((m) => Number(m[1]));
  if (sizes.length !== 2 || !sizes.every((n) => n > 0)) throw new Error('the Long solid holds no two sizes');
  return { length: Math.max(...sizes), depth: Math.min(...sizes) };
}
const LONG = longSizes();

const f = makeFixture({});
/** The knight's step of one tick at the speed the state holds. */
const STEP = f.state.build.derived.mountSpeed * stepSeconds();

/** A place that is no round number of L, so that no test passes by lying on an axis. */
const AT = { x: GAP + SMALL, y: 0 - (GAP + MEDIUM) };
/** A turn that is no quarter turn. */
const TURNED = PI / (LONG.length + LONG.depth);

const solid = (id: number, shape: SolidShape): Solid => ({ id, class: shape.kind === 'capsule' ? 'long' : 'medium', shape });
const dot = (ax: number, ay: number, bx: number, by: number): number => ax * bx + ay * by;

describe('contract 2, the solids: the two shapes', () => {
  it('the capsule of the plan: its whole length holds its round ends, its radius is half its depth', () => {
    const c = solidCapsule(AT.x, AT.y, LONG.length, LONG.depth, TURNED);
    const half = (LONG.length - LONG.depth) / 2;
    expect(c).toEqual({ kind: 'capsule', x: AT.x, y: AT.y, hx: half * cos(TURNED), hy: half * sin(TURNED), r: LONG.depth / 2 });
    if (c.kind !== 'capsule') throw new Error('no capsule');
    expect(2 * hypot(c.hx, c.hy) + 2 * c.r).toBeCloseTo(LONG.length, NEAR);
    // A capsule as long as it is deep is a circle: its spine is a point.
    const round = solidCapsule(AT.x, AT.y, LONG.depth, LONG.depth, TURNED);
    expect(solidGap(round, AT.x + GAP, AT.y, BODY)).toBe(solidGap(solidCircle(AT.x, AT.y, LONG.depth / 2), AT.x + GAP, AT.y, BODY));
    expect(firstHit([{ id: 1, class: 'long', shape: round }], AT.x - GAP, AT.y, AT.x, AT.y)?.t).toBeCloseTo((GAP - LONG.depth / 2) / GAP, NEAR);
    expect(() => solidCapsule(0, 0, LONG.depth / 2, LONG.depth, 0)).toThrow();
    expect(() => solidCapsule(0, 0, LONG.length, 0, 0)).toThrow();
  });

  it('the window reaches past the view by the far removal\'s own margin', () => {
    expect(solidsReach(f.data)).toBe(settingNumber(SOLIDS_REACH_SETTING));
    expect(solidsReach(f.data)).toBeGreaterThan(settingNumber('spawn_ring_margin_L'));
  });
});

describe('contract 2, the solids: the distance from a circle to a solid', () => {
  it('a circle: the distance of the centres less both radii, whichever way the body lies', () => {
    for (const r of [SMALL, MEDIUM]) {
      const shape = solidCircle(AT.x, AT.y, r);
      for (const turn of [0, TURNED, PI, PI + TURNED]) {
        const far = r + BODY + GAP;
        const x = AT.x + far * cos(turn);
        const y = AT.y + far * sin(turn);
        expect(solidGap(shape, x, y, BODY)).toBeCloseTo(GAP, NEAR);
        expect(solidGap(shape, x, y)).toBeCloseTo(GAP + BODY, NEAR);
      }
      expect(solidGap(shape, AT.x, AT.y, BODY)).toBe(0 - r - BODY);
    }
  });

  it('a capsule: beside its flank the depth counts, past its end the whole length; turned, the same', () => {
    for (const angle of [0, TURNED, PI / 2, 0 - TURNED]) {
      const shape = solidCapsule(AT.x, AT.y, LONG.length, LONG.depth, angle);
      const ux = cos(angle);
      const uy = sin(angle);
      // Beside the flank, at every place along the spine: square to it.
      for (const along of [0, LONG.length / 2 - LONG.depth / 2, 0 - (LONG.length / 2 - LONG.depth / 2)]) {
        for (const side of [1, -1]) {
          const out = side * (LONG.depth / 2 + BODY + GAP);
          const x = AT.x + ux * along - uy * out;
          const y = AT.y + uy * along + ux * out;
          expect(solidGap(shape, x, y, BODY)).toBeCloseTo(GAP, NEAR);
        }
      }
      // Past each end, along the spine.
      for (const end of [1, -1]) {
        const out = end * (LONG.length / 2 + BODY + GAP);
        expect(solidGap(shape, AT.x + ux * out, AT.y + uy * out, BODY)).toBeCloseTo(GAP, NEAR);
      }
    }
  });
});

describe('contract 2, the solids: the push-out', () => {
  const shapes: SolidShape[] = [solidCircle(AT.x, AT.y, SMALL), solidCircle(AT.x, AT.y, MEDIUM), solidCapsule(AT.x, AT.y, LONG.length, LONG.depth, TURNED)];

  it('a clear place stays as it is; a place inside goes straight out until it touches', () => {
    for (const shape of shapes) {
      const clear = { x: AT.x + LONG.length + BODY, y: AT.y + LONG.length + BODY };
      expect(pushOut(shape, clear.x, clear.y, BODY)).toEqual(clear);
      for (const turn of [0, TURNED, PI / 2, PI + TURNED]) {
        const x = AT.x + (SMALL / 2) * cos(turn);
        const y = AT.y + (SMALL / 2) * sin(turn);
        expect(solidGap(shape, x, y, BODY)).toBeLessThan(0);
        const n = solidNormal(shape, x, y);
        expect(hypot(n.x, n.y)).toBeCloseTo(1, NEAR);
        const out = pushOut(shape, x, y, BODY);
        expect(solidGap(shape, out.x, out.y, BODY)).toBeCloseTo(0, NEAR);
        // Straight out: along the way out of the place it stood, and no step along the edge.
        const moved = hypot(out.x - x, out.y - y);
        expect(dot(out.x - x, out.y - y, n.x, n.y)).toBeCloseTo(moved, NEAR);
        expect(moved).toBeCloseTo(0 - solidGap(shape, x, y, BODY), NEAR);
        // With a clearance asked: clear by that much.
        const wide = pushOut(shape, x, y, BODY, GAP);
        expect(solidGap(shape, wide.x, wide.y, BODY)).toBeCloseTo(GAP, NEAR);
      }
    }
  });

  it('the touch: null when clear; else the place put back to and the way out there, as the push-out and the normal give them', () => {
    for (const shape of shapes) {
      expect(solidTouch(shape, AT.x + LONG.length + BODY, AT.y + LONG.length + BODY, BODY)).toBeNull();
      for (const turn of [0, TURNED, PI / 2, PI + TURNED]) {
        const x = AT.x + (SMALL / 2) * cos(turn);
        const y = AT.y + (SMALL / 2) * sin(turn);
        const touch = solidTouch(shape, x, y, BODY);
        const out = pushOut(shape, x, y, BODY);
        const n = solidNormal(shape, x, y);
        expect(touch).toEqual({ x: out.x, y: out.y, nx: n.x, ny: n.y });
        // The part of a velocity along the edge: what is left when the part along the way out is taken off.
        const along = { x: STEP - dot(STEP, STEP, touch!.nx, touch!.ny) * touch!.nx, y: STEP - dot(STEP, STEP, touch!.nx, touch!.ny) * touch!.ny };
        expect(dot(along.x, along.y, touch!.nx, touch!.ny)).toBeCloseTo(0, NEAR);
      }
    }
  });

  it('a centre on the spine itself goes out square to the spine, the same way every time', () => {
    for (const shape of shapes) {
      const a = pushOut(shape, AT.x, AT.y, BODY);
      const b = pushOut(shape, AT.x, AT.y, BODY);
      expect(a).toEqual(b);
      expect(solidGap(shape, a.x, a.y, BODY)).toBeCloseTo(0, NEAR);
      if (shape.kind === 'capsule') expect(dot(a.x - AT.x, a.y - AT.y, shape.hx, shape.hy)).toBeCloseTo(0, NEAR);
    }
  });
});

describe('contract 2, the solids: the tangent slide (l.330)', () => {
  it('a step whose end is clear is the step', () => {
    const shape = solidCircle(AT.x, AT.y, MEDIUM);
    const x = AT.x - MEDIUM - BODY - GAP;
    expect(slideStep(shape, x, AT.y, BODY, STEP, STEP)).toEqual({ x: STEP, y: STEP });
  });

  it('riding diagonally into a pillar keeps the whole part of the step along its edge and never enters it', () => {
    for (const r of [SMALL, MEDIUM]) {
      const shape = solidCircle(AT.x, AT.y, r);
      const x = AT.x - r - BODY;
      const y = AT.y;
      const dx = STEP * cos(PI / 4);
      const dy = STEP * sin(PI / 4);
      const s = slideStep(shape, x, y, BODY, dx, dy);
      const n = solidNormal(shape, x + s.x, y + s.y);
      // Along the edge where he ends: the whole of what he asked. Into the pillar: nothing.
      expect(dot(s.x, s.y, 0 - n.y, n.x)).toBeCloseTo(dot(dx, dy, 0 - n.y, n.x), NEAR);
      expect(dot(dx, dy, n.x, n.y)).toBeLessThan(0);
      expect(dot(s.x, s.y, n.x, n.y)).toBeGreaterThan(dot(dx, dy, n.x, n.y));
      expect(solidGap(shape, x + s.x, y + s.y, BODY)).toBeCloseTo(0, NEAR);
    }
  });

  it('along the flank of a long solid the step along the spine is kept whole and the step across is taken off', () => {
    for (const angle of [0, TURNED]) {
      const shape = solidCapsule(AT.x, AT.y, LONG.length, LONG.depth, angle);
      const ux = cos(angle);
      const uy = sin(angle);
      const out = LONG.depth / 2 + BODY;
      const x = AT.x - uy * out;
      const y = AT.y + ux * out;
      // The step asked: along the spine and into the flank in equal parts.
      const dx = STEP * (ux + uy);
      const dy = STEP * (uy - ux);
      const s = slideStep(shape, x, y, BODY, dx, dy);
      expect(dot(s.x, s.y, ux, uy)).toBeCloseTo(dot(dx, dy, ux, uy), NEAR);
      expect(dot(s.x, s.y, 0 - uy, ux)).toBeCloseTo(0, NEAR);
    }
  });

  it('the knight who rides at a pillar a little off its middle glides past it and is never inside it', () => {
    for (const r of [SMALL, MEDIUM]) {
      const solids = [solid(1, solidCircle(AT.x, AT.y, r))];
      const start = AT.x - r - BODY - GAP;
      let at = { x: start, y: AT.y + STEP };
      // The way there and round, with room to spare: twice the straight way to its far side, in steps.
      const steps = Math.ceil((2 * (2 * (r + BODY) + 2 * GAP)) / STEP);
      let deepest = 0;
      for (let i = 0; i < steps; i++) {
        at = moveRound(solids, at.x, at.y, BODY, STEP, 0);
        deepest = Math.min(deepest, solidGap(solids[0]!.shape, at.x, at.y, BODY));
      }
      expect(deepest).toBeGreaterThan(0 - EPS);
      expect(at.x).toBeGreaterThan(AT.x + r + BODY);
    }
  });
});

describe('contract 2, the solids: a whole step, a free place, the nearest', () => {
  // Two solids as near as the plan lets them stand (prop_min_gap_L between their edges).
  const left = solid(3, solidCircle(AT.x, AT.y, MEDIUM));
  const right = solid(7, solidCapsule(AT.x + MEDIUM + GAP + LONG.depth / 2, AT.y, LONG.length, LONG.depth, PI / 2));
  const both = [left, right];

  it('no list, or a step that meets nothing, is the step itself', () => {
    expect(moveRound([], AT.x, AT.y, BODY, STEP, 0 - STEP)).toEqual({ x: AT.x + STEP, y: AT.y - STEP });
    const mid = AT.x + MEDIUM + GAP / 2;
    expect(moveRound(both, mid, AT.y, BODY, STEP, STEP)).toEqual({ x: mid + STEP, y: AT.y + STEP });
  });

  it('a step into one of two is slid past that one; the list is not changed', () => {
    const before = JSON.stringify(both);
    const x = AT.x + MEDIUM + BODY;
    const end = moveRound(both, x, AT.y, BODY, 0 - STEP, STEP);
    const alone = slideStep(left.shape, x, AT.y, BODY, 0 - STEP, STEP);
    expect(end.x).toBeCloseTo(x + alone.x, NEAR);
    expect(end.y).toBeCloseTo(AT.y + alone.y, NEAR);
    expect(solidGap(left.shape, end.x, end.y, BODY)).toBeCloseTo(0, NEAR);
    expect(JSON.stringify(both)).toBe(before);
  });

  it('a place is free when it is clear of every solid; touching is free, and not when a clearance is asked', () => {
    const mid = AT.x + MEDIUM + GAP / 2;
    expect(placeFree([], AT.x, AT.y, BODY)).toBe(true);
    expect(placeFree(both, mid, AT.y, BODY)).toBe(true);
    expect(placeFree(both, mid, AT.y, BODY, GAP / 2 - BODY - EPS)).toBe(true);
    expect(placeFree(both, mid, AT.y, BODY, GAP / 2)).toBe(false);
    expect(placeFree(both, AT.x, AT.y, BODY)).toBe(false);
    expect(placeFree(both, right.shape.x, right.shape.y, BODY)).toBe(false);
    // Touching the first of them, a hair out.
    const touching = pushOut(left.shape, AT.x - MEDIUM, AT.y, BODY, EPS);
    expect(placeFree(both, touching.x, touching.y, BODY)).toBe(true);
    expect(placeFree(both, touching.x, touching.y, BODY, GAP)).toBe(false);
  });

  it('the nearest solid and its gap; none in an empty list; on a tie the first of the list', () => {
    expect(nearestSolid([], AT.x, AT.y)).toBeNull();
    const nearLeft = nearestSolid(both, AT.x + MEDIUM + GAP / 4, AT.y, 0);
    expect(nearLeft?.solid).toBe(left);
    expect(nearLeft?.gap).toBeCloseTo(GAP / 4, NEAR);
    const nearRight = nearestSolid(both, AT.x + MEDIUM + GAP - GAP / 4, AT.y, 0);
    expect(nearRight?.solid).toBe(right);
    expect(nearRight?.gap).toBeCloseTo(GAP / 4, NEAR);
    const twin = solid(9, left.shape);
    expect(nearestSolid([left, twin], AT.x, AT.y - GAP)?.solid).toBe(left);
    expect(nearestSolid([twin, left], AT.x, AT.y - GAP)?.solid).toBe(twin);
  });
});

describe('contract 2, the solids: the first hit of a segment (the feelers of l.331, the way out\'s path)', () => {
  const pillar = solid(2, solidCircle(AT.x, AT.y, MEDIUM));
  const from = AT.x - MEDIUM - GAP;

  it('a ray at a pillar meets it at its edge; a body of a radius meets it that much sooner', () => {
    const length = 2 * (MEDIUM + GAP);
    const ray = firstHit([pillar], from, AT.y, from + length, AT.y);
    expect(ray?.solid).toBe(pillar);
    expect(ray!.t * length).toBeCloseTo(GAP, NEAR);
    expect({ x: ray!.x, y: ray!.y }).toEqual({ x: from + length * ray!.t, y: AT.y });
    expect(ray!.nx).toBeCloseTo(-1, NEAR);
    expect(ray!.ny).toBeCloseTo(0, NEAR);
    const body = firstHit([pillar], from, AT.y, from + length, AT.y, BODY);
    expect(body!.t * length).toBeCloseTo(GAP - BODY, NEAR);
    expect(solidGap(pillar.shape, body!.x, body!.y, BODY)).toBeCloseTo(0, NEAR);
  });

  it('too short, pointing away, passing beside or a hair clear of the edge: the way is clear', () => {
    expect(firstHit([pillar], from, AT.y, from + GAP / 2, AT.y)).toBeNull();
    expect(firstHit([pillar], from, AT.y, from - GAP, AT.y)).toBeNull();
    expect(firstHit([pillar], from, AT.y + MEDIUM + GAP, from + 2 * (MEDIUM + GAP), AT.y + MEDIUM + GAP)).toBeNull();
    expect(firstHit([pillar], from, AT.y + MEDIUM + EPS, from + 2 * (MEDIUM + GAP), AT.y + MEDIUM + EPS)).toBeNull();
    expect(firstHit([], from, AT.y, AT.x, AT.y)).toBeNull();
    // From a hair outside its edge, going away.
    const edge = pushOut(pillar.shape, AT.x - MEDIUM, AT.y, 0, EPS);
    expect(firstHit([pillar], edge.x, edge.y, from, AT.y)).toBeNull();
    // No path at all, outside.
    expect(firstHit([pillar], from, AT.y, from, AT.y)).toBeNull();
  });

  it('a path that starts inside a solid meets it at once', () => {
    const hit = firstHit([pillar], AT.x + MEDIUM / 2, AT.y, AT.x + MEDIUM + GAP, AT.y);
    expect(hit?.t).toBe(0);
    expect({ x: hit!.x, y: hit!.y }).toEqual({ x: AT.x + MEDIUM / 2, y: AT.y });
    expect(firstHit([pillar], AT.x, AT.y, AT.x, AT.y)?.t).toBe(0);
    // A body that overlaps it at the start, though its centre is outside.
    expect(firstHit([pillar], AT.x - MEDIUM - BODY / 2, AT.y, from, AT.y, BODY)?.t).toBe(0);
  });

  it('a long solid: square at its flank the depth counts, along its spine the whole length; turned, the same', () => {
    for (const angle of [0, TURNED, PI / 2]) {
      const wall = solid(4, solidCapsule(AT.x, AT.y, LONG.length, LONG.depth, angle));
      const ux = cos(angle);
      const uy = sin(angle);
      const reach = LONG.length + GAP;
      // Square at the flank, off the middle of the spine.
      const along = (LONG.length - LONG.depth) / 4;
      const fx = AT.x + ux * along - uy * reach;
      const fy = AT.y + uy * along + ux * reach;
      const flank = firstHit([wall], fx, fy, AT.x + ux * along, AT.y + uy * along, BODY);
      expect(flank!.t * reach).toBeCloseTo(reach - LONG.depth / 2 - BODY, NEAR);
      expect(dot(flank!.nx, flank!.ny, 0 - uy, ux)).toBeCloseTo(1, NEAR);
      // Along the spine, at its end.
      const end = firstHit([wall], AT.x + ux * reach, AT.y + uy * reach, AT.x, AT.y, BODY);
      expect(end!.t * reach).toBeCloseTo(reach - LONG.length / 2 - BODY, NEAR);
      expect(dot(end!.nx, end!.ny, ux, uy)).toBeCloseTo(1, NEAR);
      // Slanting at the round end: where it meets it, it touches.
      const slant = firstHit([wall], AT.x + ux * reach - uy * reach, AT.y + uy * reach + ux * reach, AT.x + ux * (LONG.length / 2 - LONG.depth / 2), AT.y + uy * (LONG.length / 2 - LONG.depth / 2), BODY);
      expect(solidGap(wall.shape, slant!.x, slant!.y, BODY)).toBeCloseTo(0, NEAR);
      // Beside it, along it: clear.
      const off = LONG.depth / 2 + BODY + EPS;
      expect(firstHit([wall], AT.x - ux * reach - uy * off, AT.y - uy * reach + ux * off, AT.x + ux * reach - uy * off, AT.y + uy * reach + ux * off, BODY)).toBeNull();
    }
  });

  it('of two on the way the nearer is met, wherever it stands in the list; on a tie the first of the list', () => {
    const near = solid(8, solidCircle(AT.x, AT.y, SMALL));
    const farther = solid(5, solidCircle(AT.x + SMALL + GAP + MEDIUM, AT.y, MEDIUM));
    const to = farther.shape.x + MEDIUM + GAP;
    const start = AT.x - SMALL - GAP;
    expect(firstHit([farther, near], start, AT.y, to, AT.y)?.solid).toBe(near);
    expect(firstHit([near, farther], start, AT.y, to, AT.y)?.solid).toBe(near);
    expect(firstHit([farther, near], to, AT.y, start, AT.y)?.solid).toBe(farther);
    const twin = solid(6, near.shape);
    expect(firstHit([twin, near], start, AT.y, to, AT.y)?.solid).toBe(twin);
    expect(firstHit([near, twin], start, AT.y, to, AT.y)?.solid).toBe(near);
  });
});
