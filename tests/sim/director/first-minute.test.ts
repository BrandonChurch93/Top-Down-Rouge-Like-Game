// Every level's first minute, in the loop of the rules with the real director and the real enemies' module:
// no body of any level throws at its spawn or in its play (the lead's order of Dec 3, 2026, 3:10 AM MT, on
// the ride of LA1.6 that threw at its first spawn: `The card "Back Kick, Plunderer" holds no s measure 0`).
// The first minute ends on the tick the wave clock enters its next minute (state.due.minuteChanged).
import { describe, expect, it } from 'vitest';
import type { LevelId } from '../../../src/sim/contract/index';
import { levels } from '../../../src/data/index';
import { OWN_ROLES } from '../../../src/sim/enemies/bodies';
import { makeBed, mine, RIDE_LIMIT_MS } from './driver';

const IDS = levels.flatMap((land) => land.levels.map((l) => `LA${land.number}.${l.level}` as LevelId));

describe('the first minute of every level', () => {
  /** The roles of the bodies seen on the field, over all the levels. */
  const roles = new Set<string>();

  it('holds every level of the data', () => {
    expect(IDS.length).toBe(levels.reduce((n, land) => n + land.levels.length, 0));
    expect(IDS.length).toBeGreaterThan(0);
  });

  for (const id of IDS) {
    it(`${id}: spawns and plays its first minute with no throw`, () => {
      const bed = makeBed({ start: { level: id } });
      let seen = 0;
      const run = (): void => {
        let left = bed.sim.ctx.ticks(bed.sim.data.level(id).lengthS);
        do {
          bed.steps(1);
          for (const e of mine(bed.state)) roles.add(e.role);
          seen = Math.max(seen, mine(bed.state).length);
        } while (!bed.state.due.minuteChanged && bed.state.run.end === null && left-- > 0);
      };
      expect(run).not.toThrow();
      expect(bed.state.clock.minute, `${id}: the wave clock entered its next minute`).toBeGreaterThan(0);
      expect(seen, `${id}: bodies on the field`).toBeGreaterThan(0);
    }, RIDE_LIMIT_MS);
  }

  it('saw bodies of the module\'s own roles', () => {
    expect([...roles].some((r) => OWN_ROLES.includes(r))).toBe(true);
  });

  // The first minute of every level holds the module's own roles alone (MEASURED, Dec 3, 2026). The level of
  // the ride that threw is played on until a body of a hand is on the field, and then on for as long again,
  // so that the body plays (it may leave the field in that time). One ride in three tests, each a part of
  // it, so that each stays well under the runner's own limit on a loaded machine (the mapper's O696: as one
  // test it took 3,769 ms alone and 5,230 ms beside a whole run); each part names the folder's limit of a ride
  // beside (the lead's rule of Dec 3, 2026, 2:59 PM MT; ./driver.ts).
  describe('LA1.6 plays on until a body of a hand is on the field, and as long again, with no throw', () => {
    const id = 'LA1.6' as LevelId;
    const bed = makeBed({ start: { level: id } });
    const ofHand = (): boolean => mine(bed.state).some((e) => !OWN_ROLES.includes(e.role));
    /** The ticks of the ride's second part, set when its first part ends; its first half and the rest. */
    let again = -1;

    it('until a body of a hand is on the field', () => {
      const run = (): void => {
        let left = bed.sim.ctx.ticks(bed.sim.data.level(id).lengthS);
        while (!ofHand() && bed.state.run.end === null && left-- > 0) bed.steps(1);
      };
      expect(run).not.toThrow();
      expect(ofHand()).toBe(true);
      again = bed.state.clock.tick;
    }, RIDE_LIMIT_MS);

    it('on for half as long again', () => {
      expect(again).toBeGreaterThan(0);
      expect(() => bed.steps(Math.floor(again / 2))).not.toThrow();
    }, RIDE_LIMIT_MS);

    it('and on for the rest of as long again', () => {
      expect(again).toBeGreaterThan(0);
      expect(() => bed.steps(again - Math.floor(again / 2))).not.toThrow();
    }, RIDE_LIMIT_MS);
  });
});
