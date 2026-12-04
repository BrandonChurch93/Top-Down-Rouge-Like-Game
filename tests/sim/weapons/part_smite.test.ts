// The lead's order of Dec 4, 2026, 4:00 PM MT (the manager's BUILD-57, point 4 (e), ruled on the elites'
// builder's text): "NO SMITE ON THE PLANTED STAFF. A hit flagged Smite lands plain on it: no bonus, no flag
// on the hit, nothing shown" (game-plan/BALANCE-build.md l.89: "An ordinary helper does not inherit its
// caller's class"; the recipient table's rows l.100 and l.101: an ordinary body, Smite None; the staff is of
// the Light health class, game-plan/ENEMIES-elites.md l.541). "Rot and Shock on the staff stand as built;
// Chill none, as built" (part_thing.test.ts). "Build it so that a part says for itself whether it takes
// Smite, the staff saying no; the boss's parts (standard, slab, clapper) stay as they are."
// HOW A PART SAYS IT (PICK, frame.ts, `smites`): by the contract's own word of a body's class, Enemy.hpClass
// ("the health class word of the plan"). A part whose own class word is an ordinary body's takes no Smite;
// any other part takes it as before.
// The enemies of this file are the test's own (helper.ts); that the real staff says Light is its builder's.
// No number of the game is typed here: every one is read from the data or computed from settings.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { hit } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

const SOURCE = 'greatsword';
const row = checkRows(SOURCE)[0]!;
const basis = rowSetting('w_greatsword_damage', row);
const bonus = settingNumber('status_smite_bonus');

/** The plan's words of an ordinary body's health class (the contract's list, types.ts, Enemy.hpClass; BALANCE-build.md l.100, l.101). */
const ORDINARY = ['Fodder', 'Light', 'Medium', 'Heavy'] as const;
/** The class word the plan gives the planted Chime-Staff (ENEMIES-elites.md l.541). */
const STAFF = 'Light';
/** The class words of a part that takes Smite as before: none (the boss's parts as they are made today), an elite's, a boss's. */
const OTHER = ['', 'Elite', 'Boss'] as const;

interface Scene { fx: WeaponFixture; part: Enemy; plain: Enemy }

/** No weapon fires; a part that says the class word, whose owner is the one named, and a regular beside it. */
function scene(word: string, owner: Enemy['owner'] = 'enemies'): Scene {
  const fx = weaponFixture(SOURCE, row.rank, row.form);
  fx.state.build.weapons = [];
  const off = Math.min(fx.state.view.w, fx.state.view.h) / 4;
  const part = still(fx, off, 0, 'part');
  part.owner = owner;
  part.hpClass = word;
  const plain = still(fx, off, 0);
  return { fx, part, plain };
}

function fireOf(fx: WeaponFixture): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: SOURCE, key: SOURCE, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

/** What the weapons sent the enemies for one body. */
const sentTo = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);

describe('no Smite on the planted staff (BUILD-57 4 (e)): a part says by its own class word whether it takes Smite', () => {
  it('no bonus: a hit flagged Smite takes off the staff what the same hit takes off a regular', () => {
    // Two fields alike, so that the one draw of the crit is the same draw on both.
    const a = scene(STAFF);
    const b = scene(STAFF);
    const onStaff = hit(fireOf(a.fx), a.part, basis, { smite: true });
    const onPlain = hit(fireOf(b.fx), b.plain, basis, { smite: true });
    expect(onStaff.amount).toBeCloseTo(onPlain.amount, 9);
    expect(onStaff.dealt).toBeCloseTo(onPlain.dealt, 9);
    // The test's own teeth: the bonus is something.
    expect(bonus).toBeGreaterThan(0);
  });

  it('no flag on the hit: what is sent for the staff does not say Smite', () => {
    const { fx, part } = scene(STAFF);
    hit(fireOf(fx), part, basis, { smite: true });
    const sent = sentTo(fx, part);
    expect(sent.length).toBe(1);
    expect(sent[0]!.smite).toBeUndefined();
  });

  it.each(ORDINARY)('a part that says %s takes no Smite: no bonus and no flag, the enemies\' part and the boss\'s alike', (word) => {
    for (const owner of ['enemies', 'boss'] as const) {
      const a = scene(word, owner);
      const b = scene(word, owner);
      const on = hit(fireOf(a.fx), a.part, basis, { smite: true });
      const off = hit(fireOf(b.fx), b.plain, basis, { smite: true });
      expect(on.amount).toBeCloseTo(off.amount, 9);
      expect(sentTo(a.fx, a.part).map((h) => h.smite)).toEqual([undefined]);
    }
  });

  it.each(OTHER)('a part that says "%s" takes Smite as before: the bonus and the flag (the boss\'s parts stay as they are)', (word) => {
    for (const owner of ['enemies', 'boss'] as const) {
      const a = scene(word, owner);
      const b = scene(word, owner);
      const on = hit(fireOf(a.fx), a.part, basis, { smite: true });
      const off = hit(fireOf(b.fx), b.plain, basis, { smite: true });
      expect(on.amount).toBeCloseTo(off.amount * (1 + bonus), 9);
      expect(sentTo(a.fx, a.part).map((h) => h.smite)).toEqual([true]);
    }
  });

  it('a hit not flagged Smite is the same on the staff as it was', () => {
    const a = scene(STAFF);
    const b = scene(STAFF);
    const on = hit(fireOf(a.fx), a.part, basis);
    const off = hit(fireOf(b.fx), b.plain, basis);
    expect(on.amount).toBeCloseTo(off.amount, 9);
    expect(sentTo(a.fx, a.part).map((h) => h.smite)).toEqual([undefined]);
  });

  // The Censer at each of its rows that Smite (w_censer_smite): a weapon's own fire, and what is shown after it.
  const smiting = checkRows('censer').filter((r) => rowSetting('w_censer_smite', r) as unknown as boolean);
  it('nothing shown: under a weapon whose row Smites, the staff is sent no hit that says Smite and never shows `smite`; a boss\'s part beside it is and does', () => {
    expect(smiting.length).toBeGreaterThan(0);
    const near = settingNumber('rider_body_radius_L');
    for (const r of smiting) {
      const fx = weaponFixture('censer', r.rank, r.form);
      const staff = still(fx, near, 0, 'part');
      staff.hpClass = STAFF;
      const standard = still(fx, near, 0, 'part');
      standard.owner = 'boss';
      let staffShown = 0;
      let standardShown = 0;
      const life = fx.ctx.ticks(settingNumber('w_snares_armed_s'));
      for (let i = 0; i < life; i++) {
        run(fx, 1);
        if (staff.shown?.includes('smite')) staffShown += 1;
        if (standard.shown?.includes('smite')) standardShown += 1;
      }
      expect(sentTo(fx, staff).length).toBeGreaterThan(0);
      expect(sentTo(fx, staff).filter((h) => h.smite === true)).toEqual([]);
      expect(staffShown).toBe(0);
      // The test's own teeth: the row Smites a part that does not say an ordinary class.
      expect(sentTo(fx, standard).some((h) => h.smite === true)).toBe(true);
      expect(standardShown).toBeGreaterThan(0);
    }
  });
});
