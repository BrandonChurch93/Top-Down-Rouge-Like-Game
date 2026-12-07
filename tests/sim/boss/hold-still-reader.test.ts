// The reader of Hold Still for one who asks of ANY fight (the lead's order of Dec 7, 2026, 2:41 PM MT, a need
// of the scene: the hoof-dust of game-plan/boss-cards/LA1-borderland-keep.md l.93 is drawn from this
// signature's state, and the scene asks every fight for it). `holdStillOwn` throws where the fight keeps no
// state under the signature's key (role.ts, signOwn); `holdStillKept` answers null there and the kept state
// where the fight keeps one.
//
// A reader alone: it lays nothing and writes nothing. Held here: null and no throw where no Hold Still is
// kept; the very state the fight keeps where one is; and a fight asked on every tick plays tick for tick as
// one never asked.
//
// The fixtures are those of bombardier-la1.test.ts: the role made with the signature handed in, and the same
// role with none.
import { describe, expect, it } from 'vitest';
import { bombardier } from '../../../src/sim/boss/bombardier';
import type { BombardierKit } from '../../../src/sim/boss/bombardier';
import { HOLD_STILL_KEY, holdStill, holdStillKept, holdStillOwn } from '../../../src/sim/boss/bombardier-la1';
import { rideTo, roleFixture, tick } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture<BombardierKit>;

/** The land of the card, as the signature says it. */
const LAND = holdStill().land;
/** The Badger: the Bombardier's role with the Keep's signature. */
const badger = (strong: boolean): F => roleFixture((frame) => bombardier(frame, [holdStill()]), 'Bombardier', strong, LAND);
/** The role with no signature handed in, in the same fight. */
const plain = (strong: boolean): F => roleFixture((frame) => bombardier(frame), 'Bombardier', strong, LAND);
/** The ticks the rider must have stood: `badger.still_s` (l.94). */
const stillTicks = (f: F) => f.ctx.ticks(f.data.number('badger.still_s'));
/** A stride of the knight's, in L a tick. */
const stride = (f: F) => f.data.number('knight_ride_speed_L_s') / f.data.stepHz;

/**
 * A ride and then a stand, each `badger.still_s` long and a tick more, the rider put a stride on before every
 * tick of the ride (the stub of the rider moves nobody: bombardier-la1.test.ts, `stir`). `each` is called
 * after every tick.
 */
function rideThenStand(f: F, each: () => void): void {
  const ride = f.state.clock.tick + stillTicks(f);
  while (f.state.clock.tick <= ride) {
    rideTo(f, { x: f.state.rider.pos.x, y: f.state.rider.pos.y + stride(f) });
    tick(f);
    each();
  }
  const stand = f.state.clock.tick + stillTicks(f);
  while (f.state.clock.tick <= stand) {
    tick(f);
    each();
  }
}

describe('J HOLD STILL, THE READER: null where the fight keeps no Hold Still, the kept state where it does', () => {
  for (const strong of [false, true]) {
    const form = strong ? 'the stronger form' : 'the first form';

    it(`${form}: a fight that keeps no Hold Still answers null and throws nothing, where holdStillOwn throws; nothing is laid under the key by the asking`, () => {
      const f = plain(strong);
      expect(HOLD_STILL_KEY in f.fight.own).toBe(false);
      expect(() => holdStillOwn(f.fight)).toThrow();
      expect(() => holdStillKept(f.fight)).not.toThrow();
      expect(holdStillKept(f.fight)).toBeNull();
      rideThenStand(f, () => expect(holdStillKept(f.fight)).toBeNull());
      expect(HOLD_STILL_KEY in f.fight.own).toBe(false);
    });

    it(`${form}: the Badger's fight answers the very state it keeps, the one holdStillOwn answers, from the fight's first tick and on every tick after`, () => {
      const f = badger(strong);
      const kept = holdStillKept(f.fight);
      expect(kept).not.toBeNull();
      expect(kept).toBe(f.fight.own[HOLD_STILL_KEY]);
      expect(kept).toBe(holdStillOwn(f.fight));
      const stood: number[] = [];
      rideThenStand(f, () => {
        expect(holdStillKept(f.fight)).toBe(f.fight.own[HOLD_STILL_KEY]);
        stood.push(holdStillKept(f.fight)!.still);
      });
      // The state read is the live one: he rode (no tick stood), and then stood `badger.still_s` and more.
      expect(Math.min(...stood)).toBe([].length);
      expect(stood[stood.length - [f].length]).toBeGreaterThanOrEqual(stillTicks(f));
    });

    it(`${form}: a fight asked on every tick plays tick for tick as one never asked, with a Hold Still and with none`, () => {
      for (const make of [badger, plain]) {
        const asked = make(strong);
        const never = make(strong);
        rideThenStand(asked, () => void holdStillKept(asked.fight));
        rideThenStand(never, () => undefined);
        expect(asked.state.clock.tick).toBe(never.state.clock.tick);
        expect(asked.fight).toEqual(never.fight);
        expect(asked.state).toEqual(never.state);
      }
    });
  }
});
