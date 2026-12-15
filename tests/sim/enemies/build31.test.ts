// ENEMIES 19, the manager's BUILD-31 (Dec 3, 2026, 12:23 PM MT), item 7 (e) and (f), by the lead's order of
// 12:29 PM MT, in the real module.
// (e), ENEMIES-behaviours.md l.466: "If no place open when travel ends, pop up harmlessly with arrival grace
//   rather than wait invulnerable": the Burrower asks the land's place when its travel ends, and holds none
//   from its dig.
// (f), BALANCE-build.md l.112: "A pose written as planted has zero movement"; ENEMIES-behaviours.md l.84:
//   "heel planted", "Feet do not lunge"; l.85, the Recovery: "Ordinary knockback and no extra damage": a
//   regular's cone strike takes no push, of every class; its recovery takes the class's own.
// Every expected number is a card's own measure by its name, a setting or a named number of the data.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, State, Vec } from '../../../src/sim/contract/index';
import { digging, underground } from '../../../src/sim/enemies/burrower';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyDef, bodyId, enemies, warningBudget } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { mine } from '../director/driver';
import { cardOf, hazardsOf, makeBed, nearOf, toItsSide } from './driver';
import type { Bed } from './driver';

const ERUPT = 'Erupt, Burrower';
const KICK = 'Back Kick, Plunderer';
const SNAP = 'Shell Snap, Splitter';

/** Eight ways round the rider: the test's own geometry. */
const D = Math.SQRT1_2;
const WAYS: Vec[] = [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }, { x: D, y: D }, { x: -D, y: D }, { x: -D, y: -D }, { x: D, y: -D }];

const placeOf = (e: Enemy): number | undefined => e.ai['place'] as number | undefined;
/** The bodies that hold a counted place of the land. */
const holders = (state: State): Enemy[] => mine(state).filter((e) => placeOf(e) !== undefined && e.ai['off'] !== 1);
const budgetOf = (bed: Bed): number => warningBudget(bed.state.meta.level.land);
const levelTicks = (bed: Bed): number => bed.ctx.ticks(bed.data.level(bed.state.meta.start.level).lengthS);
const shareOf = (bed: Bed, e: Enemy): number => enemies.pushShare!(bed.state, bed.ctx, e);

/** A body set down on one of the eight ways, at a distance of the rider, where it stands. */
function set(bed: Bed, land: string, name: string, way: number, d: number): Enemy {
  const rider = bed.state.rider.pos;
  const w = WAYS[way % WAYS.length]!;
  const e = toItsSide(bed, bed.put(bodyId(bed.data, land, name), 'regular', { x: rider.x + w.x * d, y: rider.y + w.y * d }));
  e.slowMult = 0;
  return e;
}

/** More ready bodies of two behaviours of the first land than the land has places, round the rider. */
function crowd(bed: Bed): Enemy[] {
  const n = budgetOf(bed) + 1;
  const out: Enemy[] = [];
  for (let i = 0; i < n; i++) out.push(set(bed, 'LA1', 'Boar Raider', i, nearOf(cardOf('Hook'))));
  for (let i = 0; i < n; i++) out.push(set(bed, 'LA1', 'Gargoyle Hound', n + i, nearOf(cardOf('Cut-in'))));
  return out;
}

/** A Burrower in the middle of its dig band, on the way no body of the crowd stands on; its dig held to a tick. */
function creeper(bed: Bed, digAt: number): Enemy {
  const e = set(bed, 'LA2', 'Root Creeper', WAYS.length - 1, (num(ERUPT, 'digFrom_L') + num(ERUPT, 'digTo_L')) / 2);
  keysOf(e).cds[0] = digAt;
  return e;
}

/** A push written as a weapon writes it (SharedStatus.push), across the way the body looks. */
function shove(bed: Bed, e: Enemy): Vec {
  const d = bed.data.number('control_push_cap_L');
  const push = { x: 0 - (e.ai['fy'] as number) * d, y: (e.ai['fx'] as number) * d };
  sharedStatus(e).push = { ...push, tick: bed.state.clock.tick };
  return push;
}

/** Step until the body's act says `state`; false when it never does within the arrival grace and the far delay. */
function until(bed: Bed, e: Enemy, state: 'tell' | 'strike' | 'recover'): boolean {
  for (let i = bed.ctx.ticks(settingNumber('arrival_grace_s')) + bed.ctx.ticks(settingNumber('despawn_far_delay_s')); i > 0; i--) {
    if (e.act?.state === state) return true;
    bed.step();
  }
  return e.act?.state === state;
}

describe('BUILD-31 item 7 (e): the Burrower asks its place when its travel ends (l.466)', () => {
  /** A Burrower alone: the tick its dig begins and the tick its travel ends in a tell. */
  function alone(digAt: number): { bed: Bed; e: Enemy; dug: number; told: number; held: number[] } {
    const bed = makeBed();
    const e = creeper(bed, digAt);
    let dug = -1;
    let told = -1;
    const held: number[] = [];
    for (let left = levelTicks(bed); left > 0 && told < 0; left--) {
      bed.step();
      const tick = bed.state.clock.tick;
      if (dug < 0 && digging(e)) dug = tick;
      if (placeOf(e) !== undefined) held.push(tick);
      if (e.ai['st'] === 'tell') told = tick;
    }
    return { bed, e, dug, told, held };
  }

  it('holds no place in its dig nor under the soil: the place is its from the first tick of its tell', () => {
    const { bed, e, dug, told, held } = alone(0);
    expect(dug).toBeGreaterThan(0);
    expect(told - dug).toBeGreaterThan(bed.ctx.ticks(num(ERUPT, 'dig_s')));
    expect(held).toEqual([told]);
    expect(placeOf(e)).toBe(told);
    expect(holders(bed.state)).toEqual([e]);
    expect(hazardsOf(bed, e).map((h) => [h.phase, h.liveAt - told])).toEqual([['tell', bed.ctx.ticks(num(ERUPT, 'tell_s'))]]);
  });

  it('a body beside it takes the land\'s last place while it is under the soil', () => {
    // The places all in use but one as the Burrower digs: a body that is ready takes the last, though the
    // Burrower dug first.
    const first = alone(0);
    const span = first.told - first.dug;
    const bed = makeBed();
    const budget = budgetOf(bed);
    const others: Enemy[] = [];
    for (let i = 0; i < budget; i++) others.push(set(bed, 'LA1', i % 2 === 0 ? 'Boar Raider' : 'Gargoyle Hound', i, nearOf(cardOf(i % 2 === 0 ? 'Hook' : 'Cut-in'))));
    const e = creeper(bed, 0);
    let under = 0;
    let most = 0;
    for (let left = span; left > 0 && e.ai['st'] !== 'tell' && (underground(e) || digging(e) || under === 0); left--) {
      bed.step();
      if (!underground(e) && !digging(e)) continue;
      under += 1;
      expect(placeOf(e), `tick ${bed.state.clock.tick}`).toBeUndefined();
      most = Math.max(most, holders(bed.state).length);
    }
    expect(under).toBeGreaterThan(0);
    // Every place of the land was another body's while it dug or travelled.
    expect(most).toBe(budget);
  });

  it('with every place in use as its travel ends it pops up harmlessly with arrival grace; with one free, it tells', () => {
    // The crowd alone, the Burrower's dig held off: the ticks on which every place of the land is in use.
    const probe = makeBed();
    const budget = budgetOf(probe);
    crowd(probe);
    const waits = creeper(probe, levelTicks(probe));
    const first = alone(0);
    const span = first.told - first.dug;
    const full: number[] = [];
    const horizon = first.told + span + probe.ctx.ticks(num(ERUPT, 'digCooldown_s'));
    while (probe.state.clock.tick < horizon) {
      probe.step();
      if (holders(probe.state).length === budget) full.push(probe.state.clock.tick);
    }
    expect(digging(waits) || underground(waits)).toBe(false);
    // A tick with every place in use on the tick before it and on the tick after, late enough for a dig and a travel.
    const at = full.find((t) => t - span > first.dug && full.includes(t - 1) && full.includes(t + 1));
    expect(at, 'a tick with no place free').toBeDefined();

    // The control: the same dig with no crowd ends in a tell on that tick.
    const free = alone(at! - span);
    expect([free.dug, free.told]).toEqual([at! - span, at]);

    const bed = makeBed();
    crowd(bed);
    const e = creeper(bed, at! - span);
    const born = e.onScreenTick;
    let dug = -1;
    while (bed.state.clock.tick < at!) {
      bed.step();
      if (dug < 0 && digging(e)) dug = bed.state.clock.tick;
      expect(placeOf(e), `tick ${bed.state.clock.tick}`).toBeUndefined();
      if (bed.state.clock.tick < at!) expect([dug < 0 || digging(e) || underground(e), hazardsOf(bed, e).length]).toEqual([true, 0]);
    }
    expect(dug).toBe(at! - span);
    // No place was open: every one is another body's, and the Burrower is up, harmless, with a new arrival.
    expect(holders(bed.state).filter((o) => o.id !== e.id).length).toBe(budget);
    expect([digging(e), underground(e), e.ai['st'], e.targetable, hazardsOf(bed, e).length]).toEqual([false, false, 'move', true, 0]);
    expect(e.onScreenTick).toBe(at);
    expect(e.onScreenTick).toBeGreaterThan(born);
    expect(keysOf(e).cds[0]).toBe(at! + bed.ctx.ticks(num(ERUPT, 'digCooldown_s')));
    // It waits out its grace as any arrival: no dig within it, though the rider stands in its band.
    const grace = bed.ctx.ticks(settingNumber('arrival_grace_s'));
    expect(grace).toBeGreaterThan(1); // the loop below steps grace - 1 times: at one tick it would ask nothing
    keysOf(e).cds[0] = 0;
    for (let i = grace - 1; i > 0; i--) {
      bed.step();
      expect(digging(e), `tick ${bed.state.clock.tick}`).toBe(false);
    }
    // And digs when it is over, though no place of the land is free: the dig asks none.
    bed.step();
    if (!digging(e)) bed.step();
    expect(digging(e)).toBe(true);
    expect(placeOf(e)).toBeUndefined();
  });
});

describe('BUILD-31 item 7 (f): a regular\'s cone strike takes no push; its recovery takes the class\'s own', () => {
  it.each([
    ['Boar Raider', 'Hook'],
    ['Ogre-Knight', 'Shield Shove'],
  ] as const)('%s, %s: no share in the strike, the feet and the cone stay; the class\'s share in the Recovery', (name, attack) => {
    const bed = makeBed();
    const { state, ctx } = bed;
    const e = bed.put(bodyId(bed.data, 'LA1', name), 'regular', { x: state.rider.pos.x + nearOf(cardOf(attack)), y: state.rider.pos.y });
    e.slowMult = 0;
    const own = e.hpClass === 'Heavy' ? proseNumber('heavy_regular_push_share') : 1;
    expect(own).toBeGreaterThan(0);
    expect(bodyDef(bed.data, e.body, e.form).cards[0]!.kind).toBe('cone');
    expect(until(bed, e, 'strike')).toBe(true);
    const at = { ...e.pos };
    const cone = structuredClone(hazardsOf(bed, e).map((h) => h.shape));
    expect(cone.length).toBe(1);
    let struck = 0;
    while (e.act?.state === 'strike') {
      expect(shareOf(bed, e), 'in the strike').toBe(0);
      // The circle of a push asks the same share: nothing is left to wait on the body.
      enemies.push!(state, ctx, state.rider.pos, state.view.w, ctx.data.number('control_push_cap_L'));
      expect(sharedStatus(e).push).toBeUndefined();
      // A writer that did not ask: the push is taken and moves nothing.
      shove(bed, e);
      bed.step();
      if (e.act?.state !== 'strike') break;
      expect(sharedStatus(e).push).toBeUndefined();
      expect(e.pos, 'the feet').toEqual(at);
      expect(hazardsOf(bed, e).map((h) => h.shape), 'the cone').toEqual(cone);
      struck += 1;
    }
    expect(struck).toBeGreaterThan(0);
    expect(e.act?.state).toBe('recover');
    // The last shove of the strike moved nothing either.
    expect(e.pos).toEqual(at);
    expect(shareOf(bed, e), 'in the Recovery').toBe(own);
    const push = shove(bed, e);
    bed.step();
    // A push that waits is the writer's own product of the share: it is applied whole.
    expect(e.pos.x - at.x).toBeCloseTo(push.x);
    expect(e.pos.y - at.y).toBeCloseTo(push.y);
    expect(Math.abs(push.x) + Math.abs(push.y)).toBeGreaterThan(0);
  });

  it('a hand\'s close strike whose card keeps the feet anchor: the Back Kick and the Shell Snap take none in the strike', () => {
    const probe = makeBed();
    for (const [land, name, heading] of [['LA1', 'Camp Looter', KICK], ['LA4', 'Sand Wraith', SNAP]] as const) {
      const bed = makeBed();
      const e = bed.put(bodyId(probe.data, land, name), 'regular', { ...bed.state.rider.pos });
      expect(shareOf(bed, e), heading).toBe(1);
      // The stage set as the hand sets it (hand.ts, enter): the Back Kick's "When" needs a flight under way.
      keysOf(e).st = 'strike';
      keysOf(e).until = bed.state.clock.tick + bed.ctx.ticks(num(heading, 'strike_s'));
      expect(shareOf(bed, e), `${heading}: in the strike`).toBe(0);
      keysOf(e).st = 'recover';
      expect(shareOf(bed, e), `${heading}: in the Recovery`).toBe(1);
    }
  });
});
