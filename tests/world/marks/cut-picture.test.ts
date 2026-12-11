// A PICTURE LAID THROUGH A CUT SINK (hole.ts, cutSink): every word of it reaches the sink beneath as it came.
// MARKS 218 (the lead's YES of mp174, 10:44 AM MT Dec 10, 2026). THE FAULT, found by floor reader 2 while he
// built statements-reach.test.ts (his mail of 10:15 AM): cutSink passed on 11 words of a picture and DROPPED
// the twelfth, `cutFoot` (src/contracts/world.ts, WorldSink.picture: "the share of the whole frame's height
// that is not drawn", src/sim/contract/README.md, "`cutFoot`, a twelfth number of `WorldSink.picture`").
//
// THE LAW: a cut sink takes from shapes and washes what its cutter takes; a picture is not cut, and the sink
// beneath gets it word for word: the twelfth with the others, through one cut sink and through one made
// over another, and a picture said in fewer words gets no word it did not have.
//
// WRITTEN BEFORE THE CURE: the first two tests were red on the file as it stood (the twelfth word came out
// as none); the third was green before and is a law held, not a fault found. No picture of
// the game is read: by my reading no mark lays a picture, and the two callers of cutSink outside this folder
// (src/world/effects/muster.ts, src/scenes/level/stood-cut.ts, lineSink) hand it a mark's line alone, so no
// still and no ride is meant to move. The words are the test's own and no number of the game.
import { describe, expect, it, vi } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { READ_LIMIT_MS } from './limits';
import { recorder } from './raster';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** A sink that notes every picture's words as they come. */
function noting(): { sink: WorldSink; seen: unknown[][] } {
  const seen: unknown[][] = [];
  const sink: WorldSink = { ...recorder().sink, picture: (...words) => { seen.push(words); } };
  return { sink, seen };
}
const CUT = lessOf([[1, 0, 0]]);
const TOL = 0.01;

describe('MARKS 218: a picture laid through a cut sink reaches the sink beneath word for word (hole.ts, cutSink)', () => {
  it('the twelfth word, `cutFoot`, with the other eleven', () => {
    const { sink, seen } = noting();
    cutSink(sink, CUT, TOL).picture('a frame', 1, 2, 3, 4, 0.5, 6, 0.7, 0.8, 0.9, true, 0.25);
    expect(seen).toStrictEqual([['a frame', 1, 2, 3, 4, 0.5, 6, 0.7, 0.8, 0.9, true, 0.25]]);
  });

  it('through a cut sink made over a cut sink, and a twelfth word of none', () => {
    const { sink, seen } = noting();
    const twice = cutSink(cutSink(sink, CUT, TOL), lessOf([[0, 1, 0]]), TOL, 0.02, 0.04);
    twice.picture('a frame', 1, 2, 3, 4, 0.5, 6, 0.7, 0.8, 0.9, false, 0.4);
    twice.picture('another', -1, -2, 3, 4, 0, 6, 1, undefined, undefined, undefined, 0);
    expect(seen).toStrictEqual([
      ['a frame', 1, 2, 3, 4, 0.5, 6, 0.7, 0.8, 0.9, false, 0.4],
      ['another', -1, -2, 3, 4, 0, 6, 1, undefined, undefined, undefined, 0],
    ]);
  });

  it('a picture said in eight words: the eight as they came, and no word after them that it did not have', () => {
    const { sink, seen } = noting();
    cutSink(sink, CUT, TOL).picture('a frame', 1, 2, 3, 4, 0.5, 6, 0.7);
    expect(seen.length).toBe(1);
    expect(seen[0]!.slice(0, 8)).toStrictEqual(['a frame', 1, 2, 3, 4, 0.5, 6, 0.7]);
    for (const word of seen[0]!.slice(8)) expect(word).toBeUndefined();
  });
});
