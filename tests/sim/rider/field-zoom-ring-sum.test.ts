// THE SUM AT THE FIRST RING (kit/addenda/033-a-ring-ends-the-close-view.md, rule 7: "Tests hold what the table
// says of this rule: the sum at the first tick of the first ring's warning for every level of land 1 and
// every value of the list under 1.00"; the lead's order of Dec 5, 2026, 5:35 PM MT, (2): "to four places as
// in your table").
//
// WHAT "THE SUM" IS: the value the field's rule stands at when the first ring's warning comes, with no crowd
// lifting it: the clock's floor of addendum 031 at the level's first fight's hour (the start through
// field_zoom_hold_s, then the smooth step to 1.00 at field_zoom_full_share of the level's length). It is the
// zoom from which the ease into that ring starts, and the last value under 1.00 the level shows.
// HOW IT IS HELD: for every level of the first land, every value of the data's list under 1.00 and each of
// the plan's four windows, the real rider alone (no crowd) is ticked to the hour of the level's first fight;
// the value his camera keeps is the addendum's sum, worked here from the data's numbers, to four places;
// the warning then comes and the value is 1.00 on the camera's next tick. The figure of each row stands in
// its test's name, worked from the data, so a run's own list is the table (the report names what the table
// of Dec 5, 2026 said of each).
// A RIDE that shows the same on the real loop is field-zoom-ring-ride.test.ts.
// No number of the game is typed here: the levels, their lengths and their fights' hours are the data's.
import { describe, expect, it, vi } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { BossFight, Fixture, SimData } from '../../../src/sim/contract/index';
import { WINDOWS, fixtureOf, tick, ticks } from './field-zoom-bed';
import { LEVEL_DATA } from './field-zoom-level';
import { CLOSER, FIRST_LAND, LAND_ONE, sumOf } from './field-zoom-sum';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
/** The places the table is written to (the lead's order: "to four places as in your table"). */
const PLACES = TWO + TWO;

const numberOf = (name: string): number => LEVEL_DATA.number(name as Parameters<SimData['number']>[0]);

type Cam = { field?: number; crowd?: number };
const camOf = (f: Fixture): Cam => (f.state.rider.own as unknown as { cam: Cam }).cam;
const fieldOf = (f: Fixture): number => camOf(f).field ?? ZOOM_NONE;

/** The first fight's warning begins: the faint ring rides with him. */
function warn(f: Fixture): void {
  const fight: BossFight = {
    fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'warning', warningUntil: f.state.clock.tick + ticks(numberOf('boss_warning_s')),
    ring: { x: f.state.rider.pos.x, y: f.state.rider.pos.y, r: numberOf('boss_arena_radius_L'), locked: false }, open: false, openUntil: 0, own: {},
  };
  f.state.boss = fight;
}

describe('the sum at the first tick of the first ring\'s warning, for every level of land 1 and every value of the list under 1.00 (addendum 033, rule 7)', () => {
  it('the first land has levels with a ring, the list has a value under 1.00, and each level\'s first fight comes within its length', () => {
    expect(LAND_ONE.length).toBe(FIRST_LAND.levels.length);
    expect(LAND_ONE.length).toBeGreaterThan(0);
    expect(CLOSER.length).toBeGreaterThan(0);
    for (const l of LAND_ONE) expect(l.atS > 0 && l.atS < l.lengthS).toBe(true);
  });

  for (const l of LAND_ONE) {
    for (const value of CLOSER) {
      const sum = sumOf(l, value);
      it(`${l.id} at a start of ${value}: the value stands at ${sum.toFixed(PLACES)} when the first ring's warning comes at ${l.atS} s of ${l.lengthS} s, on every window; and at 1.00 on the camera's next tick, with no key kept`, () => {
        // The sum is one the rule can show: at the start or over it, and at 1.00 at the most.
        expect(sum).toBeGreaterThanOrEqual(value);
        expect(sum).toBeLessThanOrEqual(ZOOM_NONE);
        for (const w of WINDOWS) {
          const f = fixtureOf(LEVEL_DATA, w, { level: l.id, fieldZoomStart: value });
          expect(fieldOf(f)).toBe(value);
          let last = value;
          const at = ticks(l.atS);
          for (let i = 0; i < at; i++) {
            tick(f);
            const now = fieldOf(f);
            // It never falls on the way.
            if (now < last) expect(`${w.name}: the value at tick ${f.state.clock.tick}, ${now}`).toBe(`not under the tick before's, ${last}`);
            last = now;
          }
          expect(f.state.clock.wave).toBe(at);
          expect(fieldOf(f)).toBeCloseTo(sum, PLACES);
          expect(f.state.view.zoom).toBe(fieldOf(f));
          warn(f);
          tick(f);
          if (sum < ZOOM_NONE) expect(f.state.view.zoom).toBeGreaterThanOrEqual(last);
          expect(fieldOf(f)).toBe(ZOOM_NONE);
          expect('field' in camOf(f)).toBe(false);
          expect('crowd' in camOf(f)).toBe(false);
        }
      });
    }
  }
});
