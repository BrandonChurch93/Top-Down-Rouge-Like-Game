// THE PAINTING AHEAD OF THE HAND IS LAID IN NO PICTURE THAT MAKES A STEP (the lead's ruling of Dec 8, 2026, 2:30
// AM MT: "The painting ahead is laid only in pictures drawn before the ride's clock begins and never in a
// picture that makes a step; where no picture was drawn before a hand (a driven page; a run resumed at a hand,
// UNKNOWN) it falls at the hand as main has it, under the hand, where no Pause can come of it. Not spread over
// several pictures. Red first: a test that no picture that makes a step lays it").
// The rule is src/app/hand-ahead.ts; the pictures here are the loop's own, in its order (src/app/frame-clock.ts
// `onePicture`: the clock asked, the frame stepped or nothing, the picture painted), so "a picture that makes
// a step" is one the ride's clock gave a frame. The page is stood for by what it tells: a ride on or not, the
// window, and whether the hand stands. Held:
//  - a ride whose land is waited for: made in a picture before the clock begins, once, and in none after;
//  - a ride whose land stood already: made in the land's first picture, which takes no frame, once;
//  - a window changed inside a ride: made anew in no picture that makes a step; at the next hand, once;
//  - a picture that takes no frame inside a ride (the land's first after a new land) makes it anew;
//  - the ride over: let go, once; a new ride makes it anew;
//  - where the page could not make it before the clock began (its file not come), it falls at the hand.
// tests/ui/paint-ahead.test.ts holds what the painter keeps; tests/app/hand-page-check.mjs the built page.
// Each test's time limit is the named least of the tests' rule (tests/ui/fit/limit-files.ts), not vitest's own.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { frameClock, onePicture } from '../../src/app/frame-clock';
import type { FrameClock } from '../../src/app/frame-clock';
import { createHandAhead } from '../../src/app/hand-ahead';
import type { AheadDeed, HandAhead } from '../../src/app/hand-ahead';
import { stepHz } from '../../src/sim/index';

const MS = 1000;
/** A picture's length in whole ms: a tick of the rules or a little more (as tests/app/frame-clock.test.ts). */
const PICTURE_MS = Math.ceil(MS / stepHz());
const [PCT, FACE] = [100, 'a face'];
const WIDE = { name: 'a window' };
const TURNED = { name: 'the window turned' };

/** One picture as the page saw it: whether the clock gave it a frame, whether the hand stood, and what was done with the painting ahead. */
interface Seen { clocked: boolean; hand: boolean; deed: AheadDeed }

/** A page of the loop's pictures: what it tells the rule each picture, and whether it can make what it is told. */
class Page {
  readonly clock: FrameClock = frameClock();
  readonly rule: HandAhead = createHandAhead();
  readonly seen: Seen[] = [];
  private at = 0;
  ride = false;
  /** The ride's land has answered: the loop's own word for a ride that may step. */
  entered = false;
  hand = false;
  lay: unknown = WIDE;
  /** The hand's file is held and the widths' table has come. */
  can = true;
  picture(): Seen {
    let clocked = false;
    onePicture(this.clock, (this.at += PICTURE_MS), this.ride && this.entered, {
      step: () => { clocked = true; return 0; },
      idle: () => undefined,
      paint: () => {
        const told = { ride: this.ride, lay: this.lay, pct: PCT, face: FACE, clocked, hand: this.hand };
        const deed = this.rule.next(told);
        if (deed === 'make' && this.can) this.rule.made(told);
        this.seen.push({ clocked, hand: this.hand, deed });
      },
      wait: () => undefined,
    });
    return this.seen[this.seen.length - 1]!;
  }
  pictures(count: number): Seen[] { return Array.from({ length: count }, () => this.picture()); }
  /** The pictures on which the painting ahead was made. */
  made(): Seen[] { return this.seen.filter((p) => p.deed === 'make'); }
}
/** Some pictures: more than the rule needs to have seen a window stand. The test's own. */
const SOME = 6;
/** No picture that made a step with no hand over it laid the painting ahead. */
const noneInAStep = (page: Page): void => expect(page.seen.filter((p) => p.deed === 'make' && p.clocked && !p.hand)).toEqual([]);

describe('the painting ahead of the hand is laid in no picture that makes a step (src/app/hand-ahead.ts)', () => {
  it('a ride whose land is waited for: made in a picture before the clock begins, once, and in none after', () => {
    const page = new Page();
    page.pictures(SOME);
    page.ride = true;
    page.pictures(SOME);
    page.entered = true;
    page.pictures(SOME);
    page.hand = true;
    page.pictures(SOME);
    expect(page.made()).toEqual([{ clocked: false, hand: false, deed: 'make' }]);
    expect(page.seen.findIndex((p) => p.deed === 'make')).toBeLessThan(page.seen.findIndex((p) => p.clocked));
    noneInAStep(page);
  });

  it('a ride whose land stood already: made in the land\'s first picture, which takes no frame, and in none that makes a step', () => {
    const page = new Page();
    page.pictures(SOME);
    page.ride = true;
    page.entered = true;
    // The land's first picture, with no step; from the next on every picture takes a frame.
    expect(page.picture()).toEqual({ clocked: false, hand: false, deed: 'make' });
    const ridden = page.pictures(SOME);
    expect(ridden.every((p) => p.clocked)).toBe(true);
    expect(ridden.map((p) => p.deed), 'the pictures that make a step').toEqual(ridden.map(() => null));
    page.hand = true;
    page.pictures(SOME);
    page.hand = false;
    page.pictures(SOME);
    expect(page.made()).toHaveLength(1);
    noneInAStep(page);
  });

  it('a window changed inside a ride: made anew in no picture that makes a step, at the next hand once', () => {
    const page = new Page();
    page.ride = true;
    page.pictures(SOME);
    page.entered = true;
    page.pictures(SOME);
    expect(page.made()).toHaveLength(1);
    page.lay = TURNED;
    const turned = page.pictures(SOME);
    expect(turned.every((p) => p.clocked)).toBe(true);
    expect(turned.map((p) => p.deed)).toEqual(turned.map(() => null));
    page.hand = true;
    expect(page.picture().deed).toBe('make');
    expect(page.pictures(SOME).map((p) => p.deed)).toEqual(Array.from({ length: SOME }, () => null));
    noneInAStep(page);
  });

  it('a picture that takes no frame inside a ride makes it anew: the first picture of a land entered again', () => {
    const page = new Page();
    page.ride = true;
    page.pictures(SOME);
    page.entered = true;
    page.pictures(SOME);
    page.lay = TURNED;
    page.pictures(SOME);
    // The land is asked for again (the card came back, a land entered anew): the pictures of the wait take no frame.
    page.entered = false;
    const waited = page.pictures(SOME);
    expect(waited.map((p) => p.deed)).toEqual(['make', ...waited.slice(1).map(() => null)]);
    expect(waited.every((p) => !p.clocked)).toBe(true);
    noneInAStep(page);
  });

  it('the ride over: let go once; a new ride makes it anew before its clock begins', () => {
    const page = new Page();
    page.ride = true;
    page.pictures(SOME);
    page.ride = false;
    expect(page.pictures(SOME).map((p) => p.deed)).toEqual(['drop', ...Array.from({ length: SOME - 1 }, () => null)]);
    page.ride = true;
    page.pictures(SOME);
    expect(page.made()).toHaveLength(2);
    noneInAStep(page);
  });

  it('where the page could not make it before the clock began, it falls at the hand, once, and never in a picture that makes a step', () => {
    const page = new Page();
    page.pictures(SOME);
    page.can = false;
    page.ride = true;
    const waited = page.pictures(SOME);
    // Told at every picture of the wait, and not made: the hand's file has not come.
    expect(waited.map((p) => p.deed)).toEqual(waited.map(() => 'make'));
    page.entered = true;
    page.picture();
    page.can = true;
    const ridden = page.pictures(SOME);
    expect(ridden.every((p) => p.clocked)).toBe(true);
    expect(ridden.map((p) => p.deed)).toEqual(ridden.map(() => null));
    page.hand = true;
    expect(page.picture().deed).toBe('make');
    expect(page.picture().deed).toBeNull();
    noneInAStep(page);
  });
});
