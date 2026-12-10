// The Longbow's rule of words `w_longbow_spare_rule` ("nearest again"; game-plan/BALANCE-weapons.md l.300:
// "with fewer foes than arrows, spare arrows go to the nearest foe again"), measured in play. The rule is no
// number to read: the hand builds it as words (src/sim/weapons/longbow.ts, loose). The third list's row of
// it said "built as words" and no test of the weapon's own names the spare arrows; this one does. Every row
// of the plan's check that looses more than one arrow a shot is measured (the rows are read, none is typed):
// a lone foe takes every arrow of the shot; of two foes, the nearer takes the arrows left over.
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import { checkRows, rowSetting, run, still, weaponFixture } from '../sim/weapons/helper';
import type { CheckRow, WeaponFixture } from '../sim/weapons/helper';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These run the weapon's own loop.
const RUNS_THE_LOOP_MS = 240_000;

const RULE = 'w_longbow_spare_rule';
const ID = 'longbow';
const reach = settingNumber('aim_reach_nearest_L');
const count = (r: CheckRow) => rowSetting('w_longbow_count', r);
const several = checkRows(ID).filter((r) => count(r) > 1);
/** One shot and its flight: the ticks before the next shot starts (as tests/sim/weapons/longbow.test.ts). */
const attack = (fx: WeaponFixture, r: CheckRow) => run(fx, fx.ctx.ticks(rowSetting('w_longbow_cooldown_s', r)));
const hitsOn = (fx: WeaponFixture, id: number) => fx.hits.filter((h) => h.enemyId === id).length;

describe('the Longbow\'s spare arrows go to the nearest again', () => {
  it('the plan gives the rule as words, and a row of its check looses more than one arrow a shot', () => {
    expect(typeof (settings as Record<string, { value: unknown } | undefined>)[RULE]?.value).toBe('string');
    expect(several.length).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  for (const r of several) {
    it(`${r.label}: a lone foe takes every arrow of the shot, ${count(r)}`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const lone = still(fx, reach / 2, 0);
      attack(fx, r);
      expect(fx.hits.length).toBe(count(r));
      expect(hitsOn(fx, lone.id)).toBe(count(r));
    }, RUNS_THE_LOOP_MS);

    it(`${r.label}: of two foes on two ways, each takes its arrow and the nearer the ${count(r) - 2} left over`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      // at a right angle from the knight, so no arrow sent at the one passes the other
      const near = still(fx, reach / 4, 0);
      const far = still(fx, 0, reach / 2);
      attack(fx, r);
      // one arrow each in turn, the nearer first; every arrow after the second at the nearest again
      expect([hitsOn(fx, near.id), hitsOn(fx, far.id)]).toEqual([count(r) - 1, 1]);
    }, RUNS_THE_LOOP_MS);
  }
});
