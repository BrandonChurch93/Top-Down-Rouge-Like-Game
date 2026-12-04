// The manager's BUILD-57 point 5 (the lead's mail of Dec 4, 2026, 12:17 PM MT), the plan's letter:
// "Stop damage at the gate and discard excess; cancel every tell, strike, pool, helper and old-phase damage
// over time on the lord." (game-plan/ENEMIES-lords.md l.38). BLEED AND BURN END ON THE LORD AT EACH GATE.
// How the gate and the weapons' status bag meet is the contract's row R111 (src/sim/contract/modules.ts,
// WeaponsModule.endDots): the lords' frame calls it in its gate, inside boss.damage, on the gate's own tick.
// THE WEAPONS' HALF, kept here: endDots ends the Bleed and the Burn that stand on the body and nothing
// else, sends no event and pays no tick; it is safe when the gate is crossed by a status's own tick (it is
// then called from inside the weapons' own loop over the statuses) and when it is crossed by a weapon's hit.
// AND WITH IT (the lead's yes of 12:34 PM MT): NO BLEED AND NO BURN IS LAID ON A BODY THAT IS NOT
// TARGETABLE, so that the hit that crosses the gate, and every later hit of that tick (each deals 0), lays
// nothing through the break.
// The gate of this file is the test's own stand-in of the lords' (it is armed by the test and crossed by the
// next damage that comes): it takes the hit, makes the body no target and calls endDots, as the lords' gate()
// does (src/sim/boss/lords/frame.ts). No number of the game is typed here: every one is read from the data
// or computed from the settings.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { DataId, EnemiesModule, Enemy } from '../../../src/sim/contract/index';
import { addBleed, addBurn, addChill, addRot, addShock, freeze, hit, root } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, rowSetting, run, still, testEnemies, weaponFixture } from './helper';
import type { Landed, WeaponFixture } from './helper';

const BLEEDER = 'greatsword';
const BURNER = 'fireball';
const tickS = settingNumber('status_dot_tick_s');
const bleedS = settingNumber('status_bleed_s');
const burnS = settingNumber('status_burn_s');
const bleedMax = settingNumber('status_bleed_max_stacks');
const bleedBasis = rowSetting('w_greatsword_damage', checkRows(BLEEDER)[0]!);
const burnBasis = rowSetting('w_fireball_damage', checkRows(BURNER)[0]!);

/** The stand-in of a lord's gate: which body it is on, whether the next damage crosses it, how often it was crossed. */
interface Gate { id: number; armed: boolean; crossed: number }

/**
 * The test's enemies with a gate on one body. While the gate is armed, the next damage on that body is taken
 * and crosses it: the body is no target from there on and the weapons are asked to end its Bleed and its
 * Burn, before the damage call returns. A body that is no target takes nothing (as the real enemies' damage
 * turns it away); what was sent to it is still written in `hits`.
 */
function gatedEnemies(hits: Landed[], gate: Gate): EnemiesModule {
  const base = testEnemies(hits);
  return {
    ...base,
    damage(state, ctx, sent) {
      const e = state.enemies.find((b) => b.id === sent.enemyId);
      if (!e || e.id !== gate.id) return base.damage(state, ctx, sent);
      if (!e.targetable) {
        hits.push({ ...sent, tick: state.clock.tick });
        return { dealt: 0, killed: false };
      }
      const result = base.damage(state, ctx, sent);
      if (gate.armed) {
        gate.armed = false;
        gate.crossed += 1;
        e.targetable = false;
        ctx.modules.weapons.endDots?.(state, ctx, e.id);
      }
      return result;
    },
  };
}

/** A field with no weapon firing: a body with a gate (a boss's body, as a lord's is) and its twin with none. */
function field(): { fx: WeaponFixture; hits: Landed[]; gate: Gate; lord: Enemy; twin: Enemy } {
  const hits: Landed[] = [];
  const gate: Gate = { id: -1, armed: false, crossed: 0 };
  const row = checkRows(BLEEDER)[0]!;
  const fx = weaponFixture(BLEEDER, row.rank, row.form, { modules: { enemies: gatedEnemies(hits, gate) } });
  const lord = still(fx, 0, 0, 'boss');
  const twin = still(fx, 0, 0, 'boss');
  gate.id = lord.id;
  fx.state.build.weapons = [];
  return { fx, hits, gate, lord, twin };
}

function fireOf(fx: WeaponFixture, weapon: DataId): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: weapon, key: weapon, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

/** A Bleed and a Burn on a body, laid now. */
function layBoth(fx: WeaponFixture, e: Enemy, stacks = 1): void {
  addBleed(fireOf(fx, BLEEDER), e, bleedBasis, bleedS, stacks);
  addBurn(fireOf(fx, BURNER), e, burnBasis);
}

const sentTo = (hits: Landed[], e: Enemy) => hits.filter((h) => h.enemyId === e.id);
const statusesOf = (hits: Landed[], e: Enemy) => sentTo(hits, e).filter((h) => h.kind === 'status');
/** The longer of the two statuses' times and one tick period more: past it nothing of them is left to pay. */
const wholeLife = (fx: WeaponFixture) => Math.max(fx.ctx.ticks(bleedS), fx.ctx.ticks(burnS)) + fx.ctx.ticks(tickS);

describe('endDots, the weapons\' half of a lord\'s gate (BUILD-57 point 5; ENEMIES-lords.md l.38)', () => {
  it('ends the Bleed and the Burn that stand on the body: no tick of them is sent after, no mark is shown, the body does not count as burning', () => {
    const { fx, hits, lord, twin } = field();
    for (const e of [lord, twin]) layBoth(fx, e, bleedMax);
    weapons.endDots?.(fx.state, fx.ctx, lord.id);
    expect(lord.status['bleed']).toBeUndefined();
    expect(lord.status['burn']).toBeUndefined();
    expect(lord.status['burning']).toBeUndefined();
    run(fx, 1);
    expect(lord.shown).toBeUndefined();
    expect(twin.shown).toEqual(['bleed', 'burn']);
    run(fx, wholeLife(fx));
    expect(sentTo(hits, lord).length).toBe(0);
    // The twin, on which nothing was ended, is paid every tick of both: the test's own teeth.
    const life = fx.ctx.ticks(bleedS);
    const every = fx.ctx.ticks(tickS);
    expect(statusesOf(hits, twin).filter((h) => h.weapon === BLEEDER).length).toBe(bleedMax * Math.floor(life / every));
    expect(statusesOf(hits, twin).filter((h) => h.weapon === BURNER).length).toBe(Math.floor(fx.ctx.ticks(burnS) / every));
  });

  it('ends nothing else: Chill, Rot, Shock and a root stand on the body as on its twin', () => {
    const row = checkRows(BLEEDER)[0]!;
    const fx = weaponFixture(BLEEDER, row.rank, row.form);
    const one = still(fx, 0, 0);
    const twin = still(fx, 0, 0);
    fx.state.build.weapons = [];
    for (const e of [one, twin]) {
      layBoth(fx, e);
      addChill(fireOf(fx, BLEEDER), e);
      addRot(fireOf(fx, BLEEDER), e, settingNumber('status_rot_s'));
      addShock(fireOf(fx, BLEEDER), e);
      root(fireOf(fx, BLEEDER), e, settingNumber('snare_root_s'));
    }
    weapons.endDots?.(fx.state, fx.ctx, one.id);
    const rest = { ...twin.status };
    delete rest['bleed'];
    delete rest['burn'];
    delete rest['burning'];
    expect(Object.keys(rest).length).toBeGreaterThan(0);
    expect(one.status).toEqual(rest);
    run(fx, 1);
    expect(one.shown).toEqual((twin.shown ?? []).filter((name) => name !== 'bleed' && name !== 'burn'));
    expect(one.slowMult).toBe(twin.slowMult);
    expect(one.stunUntil).toBe(twin.stunUntil);
  });

  it('ends no Freeze: the body stays held to the same tick as its twin', () => {
    const row = checkRows(BLEEDER)[0]!;
    const fx = weaponFixture(BLEEDER, row.rank, row.form);
    const one = still(fx, 0, 0);
    const twin = still(fx, 0, 0);
    fx.state.build.weapons = [];
    for (const e of [one, twin]) {
      layBoth(fx, e);
      freeze({ now: fx.state.clock.tick, ctx: fx.ctx, state: fx.state, id: BLEEDER }, e);
    }
    weapons.endDots?.(fx.state, fx.ctx, one.id);
    expect(one.status['bleed']).toBeUndefined();
    expect(one.status['burning']).toBeUndefined();
    expect(one.status['frozenUntil']).toBe(twin.status['frozenUntil']);
    expect(one.status['frozenUntil']).toBeGreaterThan(fx.state.clock.tick);
    expect(one.stunUntil).toBe(twin.stunUntil);
    run(fx, 1);
    expect(one.shown).toEqual(['frozen']);
  });

  it('sends no event and pays no tick, and on a body that holds neither, is gone or is not on the field it does nothing', () => {
    const { fx, hits, lord, twin } = field();
    layBoth(fx, lord, bleedMax);
    fx.ctx.takeEvents();
    weapons.endDots?.(fx.state, fx.ctx, lord.id);
    expect(lord.status['bleed']).toBeUndefined();
    expect(fx.ctx.takeEvents()).toEqual([]);
    expect(hits.length).toBe(0);
    const bare = { ...twin.status };
    weapons.endDots?.(fx.state, fx.ctx, twin.id);
    expect(twin.status).toEqual(bare);
    twin.gone = true;
    weapons.endDots?.(fx.state, fx.ctx, twin.id);
    const none = fx.state.enemies.reduce((most, e) => Math.max(most, e.id), 0) + 1;
    weapons.endDots?.(fx.state, fx.ctx, none);
    expect(fx.ctx.takeEvents()).toEqual([]);
    expect(hits.length).toBe(0);
  });

  it('a gate crossed by a Bleed\'s own tick: the stacks due after it on that tick and the Burn\'s tick send nothing, and nothing of them is left', () => {
    const { fx, hits, gate, lord, twin } = field();
    for (const e of [lord, twin]) layBoth(fx, e, bleedMax);
    gate.armed = true;
    const every = fx.ctx.ticks(tickS);
    // The tick on which every stack and the Burn first come due.
    run(fx, every + 1);
    expect(gate.crossed).toBe(1);
    expect(sentTo(hits, lord).length).toBe(1);
    expect(sentTo(hits, lord)[0]!.kind).toBe('status');
    expect(sentTo(hits, lord)[0]!.weapon).toBe(BLEEDER);
    // On its twin every stack and the Burn paid on that tick.
    expect(statusesOf(hits, twin).length).toBe(bleedMax + 1);
    expect(lord.status['bleed']).toBeUndefined();
    expect(lord.status['burn']).toBeUndefined();
    expect(lord.status['burning']).toBeUndefined();
    expect(lord.shown).toBeUndefined();
    run(fx, wholeLife(fx));
    expect(sentTo(hits, lord).length).toBe(1);
  });

  it('a gate crossed by a Burn\'s own tick: the Burn pays no more, and a Bleed not yet due never pays', () => {
    const { fx, hits, gate, lord } = field();
    addBurn(fireOf(fx, BURNER), lord, burnBasis);
    const every = fx.ctx.ticks(tickS);
    // The Bleed is laid one tick after the Burn: its first tick comes due one tick after the Burn's.
    run(fx, 1);
    addBleed(fireOf(fx, BLEEDER), lord, bleedBasis, bleedS, bleedMax);
    gate.armed = true;
    run(fx, every);
    expect(gate.crossed).toBe(1);
    expect(sentTo(hits, lord).length).toBe(1);
    expect(sentTo(hits, lord)[0]!.kind).toBe('status');
    expect(sentTo(hits, lord)[0]!.weapon).toBe(BURNER);
    expect(lord.status['bleed']).toBeUndefined();
    expect(lord.status['burn']).toBeUndefined();
    expect(lord.status['burning']).toBeUndefined();
    run(fx, wholeLife(fx));
    expect(sentTo(hits, lord).length).toBe(1);
  });

  it('a gate crossed by a weapon\'s hit: the old Bleed and Burn end, and the Bleed and the Burn that hit would lay are not laid', () => {
    const { fx, hits, gate, lord } = field();
    layBoth(fx, lord, bleedMax);
    gate.armed = true;
    const f = fireOf(fx, BLEEDER);
    const landed = hit(f, lord, bleedBasis);
    expect(landed.dealt).toBeGreaterThan(0);
    expect(gate.crossed).toBe(1);
    // As a weapon does after its hit: it lays its status on the body it struck.
    layBoth(fx, lord);
    // A later hit of the same tick deals nothing and lays nothing.
    expect(hit(f, lord, bleedBasis).dealt).toBe(0);
    layBoth(fx, lord);
    expect(lord.status['bleed']).toBeUndefined();
    expect(lord.status['burn']).toBeUndefined();
    expect(lord.status['burning']).toBeUndefined();
    const before = sentTo(hits, lord).length;
    run(fx, wholeLife(fx));
    expect(statusesOf(hits, lord).length).toBe(0);
    expect(sentTo(hits, lord).length).toBe(before);
    expect(lord.shown).toBeUndefined();
  });

  it('after the break the body is a target again: a Bleed and a Burn laid anew pay their whole count from their own laying', () => {
    const { fx, hits, gate, lord } = field();
    layBoth(fx, lord, bleedMax);
    gate.armed = true;
    hit(fireOf(fx, BLEEDER), lord, bleedBasis);
    const every = fx.ctx.ticks(tickS);
    run(fx, every);
    lord.targetable = true;
    const laidAt = fx.state.clock.tick;
    layBoth(fx, lord);
    run(fx, wholeLife(fx));
    const paid = statusesOf(hits, lord);
    expect(paid.filter((h) => h.weapon === BLEEDER).length).toBe(Math.floor(fx.ctx.ticks(bleedS) / every));
    expect(paid.filter((h) => h.weapon === BURNER).length).toBe(Math.floor(fx.ctx.ticks(burnS) / every));
    expect(Math.min(...paid.map((h) => h.tick))).toBe(laidAt + every);
  });
});

describe('no Bleed and no Burn is laid on a body that is not targetable (the lead\'s yes of Dec 4, 2026, 12:34 PM MT)', () => {
  it('a Bleed and a Burn asked of such a body are not laid, are not told laid and never pay; on its twin they are', () => {
    const row = checkRows(BLEEDER)[0]!;
    const fx = weaponFixture(BLEEDER, row.rank, row.form);
    const away = still(fx, 0, 0);
    const twin = still(fx, 0, 0);
    fx.state.build.weapons = [];
    away.targetable = false;
    fx.ctx.takeEvents();
    for (const e of [away, twin]) layBoth(fx, e);
    expect(away.status).toEqual({});
    expect(twin.status['burning']).toBe(true);
    run(fx, 1);
    expect(away.shown).toBeUndefined();
    expect(twin.shown).toEqual(['bleed', 'burn']);
    const told = fx.ctx.takeEvents().filter((e) => e.type === 'statusLaid');
    expect(told.filter((e) => e.id === away.id).length).toBe(0);
    expect(told.filter((e) => e.id === twin.id).map((e) => e.status).sort()).toEqual(['bleed', 'burn']);
    run(fx, wholeLife(fx));
    expect(fx.hits.filter((h) => h.enemyId === away.id).length).toBe(0);
    expect(fx.hits.filter((h) => h.enemyId === twin.id).length).toBeGreaterThan(0);
  });

  it('a Bleed and a Burn that stand on a body when it stops being a target are kept and pay on (BUILD-55 point 5): only the laying is refused', () => {
    const row = checkRows(BLEEDER)[0]!;
    const fx = weaponFixture(BLEEDER, row.rank, row.form);
    const under = still(fx, 0, 0);
    fx.state.build.weapons = [];
    layBoth(fx, under);
    const held = JSON.stringify(under.status);
    under.targetable = false;
    layBoth(fx, under, bleedMax);
    expect(JSON.stringify(under.status)).toBe(held);
    run(fx, wholeLife(fx));
    const every = fx.ctx.ticks(tickS);
    const paid = fx.hits.filter((h) => h.enemyId === under.id);
    expect(paid.filter((h) => h.weapon === BLEEDER).length).toBe(Math.floor(fx.ctx.ticks(bleedS) / every));
    expect(paid.filter((h) => h.weapon === BURNER).length).toBe(Math.floor(fx.ctx.ticks(burnS) / every));
  });
});
