// A STATUS PAYS UNDER GROUND, AND A BODY THAT DIES THERE DIES A TRUE DEATH (the manager's BUILD-55, point 5,
// as the lead told it on Dec 4, 2026, 9:56 AM MT: "a Bleed or a Burn pays each tick as it comes due, under
// ground as above it"; "A body that dies under ground dies a true death: it is seen to die at the ripple's
// head, its drop lies there, and it does not come up"). It overturns the reading of
// game-plan/ENEMIES-behaviours.md l.462 ("ordinary hits miss") for a tick of a status alone: a blow still
// misses. The tick's own word is the contract's (src/sim/contract/modules.ts, EnemyHit.kind 'status'; the
// weapons' builder's line of 10:10 AM MT: one sender writes it, for a Bleed's tick and a Burn's).
//
// The bed is the real loop (createSim, sim.step) with the real enemies and the real field, a rider that
// stands, no director; the tick of the status is a made hit of that kind, as the weapons send it. The
// weapons' own reds ride their real statuses on this rev. Every number is the data's, the state's or one
// the test hands in and reads back.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { firstRideStart, levelId, stubModules } from '../../../src/sim/contract/index';
import type { DataId, Enemy, EnemyHit, GroundChest, HitKind, SimEvent, Vec } from '../../../src/sim/contract/index';
import { underground } from '../../../src/sim/enemies/burrower';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { field } from '../../../src/sim/field/index';
import { createSim } from '../../../src/sim/loop/index';
import type { Sim } from '../../../src/sim/loop/index';

/** The time limit of a test of this file, in milliseconds: it steps the real loop; no number of the game. */
const LIMIT_MS = 240_000;
const ERUPT = 'Erupt, Burrower';
const DOUBLE = 'Double Break, elite Burrower';
/** A land whose roster holds a Burrower (ENEMIES-catalogue, LA2: the Root Creeper), and its number. */
const LAND = { code: 'LA2', number: 2, burrower: 'Root Creeper' };
type Form = 'regular' | 'elite';

interface Ride { sim: Sim; e: Enemy; events: SimEvent[]; chests: { pos: Vec; source: string }[] }

const at = (e: Enemy): Vec => ({ x: e.pos.x, y: e.pos.y });
const heading = (form: Form): string => (form === 'elite' ? DOUBLE : ERUPT);

/** The loop on the land's first level with a Burrower in the middle of its dig band of the rider. */
function ride(form: Form): Ride {
  const chests: { pos: Vec; source: string }[] = [];
  const stubs = stubModules();
  const sim = createSim({ ...firstRideStart(), level: levelId({ land: LAND.number, level: 1 }) }, 1, 'computer', {
    ...stubs, enemies, field,
    chests: {
      ...stubs.chests,
      drop: (state, ctx, pos, source): GroundChest => {
        chests.push({ pos: { x: pos.x, y: pos.y }, source });
        return stubs.chests.drop(state, ctx, pos, source);
      },
    },
  });
  const rider = sim.state.rider.pos;
  const e = enemies.spawn(sim.state, sim.ctx, {
    body: bodyId(sim.data, LAND.code, LAND.burrower), form, pos: { x: rider.x + (num(heading(form), 'digFrom_L') + num(heading(form), 'digTo_L')) / 2, y: rider.y },
    hpMult: 1, hp: null, slot: -1,
  });
  return { sim, e, events: [], chests };
}

/** One step of the loop; what it told is kept. */
function step(r: Ride): void {
  r.events.push(...r.sim.step().events);
}

/** Steps while a thing holds, at most the arrival's grace, the dig, the travel and a break of the card, twice over. */
function stepWhile(r: Ride, form: Form, holds: () => boolean): void {
  const h = heading(form);
  const most = (1 + 1) * (r.sim.ctx.ticks(settingNumber('arrival_grace_s')) + r.sim.ctx.ticks(num(h, 'dig_s')) + r.sim.ctx.ticks(settingNumber('burrower_soil_travel_s')) + r.sim.ctx.ticks(num(h, 'tell_s')) + r.sim.ctx.ticks(num(h, 'strike_s')) + r.sim.ctx.ticks(num(h, 'recovery_s')));
  for (let i = 0; i < most && holds(); i++) step(r);
}

/** To a tick on which the body travels under the soil, some ticks into its way. */
function toUnder(r: Ride, form: Form): void {
  stepWhile(r, form, () => !underground(r.e));
  expect(underground(r.e)).toBe(true);
  step(r);
  expect([underground(r.e), r.e.targetable, r.e.contact]).toEqual([true, false, false]);
}

/** To a tick of the first wind-up key of its tell: above the soil's line and not yet to be hit (l.468, "W1 non-targetable"). */
function toFirstKey(r: Ride, form: Form): void {
  stepWhile(r, form, () => keysOf(r.e).st !== 'tell');
  expect([keysOf(r.e).st, underground(r.e), r.e.targetable]).toEqual(['tell', false, false]);
}

/** A hit as its sender writes it: a tick of a status (kind 'status'), or a blow of another kind or of none. */
function hitOf(r: Ride, amount: number, kind?: HitKind): EnemyHit {
  return { enemyId: r.e.id, amount, crit: false, weapon: r.sim.state.meta.start.loadout.starter as DataId, ...(kind === undefined ? {} : { kind }) };
}

const hitsOf = (events: readonly SimEvent[], id: number): Extract<SimEvent, { type: 'enemyHit' }>[] =>
  events.filter((ev): ev is Extract<SimEvent, { type: 'enemyHit' }> => ev.type === 'enemyHit' && ev.id === id);
const killsOf = (events: readonly SimEvent[], id: number): Extract<SimEvent, { type: 'enemyKilled' }>[] =>
  events.filter((ev): ev is Extract<SimEvent, { type: 'enemyKilled' }> => ev.type === 'enemyKilled' && ev.id === id);
const ownHazards = (r: Ride): number => r.sim.state.hazards.filter((h) => h.ownerId === r.e.id && h.phase !== 'spent').length;

/** The whole of a card from here: the travel, the tell, the strike and the recovery, and a second break's. */
const cardTicks = (r: Ride, form: Form): number => {
  const h = heading(form);
  const one = r.sim.ctx.ticks(settingNumber('burrower_soil_travel_s')) + r.sim.ctx.ticks(num(h, 'tell_s')) + r.sim.ctx.ticks(num(h, 'strike_s')) + r.sim.ctx.ticks(num(h, 'recovery_s'));
  return one + one;
};

/**
 * What a true death is, read after the lethal tick of a status at `where`: the hit and the kill are told
 * there, the departure is noted once with its credit, the drop lies there, and nothing of the body comes
 * up after: no body, no strip, no blow, no word of it.
 */
function trueDeath(r: Ride, form: Form, where: Vec, gemsBefore: number, killsBefore: number): void {
  const { sim, e } = r;
  // On the lethal tick itself, before the loop steps on: the body is gone where it was, and its drop lies
  // there: the gem at the field's free place of the ripple's head (a mark with no radius), and an elite's
  // pouch and chest with it (the kill's own rule).
  expect([e.gone, at(e)]).toEqual([true, where]);
  const gems = sim.state.field.gems;
  expect(gems.length).toBe(gemsBefore + 1);
  expect(gems[gems.length - 1]!.pos).toEqual(field.freePlace!(sim.state, sim.ctx, where, 0));
  expect(r.chests).toEqual(form === 'elite' ? [{ pos: where, source: 'elite' }] : []);
  expect(sim.state.stats.kills).toBe(killsBefore + 1);
  const left = sim.state.departed.filter((d) => d.enemyId === e.id);
  expect(left.length).toBe(1);
  expect([left[0]!.credit, left[0]!.pos]).toEqual([true, where]);
  expect(ownHazards(r)).toBe(0);
  // Seen to die at the ripple's head: the hit and the kill are told there, once each.
  step(r);
  const hits = hitsOf(r.events, e.id);
  const kills = killsOf(r.events, e.id);
  expect(hits.length).toBe(1);
  expect(hits[0]!.pos).toEqual(where);
  expect(kills.length).toBe(1);
  expect([kills[0]!.pos, kills[0]!.credit]).toEqual([where, true]);
  // It does not come up: through the whole of the card it was in, and a second break's, no body, no
  // strip, no blow on the knight, no word of it and no second leaving.
  const told = r.events.length;
  let leavings = 0;
  for (let i = cardTicks(r, form); i > 0; i--) {
    step(r);
    expect(ownHazards(r)).toBe(0);
    expect(sim.state.enemies.filter((o) => !o.gone && o.id === e.id)).toEqual([]);
    leavings += sim.state.departed.filter((d) => d.enemyId === e.id && d.tick === sim.state.clock.tick).length;
  }
  const after = r.events.slice(told).filter((ev) => 'id' in ev && ev.id === e.id && (ev.type === 'enemyHit' || ev.type === 'enemyKilled' || ev.type === 'enemySpawned' || ev.type === 'enemyBeat'));
  expect(after).toEqual([]);
  expect(leavings).toBe(0);
  expect(sim.state.stats.kills).toBe(killsBefore + 1);
  expect(sim.state.rider.hp).toBe(sim.state.rider.maxHp);
}

describe('a status pays under ground, and a body that dies there dies a true death', () => {
  it.each<Form>(['regular', 'elite'])('a %s Burrower under the soil: a tick of a status that leaves it alive is dealt and told at the ripple\'s head, and its way goes on as the untouched twin\'s', (form) => {
    const r = ride(form);
    const twin = ride(form);
    toUnder(r, form);
    toUnder(twin, form);
    expect(at(r.e)).toEqual(at(twin.e));
    const where = at(r.e);
    const small = r.e.hp / 8;
    const before = r.e.hp;
    r.events.length = 0;
    const got = enemies.damage(r.sim.state, r.sim.ctx, hitOf(r, small, 'status'));
    expect(got).toEqual({ dealt: small, killed: false });
    expect(r.e.hp).toBe(before - small);
    // Still under the soil, and still not to be hit by a blow.
    expect([underground(r.e), r.e.targetable, r.e.contact, r.e.gone]).toEqual([true, false, false, false]);
    // The same way as the twin's from here to the end of its card: its place, its stage and its strips.
    for (let i = cardTicks(r, form); i > 0; i--) {
      step(r);
      step(twin);
      expect([at(r.e), keysOf(r.e).st, underground(r.e), r.e.targetable, ownHazards(r)]).toEqual([at(twin.e), keysOf(twin.e).st, underground(twin.e), twin.e.targetable, ownHazards(twin)]);
    }
    const hits = hitsOf(r.events, r.e.id);
    expect(hits.length).toBe(1);
    expect([hits[0]!.amount, hits[0]!.pos]).toEqual([small, where]);
    expect(twin.e.hp - r.e.hp).toBe(small);
  }, LIMIT_MS);

  it.each<Form>(['regular', 'elite'])('a %s Burrower under the soil: the tick of a status that takes its last health is a true death at the ripple\'s head', (form) => {
    const r = ride(form);
    toUnder(r, form);
    const where = at(r.e);
    const gems = r.sim.state.field.gems.length;
    const kills = r.sim.state.stats.kills;
    const hp = r.e.hp;
    r.events.length = 0;
    expect(enemies.damage(r.sim.state, r.sim.ctx, hitOf(r, hp + hp, 'status'))).toEqual({ dealt: hp, killed: true });
    trueDeath(r, form, where, gems, kills);
  }, LIMIT_MS);

  it.each<Form>(['regular', 'elite'])('a %s Burrower in the first key of its tell, not yet to be hit: the tick of a status pays there too, and its death takes the strip it told with it', (form) => {
    const r = ride(form);
    toFirstKey(r, form);
    expect(ownHazards(r)).toBe(1);
    const where = at(r.e);
    const gems = r.sim.state.field.gems.length;
    const kills = r.sim.state.stats.kills;
    const hp = r.e.hp;
    r.events.length = 0;
    expect(enemies.damage(r.sim.state, r.sim.ctx, hitOf(r, hp, 'status'))).toEqual({ dealt: hp, killed: true });
    trueDeath(r, form, where, gems, kills);
  }, LIMIT_MS);

  it('a blow that is no tick of a status still misses a body under the soil (ENEMIES-behaviours.md l.462, "ordinary hits miss"): nothing dealt, nothing told', () => {
    const r = ride('regular');
    toUnder(r, 'regular');
    const hp = r.e.hp;
    r.events.length = 0;
    for (const kind of [undefined, 'direct', 'area'] as const) expect(enemies.damage(r.sim.state, r.sim.ctx, hitOf(r, hp, kind)), String(kind)).toEqual({ dealt: 0, killed: false });
    step(r);
    expect([r.e.hp, r.e.gone, underground(r.e)]).toEqual([hp, false, true]);
    expect(hitsOf(r.events, r.e.id)).toEqual([]);
  }, LIMIT_MS);

  /** The loop with the real enemies and a boss whose `damage` counts what it is asked and answers `dealt`. */
  function withBoss(dealt: (hit: EnemyHit) => number): { sim: Sim; asked: EnemyHit[] } {
    const asked: EnemyHit[] = [];
    const stubs = stubModules();
    const sim = createSim({ ...firstRideStart(), level: levelId({ land: LAND.number, level: 1 }) }, 1, 'computer', {
      ...stubs, enemies, field,
      boss: { ...stubs.boss, damage: (_state, _ctx, _e, hit) => { asked.push(hit); return { dealt: dealt(hit), killed: false }; } },
    });
    return { sim, asked };
  }

  it('the pick: a part that is not to be hit turns a tick of a status away as before', () => {
    const { sim, asked } = withBoss(() => 0);
    const rider = sim.state.rider.pos;
    const body = bodyId(sim.data, LAND.code, LAND.burrower);
    const far = settingNumber('despawn_far_margin_L');
    const holder = enemies.spawn(sim.state, sim.ctx, { body, form: 'regular', pos: { x: rider.x + far, y: rider.y }, hpMult: 1, hp: null, slot: -1 });
    const part = enemies.spawn(sim.state, sim.ctx, { body, form: 'part', pos: { x: rider.x + far, y: rider.y + holder.radius * 4 }, hpMult: 1, hp: null, slot: -1, parent: holder.id });
    // A part of the boss's too: what a part answers outside its card's time is the part's (BUILD-57, 3 (c)).
    const bossPart = enemies.spawn(sim.state, sim.ctx, { body, form: 'part', pos: { x: rider.x - far, y: rider.y + holder.radius * 4 }, hpMult: 1, hp: null, slot: -1, parent: holder.id });
    bossPart.owner = 'boss';
    const events: SimEvent[] = [...sim.step().events];
    events.length = 0;
    for (const e of [part, bossPart]) {
      const hp = e.hp;
      e.targetable = false;
      const hit: EnemyHit = { enemyId: e.id, amount: holder.maxHp / 8, crit: false, weapon: sim.state.meta.start.loadout.starter as DataId, kind: 'status' };
      expect(enemies.damage(sim.state, sim.ctx, hit), e.owner).toEqual({ dealt: 0, killed: false });
      expect(e.hp).toBe(hp);
    }
    events.push(...sim.step().events);
    expect([hitsOf(events, part.id), hitsOf(events, bossPart.id), asked.length]).toEqual([[], [], 0]);
  }, LIMIT_MS);

  // The manager's BUILD-57, point 3 (a) (work/manager/BUILD-57.md l.20, l.21): "A TICK OF A BLEED OR A BURN PAYS
  // ON A BODY WHEREVER THE PLAN DOES NOT CALL THAT BODY INVULNERABLE, UNHITTABLE OR GONE. A body the player
  // cannot aim at is not by that a body that cannot be hurt." The states of a boss's body are the boss's own:
  // this module hands the tick on and tells the boss's answer; it knows none of them.
  it('BUILD-57 3 (a): a tick of a status on a body of the boss\'s that is not to be hit is handed on to the boss, whose answer is the answer; a blow is not', () => {
    const { sim, asked } = withBoss((hit) => hit.amount);
    const rider = sim.state.rider.pos;
    const body = bodyId(sim.data, LAND.code, LAND.burrower);
    const far = settingNumber('despawn_far_margin_L');
    const bossBody = enemies.spawn(sim.state, sim.ctx, { body, form: 'regular', pos: { x: rider.x - far, y: rider.y }, hpMult: 1, hp: null, slot: -1 });
    bossBody.owner = 'boss';
    sim.step();
    bossBody.targetable = false;
    const amount = bossBody.maxHp / 8;
    const hitOfKind = (kind?: HitKind): EnemyHit => ({ enemyId: bossBody.id, amount, crit: false, weapon: sim.state.meta.start.loadout.starter as DataId, ...(kind === undefined ? {} : { kind }) });
    for (const kind of [undefined, 'direct', 'area'] as const) expect(enemies.damage(sim.state, sim.ctx, hitOfKind(kind)), String(kind)).toEqual({ dealt: 0, killed: false });
    expect(asked).toEqual([]);
    const tick = hitOfKind('status');
    expect(enemies.damage(sim.state, sim.ctx, tick)).toEqual({ dealt: amount, killed: false });
    expect(asked).toEqual([tick]);
  }, LIMIT_MS);

  it('a body that is gone takes no tick: nothing dealt, nothing told, no second death', () => {
    const r = ride('regular');
    toUnder(r, 'regular');
    const hp = r.e.hp;
    enemies.damage(r.sim.state, r.sim.ctx, hitOf(r, hp, 'status'));
    step(r);
    r.events.length = 0;
    const kills = r.sim.state.stats.kills;
    expect(enemies.damage(r.sim.state, r.sim.ctx, hitOf(r, hp, 'status'))).toEqual({ dealt: 0, killed: false });
    step(r);
    expect([hitsOf(r.events, r.e.id), killsOf(r.events, r.e.id), r.sim.state.stats.kills]).toEqual([[], [], kills]);
  }, LIMIT_MS);
});
