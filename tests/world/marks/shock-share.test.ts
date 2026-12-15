// THE SHARE OF THE TELL A SHOCKWAVE RING'S TICKS READ, OUT OF ITS RANGE (the keeper's row O2686, the sweep
// judged by groups: paint.ts, the group of l.373, `ticksOf`: "const t = it.t > 0 ? (it.t < 1 ? it.t : 1) : 0").
//
// shock-ticks.test.ts holds the run of the ticks for shares from 0 to 1. NOT HELD before this file: what the
// ticks do with a share that is no share. The slow pass (ride B part 1, Dec 12, 2026, on 68ec0f5d) left four
// changed copies of the line standing (n 229, 231, 234, 236).
//
// THE LAW ASKED (paint.ts, ticksOf: "Never a throw"; shock.ts, shockTicks):
//   - a share that is NO NUMBER is the tell's first step: the ticks stand where they stand at 0, with Reduce
//     Motion and without (the copy n 229, `it.t > 0` read as true, sends them to the rim);
//   - a share under 0 is 0 and a share over 1 is 1.
// JUDGED THE SAME AS THE FILE, each by its reason: n 231 (`> 0` read as `>= 0`: at 0 the inner choice gives
// 0, the outer's other end); n 236 (`< 1` read as `<= 1`: at 1 either end is 1); n 234 (`it.t < 1` read as
// true: a share over 1 goes on unclamped, and shock.ts clamps the run again at its own first line, "run > 0
// ? (run < 1 ? run : 1) : 0"; with Reduce Motion a share of 1 or more is not stepped in the copy either).
// The second clause is the law in words and catches none of the four: it stands for the two clamps as one.
// No picture is read. The marks' places are the test's own, as shock-ticks.test.ts has them.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT, SHOCK_TICKS, paintNumbers } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { item, recorder, type Part } from './raster';
import { READ_LIMIT_MS } from './limits';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's limit is a named number of its own (./limits).
vi.setConfig({ testTimeout: READ_LIMIT_MS });

/** The test's own: the length of a point in L, and where the marks lie. */
const POINT_L = 1 / 96;
const RAD = Math.PI / 180;
const AT = { x: 10.3, y: 8.1 } as const;
const BRIGHT = paintNumbers().palette.bright;

/** The marks (shock-ticks.test.ts): the Ogre's Quake by its card, a whole ring, a ring from the middle out. */
const MARKS: Record<string, Partial<WorldItem>> = {
  'the Quake: a ring with its gap': { look: 'sector.Hit', size: 6, size2: 1, angle: 2.2, arc: Math.PI - 35 * RAD },
  'a whole ring': { look: 'ring.Hit', size: 4, size2: 1 },
  'a ring from the middle out': { look: 'circle.Hit', size: 2.5 },
};
const FLAGS: readonly (readonly [string, number])[] = [['without Reduce Motion', 0], ['with Reduce Motion', REDUCE_MOTION_BIT]];

/** The ticks the game's painter lays of a mark's tell at a share: its pale arrowheads, each by its place and its way. */
function ticks(name: string, t: number, flags: number): string[] {
  const rec = recorder(POINT_L, 0);
  hazard(item('hazard', { form: 'tell', t, ...AT, ...MARKS[name]!, mark: SHOCK_TICKS.word, flags } as Partial<WorldItem>), rec.sink);
  return rec.parts
    .filter((p: Part) => p.shape === 'tri' && p.colour === BRIGHT && p.alpha === 1)
    .map((p) => [p.x, p.y, p.sx, p.sy, p.rot].map((v) => v.toFixed(9)).join(' '));
}

describe.each(Object.keys(MARKS))('the share a Shockwave ring\'s ticks read, out of its range: %s', (name) => {
  it.each(FLAGS)('the test\'s own ground, %s: the mark wears ticks, and they stand elsewhere at release than at the first step', (_what, flags) => {
    const first = ticks(name, 0, flags);
    expect(first.length).toBeGreaterThan(0);
    expect(ticks(name, 1, flags)).toHaveLength(first.length);
    expect(ticks(name, 1, flags)).not.toEqual(first);
  });

  it.each(FLAGS)('a share that is no number is the tell\'s first step, %s', (_what, flags) => {
    expect(ticks(name, Number.NaN, flags)).toEqual(ticks(name, 0, flags));
  });

  it.each(FLAGS)('a share under 0 is 0 and a share over 1 is 1, %s', (_what, flags) => {
    for (const under of [-0.4, -7, Number.NEGATIVE_INFINITY]) expect(ticks(name, under, flags), `${under}`).toEqual(ticks(name, 0, flags));
    for (const over of [1.6, 9, Number.POSITIVE_INFINITY]) expect(ticks(name, over, flags), `${over}`).toEqual(ticks(name, 1, flags));
  });
});
