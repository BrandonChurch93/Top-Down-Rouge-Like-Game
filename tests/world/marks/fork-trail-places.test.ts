// THE FORK'S TRAIL, ITS PLACES TO THE STEP (src/world/marks/fork-trail.ts, `forkTrail`). fork-trail.test.ts
// asks the dust by its bounds (nothing behind the wall's point, nothing ahead of the front, no bare stretch
// longer than the Fox's trail allows); it does not ask WHICH places the dust is handed. This file does.
//
// FOUND BY THE MUTATION SWEEP OF MARKS 213 (out/work/marks/a20/results/fork-trail.ts.jsonl): of 79 changed
// copies of fork-trail.ts, 23 passed fork-trail.test.ts. Among them: the trail's length reckoned from the
// SUM of the two ends' x (on the test's own arms the fault nearly cancels itself, and on its longest line
// the trail was then nothing at all, which the cost's ceiling let pass); one place more or one fewer at the
// front; the first place left out. This file stops 8 of the 23. The 15 others change nothing that can be
// told and are held by no clause: the guard of the two ends and the guard of the length each stand behind
// the other and behind the count (a place that is no number makes a length that is none; no length makes no
// place); "before its first tick" is a share under nothing, so no place; a count under two is nothing to
// the Fox's painter too; the last step of Reduce Motion is the whole either way; and the hair at the bound
// tells only on a place that stands on the bound itself, which this file does not ask.
//
// THE LAW ASKED is the file's own word and numbers.ts' (FORK_TRAIL: `stepL`, `clearL`): the dust is the
// Fox's dust (trail.ts, `dustAlong`) of the places that lie on the line from the wall's point toward the
// entry mark, the first `clearL` from the wall's point, each a `stepL` beyond the last, as far as a place
// lies `clearL` or more behind the front; the front stands at the spent share of the run along the line;
// fewer than two such places lay nothing. So the test hands those places to the Fox's own painter and asks
// the fork's dust to be that, part for part.
//
// Green at its first run on the painter as it stands (no painter is changed): a held law, not a cure. The
// arms, the ticks and the run are the test's own; `stepL` and `clearL` are read by name.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { forkTrail } from '../../../src/world/marks/fork-trail';
import { FORK_TRAIL, landDust } from '../../../src/world/marks/numbers';
import { dustAlong } from '../../../src/world/marks/trail';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Ends { x: number; y: number; x2: number; y2: number }
/** The test's own arms: none whose two ends' x or y sum to nothing, none level, none upright; the last under 1 L long. */
const ARMS: readonly (readonly [string, Ends])[] = [
  ['a long arm down to the left', { x: 4.7, y: -2.9, x2: -1.3, y2: 3.1 }],
  ['a long arm up to the right', { x: -5.2, y: 3, x2: -0.4, y2: -3.6 }],
  ['an arm far from the middle', { x: 11, y: 7, x2: 14.5, y2: 8.25 }],
  ['an arm under 1 L long', { x: 2, y: 1, x2: 2.6, y2: 1.7 }],
];
/** The test's own: the first tick of the run, and its ticks. */
const SINCE = 400;
const RUN = 97;
/** The ticks asked: the whole run and beyond. */
const TICKS = Array.from({ length: RUN + 8 }, (_, i) => SINCE + i);
/** The test's own: a place nearer the front's bound than this share of a step is not asked (the painter's own hair is far finer). */
const NEAR = 1e-6;
const DUST = landDust('LA4');

const trailOf = (e: Ends, more: Partial<WorldItem> = {}): WorldItem =>
  ({ ...item('warning', { id: 0, look: FORK_TRAIL.look, x: e.x, y: e.y, x2: e.x2, y2: e.y2, size: 0, value: 1 }), shape: 'capsule', since: SINCE, until: SINCE + RUN, ...more }) as WorldItem;

/** The places of the law at a share of the run, and whether one of them lies too near the bound to be asked. */
function placesAt(e: Ends, share: number): { path: { x: number; y: number }[]; near: boolean } {
  const len = Math.hypot(e.x2 - e.x, e.y2 - e.y);
  const ux = (e.x2 - e.x) / len, uy = (e.y2 - e.y) / len;
  const bound = len * share - FORK_TRAIL.clearL;
  const path: { x: number; y: number }[] = [];
  let near = false;
  // The loop is bound by the line's own length.
  for (let i = 0; FORK_TRAIL.clearL + i * FORK_TRAIL.stepL <= len; i++) {
    const d = FORK_TRAIL.clearL + i * FORK_TRAIL.stepL;
    if (Math.abs(d - bound) < NEAR * FORK_TRAIL.stepL) near = true;
    if (d <= bound) path.push({ x: e.x + ux * d, y: e.y + uy * d });
  }
  return { path, near };
}
const fork = (it: WorldItem, now: number): Part[] => {
  const rec = recorder(1 / 32, now);
  forkTrail(it, rec.sink);
  return rec.parts;
};
const fox = (it: WorldItem, path: { x: number; y: number }[], now: number): Part[] => {
  const rec = recorder(1 / 32, now);
  if (path.length >= 2) dustAlong({ ...it, size: 0, path }, rec.sink, DUST);
  return rec.parts;
};
const shareAt = (now: number): number => Math.min(1, (now - SINCE) / RUN);

describe('the fork\'s trail, its places to the step (fork-trail.ts)', () => {
  it('the test asks something: on every arm the places grow from none to many, the dust with them, and no asked tick stands on the bound', () => {
    for (const [word, e] of ARMS) {
      const counts = TICKS.map((now) => placesAt(e, shareAt(now)).path.length);
      expect(counts[0], word).toBe(0);
      expect(counts[counts.length - 1]!, word).toBeGreaterThan(2);
      // Every count from two to the most is met on the long arms: the front is asked place by place.
      expect(new Set(counts).size, word).toBeGreaterThan(2);
      expect(fork(trailOf(e), SINCE + RUN).length, word).toBeGreaterThan(0);
      expect(TICKS.filter((now) => placesAt(e, shareAt(now)).near), word).toEqual([]);
    }
  });

  it.each(ARMS)('%s: at every tick of the run the dust is the Fox\'s dust of the law\'s places, part for part', (_word, e) => {
    const it0 = trailOf(e);
    for (const now of TICKS) {
      const { path } = placesAt(e, shareAt(now));
      expect(fork(it0, now), `tick ${now}: ${path.length} places`).toEqual(fox(it0, path, now));
    }
  });

  it.each(ARMS)('%s: before its first tick nothing; past its last tick the whole trail, as at its last', (_word, e) => {
    const it0 = trailOf(e);
    expect(fork(it0, SINCE - 1)).toEqual([]);
    expect(fork(it0, SINCE - 40)).toEqual([]);
    const whole = fox(it0, placesAt(e, 1).path, SINCE + RUN);
    expect(whole.length).toBeGreaterThan(0);
    expect(fork(it0, SINCE + RUN)).toEqual(whole);
    expect(fork(it0, SINCE + RUN + 500)).toEqual(whole);
  });

  it.each(ARMS)('%s: an item that says no run of ticks lays the whole trail', (_word, e) => {
    const whole = fox(trailOf(e), placesAt(e, 1).path, SINCE);
    for (const more of [{ since: undefined, until: undefined }, { since: SINCE, until: SINCE }, { since: SINCE + 5, until: SINCE }] as Partial<WorldItem>[]) {
      expect(fork(trailOf(e, more), SINCE)).toEqual(whole);
    }
  });

  it('a trail too short for two places lays nothing at any tick', () => {
    const along = (len: number): Ends => ({ x: 3, y: -2, x2: 3 + len * 0.6, y2: -2 + len * 0.8 });
    // Two places need the second to lie `clearL` behind the far end: twice `clearL` and one step.
    const least = 2 * FORK_TRAIL.clearL + FORK_TRAIL.stepL;
    const short = along(least - FORK_TRAIL.stepL / 2);
    expect(placesAt(short, 1).path.length).toBe(1);
    for (const now of TICKS) expect(fork(trailOf(short), now), `tick ${now}`).toEqual([]);
  });
});
