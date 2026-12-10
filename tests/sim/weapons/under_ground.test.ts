// The manager's BUILD-55 point 5 (the lead's mail of Dec 4, 2026, 9:56 AM MT): "A BLEED OR A BURN PAYS EACH
// TICK AS IT COMES DUE, UNDER GROUND AS ABOVE IT" (BALANCE-build.md l.92: a tick stops on death and on
// expiry; ENEMIES-behaviours.md l.462: what misses under ground is ordinary hits).
// THE WEAPONS' SIDE of it, kept here: the weapons' statuses never pass by a body because it is not
// targetable. Every tick that comes due is sent to the enemies' damage as a hit of kind 'status' (the one
// word by which the enemies know a tick from a blow), as many, as large and on the same ticks as on a body
// that stays a target; and a body that such a tick kills leaves as a body that died burning.
// Whether the tick LANDS under ground is the enemies' rule (enemies.damage), kept by the enemies' own tests;
// the enemies of this file are the test's own (helper.ts, testEnemies), which turn nothing away.
// No number of the game is typed here: every one is read from the data or computed from the settings.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { DataId, Enemy } from '../../../src/sim/contract/index';
import { addBleed, addBurn } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { Landed, WeaponFixture } from './helper';

const BLEEDER = 'greatsword';
const BURNER = 'fireball';
const tickS = settingNumber('status_dot_tick_s');
const bleedS = settingNumber('status_bleed_s');
const burnS = settingNumber('status_burn_s');
const bleedBasis = rowSetting('w_greatsword_damage', checkRows(BLEEDER)[0]!);
const burnBasis = rowSetting('w_fireball_damage', checkRows(BURNER)[0]!);

/** A field with two still bodies at one place and no weapon firing: only the statuses tick. */
function field(weapon: string): { fx: WeaponFixture; above: Enemy; under: Enemy } {
  const row = checkRows(weapon)[0]!;
  const fx = weaponFixture(weapon, row.rank, row.form);
  const above = still(fx, 0, 0);
  const under = still(fx, 0, 0);
  fx.state.build.weapons = [];
  return { fx, above, under };
}

function fireOf(fx: WeaponFixture, weapon: DataId): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: weapon, key: weapon, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

/** What was sent to one body: the tick, the amount and the kind of each hit, in order. */
const sentTo = (hits: Landed[], e: Enemy) => hits.filter((h) => h.enemyId === e.id).map((h) => ({ tick: h.tick, amount: h.amount, kind: h.kind, weapon: h.weapon }));

/** As a Burrower goes under: the body is no target of a weapon from here on (Enemy.targetable, Enemy.pose). */
function goUnder(e: Enemy): void {
  e.targetable = false;
  e.pose = 'under';
}

describe('a status on a body that is not targetable (BUILD-55 point 5, the weapons\' side)', () => {
  it('a Bleed laid above ground sends every tick due under ground, each of kind status, as on a body that stays a target', () => {
    const { fx, above, under } = field(BLEEDER);
    for (const e of [above, under]) addBleed(fireOf(fx, BLEEDER), e, bleedBasis, bleedS);
    goUnder(under);
    const life = fx.ctx.ticks(bleedS);
    const every = fx.ctx.ticks(tickS);
    run(fx, life + every);
    const paid = sentTo(fx.hits, under);
    // The ticks of one Bleed over its whole time: the first after status_dot_tick_s, the last at its expiry.
    expect(paid.length).toBe(Math.floor(life / every));
    expect(paid.length).toBeGreaterThan(0);
    expect(paid.every((h) => h.kind === 'status' && h.weapon === BLEEDER)).toBe(true);
    for (const h of paid) expect(h.amount).toBeCloseTo(bleedBasis * settingNumber('status_bleed_dps_share') * tickS, 9);
    expect(paid).toEqual(sentTo(fx.hits, above));
    // The mark ends with its time, under ground as above it, and no sooner.
    expect(under.shown).toBeUndefined();
    expect(above.shown).toBeUndefined();
  });

  it('a Burn laid above ground sends every tick due under ground, each of kind status, as on a body that stays a target', () => {
    const { fx, above, under } = field(BURNER);
    for (const e of [above, under]) addBurn(fireOf(fx, BURNER), e, burnBasis);
    goUnder(under);
    const life = fx.ctx.ticks(burnS);
    const every = fx.ctx.ticks(tickS);
    run(fx, life + every);
    const paid = sentTo(fx.hits, under);
    expect(paid.length).toBe(Math.floor(life / every));
    expect(paid.length).toBeGreaterThan(0);
    expect(paid.every((h) => h.kind === 'status' && h.weapon === BURNER)).toBe(true);
    for (const h of paid) expect(h.amount).toBeCloseTo(burnBasis * settingNumber('status_burn_dps_share') * tickS, 9);
    expect(paid).toEqual(sentTo(fx.hits, above));
    expect(under.status['burning']).toBeUndefined();
  });

  it('a body shows its Bleed and its Burn while it is not targetable, for as long as on a body that stays a target', () => {
    const { fx, above, under } = field(BURNER);
    for (const e of [above, under]) {
      addBleed(fireOf(fx, BLEEDER), e, bleedBasis, bleedS);
      addBurn(fireOf(fx, BURNER), e, burnBasis);
    }
    goUnder(under);
    const seen: string[][] = [];
    const twin: string[][] = [];
    run(fx, Math.max(fx.ctx.ticks(bleedS), fx.ctx.ticks(burnS)) + fx.ctx.ticks(tickS), () => {
      seen.push([...(under.shown ?? [])]);
      twin.push([...(above.shown ?? [])]);
    });
    expect(seen).toEqual(twin);
    expect(seen.some((s) => s.includes('bleed'))).toBe(true);
    expect(seen.some((s) => s.includes('burn'))).toBe(true);
  });

  it('a body that a Burn\'s tick kills while it is not targetable leaves as one that died burning, killed by the Burn\'s weapon', () => {
    const { fx, under } = field(BURNER);
    addBurn(fireOf(fx, BURNER), under, burnBasis);
    goUnder(under);
    // As much health as one tick of this Burn pays: the first tick due is its death.
    under.hp = burnBasis * settingNumber('status_burn_dps_share') * tickS;
    const every = fx.ctx.ticks(tickS);
    run(fx, every + 1);
    expect(under.gone).toBe(true);
    const paid = sentTo(fx.hits, under);
    expect(paid.length).toBe(1);
    expect(paid[0]!.kind).toBe('status');
    const left = fx.state.departed.filter((d) => d.enemyId === under.id);
    expect(left.length).toBe(1);
    expect(left[0]!.burning).toBe(true);
    expect(left[0]!.credit).toBe(true);
    expect(left[0]!.weapon).toBe(BURNER);
    // No tick is sent to a body that is gone.
    run(fx, fx.ctx.ticks(burnS));
    expect(sentTo(fx.hits, under).length).toBe(1);
  });
});
