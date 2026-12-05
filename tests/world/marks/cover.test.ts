// How much of a mark the bodies' pictures cover, by geometry (the lead's order of Dec 4, 2026, 1:19 PM MT:
// "from the stored rides (read only), for every tick on which a hurting mark is live: the share of the mark
// that bodies' pictures cover ... by geometry of the drawn boxes or by stills, your pick, and say which").
// src/world/marks/dev/cover.ts holds the geometry the measure stands on: where a picture a painter laid
// lies (its box, its anchor, its mirror, its turn), which of its pixels hide what lies under them (the
// frame's own opaque pixels, a mask), and the count of a mark's places that lie under one. Every size and
// place here is the test's own and reaches no picture of the game.
import { describe, expect, it, vi } from 'vitest';
import { HIDES, bothRecorder, boxHolds, coverOf, hides } from '../../../src/world/marks/dev/cover';
import type { Mask, Picture } from '../../../src/world/marks/dev/cover';
import { recorder } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

const picture = (more: Partial<Picture> = {}): Picture => ({ frame: 'a', x: 10, y: 5, sx: 2, sy: 1, rot: 0, alpha: 1, ax: 0.5, ay: 1, add: false, ...more });
// A frame of four pixels by two whose left half hides and whose right half is clear.
const LEFT: Mask = { w: 4, h: 2, bits: Uint8Array.from([1, 1, 0, 0, 1, 1, 0, 0]) };
const WHOLE: Mask = { w: 1, h: 1, bits: Uint8Array.from([1]) };
const masks = (mask: Mask | null) => () => mask;
// A mark of the test: a square of two by two about the ground's own middle.
const square = () => {
  const rec = recorder();
  rec.sink.add('box', 0, 0, 2, 2, 0, 0xff0000, 1);
  return rec.parts;
};
const STEP = 0.05;

describe('where a laid picture lies', () => {
  it('its box hangs from its anchor: the foot in the middle of its lower side', () => {
    const p = picture();
    expect(boxHolds(p, 10, 4.5)).not.toBeNull();
    expect(boxHolds(p, 9.05, 4.05)).not.toBeNull();
    expect(boxHolds(p, 10, 5.05)).toBeNull();
    expect(boxHolds(p, 11.05, 4.5)).toBeNull();
    expect(boxHolds(p, 10, 3.95)).toBeNull();
  });
  it('answers the share of the frame a place lies at, from its top left', () => {
    const at = boxHolds(picture(), 9.5, 4.75)!;
    expect(at[0]).toBeCloseTo(0.25, 9);
    expect(at[1]).toBeCloseTo(0.75, 9);
  });
  it('a negative width mirrors it about the anchor', () => {
    const at = boxHolds(picture({ sx: -2 }), 9.5, 4.75)!;
    expect(at[0]).toBeCloseTo(0.75, 9);
  });
  it('a quarter turn about the anchor lays its width down the screen', () => {
    // Turned a quarter the way the screen turns (x to y), the box of 2 by 1 that stood up from the foot lies
    // to the right of it, one long and two high.
    const p = picture({ rot: Math.PI / 2 });
    expect(boxHolds(p, 10.5, 5.9)).not.toBeNull();
    expect(boxHolds(p, 10.5, 4.1)).not.toBeNull();
    expect(boxHolds(p, 9.5, 5)).toBeNull();
    expect(boxHolds(p, 10.5, 6.1)).toBeNull();
  });
});

describe('which of its places hide what lies under them', () => {
  it('the frame\'s own opaque pixels and no other', () => {
    expect(hides(picture(), LEFT, 9.5, 4.5)).toBe(true);
    expect(hides(picture(), LEFT, 10.5, 4.5)).toBe(false);
    expect(hides(picture({ sx: -2 }), LEFT, 9.5, 4.5)).toBe(false);
    expect(hides(picture({ sx: -2 }), LEFT, 10.5, 4.5)).toBe(true);
  });
  it('a frame with no mask hides over its whole box', () => {
    expect(hides(picture(), null, 10.5, 4.5)).toBe(true);
    expect(hides(picture(), null, 10.5, 5.5)).toBe(false);
  });
  it('a picture laid fainter than HIDES, or added, hides nothing', () => {
    expect(HIDES).toBeGreaterThan(0);
    expect(HIDES).toBeLessThan(1);
    expect(hides(picture({ alpha: HIDES / 2 }), WHOLE, 10, 4.5)).toBe(false);
    expect(hides(picture({ add: true }), WHOLE, 10, 4.5)).toBe(false);
    expect(hides(picture({ alpha: HIDES }), WHOLE, 10, 4.5)).toBe(true);
  });
});

describe('how much of a mark lies under the pictures', () => {
  it('a mark under nothing: every place counted, none covered', () => {
    const c = coverOf(square(), [], [], masks(null), STEP);
    // Two by two at a step of a twentieth: forty places a side, give or take the places on its sides.
    expect(c.places).toBeGreaterThanOrEqual(40 * 40);
    expect(c.places).toBeLessThanOrEqual(41 * 41);
    expect(c.covered).toBe(0);
    expect(c.boxed).toBe(0);
  });
  it('a picture over the mark\'s left half covers half of it', () => {
    const c = coverOf(square(), [picture({ x: -0.5, y: 2, sx: 1, sy: 4 })], [], masks(WHOLE), STEP);
    expect(c.covered / c.places).toBeGreaterThan(0.47);
    expect(c.covered / c.places).toBeLessThan(0.53);
    expect(c.boxed).toBe(c.covered);
  });
  it('a frame whose left half alone is opaque covers a quarter and its box a half', () => {
    const c = coverOf(square(), [picture({ x: -0.5, y: 2, sx: 1, sy: 4 })], [], masks(LEFT), STEP);
    expect(c.boxed / c.places).toBeGreaterThan(0.47);
    expect(c.boxed / c.places).toBeLessThan(0.53);
    expect(c.covered / c.places).toBeGreaterThan(0.22);
    expect(c.covered / c.places).toBeLessThan(0.28);
  });
  it('two pictures over one place cover it once', () => {
    const one = picture({ x: -0.5, y: 2, sx: 1, sy: 4 });
    const c = coverOf(square(), [one, { ...one }], [], masks(WHOLE), STEP);
    expect(c.covered / c.places).toBeLessThan(0.53);
  });
  it('a body with no picture is its round stand-in', () => {
    const c = coverOf(square(), [], [{ x: 0, y: 0, r: 0.5 }], masks(null), STEP);
    const share = (Math.PI * 0.5 * 0.5) / 4;
    expect(c.covered / c.places).toBeGreaterThan(share - 0.03);
    expect(c.covered / c.places).toBeLessThan(share + 0.03);
    expect(c.boxed).toBe(c.covered);
  });
  it('only the places inside the view are counted', () => {
    const whole = coverOf(square(), [], [], masks(null), STEP);
    const half = coverOf(square(), [], [], masks(null), STEP, { x0: 0, y0: -5, x1: 5, y1: 5 });
    expect(half.places / whole.places).toBeGreaterThan(0.47);
    expect(half.places / whole.places).toBeLessThan(0.53);
    const none = coverOf(square(), [], [], masks(null), STEP, { x0: 3, y0: 3, x1: 5, y1: 5 });
    expect(none.places).toBe(0);
  });
  it('a part laid with no strength is no part of the mark', () => {
    const rec = recorder();
    rec.sink.add('box', 0, 0, 2, 2, 0, 0xff0000, 0);
    expect(coverOf(rec.parts, [], [], masks(null), STEP).places).toBe(0);
  });
});

describe('the recorder of a painter\'s parts and pictures', () => {
  it('keeps both, in the order laid, with the middle for an anchor not given', () => {
    const rec = bothRecorder(1 / 32, 7);
    rec.sink.add('disc', 1, 2, 3, 3, 0, 0x112233, 0.5);
    rec.sink.picture('a/b', 4, 5, -2, 1, 0.25, 0xffffff, 0.75);
    rec.sink.picture('a/c', 4, 5, 2, 1, 0, 0xffffff, 1, 0.25, 1, true);
    expect(rec.parts).toHaveLength(1);
    expect(rec.pictures).toEqual([
      { frame: 'a/b', x: 4, y: 5, sx: -2, sy: 1, rot: 0.25, alpha: 0.75, ax: 0.5, ay: 0.5, add: false },
      { frame: 'a/c', x: 4, y: 5, sx: 2, sy: 1, rot: 0, alpha: 1, ax: 0.25, ay: 1, add: true },
    ]);
    expect(rec.sink.now).toBe(7);
    expect(rec.sink.pointL).toBe(1 / 32);
  });
});
