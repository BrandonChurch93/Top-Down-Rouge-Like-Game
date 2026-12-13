// The clip of a push at a solid the body already touches (BALANCE-build.md l.112: "then clip displacement
// along the line away from the source against terrain or arena edges"; ENEMIES-behaviours.md l.133: "A solid
// obstacle ends travel and starts Recovery, without a second impact"; ./clip.ts: a body that touches a solid
// and is pushed into it takes nothing).
// MEASURED, LA1 at seed 20261202 (tests/sim/integration/flanker-lock-ride.test.ts l.321, bodies 234 at tick
// 4,472 and 199 at tick 3,999): a Pack Flanker that the move's put-out had laid against a round prop began its
// Cut-in into the prop at a slant, took the whole first step of its strike INTO the prop (0.03 L deep) and was
// slid out sideways by the put-out: a step of a strike that is no step along its line. The body stood on the
// prop's edge to within the rounding, on its inner side of the sum of squares, and the contract's firstHit
// answers such a path by its rounding ("at the mercy of the rounding", solids.ts).
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { moveRound, solidCircle, solidGap } from '../../../src/sim/contract/index';
import type { Solid } from '../../../src/sim/contract/index';
import { clipShare } from '../../../src/sim/enemies/clip';
import { bodiesOf, makeBed, VIEW_OF_ONE } from './driver';

/** What the rounding may leave of a body in a solid: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
/** The time limit of a test that reads a pack and rides no loop, in milliseconds. */
const LIMIT_MS = 60000;
/** How many props, how many places round each, and how many slants of a push at each place: the bed's size. */
const PROPS = 12;
const PLACES = 48;
const SLANTS = 9;

const bed = makeBed(undefined, VIEW_OF_ONE);
const walker = bodiesOf(bed).find((b) => b.form === 'regular')!;
const MEDIUM = settingNumber('prop_medium_radius_L');
const CAP = settingNumber('control_push_cap_L');

describe('the clip of a push at a solid the body touches', () => {
  it('a body the put-out laid against a round prop, pushed into it at a slant, ends no step inside the prop', () => {
    const e = bed.put(walker.body, 'regular', { x: 0, y: 0 });
    let asked = 0;
    let inside = 0;
    let deepest = 0;
    for (let p = 0; p < PROPS; p++) {
      // Props at places that are no round numbers, so that the rounding falls as it does in a field.
      const prop: Solid = { id: p, class: 'medium', shape: solidCircle(Math.sqrt(2) * (p + 1) - Math.PI * p, Math.E * p - Math.sqrt(3) * (p + 1), MEDIUM) };
      const solids = [prop];
      const c = prop.shape;
      for (let k = 0; k < PLACES; k++) {
        const bearing = (2 * Math.PI * k) / PLACES + p;
        // Half its radius inside the prop, then put out as the move puts a body out: on the edge.
        const deep = MEDIUM + e.radius / 2;
        e.pos = moveRound(solids, c.x + Math.cos(bearing) * deep, c.y + Math.sin(bearing) * deep, e.radius, 0, 0);
        expect(Math.abs(solidGap(c, e.pos.x, e.pos.y, e.radius))).toBeLessThan(ROUND);
        for (let s = 1; s <= SLANTS; s++) {
          // From the bearing straight into the prop, turned by up to (but never to) a quarter turn each way.
          const turn = ((s - (SLANTS + 1) / 2) / (SLANTS + 1)) * Math.PI;
          const into = bearing + Math.PI + turn;
          const push = { x: Math.cos(into) * CAP, y: Math.sin(into) * CAP };
          const share = clipShare(bed.state, e, push, solids);
          const gap = solidGap(c, e.pos.x + push.x * share, e.pos.y + push.y * share, e.radius);
          asked += 1;
          if (gap < -ROUND) {
            inside += 1;
            if (-gap > deepest) deepest = -gap;
          }
        }
      }
    }
    console.log(`  ${asked} pushes into a touched prop: ${inside} ended inside it, the deepest ${deepest} L`);
    expect(asked).toBe(PROPS * PLACES * SLANTS);
    expect([inside, deepest]).toEqual([0, 0]);
  }, LIMIT_MS);

  it('the same body pushed off the prop, or along its edge, takes its whole push', () => {
    const e = bed.put(walker.body, 'regular', { x: 0, y: 0 });
    let asked = 0;
    for (let p = 0; p < PROPS; p++) {
      const prop: Solid = { id: p, class: 'medium', shape: solidCircle(Math.sqrt(2) * (p + 1) - Math.PI * p, Math.E * p - Math.sqrt(3) * (p + 1), MEDIUM) };
      const solids = [prop];
      const c = prop.shape;
      for (let k = 0; k < PLACES; k++) {
        const bearing = (2 * Math.PI * k) / PLACES + p;
        const deep = MEDIUM + e.radius / 2;
        e.pos = moveRound(solids, c.x + Math.cos(bearing) * deep, c.y + Math.sin(bearing) * deep, e.radius, 0, 0);
        for (let s = 1; s <= SLANTS; s++) {
          // From the bearing straight off the prop, turned by up to (but never to) a quarter turn each way.
          const turn = ((s - (SLANTS + 1) / 2) / (SLANTS + 1)) * Math.PI;
          const off = bearing + turn;
          const push = { x: Math.cos(off) * CAP, y: Math.sin(off) * CAP };
          expect([p, k, s, clipShare(bed.state, e, push, solids)]).toEqual([p, k, s, 1]);
          asked += 1;
        }
      }
    }
    expect(asked).toBe(PROPS * PLACES * SLANTS);
  }, LIMIT_MS);
});
