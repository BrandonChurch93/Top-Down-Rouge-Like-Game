// The dev lay of a lane's teeth (src/world/marks/dev/teeth-lay.ts) lays what the maker lays (the keeper's row
// O2709). Since the lords' box stands in main (src/sim/boss/lords/frame.ts, layLane: "the paint, the tell and
// the hurt are one rectangle", geometry.ts laneBox), a row's shape is the card's rectangle, the same one its
// mark carries, and no capsule. Held here against the rules' own tool; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { makeFixture, parseLevelId } from '../../../src/sim/contract/index';
import { along, laneBox } from '../../../src/sim/boss/lords/geometry';
import { layTeeth, teethCardOf } from '../../../src/world/marks/dev/teeth-lay';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

describe('the dev lay of the teeth lays the box the maker lays (O2709)', () => {
  for (const live of [false, true]) {
    it(`${live ? 'on the tick the rows hurt' : 'in the tell'}: each row's shape is its mark's rectangle, the rules' laneBox from the gap to the far end`, () => {
      const f = makeFixture();
      const card = teethCardOf();
      const middle = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
      const { rows, ends, length } = layTeeth(f.state, f.data, parseLevelId(f.state.meta.start.level).land, card, { middle, tick: f.state.clock.tick, live, share: 0.5 });
      expect(rows.length).toBe(2);
      rows.forEach((row, i) => {
        expect(row.shape.kind).toBe('box');
        expect(row.shape).toEqual(row.mark?.shape);
        const end = ends[i]!;
        const aim = Math.atan2(end.y - middle.y, end.x - middle.x);
        const want = laneBox(along(end, aim, -length), aim, length, card.wide);
        for (const [key, value] of Object.entries(want)) {
          if (typeof value === 'number') expect((row.shape as unknown as Record<string, number>)[key]).toBeCloseTo(value, 9);
        }
      });
    });
  }
});
