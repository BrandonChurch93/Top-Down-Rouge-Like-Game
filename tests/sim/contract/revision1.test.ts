// The contract's revision 1 (Dec 2, 2026): the five optional calls, the stubs that hold them, the two call
// sites wired with it (rider.hurt -> weapons.block; the Rise again -> boss.rest), Hazard.raw and the shared
// keys of a body's status. No expected number is typed: each is read from the data or from the state.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { addHazard, firstRideStart, killKind, makeFixture, noteDeparture, sharedStatus, stubModules } from '../../../src/sim/contract/index';
import type { CheckpointWhy, ChestSource, EnemyForm, Fixture, InputEvent, Modules, RiderHit, RunStart, SimEvent } from '../../../src/sim/contract/index';
import { createSim } from '../../../src/sim/loop/index';
import { rider } from '../../../src/sim/rider/index';
import { rideLimit } from '../integration/limits';

rideLimit();

/** A hit of a share of his health, of the class Hit, that is no body's touch. */
function hitOf(f: Fixture, share: number): RiderHit {
  return { class: 'Hit', raw: f.state.rider.maxHp * share, attack: 'revision', from: -1, contact: false };
}
/** A share of his health that is no whole of it: the health a Rise again gives back. */
const SHARE = settingNumber('revive_health');
const OWNED: Partial<RunStart> = { purchases: { extraReroll: false, chestRedraw: false, revive: true } };

/** The stub weapons with a block that answers `blocks` and notes what it was asked. */
function blocking(blocks: boolean): { weapons: Modules['weapons']; asked: RiderHit[] } {
  const asked: RiderHit[] = [];
  return { asked, weapons: { ...stubModules().weapons, block: (_s, _c, hit) => { asked.push(hit); return blocks; } } };
}

describe('revision 1: the stubs hold every new call', () => {
  it('each new call stands in its stub and does nothing', () => {
    const f = makeFixture({});
    const m = stubModules();
    const before = JSON.stringify(f.state);
    expect(m.weapons.block?.(f.state, f.ctx, hitOf(f, SHARE))).toBe(false);
    expect(m.field.hitProp?.(f.state, f.ctx, f.state.nextId.prop, f.state.meta.start.loadout.starter)).toBe(false);
    expect(typeof m.weapons.freeze).toBe('function');
    expect(typeof m.enemies.push).toBe('function');
    expect(typeof m.boss.rest).toBe('function');
    // After revision 1: pushShare is the enemies' own table; a share is a number of the game and no stub holds one.
    expect(m.enemies.pushShare).toBeUndefined();
    m.weapons.freeze?.(f.state, f.ctx, f.state.nextId.enemy, settingNumber('phial_freeze_s'), settingNumber('phial_hard_body_slow'), settingNumber('phial_hard_body_slow_s'), 'phial');
    m.enemies.push?.(f.state, f.ctx, f.state.rider.pos, settingNumber('revive_push_radius_l'), settingNumber('revive_push_distance_l'));
    m.boss.rest?.(f.state, f.ctx, settingNumber('revive_boss_rest_s'));
    expect(JSON.stringify(f.state)).toBe(before);
    expect(f.ctx.takeEvents()).toEqual([]);
  });

  it('a chest may drop as a war chest, and the two new checkpoints are whys of the contract', () => {
    const f = makeFixture({});
    const source: ChestSource = 'war';
    const chest = f.modules.chests.drop(f.state, f.ctx, f.state.rider.pos, source);
    expect(chest.source).toBe(source);
    expect(f.ctx.takeEvents().filter((e) => e.type === 'chestDropped').map((e) => e.source)).toEqual([source]);
    const whys: CheckpointWhy[] = ['discovery', 'runnerExit'];
    for (const why of whys) f.ctx.checkpoint(why);
    expect(f.ctx.asks).toEqual(whys);
  });

  it('the shared keys of a status are read from the body\'s own bag', () => {
    const f = makeFixture({});
    const e = f.modules.enemies.spawn(f.state, f.ctx, { body: 'none', form: 'regular', pos: f.state.rider.pos, hpMult: SHARE, hp: null, slot: -1 });
    expect(sharedStatus(e)).toBe(e.status);
    sharedStatus(e).push = { x: SHARE, y: -SHARE, tick: f.state.clock.tick };
    expect(e.status['push']).toEqual({ x: SHARE, y: -SHARE, tick: f.state.clock.tick });
    delete sharedStatus(e).push;
    expect(e.status).toEqual({});
  });
});

describe('revision 1: state.departed, a death read across a tick', () => {
  it('a body that left is noted with its tick, and the loop keeps the record for one tick more', () => {
    const sim = createSim(firstRideStart(), settingNumber('sim_step_hz'), 'computer', stubModules());
    sim.step([]);
    const state = sim.state;
    expect(state.departed).toEqual([]);
    const e = sim.modules.enemies.spawn(state, sim.ctx, { body: 'none', form: 'regular', pos: state.rider.pos, hpMult: SHARE, hp: null, slot: -1 });
    const weapon = state.meta.start.loadout.starter;
    const record = noteDeparture(state, e, true, weapon);
    expect(record).toEqual({ enemyId: e.id, body: e.body, form: e.form, owner: e.owner, tick: state.clock.tick, credit: true, helper: false, weapon, pos: { ...e.pos } });
    expect(record.pos).not.toBe(e.pos);
    const left = state.clock.tick;
    sim.step([]);
    // The next tick: the record of the last tick stands, whole, for a reader of this tick.
    expect(state.clock.tick).toBe(left + 1);
    expect(sim.state.departed).toEqual([record]);
    sim.step([]);
    expect(sim.state.departed).toEqual([]);
  });
});

describe('revision 1: rider.hurt asks weapons.block', () => {
  it('a blocked hit takes no health, no count and no event, and starts the clocks the hit it stopped would have started', () => {
    // The lead's ruling of Dec 10, 2026, 11:02 AM MT (row O2720): "A hit that the shield turns into 0 is a
    // landed hit of 0. It starts safety_after_hit_s and contact_damage_interval_s, both rider-wide, exactly
    // as the hit it stopped would have." A hit that is no touch starts the safety alone; a touch starts both.
    for (const contact of [false, true]) {
      const spy = blocking(true);
      const f = makeFixture({ modules: { rider, weapons: spy.weapons } });
      f.state.clock.tick += 1;
      f.ctx.takeEvents();
      const hit: RiderHit = { ...hitOf(f, SHARE), contact };
      const tick = f.state.clock.tick;
      const before = { hp: f.state.rider.hp, hits: f.state.stats.hitsTaken, contactUntil: f.state.rider.contactUntil };
      // The block's word (the lead's ruling of Dec 10, 2026, 9:50 AM MT): the answer says that the block
      // turned it; no health, no count of a landed hit and no event go with it.
      expect(rider.hurt(f.state, f.ctx, hit)).toStrictEqual({ landed: false, taken: 0, waived: false, blocked: true });
      expect(spy.asked).toEqual([hit]);
      expect({ hp: f.state.rider.hp, hits: f.state.stats.hitsTaken }).toEqual({ hp: before.hp, hits: before.hits });
      expect(f.ctx.takeEvents().filter((e) => e.type === 'riderHit')).toEqual([]);
      expect(f.state.rider.safetyUntil, `a touch: ${contact}`).toBe(tick + f.ctx.ticks(settingNumber('safety_after_hit_s')));
      expect(f.state.rider.contactUntil, `a touch: ${contact}`).toBe(contact ? tick + f.ctx.ticks(settingNumber('contact_damage_interval_s')) : before.contactUntil);
      // "A hit inside that safety removes no health and so asks no charge": the next hit of the tick is
      // turned away before the block is asked.
      expect(rider.hurt(f.state, f.ctx, hit)).toStrictEqual({ landed: false, taken: 0, waived: false });
      expect(spy.asked.length).toBe(1);
      expect(f.state.rider.hp).toBe(before.hp);
    }
  });

  it('the block\'s word is absent, never false, on a hit that lands, on a hit a safety turns away and on a hit of the stub rider', () => {
    const spy = blocking(false);
    const f = makeFixture({ modules: { rider, weapons: spy.weapons } });
    f.state.clock.tick += 1;
    const landed = rider.hurt(f.state, f.ctx, hitOf(f, SHARE));
    expect(landed.landed).toBe(true);
    expect('blocked' in landed).toBe(false);
    // The same tick, inside safety_after_hit_s: turned away before the block is asked.
    const turned = rider.hurt(f.state, f.ctx, hitOf(f, SHARE));
    expect(turned).toStrictEqual({ landed: false, taken: 0, waived: false });
    const s = makeFixture({});
    expect('blocked' in stubModules().rider.hurt(s.state, s.ctx, hitOf(s, SHARE))).toBe(false);
  });

  it('a hit that is not blocked lands as before, and a hit the safety window turns away is never asked', () => {
    const spy = blocking(false);
    const f = makeFixture({ modules: { rider, weapons: spy.weapons } });
    f.state.clock.tick += 1;
    const full = f.state.rider.hp;
    const first = rider.hurt(f.state, f.ctx, hitOf(f, SHARE));
    expect(first.landed).toBe(true);
    expect(f.state.rider.hp).toBe(full - first.taken);
    expect(spy.asked.length).toBe(1);
    // The same tick, inside safety_after_hit_s: turned away before the block is asked.
    expect(f.state.clock.tick).toBeLessThan(f.state.rider.safetyUntil);
    expect(rider.hurt(f.state, f.ctx, hitOf(f, SHARE)).landed).toBe(false);
    expect(spy.asked.length).toBe(1);
  });

  it('a weapons module of before the revision (no block) still takes its hits', () => {
    const { block: _block, ...old } = blocking(true).weapons;
    const f = makeFixture({ modules: { rider, weapons: old } });
    f.state.clock.tick += 1;
    expect(rider.hurt(f.state, f.ctx, hitOf(f, SHARE)).landed).toBe(true);
  });
});

describe('revision 1: Hazard.raw and the boss\'s rest', () => {
  /** A live hazard on the rider: `raw` on the hazard, another number in the older stand-in own.raw. */
  function struck(withRaw: boolean): { f: Fixture; raw: number; older: number } {
    const f = makeFixture({ modules: { rider } });
    f.state.clock.tick += 1;
    const raw = f.state.rider.maxHp * SHARE;
    const older = raw * SHARE;
    const at = f.state.rider.pos;
    const h = addHazard(f.state, {
      ownerId: -1, owner: 'enemies', attack: 'revision', class: 'Hit', phase: 'live',
      shape: { kind: 'circle', x: at.x, y: at.y, r: 0 }, liveAt: f.state.clock.tick, endAt: f.state.clock.tick + 1, once: true, own: { raw: older },
    });
    if (withRaw) h.raw = raw;
    f.ctx.takeEvents();
    rider.takeHits(f.state, f.ctx);
    return { f, raw, older };
  }

  it('the rider reads Hazard.raw first and the older own.raw when it is absent', () => {
    const a = struck(true);
    expect(a.f.ctx.takeEvents().filter((e) => e.type === 'riderHit').map((e) => e.raw)).toEqual([a.raw]);
    const b = struck(false);
    expect(b.f.ctx.takeEvents().filter((e) => e.type === 'riderHit').map((e) => e.raw)).toEqual([b.older]);
  });

  /** The rider at zero health with the revive bought, under the prompt; then Rise again. */
  function risen(boss: Modules['boss']): Fixture {
    const f = makeFixture({ modules: { rider, boss }, start: OWNED });
    f.state.clock.tick += 1;
    rider.hurt(f.state, f.ctx, { class: 'Heavy', raw: f.state.rider.maxHp, attack: 'revision', from: -1, contact: false });
    rider.death(f.state, f.ctx);
    const overlay = f.state.run.overlay;
    if (overlay?.kind !== 'revive') throw new Error('The revive prompt did not open');
    const answer: InputEvent = { type: 'prompt', prompt: 'revive', rise: true, tick: overlay.inputFrom };
    f.state.run.gateTick = overlay.inputFrom;
    rider.overlayInput(f.state, f.ctx, answer);
    return f;
  }

  it('a Rise again asks the boss to rest for revive_boss_rest_s, once', () => {
    const rests: number[] = [];
    const f = risen({ ...stubModules().boss, rest: (_s, _c, seconds) => { rests.push(seconds); } });
    expect(rests).toEqual([settingNumber('revive_boss_rest_s')]);
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp * settingNumber('revive_health'));
  });

  it('a boss module of before the revision (no rest) does not stop the rise', () => {
    const { rest: _rest, ...old } = stubModules().boss;
    const f = risen(old);
    expect(f.state.run.overlay).toBeNull();
    expect(f.state.rider.hp).toBe(f.state.rider.maxHp * settingNumber('revive_health'));
  });
});

describe('revision 1: the three kinds of a kill\'s credit', () => {
  it('noteDeparture marks a helper from the body\'s form, and killKind names a true kill, a helper\'s kill and a removal', () => {
    const { state, ctx } = makeFixture({});
    const spawn = (form: EnemyForm) => ctx.modules.enemies.spawn(state, ctx, { body: 'none', form, pos: state.rider.pos, hpMult: SHARE, hp: null, slot: -1 });
    const weapon = state.meta.start.loadout.starter;
    const body = noteDeparture(state, spawn('regular'), true, weapon);
    const helper = noteDeparture(state, spawn('helper'), true, weapon);
    const faded = noteDeparture(state, spawn('helper'), false, null);
    const cleared = noteDeparture(state, spawn('elite'), false, null);
    expect([body.helper, helper.helper, faded.helper, cleared.helper]).toEqual([false, true, true, false]);
    expect([body, helper, faded, cleared].map(killKind)).toEqual(['kill', 'helperKill', 'removal', 'removal']);
  });

  it('an enemyKilled event without the new field is read by its form; with it, by the field', () => {
    const event = (form: EnemyForm, credit: boolean): Extract<SimEvent, { type: 'enemyKilled' }> =>
      ({ type: 'enemyKilled', tick: 0, id: 0, body: 'none', form, weapon: null, credit, pos: { x: 0, y: 0 } });
    expect(killKind(event('boss', true))).toBe('kill');
    expect(killKind(event('helper', true))).toBe('helperKill');
    expect(killKind(event('helper', false))).toBe('removal');
    expect(killKind({ ...event('helper', true), helper: true })).toBe('helperKill');
    expect(killKind({ ...event('regular', true), helper: false })).toBe('kill');
  });
});
