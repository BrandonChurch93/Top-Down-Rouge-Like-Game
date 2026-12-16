// LOT SG (the keeper's order of Dec 12, 2026, 1:22 AM MT), the sweep of src/sim/weapons/index.ts: the changes
// of it no test caught that a rule stands on.
import { describe, expect, it } from 'vitest';
import { fusions, settingNumber, weapons as weaponRows } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { DataId, RiderHit } from '../../../src/sim/contract/index';
import { addBleed, addBurn } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { BED_VIEW, checkRows, fusionRow, rideStraight, rowSetting, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

/** The two weapons of the pool that have a block of their own (unbroken_charge.ts l.163, iron_bulwark.ts l.131). */
const UNBROKEN = 'unbroken_charge';
const BULWARK = 'iron_bulwark';
/** What the Bulwark's own count of its blocks reads after the one hit it turned (iron_bulwark.ts l.120). */
const ONE_BLOCK = 1;
/** One tick past the couch's last: the test's own step, no number of the game. */
const A_TICK_PAST = 1;

/** An id no row of the data bears and no file of the pool is written for (the premise is asked below). */
const NO_SUCH = 'no_such_weapon';
/** The length of a build that holds no weapon. */
const NONE = [].length;

/** A hit that would take health: any one enemy hit is the same to a shield. */
const blow = (fx: WeaponFixture): RiderHit => ({ class: 'Hit', raw: fx.state.rider.maxHp, attack: 'contact', from: -1, contact: true });

describe('index.ts l.31: of two carried shields the first in slot order turns the hit, and it alone spends', () => {
  it('the Unbroken Charge in the first slot spends its block and the Bulwark behind it spends nothing; the next hit is the Bulwark\'s', () => {
    const r = fusionRow(UNBROKEN);
    const fx = weaponFixture(UNBROKEN, r.rank, r.form);
    const b = checkRows(BULWARK)[0]!;
    fx.state.build.weapons.push({ item: BULWARK, rank: b.rank, form: b.form, since: fx.state.clock.tick, own: {} });
    weapons.rebuild(fx.state, fx.ctx);
    const [first, second] = fx.state.build.weapons;
    expect(first).toBe(fx.slot);
    expect(second?.item).toBe(BULWARK);
    // Couched, the Unbroken Charge's shield can turn a hit (tests/sim/weapons/fusions.test.ts).
    run(fx, fx.ctx.ticks(settingNumber('f_unbroken_couch_s')) + A_TICK_PAST, rideStraight);
    expect(first!.own['blockAt']).toBeUndefined();
    expect(second!.own['blocks']).toBeUndefined();

    expect(weapons.block?.(fx.state, fx.ctx, blow(fx))).toBe(true);
    expect(first!.own['blockAt']).toBeGreaterThan(fx.state.clock.tick);
    expect(second!.own['blocks']).toBeUndefined();

    // The Bulwark could have turned that hit: it turns the next, on the same tick, while the first shield's
    // clock runs.
    expect(weapons.block?.(fx.state, fx.ctx, blow(fx))).toBe(true);
    expect(second!.own['blocks']).toBe(ONE_BLOCK);
  });
});

describe('index.ts l.41: a starter no file is written for stops the run as it begins, before a slot is laid', () => {
  it('init throws with the starter\'s id and lays no slot for it', () => {
    expect(Object.keys(weaponRows)).not.toContain(NO_SUCH);
    expect(Object.keys(fusions)).not.toContain(NO_SUCH);
    expect(Object.keys(WEAPONS)).not.toContain(NO_SUCH);
    // A run whose modules have not begun: the build holds no weapon yet.
    const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons }, init: false });
    expect(fx.state.build.weapons.length).toBe(NONE);
    fx.state.meta.start.loadout.starter = NO_SUCH;
    expect(() => weapons.init(fx.state, fx.ctx)).toThrow(NO_SUCH);
    expect(fx.state.build.weapons.length).toBe(NONE);
  });
});

describe('index.ts l.84: endDots passes a body that is gone by (the contract\'s row R111, modules.ts l.598)', () => {
  /** The two weapons whose first rows give the strengths of the Bleed and the Burn laid here. */
  const BLEEDER = 'greatsword';
  const BURNER = 'fireball';
  const fireOf = (fx: WeaponFixture, weapon: DataId): Fire => ({
    state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: weapon, key: weapon, prefix: 'w', now: fx.state.clock.tick,
    d: fx.state.build.derived, evolved: false,
  });

  it('a gone body keeps its Bleed, its Burn and the shared key `burning`; its twin that stands loses all three', () => {
    const row = checkRows(BLEEDER)[0]!;
    const fx = weaponFixture(BLEEDER, row.rank, row.form);
    const gone = still(fx, 0, 0);
    const stands = still(fx, 0, 0);
    for (const e of [gone, stands]) {
      addBleed(fireOf(fx, BLEEDER), e, rowSetting('w_greatsword_damage', row), settingNumber('status_bleed_s'));
      addBurn(fireOf(fx, BURNER), e, rowSetting('w_fireball_damage', checkRows(BURNER)[0]!));
      expect(e.status['bleed']).toBeDefined();
      expect(e.status['burn']).toBeDefined();
      expect(e.status['burning']).toBe(true);
    }
    gone.gone = true;
    for (const e of [gone, stands]) weapons.endDots?.(fx.state, fx.ctx, e.id);
    expect(stands.status['bleed']).toBeUndefined();
    expect(stands.status['burn']).toBeUndefined();
    expect(stands.status['burning']).toBeUndefined();
    expect(gone.status['bleed']).toBeDefined();
    expect(gone.status['burn']).toBeDefined();
    expect(gone.status['burning']).toBe(true);
  });
});
