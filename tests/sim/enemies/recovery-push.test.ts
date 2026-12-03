// The push a named elite takes in a recovery (the manager's ruling 2 of Dec 2, 2026, 10:43 PM MT):
// BALANCE-build.md l.102 is the class's ceiling ("0.50 x in a named recovery") and l.112 says how the table
// and a card meet: "the push table above is the class ceiling; an enemy card may only lower it for a pose".
// ENEMIES-elites.md l.46, the Rally's Recovery: a "0.25x guarded push"; l.57, the Cleave's: "elite recovery
// push (0.50x". So: the lower of the table and the card, once.
import { describe, expect, it } from 'vitest';
import { enemyAttackHas, enemyAttackNumber, proseNumber, settingNumber, views } from '../../../src/data/index';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { attacking, bodiesOf, cardOf, enemies, first, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

const probe = makeBed();
const bodies = bodiesOf(probe);
const named = bodies.find((b) => b.form === 'namedElite')!;
const walker = bodies.find((b) => b.form === 'regular')!;
const table = proseNumber('named_elite_push_share_named_recovery');
const rally = cardOf('Shield-Wall Rally');
const cleave = cardOf('Heavy Cleave');
/** The share the card's Recovery names, by the data's own name for it (the view enemyAttacks). */
function cardShare(card: typeof rally): number {
  const heading = views.enemyAttacks.order.find((h) => h === card.heading)!;
  expect(enemyAttackHas(heading, 'recoveryPushShare')).toBe(true);
  return enemyAttackNumber(heading, 'recoveryPushShare');
}

/** Hold the Captain where he stands until he has played one card whole; the shares asked on each tick of its recovery. */
function recoveryShares(bed: Bed, e: Enemy, card: typeof rally): number[] {
  e.slowMult = 0;
  const limit = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
  for (let i = 0; i < limit && !attacking(e); i++) bed.step();
  expect(attacking(e)).toBe(true);
  // The tick he began is the first of the tell; the recovery follows the tell and the strike.
  const began = bed.state.clock.tick;
  const recovery = began + bed.ctx.ticks(first(card, 'Tell', 's')) + bed.ctx.ticks(first(card, 'Strike', 's'));
  const over = recovery + bed.ctx.ticks(first(card, 'Recovery', 's'));
  const shares: number[] = [];
  while (bed.state.clock.tick < over - 1) {
    bed.step();
    expect(attacking(e)).toBe(true);
    if (bed.state.clock.tick >= recovery) shares.push(enemies.pushShare!(bed.state, bed.ctx, e));
  }
  bed.step();
  expect(attacking(e)).toBe(false);
  expect(shares.length).toBe(bed.ctx.ticks(first(card, 'Recovery', 's')));
  return shares;
}

describe('the push share of a named elite in a recovery: the lower of the table and the card, once', () => {
  it('the data: the Rally\'s Recovery names a share under the table\'s, the Cleave\'s names the table\'s own', () => {
    expect(cardShare(rally)).toBeLessThan(table);
    expect(cardShare(cleave)).toBe(table);
    // The Rally's is the share of a body that moves: the guard is up, he is pushed as he is when he walks.
    expect(cardShare(rally)).toBe(proseNumber('named_elite_push_share_moving'));
  });

  it('in the Rally\'s recovery he takes the card\'s share, not the table\'s and not the two multiplied', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    // Out of the reach of his damaging card, a walking regular inside the Rally's radius: he plays the Rally.
    const e = bed.put(named.body, 'namedElite', { x: rider.x + first(cleave, 'When', 'L') + first(rally, 'When', 'L'), y: rider.y });
    const w = bed.put(walker.body, 'regular', { x: e.pos.x + first(rally, 'When', 'L') / 2, y: e.pos.y });
    w.slowMult = 0;
    const shares = recoveryShares(bed, e, rally);
    // The Rally makes no hazard: that he played it and no other card.
    expect(hazardsOf(bed, e).length).toBe(0);
    const want = Math.min(table, cardShare(rally));
    expect([...new Set(shares)]).toEqual([want]);
    expect(want).not.toBe(table);
    expect(want).not.toBe(table * cardShare(rally));
  });

  it('in the Cleave\'s recovery he takes the table\'s share, which the card names too', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    // Beside the rider and no walking regular by: he plays his damaging card.
    const e = bed.put(named.body, 'namedElite', { x: rider.x + e0Radius(bed) / 2, y: rider.y });
    const shares = recoveryShares(bed, e, cleave);
    const want = Math.min(table, cardShare(cleave));
    expect([...new Set(shares)]).toEqual([want]);
    expect(want).toBe(table);
  });

  it('a push asked of him in the Rally\'s recovery is the request times the card\'s share, capped', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const e = bed.put(named.body, 'namedElite', { x: rider.x + first(cleave, 'When', 'L') + first(rally, 'When', 'L'), y: rider.y });
    const w = bed.put(walker.body, 'regular', { x: e.pos.x + first(rally, 'When', 'L') / 2, y: e.pos.y });
    w.slowMult = 0;
    e.slowMult = 0;
    while (!attacking(e)) bed.step();
    bed.step(bed.ctx.ticks(first(rally, 'Tell', 's')) + bed.ctx.ticks(first(rally, 'Strike', 's')));
    expect(attacking(e)).toBe(true);
    const cap = settingNumber('control_push_cap_L');
    const distance = cap / 2;
    enemies.push!(bed.state, bed.ctx, rider, first(cleave, 'When', 'L') + first(rally, 'When', 'L') + e.radius, distance);
    const push = sharedStatus(e).push!;
    expect(Math.sqrt(push.x * push.x + push.y * push.y)).toBeCloseTo(Math.min(distance * cardShare(rally), cap));
  });
});

/** The radius of the named elite's body. */
function e0Radius(bed: Bed): number {
  const e = bed.put(named.body, 'namedElite', { x: bed.state.view.x + bed.state.view.w, y: bed.state.view.y + bed.state.view.h });
  const r = e.radius;
  enemies.remove(bed.state, bed.ctx, e.id, 'silent');
  return r;
}
