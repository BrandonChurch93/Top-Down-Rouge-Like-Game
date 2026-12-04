// The solids' helper gives what its plain reading gives, to the last bit (src/sim/contract/solids.ts beside
// tests/sim/contract/solids-slow.ts, which is the helper as main 470a8a74 had it). The helper was written
// anew to make no object where a solid is far; it changes no answer, and this file is where that is held:
// every function a module calls is asked of both with the same cases and the answers are laid side by side
// as the eight bytes of each number, so +0 and -0, and a last bit, are told apart.
//
// No number of the game is typed: the sizes are the settings prop_small_radius_L, prop_medium_radius_L,
// prop_min_gap_L and rider_body_radius_L; the places are drawn on a ground of the window's own reach (the setting
// SOLIDS_REACH_SETTING names) for each solid from a named stream of src/core/rng.ts under the bed's seeds. How many cases
// are drawn is a size of this test and no number of the game.
import { describe, expect, it } from 'vitest';
import { PI } from '../../../src/core/math';
import { Stream } from '../../../src/core/rng';
import { settingNumber } from '../../../src/data/index';
import {
  firstHit, moveRound, nearestSolid, placeFree, pushOut, slideStep, solidCapsule, solidCircle, solidGap, solidNormal, solidTouch,
  SOLIDS_REACH_SETTING,
} from '../../../src/sim/contract/index';
import type { Solid, SolidShape } from '../../../src/sim/contract/index';
import { BED_SEEDS } from '../integration/bed';
import * as slow from './solids-slow';
import { readLimit } from '../integration/limits';

readLimit();

const SMALL = settingNumber('prop_small_radius_L');
const MEDIUM = settingNumber('prop_medium_radius_L');
const BODY = settingNumber('rider_body_radius_L');
const GAP = settingNumber('prop_min_gap_L');
const REACH = settingNumber(SOLIDS_REACH_SETTING);

/** The sizes of this test: how many fields are laid for a seed, how many solids in one, how many cases asked of one. */
const FIELDS = 12;
const SOLIDS = 14;
const CASES = 160;
/** The ground a field is laid on: the window's reach for every solid of it, each way, so that most places are clear of most solids. */
const SPAN = REACH * SOLIDS;

/** The eight bytes of a number, as text: two numbers are the same number only when these are the same. */
function bytes(n: number): string {
  const view = new DataView(new ArrayBuffer(8));
  view.setFloat64(0, n);
  return view.getBigUint64(0).toString(16);
}

/** An answer as text: every number by its bytes, a solid by its id, null as null. */
function told(answer: unknown): string {
  if (answer === null || answer === undefined) return 'null';
  if (typeof answer === 'number') return bytes(answer);
  if (typeof answer === 'boolean') return String(answer);
  const parts: string[] = [];
  for (const [key, value] of Object.entries(answer as Record<string, unknown>)) {
    parts.push(`${key}:${key === 'solid' ? String((value as Solid).id) : told(value)}`);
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
  // Two that lie along the axes about the ground's middle, so that a path can run on a side of one to the bit.
  out.push(solid(SOLIDS, { kind: 'capsule', x: 0, y: 0, hx: GAP, hy: 0, r: MEDIUM }));
  out.push(solid(SOLIDS + 1, { kind: 'capsule', x: 0, y: 0, hx: 0, hy: GAP, r: SMALL }));
  return out;
}

/** One case: a place, a radius, a step and a path's end, drawn far and wide or laid on a solid where the tie-breaks are. */
interface Case { x: number; y: number; r: number; dx: number; dy: number; clear: number }

function caseOf(stream: Stream, solids: readonly Solid[]): Case {
  const pick = solids[stream.int(solids.length)]!.shape;
  const how = stream.int(9);
  const r = [0, BODY, SMALL][stream.int(3)]!;
  const clear = [0, GAP, 0 - GAP][stream.int(3)]!;
  let x = stream.range(0 - SPAN, SPAN);
  let y = stream.range(0 - SPAN, SPAN);
  let dx = stream.range(0 - SPAN, SPAN);
  let dy = stream.range(0 - SPAN, SPAN);
  if (how === 1) {
    // On the solid's centre itself: the way out is a tie-break.
    x = pick.x;
    y = pick.y;
  } else if (how === 2) {
    // A hair from the centre, nearer than any length the helper tells from none.
    x = pick.x + Number.EPSILON;
    y = pick.y - Number.EPSILON;
  } else if (how === 3) {
    // Inside the solid or at its edge, and a short step: the push-out and the slide.
    const turn = stream.range(0 - PI, PI);
    const out = stream.range(0, pick.r + r + GAP);
    x = pick.x + out * Math.cos(turn);
    y = pick.y + out * Math.sin(turn);
    dx = stream.range(0 - GAP, GAP);
    dy = stream.range(0 - GAP, GAP);
  } else if (how === 4) {
    // A path straight at the solid from far off: it enters by an end or by a side.
    dx = pick.x + stream.range(0 - pick.r, pick.r) - x;
    dy = pick.y + stream.range(0 - pick.r, pick.r) - y;
  } else if (how === 5) {
    // A path along one axis, and one along the other: the box's own special case.
    if (stream.next() < 1 / 2) dx = 0;
    else dy = 0;
    if (pick.kind === 'capsule') {
      x = pick.x + (dx === 0 ? stream.range(0 - pick.r, pick.r) : 0 - SPAN);
      y = pick.y + (dy === 0 ? stream.range(0 - pick.r, pick.r) : 0 - SPAN);
      if (dx !== 0) dx = 2 * SPAN;
      if (dy !== 0) dy = 2 * SPAN;
    }
  } else if (how === 6) {
    // No step at all.
    dx = 0;
    dy = 0;
  } else if (how === 7) {
    // Along a side of one of the two at the middle, on the side itself: the box's still axis at its edge.
    const side = stream.next() < 1 / 2 ? 1 : -1;
    if (stream.next() < 1 / 2) {
      x = 0 - SPAN;
      y = side * (MEDIUM + r);
      dx = 2 * SPAN;
      dy = 0;
    } else {
      x = side * (SMALL + r);
      y = 0 - SPAN;
      dx = 0;
      dy = 2 * SPAN;
    }
  }
  return { x, y, r, dx, dy, clear };
}

/** What the two give for one case, each as one line of text, and what kinds of answer the case met. */
function ask(solids: readonly Solid[], c: Case, which: typeof slow | 'src'): string {
  const of = which === 'src'
    ? { solidGap, solidNormal, pushOut, solidTouch, slideStep, moveRound, placeFree, nearestSolid, firstHit }
    : which;
  const lines: string[] = [];
  for (const s of solids) {
    lines.push(told(of.solidGap(s.shape, c.x, c.y, c.r)));
    lines.push(told(of.solidNormal(s.shape, c.x, c.y)));
    lines.push(told(of.pushOut(s.shape, c.x, c.y, c.r, c.clear)));
    lines.push(told(of.solidTouch(s.shape, c.x, c.y, c.r)));
    lines.push(told(of.slideStep(s.shape, c.x, c.y, c.r, c.dx, c.dy)));
  }
  lines.push(told(of.moveRound(solids, c.x, c.y, c.r, c.dx, c.dy)));
  lines.push(told(of.placeFree(solids, c.x, c.y, c.r, c.clear)));
  lines.push(told(of.nearestSolid(solids, c.x, c.y, c.r)));
  lines.push(told(of.firstHit(solids, c.x, c.y, c.x + c.dx, c.y + c.dy, c.r)));
  return lines.join('\n');
}

describe('the solids\' helper beside its plain reading', () => {
  it('the bytes tell +0 from -0 and one last bit from the next', () => {
    expect(bytes(0)).not.toBe(bytes(-0));
    expect(bytes(1)).not.toBe(bytes(1 + Number.EPSILON));
    expect(bytes(GAP)).toBe(bytes(GAP));
  });

  for (const seed of BED_SEEDS) {
    it(`seed ${seed}: every answer of every function is the same number, byte for byte`, () => {
      const stream = new Stream(seed, 'test.solids.same');
      let asked = 0;
      let unlike = 0;
      let first = '';
      // What the cases met, so that the sameness is no sameness of "nothing happened".
      const met = { hit: 0, clear: 0, inside: 0, pushed: 0, moved: 0, held: 0, free: 0, shut: 0, touch: 0 };
      for (let fieldNo = 0; fieldNo < FIELDS; fieldNo++) {
        const solids = fieldOf(stream);
        for (let i = 0; i < CASES; i++) {
          const c = caseOf(stream, solids);
          const fast = ask(solids, c, 'src');
          const plain = ask(solids, c, slow);
          asked += 1;
          if (fast !== plain) {
            unlike += 1;
            if (first === '') first = `field ${fieldNo}, case ${i}: ${JSON.stringify(c)}`;
          }
          const hit = firstHit(solids, c.x, c.y, c.x + c.dx, c.y + c.dy, c.r);
          if (hit === null) met.clear += 1;
          else if (hit.t === 0) met.inside += 1;
          else met.hit += 1;
          const to = moveRound(solids, c.x, c.y, c.r, c.dx, c.dy);
          if (to.x === c.x + c.dx && to.y === c.y + c.dy) met.held += 1;
          else met.moved += 1;
          if (placeFree(solids, c.x, c.y, c.r, c.clear)) met.free += 1;
          else met.shut += 1;
          for (const s of solids) {
            const out = pushOut(s.shape, c.x, c.y, c.r, c.clear);
            if (out.x !== c.x || out.y !== c.y) met.pushed += 1;
            if (solidTouch(s.shape, c.x, c.y, c.r) !== null) met.touch += 1;
          }
        }
      }
      expect(asked).toBe(FIELDS * CASES);
      expect(first).toBe('');
      expect(unlike).toBe(0);
      for (const count of Object.values(met)) expect(count).toBeGreaterThan(0);
      console.log(`The solids beside their plain reading, seed ${seed}: ${asked} cases on ${FIELDS} fields of ${SOLIDS + 2} solids, unlike ${unlike}; paths that hit ${met.hit}, began inside ${met.inside}, went clear ${met.clear}; steps slid ${met.moved}, kept ${met.held}; push-outs ${met.pushed}, touches ${met.touch}; places free ${met.free}, shut ${met.shut}`);
    });
  }
});
