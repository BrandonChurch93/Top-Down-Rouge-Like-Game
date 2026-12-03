// The map's 3.8, S4, second row (the far removal: BALANCE-feel.md l.400), and what the enemies module does
// for the other modules: the spawn, a hit, a kill, a removal, the push, the clean-up.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { killKind, sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent } from '../../../src/sim/contract/index';
import { baseHp } from '../../../src/sim/director/index';
import { pastEdge } from '../../../src/sim/enemies/index';
import { attacking, bodiesOf, enemies, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

function of<T extends SimEvent['type']>(bed: Bed, type: T): Extract<SimEvent, { type: T }>[] {
  return bed.events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
}

/** A place past the right edge of the view by `past` L (the whole body). */
function beyond(bed: Bed, radius: number, past: number): { x: number; y: number } {
  return { x: bed.state.view.x + bed.state.view.w / 2 + radius + past, y: bed.state.view.y };
}

const probe = makeBed();
const bodies = bodiesOf(probe);
const regular = bodies.find((b) => b.form === 'regular')!;
const elite = bodies.find((b) => b.form === 'elite')!;
const named = bodies.find((b) => b.form === 'namedElite')!;

describe('the far removal', () => {
  const margin = settingNumber('despawn_far_margin_L');
  const delayS = settingNumber('despawn_far_delay_s');

  it('an ordinary body that is not attacking and lies past despawn_far_margin_L for despawn_far_delay_s leaves with no reward', () => {
    const bed = makeBed();
    const delay = bed.ctx.ticks(delayS);
    const radius = bed.put(regular.body, 'regular', beyond(bed, 0, 0)).radius;
    const e = bed.put(regular.body, 'regular', beyond(bed, radius, margin + margin));
    // Held where it stands (a root is a slow of nought): it stays past the margin.
    e.slowMult = 0;
    expect(pastEdge(bed.state, e.pos, e.radius)).toBeGreaterThan(margin);
    bed.step(delay);
    expect(bed.state.enemies.includes(e), 'one tick short of the delay').toBe(true);
    expect(attacking(e)).toBe(false);
    bed.step();
    expect(bed.state.enemies.includes(e)).toBe(false);
    expect(e.gone).toBe(true);
    // No reward: no drop, no chest, no kill.
    expect(bed.calls.drops.some((d) => d.id === e.id)).toBe(false);
    expect(bed.calls.chests.length).toBe(0);
    expect(of(bed, 'enemyKilled').length).toBe(0);
    expect(bed.state.stats.kills).toBe(0);
  });

  it('a body inside the margin stays, and the delay starts anew when a body comes back inside it', () => {
    const bed = makeBed();
    const delay = bed.ctx.ticks(delayS);
    const radius = bed.put(regular.body, 'regular', beyond(bed, 0, 0)).radius;
    const inside = bed.put(regular.body, 'regular', beyond(bed, radius, margin / 2));
    const back = bed.put(regular.body, 'regular', beyond(bed, radius, margin + margin));
    inside.slowMult = 0;
    back.slowMult = 0;
    bed.step(delay);
    // Back inside the margin for a tick, then out again: the count is new.
    const far = { x: back.pos.x, y: back.pos.y };
    back.pos = beyond(bed, radius, margin / 2);
    bed.step();
    back.pos = far;
    bed.step(delay);
    expect(bed.state.enemies.includes(back)).toBe(true);
    bed.step();
    expect(bed.state.enemies.includes(back)).toBe(false);
    expect(bed.state.enemies.includes(inside)).toBe(true);
  });

  it.each([elite, named])('an elite ($form) is never removed: it comes back to the spawn edge with its health', ({ body, form }) => {
    const bed = makeBed();
    const delay = bed.ctx.ticks(delayS);
    const radius = bed.put(body, form, beyond(bed, 0, 0)).radius;
    const e = bed.put(body, form, beyond(bed, radius, margin + margin));
    e.slowMult = 0;
    e.hp = e.maxHp / 2;
    bed.step(delay + 1);
    expect(bed.state.enemies.includes(e)).toBe(true);
    expect(e.gone).toBe(false);
    expect(e.hp).toBe(e.maxHp / 2);
    expect(pastEdge(bed.state, e.pos, e.radius)).toBeCloseTo(settingNumber('spawn_ring_margin_L'));
  });
});

describe('the spawn', () => {
  it('a body takes its class health times the request, is owned by the enemies and is announced', () => {
    const bed = makeBed();
    const growth = bed.state.meta.capRow.event / bed.state.meta.capRow.ordinary;
    for (const { body, form, hpClass } of bodies) {
      const e = bed.put(body, form, beyond(bed, 0, settingNumber('spawn_ring_margin_L')), growth);
      expect(e.owner).toBe('enemies');
      expect(e.maxHp).toBeCloseTo(baseHp(bed.data, hpClass, form) * growth);
      expect(e.hp).toBe(e.maxHp);
      expect(e.spawnTick).toBe(bed.state.clock.tick);
      const sent = of(bed, 'enemySpawned').find((s) => s.id === e.id)!;
      expect(sent).toMatchObject({ body, form, pos: e.pos });
    }
    // In the list in the order of their ids.
    const ids = bed.state.enemies.map((e) => e.id);
    expect(ids).toEqual([...ids].sort((a, b) => a - b));
  });

  it('an elite that returns keeps the health it left with', () => {
    const bed = makeBed();
    const full = bed.put(elite.body, 'elite', beyond(bed, 0, 0));
    const e = enemies.spawn(bed.state, bed.ctx, { body: elite.body, form: 'elite', pos: beyond(bed, 0, 0), hpMult: 1, hp: full.maxHp / 2, slot: 0 });
    expect(e.hp).toBe(full.maxHp / 2);
    expect(e.maxHp).toBe(full.maxHp);
  });

  it('a coin carrier is drawn on gold.carrier for a body of the waves and of the events, and for no other form', () => {
    const bed = makeBed();
    const stream = bed.ctx.stream('gold.carrier');
    const share = settingNumber('gold_carrier_share');
    // As many bodies as give the share a fair count: the cap of the events, many times over.
    const row = bed.state.meta.capRow;
    const n = row.event * row.event / row.ordinary;
    let carriers = 0;
    for (let i = 0; i < n; i++) {
      const before = stream.draws;
      const e = bed.put(regular.body, i % 2 === 0 ? 'regular' : 'event', beyond(bed, 0, 0));
      expect(stream.draws).toBe(before + 1);
      if (e.carriesGold) carriers += 1;
    }
    // Within three deviations of the share.
    expect(Math.abs(carriers - n * share)).toBeLessThanOrEqual(3 * Math.sqrt(n * share * (1 - share)));
    const before = stream.draws;
    for (const { body, form } of [elite, named, { body: regular.body, form: 'helper' as const }]) {
      expect(bed.put(body, form, beyond(bed, 0, 0)).carriesGold).toBe(false);
    }
    expect(stream.draws).toBe(before);
  });
});

describe('a hit, a kill, a removal', () => {
  function hit(bed: Bed, e: Enemy, amount: number) {
    const out = enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount, weapon: bed.state.meta.start.loadout.starter, crit: false });
    bed.events.push(...bed.ctx.takeEvents());
    return out;
  }

  it('a hit takes the health, sends enemyHit once, and kills at nought', () => {
    const bed = makeBed();
    const e = bed.put(regular.body, 'regular', beyond(bed, 0, 0));
    const part = e.maxHp / 2;
    expect(hit(bed, e, part)).toEqual({ dealt: part, killed: false });
    expect(e.hp).toBe(e.maxHp - part);
    expect(of(bed, 'enemyHit').length).toBe(1);
    expect(of(bed, 'enemyHit')[0]).toMatchObject({ id: e.id, amount: part, weapon: bed.state.meta.start.loadout.starter, crit: false });
    // A hit of more than is left deals what is left.
    expect(hit(bed, e, e.maxHp)).toEqual({ dealt: e.maxHp - part, killed: true });
    expect(of(bed, 'enemyHit').length).toBe(2);
    expect(e.gone).toBe(true);
    expect(e.targetable).toBe(false);
    // A body that is gone takes no hit.
    expect(hit(bed, e, part)).toEqual({ dealt: 0, killed: false });
    expect(of(bed, 'enemyHit').length).toBe(2);
  });

  it('a kill counts, by the minute too, drops with credit, and is announced once with credit', () => {
    const bed = makeBed();
    const e = bed.put(regular.body, 'regular', beyond(bed, 0, 0));
    bed.state.clock.minute = bed.data.level(bed.state.meta.start.level).fights.length;
    hit(bed, e, e.maxHp);
    expect(bed.state.stats.kills).toBe(1);
    expect(bed.state.stats.killsByMinute[bed.state.clock.minute]).toBe(1);
    expect(bed.state.stats.killsByMinute.slice(0, bed.state.clock.minute).every((k) => k === 0)).toBe(true);
    expect(bed.calls.drops).toEqual([{ id: e.id, credit: true }]);
    expect(bed.calls.chests.length).toBe(0);
    const sent = of(bed, 'enemyKilled');
    expect(sent.length).toBe(1);
    expect(sent[0]).toMatchObject({ id: e.id, body: e.body, form: 'regular', weapon: bed.state.meta.start.loadout.starter, credit: true, helper: false });
    expect(killKind(sent[0]!)).toBe('kill');
    // A second kill of the same body does nothing.
    enemies.kill(bed.state, bed.ctx, e.id, null);
    expect(bed.state.stats.kills).toBe(1);
    expect(bed.calls.drops.length).toBe(1);
  });

  it.each([elite, named])('a killed elite ($form) drops its chest where it fell', ({ body, form }) => {
    const bed = makeBed();
    const e = bed.put(body, form, beyond(bed, 0, 0));
    enemies.kill(bed.state, bed.ctx, e.id, null);
    expect(bed.calls.drops).toEqual([{ id: e.id, credit: true }]);
    expect(bed.calls.chests).toEqual([{ pos: e.pos, source: 'elite' }]);
  });

  it('a helper pays nothing here, and its kill is still the rider\'s', () => {
    const bed = makeBed();
    const e = bed.put(regular.body, 'helper', beyond(bed, 0, 0));
    enemies.kill(bed.state, bed.ctx, e.id, null);
    bed.events.push(...bed.ctx.takeEvents());
    expect(bed.calls.drops.length).toBe(0);
    expect(bed.calls.chests.length).toBe(0);
    expect(of(bed, 'enemyKilled')[0]).toMatchObject({ id: e.id, form: 'helper', credit: true, helper: true });
    expect(killKind(of(bed, 'enemyKilled')[0]!)).toBe('helperKill');
    expect(bed.state.departed[0]).toMatchObject({ enemyId: e.id, credit: true, helper: true });
    expect(bed.state.stats.kills).toBe(1);
  });

  it('a hit on a body the boss owns is passed to the boss; its kill pays nothing here and is the rider\'s', () => {
    const bed = makeBed();
    const e = bed.put(named.body, 'namedElite', beyond(bed, 0, 0));
    e.owner = 'boss';
    const out = hit(bed, e, e.maxHp / 2);
    expect(bed.calls.bossHits.length).toBe(1);
    expect(bed.calls.bossHits[0]).toMatchObject({ id: e.id, hit: { enemyId: e.id, amount: e.maxHp / 2 } });
    expect(out.dealt).toBe(e.maxHp / 2);
    // The enemies neither took the health nor sent the hit: the one who changes the health sends it.
    expect(e.hp).toBe(e.maxHp);
    expect(of(bed, 'enemyHit').length).toBe(0);
    enemies.kill(bed.state, bed.ctx, e.id, null);
    bed.events.push(...bed.ctx.takeEvents());
    expect(bed.calls.drops.length).toBe(0);
    expect(bed.calls.chests.length).toBe(0);
    expect(of(bed, 'enemyKilled')[0]).toMatchObject({ id: e.id, credit: true });
  });

  it('a removal is no kill: cleared on screen leaves its drop with no credit, every other way leaves nothing', () => {
    const bed = makeBed();
    const ways = ['clearedOnScreen', 'silent', 'withdrawn', 'faded'] as const;
    const put = ways.map(() => bed.put(regular.body, 'regular', beyond(bed, 0, 0)));
    ways.forEach((how, i) => enemies.remove(bed.state, bed.ctx, put[i]!.id, how));
    bed.events.push(...bed.ctx.takeEvents());
    expect(bed.calls.drops).toEqual([{ id: put[ways.indexOf('clearedOnScreen')]!.id, credit: false }]);
    expect(of(bed, 'enemyKilled').length).toBe(0);
    expect(bed.state.stats.kills).toBe(0);
    expect(put.every((e) => e.gone && !e.targetable && !e.contact)).toBe(true);
    // The clean-up takes the gone bodies out of the list and leaves the others in the order of their ids.
    const stays = bed.put(regular.body, 'regular', beyond(bed, 0, 0));
    bed.step();
    expect(bed.state.enemies).toEqual([stays]);
  });

  it('a body that leaves in its attack takes its hazard with it', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(regular.body, 'regular', { x: rider.x + regularReach(bed) , y: rider.y });
    bed.step(bed.ctx.ticks(settingNumber('arrival_grace_s')) + 1);
    expect(attacking(e)).toBe(true);
    // A regular's card lays no mark in its tell (ENEMIES-behaviours.md l.81): its hazard comes with its strike.
    expect(hazardsOf(bed, e).length).toBe(0);
    while (hazardsOf(bed, e).length === 0 && attacking(e)) bed.step();
    expect(attacking(e)).toBe(true);
    expect(hazardsOf(bed, e).length).toBe(1);
    enemies.kill(bed.state, bed.ctx, e.id, null);
    expect(hazardsOf(bed, e).every((h) => h.phase === 'spent')).toBe(true);
    bed.step();
    expect(hazardsOf(bed, e).length).toBe(0);
  });
});

/** A distance from which the first regular reaches the rider with its card on the tick its grace ends. */
function regularReach(bed: Bed): number {
  return bed.put(regular.body, 'helper', { x: bed.state.view.x + bed.state.view.w, y: bed.state.view.y }).radius;
}

describe('the push and the stun', () => {
  it('a push left in the shared status is applied whole in the body\'s next move and cleared', () => {
    const bed = makeBed();
    const e = bed.put(regular.body, 'regular', beyond(bed, 0, 0));
    e.slowMult = 0;
    const from = { x: e.pos.x, y: e.pos.y };
    const push = { x: settingNumber('spawn_ring_margin_L'), y: -settingNumber('spawn_ring_margin_L') };
    sharedStatus(e).push = { ...push, tick: bed.state.clock.tick };
    bed.step();
    expect(e.pos.x).toBeCloseTo(from.x + push.x);
    expect(e.pos.y).toBeCloseTo(from.y + push.y);
    expect(sharedStatus(e).push).toBeUndefined();
    bed.step();
    expect(e.pos.x).toBeCloseTo(from.x + push.x);
  });

  it('a stunned body neither moves nor tells, and a rooted body does not walk', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(regular.body, 'regular', { x: rider.x + bed.state.view.w / 2, y: rider.y });
    const stun = bed.ctx.ticks(settingNumber('arrival_grace_s'));
    e.stunUntil = bed.state.clock.tick + stun + 1;
    const from = { x: e.pos.x, y: e.pos.y };
    bed.step(stun);
    expect(e.pos).toEqual(from);
    expect(attacking(e)).toBe(false);
    bed.step(stun);
    // Free again, it goes toward the rider at the speed of its roster class for as many ticks.
    const land = bed.data.tables.rosters.find((l) => l.code === bed.data.level(bed.state.meta.start.level).landCode)!;
    const gait = land.bodies.find((b) => regular.name.startsWith(b.name))!.fields['Stats']!.classes!['speed']!.class;
    expect(from.x - e.pos.x).toBeCloseTo(bed.data.number(`speed_${gait.toLowerCase()}` as SettingName) * settingNumber('knight_ride_speed_L_s') * stun / bed.data.stepHz);
    e.slowMult = 0;
    const held = { x: e.pos.x, y: e.pos.y };
    bed.step(stun);
    expect(e.pos).toEqual(held);
  });
});

describe('the Pack Flanker in pursuit', () => {
  const flanker = bodies.find((b) => b.name.endsWith('(Pack Flanker)') && b.form === 'regular')!;
  /** The unit vector of a. */
  const unit = (a: { x: number; y: number }): { x: number; y: number } => {
    const len = Math.sqrt(a.x * a.x + a.y * a.y);
    return { x: a.x / len, y: a.y / len };
  };

  /** The heading of a flanker one tick after it is put at `at` (rider at rest at the middle, riding to +x). */
  const heading = (at: { x: number; y: number }): { bed: Bed; e: Enemy; dir: { x: number; y: number } } => {
    const bed = makeBed();
    bed.state.rider.vel = { x: settingNumber('knight_ride_speed_L_s'), y: 0 };
    const e = bed.put(flanker.body, 'regular', at);
    const from = { ...e.pos };
    bed.step();
    return { bed, e, dir: unit({ x: e.pos.x - from.x, y: e.pos.y - from.y }) };
  };
  /** The two side points of a centre: flanker_side_offset_L to either side of the rider's line (+x here). */
  const sides = (centre: { x: number; y: number }): { x: number; y: number }[] =>
    [1, -1].map((s) => ({ x: centre.x, y: centre.y + s * proseNumber('flanker_side_offset_L') }));
  const leadOf = (bed: Bed): { x: number; y: number } => {
    const r = bed.state.rider;
    const lead = Math.min(Math.sqrt(r.vel.x * r.vel.x + r.vel.y * r.vel.y) * proseNumber('flanker_lead_time_s'), proseNumber('flanker_lead_cap_L'));
    return { x: r.pos.x + lead, y: r.pos.y };
  };
  const toward = (from: { x: number; y: number }, dir: { x: number; y: number }, points: { x: number; y: number }[]): boolean =>
    points.some((p) => {
      const u = unit({ x: p.x - from.x, y: p.y - from.y });
      return Math.abs(u.x * dir.y - u.y * dir.x) < Number.EPSILON * bed0.state.view.w && u.x * dir.x + u.y * dir.y > 0;
    });
  const bed0 = makeBed();

  it('outside flank_near_L it heads for its side of the lead point, flanker_side_offset_L off the riding line', () => {
    const near = proseNumber('flank_near_L');
    // Behind the rider, twice flank_near_L away.
    const at = { x: -near - near, y: 0 };
    const { bed, dir } = heading(at);
    const lead = leadOf(bed);
    expect(lead.x).toBeGreaterThan(bed.state.rider.pos.x);
    expect(toward(at, dir, sides(lead))).toBe(true);
    expect(toward(at, dir, sides(bed.state.rider.pos))).toBe(false);
  });

  it('inside flank_near_L it heads for its side of the rider himself', () => {
    const near = proseNumber('flank_near_L');
    const at = { x: -near / 2, y: 0 };
    const { bed, dir } = heading(at);
    expect(toward(at, dir, sides(bed.state.rider.pos))).toBe(true);
    expect(toward(at, dir, sides(leadOf(bed)))).toBe(false);
  });
});

describe('revision 1 of the contract', () => {
  const radius = settingNumber('revive_push_radius_l');
  const distance = settingNumber('revive_push_distance_l');
  const cap = settingNumber('control_push_cap_L');
  const len = (v: { x: number; y: number } | undefined): number => (v ? Math.sqrt(v.x * v.x + v.y * v.y) : 0);

  it('push: every body within the radius is asked away from the point, by its class; none outside, none on a giant', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const at = (share: number, turn: number): { x: number; y: number } => ({ x: rider.x + radius * share * turn, y: rider.y + radius * share * (1 - Math.abs(turn)) });
    const near = bed.put(regular.body, 'regular', at(1 / 2, 1));
    const edge = bed.put(regular.body, 'regular', at(1, 0));
    const out = bed.put(regular.body, 'regular', at(2, -1));
    const big = bed.put(elite.body, 'elite', at(1 / 2, -1));
    const giant = bed.put(regular.body, 'giant', at(1 / 2, 0));
    enemies.push!(bed.state, bed.ctx, rider, radius, distance);
    const whole = Math.min(distance, cap);
    expect(len(sharedStatus(near).push)).toBeCloseTo(whole);
    expect(len(sharedStatus(edge).push)).toBeCloseTo(whole);
    // Straight away from the point.
    expect(sharedStatus(near).push!.x).toBeCloseTo(whole);
    expect(sharedStatus(edge).push!.y).toBeCloseTo(whole);
    expect(sharedStatus(near).push!.tick).toBe(bed.state.clock.tick);
    expect(sharedStatus(out).push).toBeUndefined();
    expect(sharedStatus(giant).push).toBeUndefined();
    // An elite that is not named takes other_elite_push_share_most of it, the other way here.
    expect(sharedStatus(big).push!.x).toBeCloseTo(-Math.min(distance * proseNumber('other_elite_push_share_most'), cap));
    // Nothing moved in the call; the owner applies it whole in its next move and clears it.
    const from = { ...near.pos };
    near.slowMult = 0;
    bed.step();
    expect(near.pos.x - from.x).toBeCloseTo(whole);
    expect(sharedStatus(near).push).toBeUndefined();
  });

  it('push: asked twice in a tick the longer stands, and never more than control_push_cap_L', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(regular.body, 'regular', { x: rider.x + radius / 2, y: rider.y });
    enemies.push!(bed.state, bed.ctx, rider, radius, cap / 2);
    enemies.push!(bed.state, bed.ctx, { x: rider.x + radius, y: rider.y }, radius, cap / 4);
    expect(sharedStatus(e).push!.x).toBeCloseTo(cap / 2);
    enemies.push!(bed.state, bed.ctx, { x: rider.x + radius, y: rider.y }, radius, cap + cap);
    expect(sharedStatus(e).push!.x).toBeCloseTo(-cap);
  });

  it('push: a Heavy regular takes heavy_regular_push_share of it', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(regular.body, 'regular', { x: rider.x + radius / 2, y: rider.y });
    // No body of the first land is Heavy: the class word is set on a regular.
    e.hpClass = 'Heavy';
    enemies.push!(bed.state, bed.ctx, rider, radius, distance);
    expect(sharedStatus(e).push!.x).toBeCloseTo(Math.min(distance * proseNumber('heavy_regular_push_share'), cap));
  });

  it('push: an elite that is not named takes other_elite_push_share_planted in its tell and its strike', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(elite.body, 'elite', { x: rider.x + regularReach(bed) * 2, y: rider.y });
    while (!attacking(e)) bed.step();
    const from = { ...e.pos };
    enemies.push!(bed.state, bed.ctx, rider, radius, distance);
    const asked = Math.min(distance * proseNumber('other_elite_push_share_planted'), cap);
    expect(len(sharedStatus(e).push)).toBeCloseTo(asked);
    // A push a weapon left at the class's most is cut to the planted share in the move that applies it.
    sharedStatus(e).push = { x: Math.min(distance * proseNumber('other_elite_push_share_most'), cap), y: 0, tick: bed.state.clock.tick };
    bed.step();
    expect(attacking(e)).toBe(true);
    expect(e.pos.x - from.x).toBeCloseTo(asked);
    expect(e.pos.y).toBe(from.y);
    expect(sharedStatus(e).push).toBeUndefined();
  });

  it('push: the named elite takes his share by pose: moving, planted in a tell or a strike, in a recovery', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(named.body, 'namedElite', { x: rider.x + radius / 2, y: rider.y });
    const ask = (): number => {
      delete sharedStatus(e).push;
      enemies.push!(bed.state, bed.ctx, rider, radius, distance);
      const asked = len(sharedStatus(e).push);
      // Only asked, never applied: he stays where he stands.
      delete sharedStatus(e).push;
      return asked;
    };
    const share = (name: 'moving' | 'planted' | 'named_recovery'): number => Math.min(distance * proseNumber(`named_elite_push_share_${name}`), cap);
    // Moving: before his grace ends he has not begun a card.
    expect(attacking(e)).toBe(false);
    expect(ask()).toBeCloseTo(share('moving'));
    // Held where he stands, he plays his card: the hazard's phases give the pose (tell, live, then recovery).
    e.slowMult = 0;
    const seen = new Set<string>();
    const limit = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
    let wasBusy = false;
    let endAt: number | undefined;
    for (let i = 0; i < limit && !(wasBusy && !attacking(e)); i++) {
      bed.step();
      wasBusy ||= attacking(e);
      if (!attacking(e)) continue;
      // His damaging card (no walking regular is by, so no Rally): its hazard ends with the strike.
      endAt ??= hazardsOf(bed, e)[0]!.endAt;
      const pose = bed.state.clock.tick < endAt ? 'planted' : 'named_recovery';
      seen.add(pose);
      expect(ask(), `${pose} at step ${i}`).toBeCloseTo(share(pose));
    }
    expect([...seen].sort()).toEqual(['named_recovery', 'planted']);
    expect(attacking(e)).toBe(false);
    expect(ask()).toBeCloseTo(share('moving'));
  });

  describe('pushShare: the share of a push a body takes, by its class and its pose on this tick', () => {
    /** Each pose's own share over one whole card of an elite (held where it stands, or walking in): the hazard's phases give the pose. */
    function overOneCard(bed: Bed, e: Enemy, held: boolean): Map<string, number[]> {
      const seen = new Map<string, number[]>();
      const note = (pose: string): void => {
        seen.set(pose, [...(seen.get(pose) ?? []), enemies.pushShare!(bed.state, bed.ctx, e)]);
      };
      expect(attacking(e)).toBe(false);
      note('moving');
      if (held) e.slowMult = 0;
      const limit = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
      let wasBusy = false;
      for (let i = 0; i < limit && !(wasBusy && !attacking(e)); i++) {
        bed.step();
        wasBusy ||= attacking(e);
        if (!attacking(e)) continue;
        // A hazard of its own that has not ended: the tell or the strike of a card (a pair plays two).
        note(hazardsOf(bed, e).some((h) => bed.state.clock.tick < h.endAt) ? 'planted' : 'recovery');
      }
      expect(attacking(e)).toBe(false);
      note('moving');
      return seen;
    }
    const all = (seen: Map<string, number[]>, pose: string): number[] => [...new Set(seen.get(pose))];

    it('an ordinary body, a helper and an event body take the whole; a Heavy regular heavy_regular_push_share', () => {
      const bed = makeBed();
      const rider = bed.state.rider.pos;
      const at = { x: rider.x + radius / 2, y: rider.y };
      for (const form of ['regular', 'helper', 'event'] as const) {
        const e = bed.put(regular.body, form, at);
        // The whole of it: the push asked of it is the request, uncut (the cap aside).
        const before = enemies.pushShare!(bed.state, bed.ctx, e);
        enemies.push!(bed.state, bed.ctx, rider, radius, cap / 2);
        expect(len(sharedStatus(e).push), form).toBeCloseTo((cap / 2) * before);
        expect(len(sharedStatus(e).push), form).toBeCloseTo(cap / 2);
        // No body of the first land is Heavy: the class word is set on it.
        e.hpClass = 'Heavy';
        expect(enemies.pushShare!(bed.state, bed.ctx, e), form).toBe(proseNumber('heavy_regular_push_share'));
      }
    });

    it('a giant and a boss take none, in any class', () => {
      const bed = makeBed();
      const rider = bed.state.rider.pos;
      for (const form of ['giant', 'boss'] as const) {
        const e = bed.put(regular.body, form, { x: rider.x + radius / 2, y: rider.y });
        const none = enemies.pushShare!(bed.state, bed.ctx, e);
        e.hpClass = 'Heavy';
        expect([none, enemies.pushShare!(bed.state, bed.ctx, e)], form).toEqual([none, none]);
        enemies.push!(bed.state, bed.ctx, rider, radius, distance);
        expect(sharedStatus(e).push, form).toBeUndefined();
        expect(none * distance, form).toBe(len(sharedStatus(e).push));
      }
    });

    it('an elite that is not named: other_elite_push_share_most moving and in a recovery, _planted in a tell and a strike', () => {
      const bed = makeBed();
      const rider = bed.state.rider.pos;
      const e = bed.put(elite.body, 'elite', { x: rider.x + regularReach(bed) * 2, y: rider.y });
      const seen = overOneCard(bed, e, false);
      expect([...seen.keys()].sort()).toEqual(['moving', 'planted', 'recovery']);
      expect(all(seen, 'moving')).toEqual([proseNumber('other_elite_push_share_most')]);
      expect(all(seen, 'recovery')).toEqual([proseNumber('other_elite_push_share_most')]);
      expect(all(seen, 'planted')).toEqual([proseNumber('other_elite_push_share_planted')]);
    });

    it('the named elite: named_elite_push_share_moving, _planted in a tell and a strike, _named_recovery in a recovery', () => {
      const bed = makeBed();
      const rider = bed.state.rider.pos;
      const e = bed.put(named.body, 'namedElite', { x: rider.x + radius / 2, y: rider.y });
      const seen = overOneCard(bed, e, true);
      expect([...seen.keys()].sort()).toEqual(['moving', 'planted', 'recovery']);
      expect(all(seen, 'moving')).toEqual([proseNumber('named_elite_push_share_moving')]);
      expect(all(seen, 'planted')).toEqual([proseNumber('named_elite_push_share_planted')]);
      expect(all(seen, 'recovery')).toEqual([proseNumber('named_elite_push_share_named_recovery')]);
    });

    it('a body another module owns shows no pose: an elite of it takes its moving share', () => {
      const bed = makeBed();
      const rider = bed.state.rider.pos;
      const mine = bed.put(named.body, 'namedElite', { x: rider.x + radius / 2, y: rider.y });
      const other = bed.put(elite.body, 'elite', { x: rider.x - radius / 2, y: rider.y });
      mine.owner = 'boss';
      other.owner = 'boss';
      expect(enemies.pushShare!(bed.state, bed.ctx, mine)).toBe(proseNumber('named_elite_push_share_moving'));
      expect(enemies.pushShare!(bed.state, bed.ctx, other)).toBe(proseNumber('other_elite_push_share_most'));
    });

    it('the share is the one enemies.push asks by: the push left is the request times it, capped', () => {
      const bed = makeBed();
      const rider = bed.state.rider.pos;
      const put = [
        bed.put(regular.body, 'regular', { x: rider.x + radius / 2, y: rider.y }),
        bed.put(elite.body, 'elite', { x: rider.x - radius / 2, y: rider.y }),
        bed.put(named.body, 'namedElite', { x: rider.x, y: rider.y + radius / 2 }),
      ];
      enemies.push!(bed.state, bed.ctx, rider, radius, distance);
      for (const e of put) expect(len(sharedStatus(e).push), e.form).toBeCloseTo(Math.min(distance * enemies.pushShare!(bed.state, bed.ctx, e), cap));
    });
  });

  it('a kill is noted in state.departed with credit, a removal and the far removal without', () => {
    const bed = makeBed();
    const weapon = bed.state.meta.start.loadout.starter;
    const killed = bed.put(regular.body, 'regular', beyond(bed, 0, 0));
    const removed = bed.put(regular.body, 'regular', beyond(bed, 0, 0));
    const margin = settingNumber('despawn_far_margin_L');
    const far = bed.put(regular.body, 'regular', beyond(bed, killed.radius, margin + margin));
    far.slowMult = 0;
    enemies.kill(bed.state, bed.ctx, killed.id, weapon);
    enemies.remove(bed.state, bed.ctx, removed.id, 'silent');
    const tick = bed.state.clock.tick;
    expect(bed.state.departed).toMatchObject([
      { enemyId: killed.id, body: killed.body, form: 'regular', owner: 'enemies', tick, credit: true, weapon, pos: killed.pos },
      { enemyId: removed.id, body: removed.body, form: 'regular', owner: 'enemies', tick, credit: false, weapon: null, pos: removed.pos },
    ]);
    // The bed's step does not run the loop's step 2, so the records stay; the far removal adds its own.
    bed.step(bed.ctx.ticks(settingNumber('despawn_far_delay_s')) + 1);
    expect(far.gone).toBe(true);
    expect(bed.state.departed.length).toBe(3);
    expect(bed.state.departed[2]).toMatchObject({ enemyId: far.id, tick: bed.state.clock.tick, credit: false, weapon: null });
    // A body that is gone is not noted twice.
    enemies.kill(bed.state, bed.ctx, killed.id, weapon);
    enemies.remove(bed.state, bed.ctx, far.id, 'silent');
    expect(bed.state.departed.length).toBe(3);
  });

  it('every hazard of an attack holds its raw damage: the class of the level before armour', () => {
    const { land, level } = probe.state.meta.level;
    const scale = (1 + settingNumber('level_dmg_step') * (level - 1)) * (1 + settingNumber('land_dmg_step') * (land - 1));
    for (const b of bodies) {
      const bed = makeBed();
      const rider = bed.state.rider.pos;
      const e = bed.put(b.body, b.form, { x: rider.x + regularReach(bed) * 2, y: rider.y });
      const seen = new Map<number, { cls: string; raw: number | undefined }>();
      bed.step(bed.ctx.ticks(settingNumber('despawn_far_delay_s')), () => {
        for (const h of hazardsOf(bed, e)) seen.set(h.id, { cls: h.class, raw: h.raw });
      });
      expect(seen.size, b.name).toBeGreaterThan(0);
      for (const h of seen.values()) {
        expect(h.raw, b.name).toBe(settingNumber(h.cls.toLowerCase() as SettingName) * scale);
        expect(h.raw, b.name).toBeGreaterThan(0);
      }
    }
  });
});
