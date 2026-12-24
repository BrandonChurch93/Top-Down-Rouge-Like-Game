// WHERE A FORWARD WEAPON'S PAINT BEGINS WHEN IT IS AIMED BY A DIRECTION (the lead's order of Dec 5, 2026, 10:08 PM
// MT, on Brandon's word of 9:31 PM: "The character can only face left and right, and so many moves just come out
// in front of you"; the forward weapons take the last direction ridden, State tells it as `rider.dir`, ADDENDUM
// 036: "the place where a forward weapons streak or breath begins when it is aimed by rider.dir, so that it does
// not start at his side while it flies up or down"). The knight keeps his two sides and his level lance (ruled);
// `lanceAt` and `muzzleAt` answer the points AS PAINTED, on the side he faces. `aimAt` turns such a point about
// his middle to the direction asked. It is the picture's alone and no part of a hit. No number of the game is
// typed here: every place is read from the functions themselves.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { FLAG } from '../../../src/world/index';
import { SAFETY_RING, aimAt, lanceAt, muzzleAt, poseAt, riderPlan } from '../../../src/world/rider/index';
import { tipShare } from './seated-marks';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own. This file reads
// the rig and rides no loop of the rules.
const LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const item = (over: Partial<WorldItem> = {}): WorldItem => ({ kind: 'rider', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: '', form: '', t: 0, value: 1, flags: 0, speed: 5, ...over });
const TICKS = [0, 1, riderPlan().recoilTicks / 2, 7, 13, 31, 64, 200, 4001];
/** Places of this test agree to this many decimals of an L (toBeCloseTo's own word): a sum of a few products. */
const PLACES = 9;
/** Directions of length 1 on the state's ground (x to the right, y down the screen): up, down, and the four aslant. */
const R = Math.SQRT1_2;
const TURNED: readonly { x: number; y: number }[] = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: R, y: -R }, { x: R, y: R }, { x: -R, y: -R }, { x: -R, y: R }];

describe('where a forward weapon\'s paint begins when it is aimed by a direction', () => {
  it('aimed level to the side he faces it is the painted point itself; aimed up, down or aslant it stands as far from his middle in that direction, at no side of him; and there is none where no point is painted', () => {
    const plan = riderPlan();
    let asked = 0;
    for (const from of ['lance', 'muzzle'] as const) {
      const painted = from === 'lance' ? lanceAt : muzzleAt;
      // a rider at a gallop and at a halt, looking each way, unhurt and thrown by a hit
      for (const over of [{}, { facing: -1 }, { speed: 0 }, { facing: -1, speed: 0 }, { hitAt: 0, angle: 2 }] as Partial<WorldItem>[]) for (const now of TICKS) {
        const it0 = item(over);
        const p = painted(it0, now, undefined, plan);
        expect(p, `${from} at ${now}`).not.toBeNull();
        // Rotate the original reach about the ground middle, then apply only the tip's share.
        const mid = it0.x + (from === 'lance' ? poseAt(it0, now, plan).dx * tipShare : 0);
        const reach = Math.abs(p!.x - mid);
        expect(reach, `${from} at ${now}: the painted point stands ahead of his middle`).toBeGreaterThan(0);
        // level, to the side he faces: the painted point, to the last decimal; so too for no direction at all
        for (const dir of [{ x: p!.side, y: 0 }, { x: 0, y: 0 }]) {
          const a = aimAt(it0, now, dir, from, undefined, plan);
          expect(a, `${from} at ${now}`).not.toBeNull();
          expect(a!.x).toBeCloseTo(p!.x, PLACES);
          expect(a!.y).toBeCloseTo(p!.y, PLACES);
          expect([a!.from, a!.key]).toEqual([from, p!.key]);
        }
        // level, to the side he does not face: as far on the other side
        const back = aimAt(it0, now, { x: -p!.side, y: 0 }, from, undefined, plan)!;
        expect(back.x - mid).toBeCloseTo(-(p!.x - mid), PLACES);
        expect(back.y).toBeCloseTo(p!.y, PLACES);
        // up, down and aslant: from his middle at the painted point's height, as far as the painted point stands ahead
        for (const dir of TURNED) {
          const a = aimAt(it0, now, dir, from, undefined, plan)!;
          expect(a.x - mid, `${from} at ${now}, aimed ${dir.x} ${dir.y}`).toBeCloseTo(dir.x * reach, PLACES);
          expect(a.y - p!.y, `${from} at ${now}, aimed ${dir.x} ${dir.y}`).toBeCloseTo(dir.y * reach, PLACES);
          // a direction's length is not asked to be one to the last decimal: twice as long is the same place
          const twice = aimAt(it0, now, { x: dir.x * 2, y: dir.y * 2 }, from, undefined, plan)!;
          expect([twice.x, twice.y]).toEqual([a.x, a.y].map((v) => expect.closeTo(v, PLACES)));
          asked += 1;
        }
        // straight up and straight down it stands over and under his middle: at no side of him
        expect(aimAt(it0, now, TURNED[0]!, from, undefined, plan)!.x).toBeCloseTo(mid, PLACES);
        expect(aimAt(it0, now, TURNED[1]!, from, undefined, plan)!.x).toBeCloseTo(mid, PLACES);
      }
      // none where the painted point is none: the safety's ring, and the knight out of the saddle for his lance
      expect(aimAt(item({ form: SAFETY_RING }), 0, TURNED[0]!, from, undefined, plan)).toBeNull();
      const down = item({ state: 'down', stateSince: 300, flags: FLAG.down });
      expect(aimAt(down, 310, TURNED[0]!, from, 10, plan) === null).toBe(painted(down, 310, 10, plan) === null);
    }
    expect(lanceAt(item({ state: 'down', stateSince: 300, flags: FLAG.down }), 310, 10, plan)).toBeNull();
    expect(asked).toBeGreaterThan(0);
  });
});
