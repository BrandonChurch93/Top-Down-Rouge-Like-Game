// The helpers of the boss's tests that ask a place of a hazard's shape answer a shape with a hole (the
// contract's HazardShape; LA7-gloaming-glade.md l.53, the Standing Stone's strip in the Quake's band): a place
// in the hole is not in the shape, and the ground of the shape by samples lays no place in the hole. The
// helpers that judge "does this place hurt" test the hole; none fills it. So does the count of the marks a
// knight sees (marks-seen.ts, by marks-window.ts, bodyGap; row O1849): a strike does not reach a knight
// who lies wholly inside its hole.
//
// No number of the game is typed here: the shapes are the test's own, in lengths of the test.
import { describe, expect, it, vi } from 'vitest';
import { shapeBox, wholeOf } from '../../../src/sim/contract/index';
import type { AnyShape, HazardShape, HoledShape, Vec } from '../../../src/sim/contract/index';
import { NEAR, groundOf, held, inside, untold } from './helpers';
import { bodyGap, gapTo } from './marks-window';

/**
 * This file's own limit for a test, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's
 * limit is a named number of its own, and none stands on vitest's own). The tests play the boss's fixture,
 * not the real loop. No number of the game.
 */
const FIXTURE_TEST_MS = 60_000;
vi.setConfig({ testTimeout: FIXTURE_TEST_MS });

/** The lengths of the test's own shapes: not numbers of the game. */
const INNER = 2;
const OUTER = 4;
const HALF_STRIP = 1 / 2;
/** The grain of the sampled ground: a limit of the test. */
const GRAIN = 1 / 8;

/** A ring about the world's zero with a straight strip cut out of it, from the middle out along +x. */
const band: AnyShape = { kind: 'ring', x: 0, y: 0, rInner: INNER, rOuter: OUTER };
const strip = shapeBox(0, 0, OUTER * 2, 0, HALF_STRIP);
const holed: HoledShape = { kind: 'holed', of: band, hole: strip };
const middle = (INNER + OUTER) / 2;

describe('the helpers that ask a place of a hazard\'s shape answer a shape with a hole', () => {
  it('inside: a place of the band in the strip is not in the holed shape; beside the strip and behind the middle it is', () => {
    const inStrip: Vec = { x: middle, y: 0 };
    expect(inside(band, inStrip)).toBe(true);
    expect(inside(holed, inStrip)).toBe(false);
    // The strip's own edge counts as the strip (the contract's bodyInBox: a rim on an edge is inside).
    expect(inside(holed, { x: middle, y: HALF_STRIP - NEAR })).toBe(false);
    expect(inside(holed, { x: middle, y: HALF_STRIP + NEAR })).toBe(true);
    expect(inside(holed, { x: middle, y: -HALF_STRIP - NEAR })).toBe(true);
    expect(inside(holed, { x: -middle, y: 0 })).toBe(true);
    // Outside the band nothing hurts, in the strip or beside it.
    expect(inside(holed, { x: OUTER + NEAR, y: 0 })).toBe(false);
    expect(inside(holed, { x: 0, y: INNER - NEAR })).toBe(false);
  });

  it('held: a list that holds a holed shape holds no place of its hole, and a whole shape beside it holds it again', () => {
    const p: Vec = { x: middle, y: 0 };
    expect(held([{ shape: holed }], p)).toBe(false);
    expect(held([{ shape: holed }, { shape: band }], p)).toBe(true);
    expect(held([{ shape: holed }], { x: -middle, y: 0 })).toBe(true);
  });

  it('groundOf: the sampled ground of the holed shape is the band\'s less the places in the strip, and some place is taken', () => {
    const whole = groundOf(band, GRAIN);
    const less = groundOf(holed, GRAIN);
    const inHole = whole.filter((p) => p.x >= 0 && Math.abs(p.y) <= HALF_STRIP);
    expect(inHole.length).toBeGreaterThan(0);
    expect(less.length).toBe(whole.length - inHole.length);
    for (const p of less) expect(p.x < 0 || Math.abs(p.y) > HALF_STRIP).toBe(true);
    expect(groundOf(wholeOf(holed), GRAIN).length).toBe(whole.length);
  });

  it('untold: a holed tell leaves the strip untold to a whole strike, and a holed strike is told whole by a holed tell', () => {
    const tell: HazardShape[] = [holed];
    const late = untold(tell, band, GRAIN);
    expect(late.length).toBeGreaterThan(0);
    for (const p of late) expect(p.x >= 0 && Math.abs(p.y) <= HALF_STRIP).toBe(true);
    expect(untold(tell, holed, GRAIN)).toHaveLength(0);
    expect(untold([band], holed, GRAIN)).toHaveLength(0);
  });

  it('bodyGap (marks-seen.ts, "did the strike reach him"): a body wholly inside the strip is not reached, by its rim\'s way to the strip\'s edge; over the edge, beside the strip and with no hole it is the whole\'s gap', () => {
    /** A body's radius of the test's own: narrower than the strip. */
    const BODY = HALF_STRIP / 2;
    // On the strip's middle line in the band: the whole band reaches him, the holed one does not.
    expect(gapTo(band, middle, 0) - BODY).toBeLessThanOrEqual(0);
    expect(bodyGap(band, middle, 0, BODY)).toBe(gapTo(band, middle, 0) - BODY);
    expect(bodyGap(holed, middle, 0, BODY)).toBeCloseTo(HALF_STRIP - BODY, 9);
    // Against the strip's edge, wholly inside: his rim a hair from it.
    const against = bodyGap(holed, middle, HALF_STRIP - BODY - NEAR, BODY);
    expect(against).toBeGreaterThan(0);
    expect(against).toBeLessThan(NEAR * 2);
    // A hair over the edge: reached, as by the whole band.
    expect(bodyGap(holed, middle, HALF_STRIP - BODY + NEAR, BODY)).toBe(gapTo(band, middle, HALF_STRIP - BODY + NEAR) - BODY);
    expect(bodyGap(holed, middle, HALF_STRIP - BODY + NEAR, BODY)).toBeLessThanOrEqual(0);
    // Beside the strip and behind the middle: the whole's gap.
    expect(bodyGap(holed, -middle, 0, BODY)).toBeLessThanOrEqual(0);
    // In the strip but out of the band, farther from the band than from the strip's edge: the band's own gap.
    const out = OUTER + HALF_STRIP * 2;
    expect(bodyGap(holed, out, 0, BODY)).toBe(gapTo(band, out, 0) - BODY);
    expect(bodyGap(holed, out, 0, BODY)).toBeGreaterThan(HALF_STRIP - BODY);
  });
});
