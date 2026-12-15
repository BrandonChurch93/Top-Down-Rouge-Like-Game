// THE JUDGING OF ONE MARKER-STEP, ASKED WITH MADE BOXES (the lead's pr238 of Dec 12, 2026, 10:46 PM MT, (b) and
// (c), for the clause of tests/app/small-bar-ride.test.ts turned at e44ce63b: "the turned clause asks of the steps
// it now lets through all that it asks of their neighbours"; "its teeth are shown by made cases, a failing test
// first, where no stored ride takes the new path": "moved with no bar on the path reads moved for nothing;
// straight down under an upper bar met on the path is let through; across is wrong; up where the bar is of the
// upper half is wrong").
//
// WHY MADE CASES: on the app builder's head no stored ride of the showcase takes the path "met on its way alone"
// (0 marker-steps in five rides, MEASURED Dec 12, 2026); three steps of one ride of the ninth round's cut take it.
// The judging is tests/app/marker-step.ts `judgeStep`, the one the stored rides are judged by.
//
// THE RULE ASKED (src/ui/edge-marker.ts `clearOfHud`: "each pass goes under every part the box lies over"): a
// marker gives way up over a bar of the window's lower half and down under a bar of its upper half, never
// sideways; where it met bars of both halves the way up or down is not asked, sideways still is. THE SAME
// QUESTION is put to a marker that met the bar where the bare marker ENDS and to one that met it ON ITS WAY alone.
//
// THE BOXES ARE MADE: whole counts of a made unit, lengths of no window, no view and no file of the game. `y`
// grows downward, as a window's does.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Rect } from '../../src/ui/window-rule';
import { judgeStep, meets, wayOf } from './marker-step';
import type { OwnBar } from './marker-step';

/** A made box: a marker, or a bar. */
const box = (x: number, y: number, width: number, height: number): Rect => ({ x, y, width, height });
/** The made marker is a square of this side; a made bar is as wide as it and half as high. */
const SIDE = 4;
const BAR = SIDE / 2;
const marker = (x: number, y: number): Rect => box(x, y, SIDE, SIDE);
const bar = (x: number, y: number, foot: boolean): OwnBar => ({ rect: box(x, y, SIDE, BAR), foot });
/** A made column well aside of the marker's: a bar there is on no way of it. */
const ASIDE = SIDE * SIDE;

// A MARKER THAT GAVE WAY DOWN (its first place lies over an UPPER bar; the bare marker ends just under where it
// first lay, as under the HUD's top, and clear of the bar by nothing more than the made unit).
const DOWN = { first: marker(0, 0), was: marker(0, SIDE + 1), upper: bar(0, SIDE - 1, false) };
// A MARKER THAT GAVE WAY UP: the mirror, over a LOWER bar.
const UP = { first: marker(0, SIDE + SIDE), was: marker(0, SIDE - 1), lower: bar(0, SIDE + SIDE - 1, true) };
const lower = (r: Rect, by: number): Rect => box(r.x, r.y + by, r.width, r.height);
const aside = (r: Rect, by: number): Rect => box(r.x + by, r.y, r.width, r.height);

describe('the made boxes are what the cases say of them', () => {
  it('the bare marker ends clear of the bar, and the bar lies on its way', () => {
    expect(meets(DOWN.first, DOWN.upper.rect)).toBe(true);
    expect(meets(DOWN.was, DOWN.upper.rect)).toBe(false);
    expect(meets(wayOf(DOWN.first, DOWN.was), DOWN.upper.rect)).toBe(true);
    expect(meets(UP.first, UP.lower.rect)).toBe(true);
    expect(meets(UP.was, UP.lower.rect)).toBe(false);
    expect(meets(wayOf(UP.first, UP.was), UP.lower.rect)).toBe(true);
    // The bar aside lies on neither way.
    expect(meets(wayOf(DOWN.first, DOWN.was), bar(ASIDE, SIDE - 1, false).rect)).toBe(false);
  });
});

describe('one marker-step, judged', () => {
  it('unmoved, with no bar at its end: nothing is said of it, though a bar lay on its way', () => {
    const j = judgeStep(DOWN.first, DOWN.was, DOWN.was, [DOWN.upper]);
    expect(j).toEqual({ met: 'none', over: [], half: null, wrongWay: 0, movedForNothing: false, px: 0 });
  });

  it('moved with no bar on the path: moved for nothing', () => {
    for (const now of [lower(DOWN.was, 1), lower(DOWN.was, -1), aside(DOWN.was, 1)]) {
      const j = judgeStep(DOWN.first, DOWN.was, now, [bar(ASIDE, SIDE - 1, false)]);
      expect(j.movedForNothing).toBe(true);
      expect(j.met).toBe('none');
    }
    expect(judgeStep(DOWN.first, DOWN.was, lower(DOWN.was, 1), []).movedForNothing).toBe(true);
  });

  it('straight down under an upper bar met on the path: let through, and said met on its way', () => {
    const j = judgeStep(DOWN.first, DOWN.was, lower(DOWN.was, 1), [DOWN.upper]);
    expect(j).toEqual({ met: 'way', over: [DOWN.upper], half: 'top', wrongWay: 0, movedForNothing: false, px: 1 });
  });

  it('straight up over a lower bar met on the path: let through', () => {
    const j = judgeStep(UP.first, UP.was, lower(UP.was, -1), [UP.lower]);
    expect(j).toEqual({ met: 'way', over: [UP.lower], half: 'foot', wrongWay: 0, movedForNothing: false, px: 1 });
  });

  it('across, a bar met on the path: wrong', () => {
    expect(judgeStep(DOWN.first, DOWN.was, aside(DOWN.was, 1), [DOWN.upper]).wrongWay).toBeGreaterThan(0);
    expect(judgeStep(DOWN.first, DOWN.was, aside(lower(DOWN.was, 1), 1), [DOWN.upper]).wrongWay).toBeGreaterThan(0);
    expect(judgeStep(UP.first, UP.was, aside(lower(UP.was, -1), -1), [UP.lower]).wrongWay).toBeGreaterThan(0);
  });

  it('up where the bar met on the path is of the upper half: wrong', () => {
    const j = judgeStep(DOWN.first, DOWN.was, lower(DOWN.was, -1), [DOWN.upper]);
    expect(j.met).toBe('way');
    expect(j.movedForNothing).toBe(false);
    expect(j.wrongWay).toBeGreaterThan(0);
  });

  it('down where the bar met on the path is of the lower half: wrong', () => {
    const j = judgeStep(UP.first, UP.was, lower(UP.was, 1), [UP.lower]);
    expect(j.met).toBe('way');
    expect(j.movedForNothing).toBe(false);
    expect(j.wrongWay).toBeGreaterThan(0);
  });

  it('bars of both halves met on the path: up or down is not asked, across is', () => {
    const first = marker(0, 0);
    const was = marker(0, SIDE + SIDE);
    const both = [bar(0, 1, false), bar(0, SIDE, true)];
    for (const by of [1, -1]) {
      const j = judgeStep(first, was, lower(was, by), both);
      expect(j).toEqual({ met: 'way', over: both, half: 'both', wrongWay: 0, movedForNothing: false, px: 1 });
    }
    expect(judgeStep(first, was, aside(was, 1), both).wrongWay).toBeGreaterThan(0);
  });

  it('THE SAME QUESTION, AT THE END AND ON THE WAY: for every half and every way the cleared marker went, a bar met on the path is judged as the same bar met where the bare marker ends', () => {
    const ways: [string, (r: Rect) => Rect][] = [
      ['up', (r) => lower(r, -1)], ['down', (r) => lower(r, 1)], ['across', (r) => aside(r, 1)],
      ['up and across', (r) => aside(lower(r, -1), 1)], ['down and across', (r) => aside(lower(r, 1), 1)],
    ];
    const read: string[] = [];
    for (const foot of [false, true]) {
      for (const [name, go] of ways) {
        // On the way: the made marker of that half. At the end: the same bar, laid where the bare marker ends.
        const made = foot ? { first: UP.first, was: UP.was, own: UP.lower } : { first: DOWN.first, was: DOWN.was, own: DOWN.upper };
        const onWay = judgeStep(made.first, made.was, go(made.was), [made.own]);
        const atEnd = judgeStep(made.first, made.was, go(made.was), [{ rect: made.was, foot }]);
        expect(onWay.met, `${foot ? 'lower' : 'upper'} bar, ${name}`).toBe('way');
        expect(atEnd.met, `${foot ? 'lower' : 'upper'} bar, ${name}`).toBe('end');
        read.push(`${foot ? 'lower' : 'upper'} bar, ${name}: on the way ${onWay.wrongWay}, at the end ${atEnd.wrongWay}`);
        expect({ half: onWay.half, wrongWay: onWay.wrongWay, px: onWay.px }, `${foot ? 'lower' : 'upper'} bar, ${name}`).toEqual({ half: atEnd.half, wrongWay: atEnd.wrongWay, px: atEnd.px });
      }
    }
    console.info(`[marker-step] ${read.join('; ')}`);
  });

  it('a bar met where the bare marker ends: up over a lower bar and down under an upper one are let through, the other way and across are wrong', () => {
    const was = marker(0, SIDE);
    for (const foot of [false, true]) {
      const own = [{ rect: was, foot }];
      const right = lower(was, foot ? -1 : 1);
      expect(judgeStep(was, was, right, own)).toEqual({ met: 'end', over: own, half: foot ? 'foot' : 'top', wrongWay: 0, movedForNothing: false, px: 1 });
      expect(judgeStep(was, was, lower(was, foot ? 1 : -1), own).wrongWay).toBeGreaterThan(0);
      expect(judgeStep(was, was, was, own).wrongWay).toBeGreaterThan(0);
      expect(judgeStep(was, was, aside(right, 1), own).wrongWay).toBeGreaterThan(0);
    }
  });
});
