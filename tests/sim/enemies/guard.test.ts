// The frontal guard on contract 2 (the manager's ruling of Dec 2, 2026, 10:43 PM MT, Part 1 point 1; the
// lead's order of 10:47 PM MT): ENEMIES-behaviours.md l.163, "GuardArc 100 degrees full centred on its facing,
// measured to the attack origin or incoming projectile. A guard in motion or wind-up reduces eligible direct
// frontal damage to half (GuardMultiplier) ... Hits resolving from behind, area hits, and weapons flagged as
// piercing bypass guard"; ENEMIES-elites.md l.35, the Captain's: up "while moving, rallying and winding up;
// drops during Heavy Cleave Recovery". Only a direct hit that comes from inside the arc is cut, and the event
// enemyHit says `guarded`; a hit that fills nothing is read as before. Every number is the data's.
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { enemyAttackHas, enemyAttackNumber, proseNumber, settingNumber, views } from '../../../src/data/index';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, EnemyHit, SimEvent, Vec } from '../../../src/sim/contract/index';
import { radians } from '../../../src/sim/enemies/bodies';
import { attacking, bodiesOf, cardOf, enemies, first, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

const probe = makeBed();
const bodies = bodiesOf(probe);
const named = bodies.find((b) => b.form === 'namedElite')!;
const walker = bodies.find((b) => b.form === 'regular')!;
const rally = cardOf('Shield-Wall Rally');
const cleave = cardOf('Heavy Cleave');
const MULT = proseNumber('GuardMultiplier');
/** Half the guard's whole angle, in radians: the data's GuardArc_deg of the Captain's card that names it. */
const HALF = (() => {
  const heading = views.enemyAttacks.order.find((h) => enemyAttackHas(h, 'GuardArc_deg'))!;
  return radians(enemyAttackNumber(heading, 'GuardArc_deg')) / 2;
})();

/** The facing the body keeps, as its bag holds it. */
function facing(e: Enemy): Vec {
  const ai = e.ai as unknown as { fx: number; fy: number };
  return { x: ai.fx, y: ai.fy };
}

/** A place at the body's own radius twice over from its centre, `turn` radians off its facing. */
function placeAt(e: Enemy, turn: number): Vec {
  const f = facing(e);
  const d = e.radius + e.radius;
  return { x: e.pos.x + (f.x * cos(turn) - f.y * sin(turn)) * d, y: e.pos.y + (f.x * sin(turn) + f.y * cos(turn)) * d };
}

/** Land one hit of the starter on a body; what it dealt and the event it sent. */
function land(bed: Bed, e: Enemy, more: Partial<EnemyHit>): { dealt: number; ev: Extract<SimEvent, { type: 'enemyHit' }>; asked: number } {
  const asked = e.maxHp * MULT * MULT;
  const before = e.hp;
  const out = enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: asked, weapon: bed.state.meta.start.loadout.starter, crit: false, ...more });
  const sent = bed.ctx.takeEvents().filter((x) => x.type === 'enemyHit');
  expect(sent.length).toBe(1);
  const ev = sent[0] as Extract<SimEvent, { type: 'enemyHit' }>;
  expect(ev.amount).toBe(out.dealt);
  expect(before - e.hp).toBe(out.dealt);
  return { dealt: out.dealt, ev, asked };
}

/** The Captain as he walks at the rider: the guard is up, his facing is toward the rider. */
function walking(bed: Bed): Enemy {
  const rider = bed.state.rider.pos;
  const e = bed.put(named.body, 'namedElite', { x: rider.x + first(cleave, 'When', 'L') + first(rally, 'When', 'L'), y: rider.y });
  expect(attacking(e)).toBe(false);
  const f = facing(e);
  expect(f.x * (rider.x - e.pos.x) + f.y * (rider.y - e.pos.y)).toBeGreaterThan(0);
  return e;
}

/** Run him into the recovery of the card he plays first. */
function toRecovery(bed: Bed, e: Enemy, card: typeof rally): void {
  e.slowMult = 0;
  const limit = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
  for (let i = 0; i < limit && !attacking(e); i++) bed.step();
  expect(attacking(e)).toBe(true);
  bed.step(bed.ctx.ticks(first(card, 'Tell', 's')) + bed.ctx.ticks(first(card, 'Strike', 's')));
  expect(attacking(e)).toBe(true);
  expect((e.ai as unknown as { st: string }).st).toBe('recover');
}

const FRONT = 0;
const INSIDE = HALF / 2;
const OUTSIDE = HALF + (Math.PI - HALF) / 2;
const BEHIND = Math.PI;

describe('the frontal guard: only a direct hit from inside the arc is cut, and the event says so', () => {
  it('the data: the arc is under a half turn and the guard\'s share cuts a hit', () => {
    expect(HALF).toBeGreaterThan(0);
    expect(HALF).toBeLessThan(Math.PI / 2);
    expect(MULT).toBeGreaterThan(0);
    expect(MULT).toBeLessThan(1);
  });

  it.each([
    { name: 'straight in front', turn: FRONT, cut: true },
    { name: 'inside the arc, to one side', turn: INSIDE, cut: true },
    { name: 'inside the arc, to the other side', turn: -INSIDE, cut: true },
    { name: 'outside the arc, to one side', turn: OUTSIDE, cut: false },
    { name: 'outside the arc, to the other side', turn: -OUTSIDE, cut: false },
    { name: 'behind', turn: BEHIND, cut: false },
  ])('a direct hit from $name: cut is $cut', ({ turn, cut }) => {
    const bed = makeBed();
    const e = walking(bed);
    const { dealt, ev, asked } = land(bed, e, { kind: 'direct', from: placeAt(e, turn) });
    expect(dealt).toBeCloseTo(cut ? asked * MULT : asked);
    if (cut) expect(ev.guarded).toBe(true);
    else expect('guarded' in ev).toBe(false);
  });

  it('the place the hit comes from is the measure, not where the rider stands', () => {
    // The rider is in front of him; a shot that comes from behind passes whole.
    const a = makeBed();
    const ea = walking(a);
    expect(land(a, ea, { kind: 'direct', from: placeAt(ea, BEHIND) }).dealt).toBeCloseTo(ea.maxHp * MULT * MULT);
    // The rider is behind him; a shot that comes from in front is cut.
    const b = makeBed();
    const eb = walking(b);
    const front = placeAt(eb, FRONT);
    const back = placeAt(eb, BEHIND);
    b.state.rider.pos.x = back.x;
    b.state.rider.pos.y = back.y;
    const got = land(b, eb, { kind: 'direct', from: front });
    expect(got.dealt).toBeCloseTo(got.asked * MULT);
    expect(got.ev.guarded).toBe(true);
  });

  it.each([
    { name: 'an area hit', more: { kind: 'area' } as Partial<EnemyHit> },
    { name: 'a tick of a status', more: { kind: 'status' } as Partial<EnemyHit> },
    { name: 'a direct hit of a weapon that pierces', more: { kind: 'direct', pierces: true } as Partial<EnemyHit> },
  ])('$name from straight in front passes in full and is not marked', ({ more }) => {
    const bed = makeBed();
    const e = walking(bed);
    const { dealt, ev, asked } = land(bed, e, { ...more, from: placeAt(e, FRONT) });
    expect(dealt).toBeCloseTo(asked);
    expect('guarded' in ev).toBe(false);
  });

  it('a hit that says its kind and names no place passes in full (the lead\'s pick), the rider in front of him', () => {
    const bed = makeBed();
    const e = walking(bed);
    const { dealt, ev, asked } = land(bed, e, { kind: 'direct' });
    expect(dealt).toBeCloseTo(asked);
    expect('guarded' in ev).toBe(false);
  });

  it('a hit that fills nothing is read as before: direct, from where the rider stands', () => {
    const a = makeBed();
    const ea = walking(a);
    const front = land(a, ea, {});
    expect(front.dealt).toBeCloseTo(front.asked * MULT);
    expect(front.ev.guarded).toBe(true);
    const b = makeBed();
    const eb = walking(b);
    const back = placeAt(eb, BEHIND);
    b.state.rider.pos.x = back.x;
    b.state.rider.pos.y = back.y;
    const behind = land(b, eb, {});
    expect(behind.dealt).toBeCloseTo(behind.asked);
    expect('guarded' in behind.ev).toBe(false);
  });

  it('the guard is down in the recovery of his damaging card and up in the Rally\'s', () => {
    // Beside the rider, no walking regular by: he plays the Cleave.
    const a = makeBed();
    const ra = a.state.rider.pos;
    const ea = a.put(named.body, 'namedElite', { x: ra.x + first(cleave, 'When', 'L') / 2, y: ra.y });
    toRecovery(a, ea, cleave);
    const down = land(a, ea, { kind: 'direct', from: placeAt(ea, FRONT) });
    expect(down.dealt).toBeCloseTo(down.asked);
    expect('guarded' in down.ev).toBe(false);
    // Out of the Cleave's reach, a walking regular inside the Rally's radius: he plays the Rally.
    const b = makeBed();
    const eb = walking(b);
    const w = b.put(walker.body, 'regular', { x: eb.pos.x + first(rally, 'When', 'L') / 2, y: eb.pos.y });
    w.slowMult = 0;
    toRecovery(b, eb, rally);
    expect(hazardsOf(b, eb).length).toBe(0);
    const up = land(b, eb, { kind: 'direct', from: placeAt(eb, FRONT) });
    expect(up.dealt).toBeCloseTo(up.asked * MULT);
    expect(up.ev.guarded).toBe(true);
  });

  it('a body with no guard takes a direct hit from in front whole, unmarked', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(walker.body, 'regular', { x: rider.x + first(cleave, 'When', 'L') + first(rally, 'When', 'L'), y: rider.y });
    const asked = e.maxHp * MULT;
    const out = enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: asked, weapon: bed.state.meta.start.loadout.starter, crit: false, kind: 'direct', from: { x: rider.x, y: rider.y } });
    const ev = bed.ctx.takeEvents().find((x) => x.type === 'enemyHit')!;
    expect(out.dealt).toBeCloseTo(asked);
    expect('guarded' in ev).toBe(false);
  });
});

describe('what the events carry on contract 2', () => {
  it('smite goes to the event as the weapons gave it, and is absent when they gave none', () => {
    const bed = makeBed();
    const e = walking(bed);
    expect(land(bed, e, { kind: 'direct', from: placeAt(e, BEHIND), smite: true }).ev.smite).toBe(true);
    expect('smite' in land(bed, e, { kind: 'direct', from: placeAt(e, BEHIND) }).ev).toBe(false);
    expect('smite' in land(bed, e, { kind: 'direct', from: placeAt(e, BEHIND), smite: false }).ev).toBe(false);
    // A hit the guard cut carries both.
    const both = land(bed, e, { kind: 'direct', from: placeAt(e, FRONT), smite: true }).ev;
    expect(both.smite).toBe(true);
    expect(both.guarded).toBe(true);
  });

  it('a body that dies burning says so in its departure and in enemyKilled; one that does not carries no key', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const far = first(cleave, 'When', 'L') + first(rally, 'When', 'L');
    const hot = bed.put(walker.body, 'regular', { x: rider.x + far, y: rider.y });
    const cold = bed.put(walker.body, 'regular', { x: rider.x - far, y: rider.y });
    sharedStatus(hot).burning = true;
    const starter = bed.state.meta.start.loadout.starter;
    enemies.damage(bed.state, bed.ctx, { enemyId: hot.id, amount: hot.maxHp, weapon: starter, crit: false });
    enemies.damage(bed.state, bed.ctx, { enemyId: cold.id, amount: cold.maxHp, weapon: starter, crit: false });
    const kills = bed.ctx.takeEvents().filter((x) => x.type === 'enemyKilled') as Extract<SimEvent, { type: 'enemyKilled' }>[];
    expect(kills.map((k) => k.id)).toEqual([hot.id, cold.id]);
    expect(kills[0]!.burning).toBe(true);
    expect('burning' in kills[1]!).toBe(false);
    const left = bed.state.departed;
    expect(left.find((d) => d.enemyId === hot.id)!.burning).toBe(true);
    expect('burning' in left.find((d) => d.enemyId === cold.id)!).toBe(false);
  });
});
