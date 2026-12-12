// LAND 5: A LANE IS READ ALONG ITS AIM, HOWEVER SHORT.
//
// THE FINDING (the enemies' builder's, Dec 11, 2026, 6:28 PM MT, on his head 60c9dc4c; floor reader 5 saw the
// same): tests/lands/la5/twin-second-lane.test.ts read a lane through `laneLine` (boss-cards.ts), the capsule
// that lies in a box. A second lane of the Twin Avalanche that a pillar cut shorter than the body is wide is
// shorter than it is wide: `laneLine` lays its capsule ACROSS such a box, and the clauses of
// game-plan/ENEMIES-bosses.md l.292 and l.294 were handed the lane's two sides for its two ends.
//
// THE RULE (tests/sim/boss/charge-short-lane.test.ts, the lead's ruling of Dec 6, 2026, 9:35 PM MT): "A lane
// of 1 L or more is told and run as today", "with its clipped length" (the ruling's own words). So a lane shorter
// than its width and no shorter than the front that hurts is a lane, and the contract's box says its way by its half vector
// (src/sim/contract/state.ts, shapeBox: "a lane from where it starts to where it ends").
//
// HELD HERE: the reading `laneRun` of boss-cards.ts, on shapes made by hand. No number of the game is typed:
// the places, lengths and widths below are the test's own.
import { describe, expect, it } from 'vitest';
import { shapeBox } from '../../../src/sim/contract/index';
import { SLACK, laneRun } from './boss-cards';

/** Where the lanes of this file begin, the way they run (a unit, of whole fifths) and half their width: the test's own. */
const FROM = { x: 3, y: -2 };
const WAY = { x: 3 / 5, y: 4 / 5 };
const HALF_WIDE = 2;
/** The lengths tried against a width of twice HALF_WIDE: the test's own. */
const LENGTHS: [string, number][] = [['longer than it is wide', 10], ['as long as it is wide', 4], ['shorter than it is wide', 3]];

describe('a lane read along its aim (boss-cards.ts, laneRun)', () => {
  for (const [what, long] of LENGTHS) {
    it(`a box ${what} begins at its near end and runs the way of its half vector, its own length and width`, () => {
      const box = shapeBox(FROM.x, FROM.y, FROM.x + WAY.x * long, FROM.y + WAY.y * long, HALF_WIDE);
      const l = laneRun(box);
      expect(l).not.toBeNull();
      expect(Math.hypot(l!.from.x - FROM.x, l!.from.y - FROM.y), 'its beginning').toBeLessThanOrEqual(SLACK);
      expect(Math.hypot(l!.u.x - WAY.x, l!.u.y - WAY.y), 'its way').toBeLessThanOrEqual(SLACK);
      expect(l!.long, 'its length').toBeCloseTo(long, 9);
      expect(l!.wide, 'its width').toBeCloseTo(2 * HALF_WIDE, 9);
    });
  }

  it('a capsule runs from its first end to its second, its two round ends counted in', () => {
    const reach = 5;
    const l = laneRun({ kind: 'capsule', x0: FROM.x, y0: FROM.y, x1: FROM.x + WAY.x * reach, y1: FROM.y + WAY.y * reach, r: HALF_WIDE });
    expect(l).not.toBeNull();
    expect(Math.hypot(l!.from.x - (FROM.x - WAY.x * HALF_WIDE), l!.from.y - (FROM.y - WAY.y * HALF_WIDE)), 'its beginning').toBeLessThanOrEqual(SLACK);
    expect(Math.hypot(l!.u.x - WAY.x, l!.u.y - WAY.y), 'its way').toBeLessThanOrEqual(SLACK);
    expect(l!.long, 'its length').toBeCloseTo(reach + 2 * HALF_WIDE, 9);
    expect(l!.wide, 'its width').toBeCloseTo(2 * HALF_WIDE, 9);
  });

  it('a shape with no way is no lane: a circle, a box of no length, a capsule of one point', () => {
    expect(laneRun({ kind: 'circle', x: FROM.x, y: FROM.y, r: HALF_WIDE })).toBeNull();
    expect(laneRun(shapeBox(FROM.x, FROM.y, FROM.x, FROM.y, HALF_WIDE))).toBeNull();
    expect(laneRun({ kind: 'capsule', x0: FROM.x, y0: FROM.y, x1: FROM.x, y1: FROM.y, r: HALF_WIDE })).toBeNull();
  });
});
