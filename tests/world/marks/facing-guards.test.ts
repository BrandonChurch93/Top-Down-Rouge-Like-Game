// THE FACING BLADE, WHERE IT SAYS NO AND WHERE ITS LINES ARE DRAWN (src/world/marks/facing.ts: `bladeFoot`,
// `leafFits`, `leaf`, `paintBlade`), asked of the file's own functions on numbers unlike the data's.
// facing-blade.test.ts and facing-soft.test.ts hold the blade where it is laid, on an oval his place lies
// inside and smaller than one L, with a length and a breadth; facing-ride.test.ts holds it on a stored ride.
// None asks a way that misses the oval, an oval broader than one L, a blade of no length or breadth, a place
// that is no number, or what a tooth of a lane asks of `leafFits` at its borders.
//
// FOUND BY THE MUTATION SWEEP (MARKS 213's map, judged in MARKS 214; out/work/marks/a20/results/
// facing.ts.jsonl): of 177 changed copies of facing.ts, 27 passed every fast test of the marks' list that
// reaches the file. Among them: in `bladeFoot` the whole choice of "the way missing the oval" (the test
// turned to "always", `&&` to `||`, the `0` of the least reach to `1`, and `a > 0` to `a > 1`, which
// would lay the foot at the least reach on EVERY way of an oval broader than one L); in `leafFits` a px of
// no length and one tone taken as fitting; in `leaf` the whole guard of a share that has reached one; in
// `paintBlade` the two lines that say no. No fault of paint is found: on the data's oval, blade and
// strengths none of them shows.
//
// THE LAW ASKED is the file's own word: "How far from his place the blade's foot lies on the way `way` ...:
// `gapL` outside the oval about his picture, and never nearer than `nearL`"; "His place outside the oval and
// the way missing it (a set of numbers no sheet has shown): the least reach"; "Whether a leaf `long` by
// `wide` can be laid in `tones` leaves on a px of this length: its innermost leaf is a shape"; "Gives how far
// from his place the core's true foot and its point lie, in L (0 and 0 where nothing was laid: a way that is
// no number)".
// THE FILE'S OWN LINES, in no word of it and held here as the code draws them, each said so in its test's
// name: a place that is no number, a blade of no length or no breadth, a foot that is no number; one tone
// is no soft edge; a leaf's strength over one.
//
// NO PAINTER IS CHANGED: a held law, not a cure. Every number is the test's own and none the game's.
//
// MEASURED (Dec 10, 2026; out/work/marks/a20/results/facing.ts.kill.jsonl; each of the 27 copies that lived
// laid in a copy of the tree and this file alone run on it): GREEN AT ITS FIRST RUN on the true file, 12
// tests. 19 of the 27 fail a test of it; 8 live:
//   l.27, 2 (FACING.hairLong 4 to 5, FACING.hairWide 2.6 to 5.2): the look's own two shares of the hair,
//     chosen on a sheet. Every test reads them by name, so none tells one pair from another, and the file
//     states no law in numbers that the pair must keep ("A leaf's slanting sides need more than the width
//     twice" is a reason, not a measure). NOT HELD, and said as a fault of this head.
//   l.100, 2 (`under >= 0` to `> 0`, `a > 0` to `>= 0`): `under` is nothing only where the way touches the
//     oval at one place, and `a` is nothing only on an oval without end; neither is a number of a blade.
//   l.116 and l.164, 3 (`> 0` to `>= 0`: an innermost leaf whose sides lie ON the leaf's middle): the two
//     differ only on a px of exactly that length; not asked.
//   l.164, 1 (`+ innermost` to `- innermost` for the hair): the hair is the larger leaf, so wherever the
//     core's innermost leaf is a shape the hair's is one; the hair's half of the test bars nothing while
//     the hair's width is not under none.
// THE SLOW TEST that reaches the file, marks.test.ts, was asked of seven of the 8 that live (the copy of
// l.116 is reached by no slow test): it fails none.
import { describe, expect, it, vi } from 'vitest';
import { FACING, bladeFoot, leaf, leafFits, paintBlade, type Blade } from '../../../src/world/marks/facing';
import { READ_LIMIT_MS } from './limits';
import { recorder, type Part } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const CLOSE = 9;
const AT = { x: 3.25, y: -1.5 };
/** The test's own blade (facing-blade.test.ts, N): his place inside the oval, the oval smaller than one L. */
const N: Blade = { longL: 0.5, wideL: 0.2, nearL: 0.45, gapL: 0.1, upL: 0.5, halfWideL: 0.7, halfHighL: 0.8, core: 0x123456, strength: 0.6, hairL: 0.02, hair: 0xabcdef, hairStrength: 0.5 };
/** An oval broader and higher than one L, his place inside it. */
const LARGE: Blade = { ...N, upL: 0.5, halfWideL: 2, halfHighL: 3 };
/** His place outside the oval, under it on the screen: the oval's middle farther over him than it is high. */
const OUTSIDE: Blade = { ...N, upL: 2, halfWideL: 0.7, halfHighL: 0.8 };
const UP = -Math.PI / 2;
const DOWN = Math.PI / 2;

/** The oval about his picture, as the law says it: under 1 inside, 1 on its line. */
const oval = (n: Blade, d: number, way: number): number => ((Math.cos(way) * d) / n.halfWideL) ** 2 + ((Math.sin(way) * d + n.upL) / n.halfHighL) ** 2;

function laid(x: number, y: number, way: number, n: Blade = N): { parts: Part[]; reach: { near: number; far: number } } {
  const { sink, parts } = recorder(0, 0);
  const reach = paintBlade(sink, x, y, way, n);
  return { parts, reach };
}

describe('the facing blade\'s foot on numbers no sheet has shown (facing.ts, bladeFoot)', () => {
  it('an oval broader than one L: the foot lies the gap outside the oval on every way, where it is farther than the least', () => {
    for (let i = 0; i < 24; i++) {
      const way = (i / 24) * Math.PI * 2 - Math.PI;
      const foot = bladeFoot(way, LARGE);
      expect(foot, `way ${i}`).toBeGreaterThan(LARGE.nearL);
      expect(oval(LARGE, foot - LARGE.gapL, way), `way ${i}`).toBeCloseTo(1, CLOSE);
      expect(oval(LARGE, foot, way), `way ${i}`).toBeGreaterThan(1);
    }
  });

  it('his place outside the oval and the way missing it: the least reach', () => {
    expect(oval(OUTSIDE, 0, 0)).toBeGreaterThan(1);
    expect(OUTSIDE.nearL).toBeGreaterThan(OUTSIDE.gapL);
    for (const way of [DOWN, 0, Math.PI, DOWN + 0.4, DOWN - 0.4]) expect(bladeFoot(way, OUTSIDE), `way ${way}`).toBe(OUTSIDE.nearL);
  });

  it('his place outside the oval and the way through it: the gap outside its far side', () => {
    const foot = bladeFoot(UP, OUTSIDE);
    // Straight up the screen the oval's far side is its top: its middle's height and its half over his place.
    expect(foot).toBeCloseTo(OUTSIDE.upL + OUTSIDE.halfHighL + OUTSIDE.gapL, CLOSE);
    for (const way of [UP + 0.1, UP - 0.2]) {
      const f = bladeFoot(way, OUTSIDE);
      expect(oval(OUTSIDE, f - OUTSIDE.gapL, way)).toBeCloseTo(1, CLOSE);
      expect(oval(OUTSIDE, f, way)).toBeGreaterThan(1);
    }
  });
});

describe('whether a leaf can be laid in so many leaves (facing.ts, leafFits)', () => {
  const LONG = 0.3;
  const WIDE = 0.1;
  /** How far a leaf's middle lies from each of its three sides (the test's own sum). */
  const inner = (LONG * WIDE) / (WIDE + 2 * Math.hypot(LONG, WIDE / 2));
  /** The px on which the innermost of `tones` leaves has its sides on the leaf's middle: no shape. */
  const pxNone = (tones: number): number => inner / (0.5 - 0.5 / tones);

  it('its innermost leaf is a shape: a px a tenth under the one that leaves none fits, a tenth over does not', () => {
    for (const tones of [2, FACING.tones, 8]) {
      expect(leafFits(LONG, WIDE, tones, pxNone(tones) * 0.9), `${tones} tones`).toBe(true);
      expect(leafFits(LONG, WIDE, tones, pxNone(tones) * 1.1), `${tones} tones`).toBe(false);
    }
  });

  it('a px that is none, no number, no length or under none fits no leaf', () => {
    for (const px of [undefined, Number.NaN, Number.POSITIVE_INFINITY, 0, -0.01]) expect(leafFits(LONG, WIDE, FACING.tones, px), `px ${px}`).toBe(false);
    expect(leafFits(LONG, WIDE, FACING.tones, 0.01)).toBe(true);
  });

  it('the file\'s own line, in no word of it: one tone is no soft edge, two are', () => {
    expect(leafFits(LONG, WIDE, 1, 0.01)).toBe(false);
    expect(leafFits(LONG, WIDE, 0, 0.01)).toBe(false);
    expect(leafFits(LONG, WIDE, 2, 0.01)).toBe(true);
  });
});

describe('a leaf\'s strengths (facing.ts, leaf)', () => {
  it('the file\'s own line, in no word of it: a strength over one lays no leaf at a strength that is no number or without end; from the share of one on, a leaf is laid whole', () => {
    const { sink, parts } = recorder(0, 0);
    // Four tones at a strength of two: the shares the leaves come to are a half, one, one and a half, two.
    leaf(sink, AT.x, AT.y, 0.3, 0.3, 0.1, 0x445566, 2, 4, 0.01);
    expect(parts.length).toBe(4);
    expect(parts.map((p) => p.alpha)).toEqual([0.5, 1, 1, 1]);
  });
});

describe('the facing blade lays nothing and says 0 and 0 (facing.ts, paintBlade)', () => {
  const nothing = (name: string, x: number, y: number, way: number, n: Blade = N): void => {
    const { parts, reach } = laid(x, y, way, n);
    expect(parts, name).toEqual([]);
    expect(reach, name).toEqual({ near: 0, far: 0 });
  };

  it('the test asks something: its blade is laid, two parts, and says its foot and its point', () => {
    const { parts, reach } = laid(AT.x, AT.y, 0.3);
    expect(parts.length).toBe(2);
    expect(reach.near).toBe(bladeFoot(0.3, N));
    expect(reach.far).toBeCloseTo(reach.near + N.longL, CLOSE);
  });

  it('a way that is no number', () => {
    nothing('no number', AT.x, AT.y, Number.NaN);
    nothing('without end', AT.x, AT.y, Number.POSITIVE_INFINITY);
  });

  it('the file\'s own line, in no word of it: a place that is no number, the one or the other alone', () => {
    nothing('x', Number.NaN, AT.y, 0.3);
    nothing('y', AT.x, Number.NaN, 0.3);
    nothing('x without end', Number.NEGATIVE_INFINITY, AT.y, 0.3);
    nothing('y without end', AT.x, Number.POSITIVE_INFINITY, 0.3);
  });

  it('the file\'s own line, in no word of it: a blade of no length or no breadth, under none, or no number', () => {
    for (const key of ['longL', 'wideL'] as const) {
      for (const v of [0, -0.2, Number.NaN]) nothing(`${key} ${v}`, AT.x, AT.y, 0.3, { ...N, [key]: v });
    }
  });

  it('the file\'s own line, in no word of it: a foot that is no number or without end', () => {
    nothing('the least reach without end', AT.x, AT.y, 0.3, { ...N, nearL: Number.POSITIVE_INFINITY });
    nothing('a gap that is no number', AT.x, AT.y, 0.3, { ...N, gapL: Number.NaN });
  });
});
