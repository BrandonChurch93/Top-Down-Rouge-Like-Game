// SMITE ON A PART THAT IS A THING (the lead's ruling of Dec 4, 2026, 4:28 PM MT, which widens his order of
// 4:00 PM MT, BUILD-57 4 (e), "NO SMITE ON THE PLANTED STAFF. A hit flagged Smite lands plain on it: no bonus,
// no flag on the hit, nothing shown"): "RULED NOW AND FOR EVERY SUCH PART (the staff an elite plants, the
// Warchief's standard, the slab of land 6, the clapper of land 3): NO SMITE. The plan, BALANCE-build.md l.89:
// 'Elites, giants, bosses and lords all qualify. An ordinary helper does not inherit its caller's class'; a
// part that is a thing is of none of the four classes and inherits none. ROT and SHOCK as on any body, as
// built. CHILL none, as built ... THE WORD: a part says for itself whether it takes Smite, and the default is
// NO, so nothing is written where a part is made."
// THE WORD (frame.ts, `smites`): a part takes Smite only as a body of the fight's one bar (the contract's
// B10, BossFight.enemyIds: the Hammer Warden's second body), where it is its boss; every other part is a
// thing and takes none, whatever class word it carries and whoever owns it.
// The enemies of this file are the test's own (helper.ts).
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

/** The class words a part may carry: none (as the boss's parts are made), the staff's own (ENEMIES-elites.md l.541), its holder's, a boss's. */
const WORDS = ['', 'Light', 'Elite', 'Boss'] as const;
const OWNERS = ['enemies', 'boss'] as const;

interface Scene { fx: WeaponFixture; part: Enemy; plain: Enemy }

/** No weapon fires; a part that says the class word, whose owner is the one named, and a regular beside it. */
function scene(word: string, owner: Enemy['owner']): Scene {
  const fx = weaponFixture(SOURCE, row.rank, row.form);
  fx.state.build.weapons = [];
  const off = Math.min(fx.state.view.w, fx.state.view.h) / 4;
  const part = still(fx, off, 0, 'part');
  part.owner = owner;
  part.hpClass = word;
  const plain = still(fx, off, 0);
  return { fx, part, plain };
}

/** A fight under way whose one bar the body named shares (the contract's B10, BossFight.enemyIds). */
function oneBar(fx: WeaponFixture, body: Enemy): void {
  const now = fx.state.clock.tick;
  fx.state.boss = {
    fight: fx.state.fightsDone.length, last: false, card: 'test-card', enemyId: body.id, stage: 'fight', warningUntil: now, ring: null,
    open: false, openUntil: now, own: {}, enemyIds: [body.id],
  };
}

function fireOf(fx: WeaponFixture): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: SOURCE, key: SOURCE, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

/** What the weapons sent the enemies for one body. */
const sentTo = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);

describe('no Smite on a part that is a thing: a part takes Smite only as a body of the fight\'s one bar', () => {
  it('the test\'s own teeth: the bonus is something', () => {
    expect(bonus).toBeGreaterThan(0);
  });

  for (const owner of OWNERS) {
    it.each(WORDS)(`a thing of the ${owner}' that says "%s": no bonus (the hit takes off it what it takes off a regular), no flag on the hit`, (word) => {
      // Two fields alike, so that the one draw of the crit is the same draw on both.
      const a = scene(word, owner);
      const b = scene(word, owner);
      const on = hit(fireOf(a.fx), a.part, basis, { smite: true });
      const off = hit(fireOf(b.fx), b.plain, basis, { smite: true });
      expect(on.amount).toBeCloseTo(off.amount, 9);
      expect(on.dealt).toBeCloseTo(off.dealt, 9);
      expect(sentTo(a.fx, a.part).map((h) => h.smite)).toEqual([undefined]);
    });
  }

  it.each(WORDS)('a part that is a body of the fight\'s one bar and says "%s" is its boss: the bonus and the flag, as before', (word) => {
    const a = scene(word, 'boss');
    const b = scene(word, 'boss');
    oneBar(a.fx, a.part);
    const on = hit(fireOf(a.fx), a.part, basis, { smite: true });
    const off = hit(fireOf(b.fx), b.plain, basis, { smite: true });
    expect(on.amount).toBeCloseTo(off.amount * (1 + bonus), 9);
    expect(sentTo(a.fx, a.part).map((h) => h.smite)).toEqual([true]);
  });

  it('a fight of another body makes no thing its boss: the thing beside it takes none', () => {
    const a = scene('', 'boss');
    const b = scene('', 'boss');
    oneBar(a.fx, a.plain);
    const on = hit(fireOf(a.fx), a.part, basis, { smite: true });
    const off = hit(fireOf(b.fx), b.plain, basis, { smite: true });
    expect(on.amount).toBeCloseTo(off.amount, 9);
    expect(sentTo(a.fx, a.part).map((h) => h.smite)).toEqual([undefined]);
  });

  it('a hit not flagged Smite is the same on a thing as it was', () => {
    for (const owner of OWNERS) {
      const a = scene('', owner);
      const b = scene('', owner);
      const on = hit(fireOf(a.fx), a.part, basis);
      const off = hit(fireOf(b.fx), b.plain, basis);
      expect(on.amount).toBeCloseTo(off.amount, 9);
      expect(sentTo(a.fx, a.part).map((h) => h.smite)).toEqual([undefined]);
    }
  });

  it('every other form is as it was: an elite, a named elite, a giant and a boss take the bonus and the flag; a regular, a helper and a child none', () => {
    const takes = (form: Enemy['form']) => {
      const a = scene('', 'enemies');
      const b = scene('', 'enemies');
      const body = still(a.fx, 0, Math.min(a.fx.state.view.w, a.fx.state.view.h) / 4, form);
      const on = hit(fireOf(a.fx), body, basis, { smite: true });
      const off = hit(fireOf(b.fx), b.plain, basis, { smite: true });
      const flagged = sentTo(a.fx, body).map((h) => h.smite);
      if (flagged[0] === true) expect(on.amount).toBeCloseTo(off.amount * (1 + bonus), 9);
      else expect(on.amount).toBeCloseTo(off.amount, 9);
      return flagged;
    };
    for (const form of ['elite', 'namedElite', 'giant', 'boss'] as const) expect(takes(form)).toEqual([true]);
    for (const form of ['regular', 'helper', 'child'] as const) expect(takes(form)).toEqual([undefined]);
  });

  // The Censer at each of its rows that Smite (w_censer_smite): a weapon's own fire, and what is shown after it.
  const smiting = checkRows('censer').filter((r) => rowSetting('w_censer_smite', r) as unknown as boolean);
  it('nothing shown: under a weapon whose row Smites, a thing of either owner is sent no hit that says Smite and never shows `smite`; an elite beside them is and does', () => {
    expect(smiting.length).toBeGreaterThan(0);
    const near = settingNumber('rider_body_radius_L');
    for (const r of smiting) {
      const fx = weaponFixture('censer', r.rank, r.form);
      const staff = still(fx, near, 0, 'part');
      staff.hpClass = 'Light';
      const standard = still(fx, near, 0, 'part');
      standard.owner = 'boss';
      const elite = still(fx, near, 0, 'elite');
      const shown = new Map<number, number>();
      const life = fx.ctx.ticks(settingNumber('w_snares_armed_s'));
      for (let i = 0; i < life; i++) {
        run(fx, 1);
        for (const e of [staff, standard, elite]) if (e.shown?.includes('smite')) shown.set(e.id, (shown.get(e.id) ?? 0) + 1);
      }
      for (const thing of [staff, standard]) {
        expect(sentTo(fx, thing).length).toBeGreaterThan(0);
        expect(sentTo(fx, thing).filter((h) => h.smite === true)).toEqual([]);
        expect(shown.get(thing.id)).toBeUndefined();
      }
      // The test's own teeth: the row Smites a body that qualifies.
      expect(sentTo(fx, elite).some((h) => h.smite === true)).toBe(true);
      expect(shown.get(elite.id)).toBeGreaterThan(0);
    }
  });
});
