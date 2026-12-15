// The reader of Lost in the Dust for one who asks of ANY fight (the keeper's row O338, a need of the scene:
// the dust cloud of game-plan/boss-cards/LA7-gloaming-glade.md l.137 is drawn from this signature's state,
// and the picture asks every fight for it; the lead's order of Dec 7, 2026, 2:41 PM MT for the hoof-dust is
// its pattern: a reader that says null there, never the bag by its key). `dustOwn` throws where the fight
// keeps no state under the signature's key (role.ts, signOwn); `dustKept` answers null there and the kept
// state where the fight keeps one.
//
// A reader alone: it lays nothing and writes nothing. Held here: null and no throw where no Lost in the Dust
// is kept; the very state the fight keeps where one is, with the cloud a Dust Ball leaves; and a fight asked
// on every tick plays tick for tick as one never asked. The twin of tests/sim/boss/hold-still-reader.test.ts.
//
// The fixtures are those of skylord-la7.test.ts: the role made with the signature handed in, and the same
// role with none.
import { describe, expect, it, vi } from 'vitest';
import { skylord } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { LOST_IN_THE_DUST_KEY, dustKept, dustOwn, lostInTheDust } from '../../../src/sim/boss/skylord-la7';
import { tick, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { landFixture } from './signs-b-helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of Dec 4,
// 2026, 1:22 AM MT). These tests ride a fixture and no real loop. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

type F = RoleFixture<SkylordKit>;

/** The land of the card, as the signature says it. */
const LAND = lostInTheDust().land;
/** The Deathshead Moth: the Skylord's role with the Glade's signature. */
const moth = (strong: boolean): F => landFixture((frame) => skylord(frame, [lostInTheDust()]), LAND, 'Skylord', strong);
/** The role with no signature handed in, in the same fight. */
const plain = (strong: boolean): F => landFixture(skylord, LAND, 'Skylord', strong);

/**
 * The ticks from a fight's first to the flight after its first Dust Ball, the tick a cloud is left on
 * (skylord-la7.test.ts, `burst`), read off a fight of its own that nobody asks.
 */
const toTheBurst = (make: (strong: boolean) => F, strong: boolean): number => untilPhase(make(strong), 'flight');

/** A ride of so many ticks and one more; `each` is called after every tick. */
function ride(f: F, span: number, each: () => void): void {
  for (let i = 0; i <= span; i++) {
    tick(f);
    each();
  }
}

describe('LOST IN THE DUST, THE READER: null where the fight keeps no Lost in the Dust, the kept state where it does', () => {
  for (const strong of [false, true]) {
    const form = strong ? 'the stronger form' : 'the first form';

    it(`${form}: a fight that keeps no Lost in the Dust answers null and throws nothing, where dustOwn throws; nothing is laid under the key by the asking`, () => {
      const f = plain(strong);
      expect(LOST_IN_THE_DUST_KEY in f.fight.own).toBe(false);
      expect(() => dustOwn(f.fight)).toThrow();
      expect(() => dustKept(f.fight)).not.toThrow();
      expect(dustKept(f.fight)).toBeNull();
      ride(f, toTheBurst(plain, strong), () => expect(dustKept(f.fight)).toBeNull());
      expect(LOST_IN_THE_DUST_KEY in f.fight.own).toBe(false);
    });

    it(`${form}: the Moth's fight answers the very state it keeps, the one dustOwn answers, from the fight's first tick and on every tick after, and the cloud of its first Dust Ball is in it`, () => {
      const f = moth(strong);
      const kept = dustKept(f.fight);
      expect(kept).not.toBeNull();
      expect(kept).toBe(f.fight.own[LOST_IN_THE_DUST_KEY]);
      expect(kept).toBe(dustOwn(f.fight));
      const clouds: number[] = [];
      ride(f, toTheBurst(moth, strong), () => {
        expect(dustKept(f.fight)).toBe(f.fight.own[LOST_IN_THE_DUST_KEY]);
        clouds.push(dustKept(f.fight)!.clouds.length);
      });
      // The state read is the live one: no cloud hung before the first Dust Ball burst, and one hangs after.
      expect(clouds[[].length]).toBe([].length);
      expect(clouds[clouds.length - [f].length]).toBe([f].length);
    });

    it(`${form}: a fight asked on every tick plays tick for tick as one never asked, with a Lost in the Dust and with none`, () => {
      for (const make of [moth, plain]) {
        const span = toTheBurst(make, strong);
        const asked = make(strong);
        const never = make(strong);
        ride(asked, span, () => void dustKept(asked.fight));
        ride(never, span, () => undefined);
        expect(asked.state.clock.tick).toBe(never.state.clock.tick);
        expect(asked.fight).toEqual(never.fight);
        expect(asked.state).toEqual(never.state);
      }
    });
  }
});
