// THE STEPS OF THE FADE AT A BOX (src/world/marks/box-fade.ts, `boxFade`), asked of the file's own function
// place by place. The lines of a mark are faded today by the listing of edge-fade.ts; the steps of box-fade.ts
// are what paint.ts lays where that listing gives a mark back (the loop of `boxFade(boxes, length, steps)` at
// the end of its edges). No test of the marks' list asked a step.
//
// FOUND BY THE MUTATION SWEEP OF MARKS 213 (out/work/marks/a20/cov.tsv): of the 58 counted statements of
// box-fade.ts, 34 were reached by no test of the marks' list: no laying of a step was ever asked what it
// takes. Every changed copy of those lines passed for want of a test, not for want of a difference.
// MEASURED (out/work/marks/a20/results/box-fade.ts.all.jsonl and .again.jsonl): of the 169 changed copies of
// box-fade.ts this file ALONE stops 142. The 27 others change nothing that is laid and no clause holds them:
// 14 in `near` (a saving: a box far from a piece is asked by four compares; what is laid is the cut's own
// answer either way) and its bounds that only touch; 5 in `inside` where a corner stands ON a side; 3 guards
// of a list that is empty either way (`cur.length >= 6` before a side); the skip `!near` and the loop's
// `list.length > 0` (savings); `area > least` to `>=` (a part of no area); `c.meets` to "always" (the same
// paint in more pieces); `steps >= 1` to `>= 0` (a share under one step floors to none either way).
//
// THE LAW ASKED is the file's own word: "first the whole lines, less every box grown by the fade's length;
// then one laying a step, the part of the lines that lies within a step's share of the length of some box
// and in no nearer step of any, at that step's strength. So a place wears the strength of the nearest box,
// each place is laid once, and nothing is laid in a box. How far a place lies from a box is measured straight
// out from its sides: a box grown is a box, its corners square"; "the whole lines first, then the steps from
// the farthest to the nearest. No box: the one whole laying, cut by nothing. No length or no step: the whole
// lines less the boxes themselves, square at their sides"; "A shape whole in one box is not met (laid as it
// came)".
//
// Green at its first run on the painter as it stands (no painter is changed): a held law, not a cure. The
// boxes, the field, the length and the steps are the test's own and no number of the game.
import { describe, expect, it, vi } from 'vitest';
import type { LaidBox } from '../../../src/contracts/world';
import { boxFade, type FadeStep } from '../../../src/world/marks/box-fade';
import { allOf, area, type Poly } from '../../../src/world/marks/hole';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own boxes: two that lie over one another, and one far from both. */
const A: LaidBox = { x0: 0, y0: 0, x1: 2, y1: 1 };
const B: LaidBox = { x0: 1.5, y0: 0.5, x1: 3, y1: 2.5 };
const C: LaidBox = { x0: 6, y0: 4, x1: 7, y1: 5 };
const BOXES: readonly LaidBox[] = [A, B, C];
/** The test's own fade: its length and its steps. */
const LENGTH = 0.6;
const STEPS = 3;
/** The test's own field, a shape with no dent that holds every box grown by the length: the "lines". */
const FIELD = { x0: -1.5, y0: -1.5, x1: 8.5, y1: 6.5 };
const fieldShape = (): Poly => [FIELD.x0, FIELD.y0, FIELD.x1, FIELD.y0, FIELD.x1, FIELD.y1, FIELD.x0, FIELD.y1];
/** A second field, of three corners with its point down: its sides run through the boxes and their steps, and a cut of it leaves parts of three corners. */
const IN = 0.05;
const pointDown = (): Poly => [(FIELD.x0 + FIELD.x1) / 2 - 0.2, FIELD.y0 + IN, FIELD.x1 - IN, FIELD.y1 - IN, FIELD.x0 + IN, FIELD.y1 - IN];
/** How near a line a place may lie and still be asked: a place on a seam of two parts is in neither's inside. */
const OFF = 1e-6;
/** The grid of places asked, and where its first place lies in from the field's corner. */
const GRID = 0.07;
const FIRST = 0.013;

/** What one laying lays of a shape: a shape its cutters do not meet is laid as it came (hole.ts, Cutter). */
function laid(step: FadeStep, shape: Poly, least = 0): Poly[] {
  if (step.cutters.length === 0) return [shape];
  const c = allOf(step.cutters);
  return c.meets(shape, least) ? c.parts(shape, least) : [shape];
}
/** Whether a place lies inside a shape with no dent, on no side of it. */
function holds(p: Poly, x: number, y: number): boolean {
  let plus = 0;
  let minus = 0;
  for (let i = 0, n = p.length; i < n; i += 2) {
    const j = (i + 2) % n;
    const turn = (p[j]! - p[i]!) * (y - p[i + 1]!) - (p[j + 1]! - p[i + 1]!) * (x - p[i]!);
    if (turn > 0) plus++;
    else if (turn < 0) minus++;
    else return false;
  }
  return plus === 0 || minus === 0;
}
/** How far a place lies out of a box, straight out from its sides: under 0 inside it. */
const outOf = (b: LaidBox, x: number, y: number): number => Math.max(b.x0 - x, x - b.x1, b.y0 - y, y - b.y1);
const nearest = (boxes: readonly LaidBox[], x: number, y: number): number => Math.min(...boxes.map((b) => outOf(b, x, y)));
const grown = (b: LaidBox, g: number): LaidBox => ({ x0: b.x0 - g, y0: b.y0 - g, x1: b.x1 + g, y1: b.y1 + g });
/** The area that boxes cover together: each alone, less each two's common part, and so on. */
function together(boxes: readonly LaidBox[]): number {
  let sum = 0;
  for (let set = 1; set < 1 << boxes.length; set++) {
    let x0 = -Infinity;
    let y0 = -Infinity;
    let x1 = Infinity;
    let y1 = Infinity;
    let count = 0;
    boxes.forEach((b, i) => {
      if (!(set & (1 << i))) return;
      count++;
      x0 = Math.max(x0, b.x0);
      y0 = Math.max(y0, b.y0);
      x1 = Math.min(x1, b.x1);
      y1 = Math.min(y1, b.y1);
    });
    const common = Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
    sum += count % 2 === 1 ? common : -common;
  }
  return sum;
}
const sumOf = (parts: readonly Poly[]): number => parts.reduce((s, p) => s + area(p), 0);
/** Whether a place lies off every side of a shape by more than the hair. */
function clear(p: Poly, x: number, y: number): boolean {
  for (let i = 0, n = p.length; i < n; i += 2) {
    const j = (i + 2) % n;
    const ex = p[j]! - p[i]!;
    const ey = p[j + 1]! - p[i + 1]!;
    if (Math.abs(ex * (y - p[i + 1]!) - ey * (x - p[i]!)) / Math.hypot(ex, ey) < OFF) return false;
  }
  return true;
}
/** The places of the grid that lie on no line a cut of these boxes can run along, and on no side of the field. */
function places(boxes: readonly LaidBox[], length: number, n: number, field: Poly = fieldShape()): [number, number][] {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const b of boxes) {
    for (let k = 0; k <= Math.max(n, 0); k++) {
      const g = n > 0 ? (length * k) / n : 0;
      xs.push(b.x0 - g, b.x1 + g);
      ys.push(b.y0 - g, b.y1 + g);
    }
  }
  const out: [number, number][] = [];
  for (let x = FIELD.x0 + FIRST; x < FIELD.x1; x += GRID) {
    if (xs.some((v) => Math.abs(v - x) < OFF)) continue;
    for (let y = FIELD.y0 + FIRST; y < FIELD.y1; y += GRID) {
      if (ys.some((v) => Math.abs(v - y) < OFF)) continue;
      if (!clear(field, x, y)) continue;
      out.push([x, y]);
    }
  }
  return out;
}
/** In how many parts of each laying a place lies. */
const countsAt = (layings: readonly Poly[][], x: number, y: number): number[] => layings.map((parts) => parts.filter((p) => holds(p, x, y)).length);
/** A small shape of three corners about a place. */
const small = (x: number, y: number, r: number): Poly => [x - r, y - r, x + r, y - r, x, y + r];

describe('the steps of the fade at a box (box-fade.ts, boxFade)', () => {
  it('the test\'s boxes: two lie over one another, the third far from both, and the field holds all grown by the length', () => {
    expect(together([A, B])).toBeLessThan(together([A]) + together([B]));
    expect(together([A, B, C])).toBeCloseTo(together([A, B]) + together([C]), 9);
    for (const b of BOXES) {
      const g = grown(b, LENGTH);
      expect(g.x0).toBeGreaterThan(FIELD.x0);
      expect(g.y0).toBeGreaterThan(FIELD.y0);
      expect(g.x1).toBeLessThan(FIELD.x1);
      expect(g.y1).toBeLessThan(FIELD.y1);
    }
  });

  it('no box: the one whole laying, cut by nothing, at the whole strength', () => {
    const steps = boxFade([], LENGTH, STEPS);
    expect(steps.length).toBe(1);
    expect(steps[0]!.cutters.length).toBe(0);
    expect(steps[0]!.strength).toBe(1);
  });

  it('the whole lines first at the whole strength, then a laying a step, from the farthest to the nearest', () => {
    const steps = boxFade(BOXES, LENGTH, STEPS);
    expect(steps.length).toBe(STEPS + 1);
    expect(steps[0]!.strength).toBe(1);
    for (let i = 1; i <= STEPS; i++) {
      const k = STEPS - i + 1;
      expect(steps[i]!.strength, `the laying ${i}`).toBeCloseTo(k / (STEPS + 1), 12);
      expect(steps[i]!.strength).toBeLessThan(steps[i - 1]!.strength);
      expect(steps[i]!.strength).toBeGreaterThan(0);
    }
  });

  it('a share of a step counts for nothing: so many steps as the whole number in it', () => {
    const whole = boxFade(BOXES, LENGTH, STEPS).map((s) => s.strength);
    expect(boxFade(BOXES, LENGTH, STEPS + 0.7).map((s) => s.strength)).toEqual(whole);
    expect(boxFade(BOXES, LENGTH, 1).map((s) => s.strength)).toEqual([1, 1 / 2]);
    expect(boxFade(BOXES, LENGTH, 1.999).map((s) => s.strength)).toEqual([1, 1 / 2]);
  });

  it.each([
    ['the field of four corners', fieldShape(), STEPS],
    ['the field of four corners, one step', fieldShape(), 1],
    ['the field of three corners', pointDown(), STEPS],
    ['the field of three corners, one step', pointDown(), 1],
  ] as const)('%s: every place of it is laid once at the strength of its nearest box, no place in a box is laid, and none off it', (_name, field, n) => {
    const steps = boxFade(BOXES, LENGTH, n);
    expect(steps.length).toBe(n + 1);
    const layings = steps.map((s) => laid(s, [...field]));
    const asked = places(BOXES, LENGTH, n, [...field]);
    const seen = { off: 0, box: 0, whole: 0, step: new Array<number>(n + 1).fill(0) };
    for (const [x, y] of asked) {
      const d = nearest(BOXES, x, y);
      const counts = countsAt(layings, x, y);
      const want = new Array<number>(n + 1).fill(0);
      if (!holds([...field], x, y)) seen.off++;
      else if (d < 0) seen.box++;
      else if (d > LENGTH) {
        want[0] = 1;
        seen.whole++;
      } else {
        // The step the place lies in: the first whose share of the length reaches it.
        const k = Math.ceil((d * n) / LENGTH);
        want[n - k + 1] = 1;
        seen.step[k]!++;
      }
      expect(counts, `the place ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(4)} out of its nearest box`).toEqual(want);
    }
    // The grid asks places of every kind: in a box, beyond the fade, and in each step.
    expect(seen.box).toBeGreaterThan(0);
    expect(seen.whole).toBeGreaterThan(0);
    for (let k = 1; k <= n; k++) expect(seen.step[k], `places in the step ${k}`).toBeGreaterThan(0);
    expect(asked.length).toBeGreaterThan((((FIELD.x1 - FIELD.x0) / GRID) * ((FIELD.y1 - FIELD.y0) / GRID)) / 2);
    expect(seen.off > 0).toBe(field.length === pointDown().length);
  });

  it('small shapes all over the field: one whole in a step is laid by that step alone and whole, one beyond the fade by the first alone as it came, one in a box by none', () => {
    const steps = boxFade(BOXES, LENGTH, STEPS);
    const r = LENGTH / STEPS / 10;
    const seen = { box: 0, whole: 0, step: new Array<number>(STEPS + 1).fill(0) };
    for (let x = FIELD.x0 + IN + r; x < FIELD.x1 - r; x += GRID * 3) {
      for (let y = FIELD.y0 + IN + r; y < FIELD.y1 - r; y += GRID * 3) {
        const d = nearest(BOXES, x, y);
        // No place of the shape lies farther from its middle than r, each way: so it lies whole on one side of every step's line.
        let near = false;
        for (let k = 0; k <= STEPS; k++) if (Math.abs(d - (LENGTH * k) / STEPS) < r * 2) near = true;
        if (near) continue;
        const shape = small(x, y, r);
        const got = steps.map((s) => laid(s, shape));
        const said = `the shape about ${x.toFixed(3)}, ${y.toFixed(3)}, ${d.toFixed(4)} out of its nearest box`;
        const mine = d < 0 ? -1 : d > LENGTH ? 0 : STEPS - Math.ceil((d * STEPS) / LENGTH) + 1;
        got.forEach((parts, i) => {
          if (i !== mine) expect(parts, `${said}, the laying ${i}`).toEqual([]);
          else if (i === 0) expect(parts, said).toEqual([shape]);
          else expect(sumOf(parts), said).toBeCloseTo(area(shape), 12);
        });
        if (mine < 0) seen.box++;
        else if (mine === 0) seen.whole++;
        else seen.step[STEPS - mine + 1]!++;
      }
    }
    expect(seen.box).toBeGreaterThan(0);
    expect(seen.whole).toBeGreaterThan(0);
    for (let k = 1; k <= STEPS; k++) expect(seen.step[k], `shapes in the step ${k}`).toBeGreaterThan(0);
  });

  it('a shape off the corner of a box grown, whose own bounds reach over that corner, is not met: it is laid as it came', () => {
    const steps = boxFade([C], LENGTH, STEPS);
    // Three corners beyond the far corner of the box grown by the length, its long side slanted across the corner.
    const cx = C.x1 + LENGTH;
    const cy = C.y1 + LENGTH;
    const reach = LENGTH / 2;
    const shape: Poly = [cx + reach, cy - reach / 2, cx + reach, cy + reach, cx - reach / 2, cy + reach];
    // The test's own shape is what it says: its bounds reach over the corner, and no place of it lies in the box grown.
    expect(Math.min(shape[0]!, shape[2]!, shape[4]!)).toBeLessThan(cx);
    expect(Math.min(shape[1]!, shape[3]!, shape[5]!)).toBeLessThan(cy);
    expect(holds(shape, cx, cy)).toBe(false);
    for (let i = 0; i < shape.length; i += 2) expect(shape[i]! + shape[i + 1]!, 'beyond the line across the corner').toBeGreaterThan(cx + cy);
    expect(steps[0]!.cutters.some((c) => c.meets(shape, 0))).toBe(false);
    expect(laid(steps[0]!, shape)).toEqual([shape]);
    for (const s of steps.slice(1)) expect(laid(s, shape)).toEqual([]);
  });

  it('the layings together cover the field less the boxes, and each its own band, by their areas: none lies over another', () => {
    const steps = boxFade(BOXES, LENGTH, STEPS);
    const field = area(fieldShape());
    const band = (g: number): number => together(BOXES.map((b) => grown(b, g)));
    expect(sumOf(laid(steps[0]!, fieldShape()))).toBeCloseTo(field - band(LENGTH), 9);
    let all = sumOf(laid(steps[0]!, fieldShape()));
    for (let i = 1; i <= STEPS; i++) {
      const k = STEPS - i + 1;
      const got = sumOf(laid(steps[i]!, fieldShape()));
      expect(got, `the laying ${i}`).toBeCloseTo(band((LENGTH * k) / STEPS) - band((LENGTH * (k - 1)) / STEPS), 9);
      expect(got).toBeGreaterThan(0);
      all += got;
    }
    expect(all).toBeCloseTo(field - together(BOXES), 9);
  });

  it.each([
    ['no length', 0, STEPS],
    ['a length under nothing', -LENGTH, STEPS],
    ['a length that is no number', Number.NaN, STEPS],
    ['no step', LENGTH, 0],
    ['less than one step', LENGTH, 0.9],
    ['steps under nothing', LENGTH, -STEPS],
    ['steps that are no number', LENGTH, Number.NaN],
  ])('%s: the whole lines less the boxes themselves, square at their sides, in one laying', (_name, length, count) => {
    const steps = boxFade(BOXES, length, count);
    expect(steps.length).toBe(1);
    expect(steps[0]!.strength).toBe(1);
    const parts = laid(steps[0]!, fieldShape());
    expect(sumOf(parts)).toBeCloseTo(area(fieldShape()) - together(BOXES), 9);
    let inBox = 0;
    let out = 0;
    for (const [x, y] of places(BOXES, 0, 0)) {
      const d = nearest(BOXES, x, y);
      expect(countsAt([parts], x, y)[0], `the place ${x.toFixed(3)}, ${y.toFixed(3)}`).toBe(d < 0 ? 0 : 1);
      if (d < 0) inBox++;
      else out++;
    }
    expect(inBox).toBeGreaterThan(0);
    expect(out).toBeGreaterThan(0);
  });

  it('one box alone: its corners square, the place off a corner by less than the length each way is laid in a step', () => {
    const steps = boxFade([C], LENGTH, STEPS);
    const layings = steps.map((s) => laid(s, fieldShape()));
    // Off the corner by the same way along both sides: straight out from the sides it is that far, not farther.
    for (let k = 1; k <= STEPS; k++) {
      const off = (LENGTH * (k - 0.5)) / STEPS;
      const want = new Array<number>(STEPS + 1).fill(0);
      want[STEPS - k + 1] = 1;
      expect(countsAt(layings, C.x1 + off, C.y1 + off), `off the far corner by ${off}`).toEqual(want);
      expect(countsAt(layings, C.x0 - off, C.y0 - off), `off the near corner by ${off}`).toEqual(want);
    }
    const beyond = LENGTH * (1 + 0.5 / STEPS);
    const whole = new Array<number>(STEPS + 1).fill(0);
    whole[0] = 1;
    expect(countsAt(layings, C.x1 + beyond, C.y1 + beyond)).toEqual(whole);
  });

  it('a shape whole in one step of one box is laid by that step as it came, and by no other laying', () => {
    const steps = boxFade(BOXES, LENGTH, STEPS);
    const r = LENGTH / STEPS / 8;
    for (let k = 1; k <= STEPS; k++) {
      // Right of the far box, in the middle of the step k.
      const shape = small(C.x1 + (LENGTH * (k - 0.5)) / STEPS, (C.y0 + C.y1) / 2, r);
      steps.forEach((s, i) => {
        const got = laid(s, shape);
        if (i === STEPS - k + 1) {
          expect(allOf(s.cutters).meets(shape, 0), `the step ${k} meets a shape whole in it`).toBe(false);
          expect(got).toEqual([shape]);
        } else expect(got, `the laying ${i} of a shape in the step ${k}`).toEqual([]);
      });
    }
  });

  it('a shape whole in a box is laid by no laying; one beyond the fade by the first alone, as it came', () => {
    const steps = boxFade(BOXES, LENGTH, STEPS);
    const r = LENGTH / STEPS / 8;
    const inBox = small((C.x0 + C.x1) / 2, (C.y0 + C.y1) / 2, r);
    for (const s of steps) expect(laid(s, inBox)).toEqual([]);
    const far = small(C.x1 + LENGTH * 2, C.y1 + LENGTH * 2, r);
    expect(steps[0]!.cutters.some((c) => c.meets(far, 0))).toBe(false);
    expect(laid(steps[0]!, far)).toEqual([far]);
    for (const s of steps.slice(1)) expect(laid(s, far)).toEqual([]);
  });

  it('a shape of three corners across each side of the farthest step: that step lays the part within, the first laying the part beyond, together the shape once', () => {
    const steps = boxFade([C], LENGTH, STEPS);
    const r = LENGTH / STEPS / 4;
    const g = grown(C, LENGTH);
    const midX = (C.x0 + C.x1) / 2;
    const midY = (C.y0 + C.y1) / 2;
    // `small` has its two first corners low and its last high, its middle between: across a side that runs
    // up, half of it lies each side; across one that runs level, three parts of four lie on its low side.
    const cases: readonly (readonly [string, Poly, number])[] = [
      ['the left side', small(g.x0, midY, r), 1 / 2],
      ['the right side', small(g.x1, midY, r), 1 / 2],
      ['the high side, the last corner alone beyond it', small(midX, g.y1, r), 3 / 4],
      ['the low side, the last corner alone within it', small(midX, g.y0, r), 1 / 4],
    ];
    for (const [word, shape, within] of cases) {
      const whole = area(shape);
      expect(sumOf(laid(steps[1]!, shape)), `${word}: the farthest step`).toBeCloseTo(whole * within, 12);
      expect(sumOf(laid(steps[0]!, shape)), `${word}: the first laying`).toBeCloseTo(whole * (1 - within), 12);
      for (const s of steps.slice(2)) expect(laid(s, shape), `${word}: a nearer step`).toEqual([]);
    }
  });

  it('a part smaller than the least asked is nothing: a shape that reaches a hair into a step lays no part there', () => {
    const steps = boxFade([C], LENGTH, STEPS);
    const last = steps[1]!;
    // A shape across the outer side of the farthest step, right of the box: a share of it lies in the step.
    const edge = C.x1 + LENGTH;
    const mid = (C.y0 + C.y1) / 2;
    const reach = LENGTH / STEPS / 4;
    const shape: Poly = [edge - reach, mid - reach, edge + reach, mid - reach, edge + reach, mid + reach, edge - reach, mid + reach];
    const part = laid(last, shape);
    expect(part.length).toBe(1);
    expect(area(part[0]!)).toBeCloseTo(area(shape) / 2, 9);
    expect(laid(last, shape, area(shape))).toEqual([]);
    // And the first laying takes the other share, so the two lay the shape once.
    expect(sumOf(laid(steps[0]!, shape))).toBeCloseTo(area(shape) / 2, 9);
  });
});
