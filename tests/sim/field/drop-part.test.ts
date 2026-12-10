// The lead's word of Dec 4, 2026, 4:38 PM MT, on field.drop: "SHUT IT, red first, in your next rev: a part
// lays no gem whoever hands it (the rule must not hang on a caller's manners)." The plan,
// game-plan/ENEMIES-elites.md l.540, the Chime Caller's planted staff: "`Light` health class ... zero
// XP/gold/chest on break"; the contract (src/sim/contract/types.ts, EnemyForm 'part'): a part "pays no reward".
// field.drop names a body's gem by its class word (xp_<word>): a part carries a word for its health alone.
// No expected number is typed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { LINE, field } from '../../../src/sim/field/index';
import { body } from '../rider/helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TOUCH = settingNumber('pickup_collect_radius_L');
/** Every class word a body carries, and the word of no class (a boss's part, src/sim/boss/role.ts addPart). */
const WORDS = ['', 'Fodder', 'Light', 'Medium', 'Heavy', 'Elite', 'Boss', 'Lord'] as const;
/** On screen and out of the rider's reach: where a field clearing leaves a body's loot (ruling O14). */
const onScreen = (f: FieldFixture) => ({ x: f.state.view.w / (1 + 1) - TOUCH, y: 0 });
/** A part at that place: the enemies' own, held by another body, or the boss's. */
function part(f: FieldFixture, hpClass: string, owner: Enemy['owner'], over: Partial<Enemy> = {}): Enemy {
  const at = onScreen(f);
  const holder = owner === 'enemies' ? body(f, at.x, at.y + TOUCH, { form: 'elite', hpClass: 'Elite' }) : body(f, at.x, at.y + TOUCH, { form: 'boss', hpClass: 'Boss', owner });
  return body(f, at.x, at.y, { form: 'part', hpClass, owner, parent: holder.id, contact: false, ...over });
}
const laid = (f: FieldFixture) => ({ gems: f.state.field.gems.length, coins: f.state.field.coins.length, pickups: f.state.field.pickups.length });
const NOTHING = { gems: 0, coins: 0, pickups: 0 };

describe('field.drop handed a part', () => {
  it('a part with the class word Light lays no gem, by a kill or by a clearing', () => {
    for (const credit of [true, false]) {
      const f = fieldFixture();
      field.drop(f.state, f.ctx, part(f, 'Light', 'enemies'), credit);
      expect(laid(f), `credit ${credit}`).toEqual(NOTHING);
    }
  });

  it('a part with the class word Elite lays no gem and no pouch', () => {
    for (const credit of [true, false]) {
      const f = fieldFixture();
      field.drop(f.state, f.ctx, part(f, 'Elite', 'enemies'), credit);
      expect(laid(f), `credit ${credit}`).toEqual(NOTHING);
    }
  });

  it('whatever its class word, whoever owns it and whoever hands it, a part lays nothing, a coin it is said to carry neither', () => {
    for (const owner of ['enemies', 'boss'] as const) {
      for (const hpClass of WORDS) {
        for (const credit of [true, false]) {
          const f = fieldFixture();
          field.drop(f.state, f.ctx, part(f, hpClass, owner, { carriesGold: true }), credit);
          expect(laid(f), `${owner} ${hpClass} credit ${credit}`).toEqual(NOTHING);
          expect(f.state.gold.collected).toBe(0);
          expect(f.xp).toEqual([]);
        }
      }
    }
  });

  // The control: the same circle at the same place with the form of a body leaves what its word names. Were
  // the place out of the clearing's reach, or the gem not named by the word, the cases above would pass for nothing.
  it('control: a body with those words at that place leaves its gem (Light), and an elite its gem and its pouch', () => {
    for (const credit of [true, false]) {
      const light = fieldFixture();
      const at = onScreen(light);
      field.drop(light.state, light.ctx, body(light, at.x, at.y, { form: 'regular', hpClass: 'Light', carriesGold: true }), credit);
      expect(light.state.field.gems).toMatchObject([{ pos: at, xp: settingNumber('xp_light') }]);
      expect(light.state.field.coins).toMatchObject([{ pos: at, gold: settingNumber('coin'), line: LINE.coin }]);

      const elite = fieldFixture();
      field.drop(elite.state, elite.ctx, body(elite, at.x, at.y, { form: 'elite', hpClass: 'Elite' }), credit);
      expect(elite.state.field.gems).toMatchObject([{ pos: at, xp: settingNumber('xp_elite') }]);
      expect(elite.state.field.coins).toMatchObject([{ pos: at, gold: settingNumber('pouch'), line: LINE.pouch }]);
    }
  });
});
