// The solids a body is far from are not asked of the solids' helper, and no answer moves by it (the keeper's
// row O706; src/sim/enemies/near.ts). Each of the three callers is asked here beside its plain asking, the
// code index.ts had before the row, written out below: the feelers of a walk over the whole list, the step of
// a walk and the putting out after the crowd's push by the contract's moveRound over the whole list. The
// answers are laid side by side as the eight bytes of each number, so +0 and -0, and a last bit, are told
// apart; the form is that of tests/sim/contract/solids-same.test.ts, where the helper is held to its own plain
// reading.
//
// No number of the game is typed: the sizes are the settings prop_small_radius_L, prop_medium_radius_L,
// prop_min_gap_L and rider_body_radius_L; the feelers' length and count are the plan's own (planNumber); the
// places are drawn on a ground of the window's own reach for each solid (SOLIDS_REACH_SETTING) from a named
// stream of src/core/rng.ts under the bed's seeds. How many cases are drawn is a size of this test and no
// number of the game. No bed is laid and no view is read: the test holds at every view alike.
import { describe, expect, it } from 'vitest';
import { PI } from '../../../src/core/math';
import { Stream } from '../../../src/core/rng';
import { settingNumber } from '../../../src/data/index';
import { firstHit, moveRound, solidCapsule, solidCircle, solidGap, SOLIDS_REACH_SETTING } from '../../../src/sim/contract/index';
import type { Solid, SolidHit, SolidShape, Vec } from '../../../src/sim/contract/index';
import { feel, nearSolids, stepRound } from '../../../src/sim/enemies/near';
import { planNumber } from '../../../src/sim/enemies/plan';
import { BED_SEEDS } from '../integration/bed';
import { readLimit } from '../integration/limits';

readLimit();

const SMALL = settingNumber('prop_small_radius_L');
const MEDIUM = settingNumber('prop_medium_radius_L');
const BODY = settingNumber('rider_body_radius_L');
const GAP = settingNumber('prop_min_gap_L');
const REACH = settingNumber(SOLIDS_REACH_SETTING);
const AHEAD = planNumber('feeler_ahead_L');
const RAYS = planNumber('feeler_rays');

/** The sizes of this test: how many fields are laid for a seed, how many solids in one, how many cases asked of one. */
const FIELDS = 12;
const SOLIDS = 14;
const CASES = 400;
/** The ground a field is laid on: the window's reach for every solid of it, each way, so that most places are far from most solids. */
const SPAN = REACH * SOLIDS;

/** The eight bytes of a number, as text: two numbers are the same number only when these are the same. */
function bytes(n: number): string {
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, n);
  return view.getBigUint64(0).toString(16);
}

/** An answer as text: every number by its bytes, a solid by its id, null as null. */
function told(answer: SolidHit | Vec | null): string {
  if (answer === null) return 'null';
  const parts: string[] = [];
  for (const [key, value] of Object.entries(answer)) {
    parts.push(`${key}:${key === 'solid' ? String((value as Solid).id) : bytes(value as number)}`);
  }
  return parts.join(' ');
}

const solid = (id: number, shape: SolidShape): Solid => ({ id, class: shape.kind === 'capsule' ? 'long' : 'medium', shape });

/** A field of solids: circles of the two sizes, capsules at any turn and along each axis, and those whose spine is a point. */
function fieldOf(stream: Stream): Solid[] {
  const out: Solid[] = [];
  for (let i = 0; i < SOLIDS; i++) {
    const x = stream.range(0 - SPAN, SPAN);
    const y = stream.range(0 - SPAN, SPAN);
    const r = stream.next() < 1 / 2 ? SMALL : MEDIUM;
    const kind = stream.int(5);
    if (kind === 0) out.push(solid(i, solidCircle(x, y, r)));
    else if (kind === 1) out.push(solid(i, solidCapsule(x, y, 2 * r + stream.range(GAP, REACH), 2 * r, stream.range(0 - PI, PI))));
    else if (kind === 2) out.push(solid(i, { kind: 'capsule', x, y, hx: stream.range(GAP, REACH), hy: 0, r }));
    else if (kind === 3) out.push(solid(i, { kind: 'capsule', x, y, hx: 0, hy: 0 - stream.range(GAP, REACH), r }));
    else out.push(solid(i, { kind: 'capsule', x, y, hx: 0, hy: 0, r }));
  }
  // Two that lie one on the other about the ground's middle: a feeler meets both at once, and the tie is the list's.
  out.push(solid(SOLIDS, { kind: 'capsule', x: 0, y: 0, hx: GAP, hy: 0, r: MEDIUM }));
  out.push(solid(SOLIDS + 1, solidCircle(GAP, 0, MEDIUM)));
  return out;
}

/** How far from its middle a solid reaches at the most, by this test's own reading: the spine's true half length. */
function boundOf(shape: SolidShape): number {
  return shape.kind === 'capsule' ? shape.r + Math.sqrt(shape.hx * shape.hx + shape.hy * shape.hy) : shape.r;
}

/** One case: a body's place and radius, the unit way it walks, how far its feelers run, and its step. */
interface Case { x: number; y: number; r: number; ux: number; uy: number; ahead: number; dx: number; dy: number }

function caseOf(stream: Stream, solids: readonly Solid[]): Case {
  const one = solids[stream.int(solids.length)]!.shape;
  const how = stream.int(8);
  const r = [BODY, SMALL, MEDIUM][stream.int(3)]!;
  // The feelers run the plan's length, or the way that is left to the goal where that is shorter (index.ts, wayRound).
  const ahead = stream.next() < 1 / 2 ? AHEAD : stream.range(0, AHEAD);
  let turn = stream.range(0 - PI, PI);
  let x = stream.range(0 - SPAN, SPAN);
  let y = stream.range(0 - SPAN, SPAN);
  let len = stream.range(0, GAP);
  if (how === 1 || how === 2) {
    // Before the solid and walking straight at it, from where the feelers just reach it or just do not.
    const from = boundOf(one) + stream.range(0, 2 * (r + ahead));
    x = one.x - Math.cos(turn) * from;
    y = one.y - Math.sin(turn) * from;
    if (how === 2) turn += stream.range(0 - 1 / 2, 1 / 2);
  } else if (how === 3) {
    // At the very edge of what is called far, to the bit and a bit either side: the body's reach twice over.
    const edge = (one.kind === 'capsule' ? one.r + Math.abs(one.hx) + Math.abs(one.hy) : one.r) + 2 * (r + ahead);
    const from = edge * [1, 1 - Number.EPSILON, 1 + Number.EPSILON][stream.int(3)]!;
    x = one.x - Math.cos(turn) * from;
    y = one.y - Math.sin(turn) * from;
  } else if (how === 4) {
    // In the solid or at its edge, a short step or none: the putting out, and a feeler that starts inside.
    const out = stream.range(0, boundOf(one) + r + GAP);
    const at = stream.range(0 - PI, PI);
    x = one.x + Math.cos(at) * out;
    y = one.y + Math.sin(at) * out;
    if (stream.next() < 1 / 2) len = 0;
  } else if (how === 5) {
    // On the solid's middle itself: the way out is the helper's tie-break.
    x = one.x;
    y = one.y;
    len = 0;
  } else if (how === 6) {
    // A step whose end is at the very edge of what is called far for a step, to the bit and a bit either side.
    const edge = (one.kind === 'capsule' ? one.r + Math.abs(one.hx) + Math.abs(one.hy) : one.r) + 2 * r;
    const from = edge * [1, 1 - Number.EPSILON, 1 + Number.EPSILON][stream.int(3)]!;
    x = one.x - Math.cos(turn) * (from + len);
    y = one.y - Math.sin(turn) * (from + len);
  } else if (how === 7) {
    // Along an axis, so that a feeler runs along a side of a capsule that lies on it.
    turn = [0, PI / 2, PI, 0 - PI / 2][stream.int(4)]!;
    x = one.x - Math.cos(turn) * (boundOf(one) + r) - Math.sin(turn) * (one.r + stream.range(0 - r, r));
    y = one.y - Math.sin(turn) * (boundOf(one) + r) + Math.cos(turn) * (one.r + stream.range(0 - r, r));
  }
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  return { x, y, r, ux, uy, ahead, dx: ux * len, dy: uy * len };
}

/** The feelers as index.ts asked them before the row: every ray of the whole list. */
function feelPlain(solids: readonly Solid[], c: Case, rays: number): SolidHit | null {
  let near: SolidHit | null = null;
  for (let i = 0; i < rays; i++) {
    const off = rays > 1 ? c.r * ((2 * i) / (rays - 1) - 1) : 0;
    const x0 = c.x - c.uy * off;
    const y0 = c.y + c.ux * off;
    const hit = firstHit(solids, x0, y0, x0 + c.ux * c.ahead, y0 + c.uy * c.ahead);
    if (hit !== null && (near === null || hit.t < near.t)) near = hit;
  }
  return near;
}

describe('the solids a body is far from are not asked, and no answer moves (row O706)', () => {
  it('the bytes tell +0 from -0 and one last bit from the next', () => {
    expect(bytes(0)).not.toBe(bytes(-0));
    expect(bytes(1)).not.toBe(bytes(1 + Number.EPSILON));
    expect(bytes(GAP)).toBe(bytes(GAP));
  });

  for (const seed of BED_SEEDS) {
    it(`seed ${seed}: the feelers of a walk give the hit they gave of the whole list, byte for byte`, () => {
      const stream = new Stream(seed, 'test.enemies.near.feel');
      let asked = 0;
      let first = '';
      const met = { hit: 0, clear: 0, inside: 0, circle: 0, capsule: 0, later: 0 };
      for (let fieldNo = 0; fieldNo < FIELDS; fieldNo++) {
        const solids = fieldOf(stream);
        for (let i = 0; i < CASES; i++) {
          const c = caseOf(stream, solids);
          // The plan's count of rays, and one ray alone, which is the count's other branch.
          for (const rays of [RAYS, 1]) {
            const plain = feelPlain(solids, c, rays);
            const cut = feel(solids, c.x, c.y, c.r, c.ux, c.uy, c.ahead, rays);
            asked += 1;
            if (told(cut) !== told(plain) && first === '') first = `field ${fieldNo}, case ${i}, rays ${rays}: ${JSON.stringify(c)}`;
            if (plain === null) met.clear += 1;
            else {
              if (plain.t === 0) met.inside += 1;
              else met.hit += 1;
              if (plain.solid.shape.kind === 'capsule') met.capsule += 1;
              else met.circle += 1;
              // A hit of a solid that is not the list's first: the cut list keeps the one that is hit.
              if (plain.solid.id > 0) met.later += 1;
            }
          }
        }
      }
      expect(asked).toBe(FIELDS * CASES * 2);
      expect(first).toBe('');
      for (const count of Object.values(met)) expect(count).toBeGreaterThan(0);
      console.log(`The feelers beside the whole list, seed ${seed}: ${asked} askings on ${FIELDS} fields of ${SOLIDS + 2} solids, unlike 0; hits ${met.hit}, began inside ${met.inside}, clear ${met.clear}; of a circle ${met.circle}, of a capsule ${met.capsule}`);
    });

    it(`seed ${seed}: a step among the solids ends where the contract's moveRound ends it, byte for byte`, () => {
      const stream = new Stream(seed, 'test.enemies.near.step');
      let asked = 0;
      let first = '';
      const met = { held: 0, moved: 0, still: 0 };
      for (let fieldNo = 0; fieldNo < FIELDS; fieldNo++) {
        const solids = fieldOf(stream);
        for (let i = 0; i < CASES; i++) {
          const c = caseOf(stream, solids);
          // The step of a walk (pursue), and no step at all (the putting out after the crowd's push, move).
          for (const [dx, dy] of [[c.dx, c.dy], [0, 0]] as const) {
            const plain = moveRound(solids, c.x, c.y, c.r, dx, dy);
            const cut = stepRound(solids, c.x, c.y, c.r, dx, dy);
            asked += 1;
            if (told(cut) !== told(plain) && first === '') first = `field ${fieldNo}, case ${i}, step ${dx}, ${dy}: ${JSON.stringify(c)}`;
            if (plain.x === c.x + dx && plain.y === c.y + dy) met.held += 1;
            else met.moved += 1;
            if (dx === 0 && dy === 0) met.still += 1;
          }
        }
      }
      expect(asked).toBe(FIELDS * CASES * 2);
      expect(first).toBe('');
      for (const count of Object.values(met)) expect(count).toBeGreaterThan(0);
      console.log(`The steps beside moveRound, seed ${seed}: ${asked} askings, unlike 0; the end held ${met.held}, put out ${met.moved}`);
    });

    it(`seed ${seed}: the cut is no idle one, drops no solid a body could touch, and keeps the list's order`, () => {
      const stream = new Stream(seed, 'test.enemies.near.cut');
      let dropped = 0;
      let kept = 0;
      let whole = 0;
      let none = 0;
      let wrong = '';
      for (let fieldNo = 0; fieldNo < FIELDS; fieldNo++) {
        const solids = fieldOf(stream);
        for (let i = 0; i < CASES; i++) {
          const c = caseOf(stream, solids);
          const reach = c.r + c.ahead;
          const near = nearSolids(solids, c.x, c.y, reach);
          kept += near.length;
          dropped += solids.length - near.length;
          if (near.length === solids.length) whole += 1;
          if (near.length === 0) none += 1;
          // In the list's order, each once: the ids rise as the list's do.
          for (let k = 1; k < near.length; k++) if (!(near[k]!.id > near[k - 1]!.id) && wrong === '') wrong = `field ${fieldNo}, case ${i}: order`;
          // A dropped solid is clear of the body's whole reach, and by a reach more to the rounding of the sums
          // (near.ts, its margin): it is asked here as more than the half of a reach, which no last bit decides.
          for (const s of solids) {
            if (near.includes(s)) continue;
            if (!(solidGap(s.shape, c.x, c.y, reach) > reach / 2) && wrong === '') wrong = `field ${fieldNo}, case ${i}: solid ${s.id} dropped at a gap of ${solidGap(s.shape, c.x, c.y, reach)}`;
          }
          // A reach of nought, and none that is a number, drops nothing: the list itself comes back.
          if (nearSolids(solids, c.x, c.y, 0) !== solids || nearSolids(solids, c.x, c.y, Number.NaN) !== solids) wrong = `field ${fieldNo}, case ${i}: a reach of nought dropped`;
        }
      }
      expect(wrong).toBe('');
      expect(dropped).toBeGreaterThan(kept);
      expect(kept).toBeGreaterThan(0);
      expect(none).toBeGreaterThan(0);
      expect(whole).toBe(0);
      console.log(`The cut, seed ${seed}: of ${dropped + kept} solids asked after, ${dropped} dropped and ${kept} kept; a body far from them all ${none} times of ${FIELDS * CASES}`);
    });
  }
});
