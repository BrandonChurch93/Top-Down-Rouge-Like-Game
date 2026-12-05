// `cutFoot`, a twelfth, optional number of WorldSink.picture (the lead's ruling of Dec 5, 2026, 9:15 AM MT,
// "one word more on the sink's picture, the share of the frame cut off at its foot (0 = whole)"; lent by
// name at 9:54 AM MT; the floors' builder's sentence of 9:59 AM MT). The form alone is held here: a painter
// says it, a sink reads it or leaves it unread, and every call that does not say it is as before. The cut
// itself is the scene's sink's to build and to hold. No number of the game is typed: the shares are the
// span's own ends and its middle, the frame's numbers a unit frame's.
import { describe, expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { readLimit } from '../integration/limits';

readLimit();

type PictureArgs = Parameters<WorldSink['picture']>;
const WHOLE = 0;
const NONE = 1;
const HALF = (WHOLE + NONE) / 2;
const WHITE = 0xffffff;

/** A call as every painter wrote it before the word: the frame whole. */
const before: PictureArgs = ['frame', 0, 0, NONE, NONE, 0, WHITE, NONE];
/** The same call with the word: the anchor and `add` left to the sink, the foot's half not drawn. */
const cut: PictureArgs = ['frame', 0, 0, NONE, NONE, 0, WHITE, NONE, undefined, undefined, undefined, HALF];

/** A sink's picture that reads the word as its sentence says: absent is whole, held into 0 to 1. */
const reads: WorldSink['picture'] = (_frame, _x, _y, _sx, _sy, _rot, _tint, _alpha, _ax, _ay, _add, cutFoot) => {
  heard.push(Math.min(NONE, Math.max(WHOLE, cutFoot ?? WHOLE)));
};
/** A sink's picture written before the word: it takes the eleven and is a picture of the contract all the same. */
const unread: WorldSink['picture'] = (_frame: string, _x: number, _y: number, _sx: number, _sy: number, _rot: number, _tint: number, _alpha: number, _ax?: number, _ay?: number, _add?: boolean) => {
  heard.push(WHOLE);
};
const heard: number[] = [];

describe('WorldSink.picture: `cutFoot`, the share of the frame not drawn at its foot', () => {
  it('is the twelfth word and optional: a call that does not say it is the call it was', () => {
    expect(cut.length - before.length).toBe(cut.indexOf(HALF) - before.length + 1);
    expect(before[cut.indexOf(HALF)]).toBeUndefined();
    heard.length = 0;
    reads(...before);
    expect(heard).toEqual([WHOLE]);
  });

  it('a sink that reads it hears the share, held into 0 to 1: 0 the frame whole, 1 or more nothing of it', () => {
    heard.length = 0;
    reads(...cut);
    const over: PictureArgs = [...cut];
    over[cut.indexOf(HALF)] = NONE + HALF;
    reads(...over);
    const under: PictureArgs = [...cut];
    under[cut.indexOf(HALF)] = WHOLE - HALF;
    reads(...under);
    expect(heard).toEqual([HALF, NONE, WHOLE]);
  });

  it('a sink that does not read it takes the call and draws the frame whole: more is seen, never less', () => {
    heard.length = 0;
    unread(...cut);
    expect(heard).toEqual([WHOLE]);
  });
});
