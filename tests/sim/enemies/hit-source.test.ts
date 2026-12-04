// CONTRACT 3, H13 (src/sim/contract/modules.ts, EnemyHit.weapon: "a hit no weapon of the rider dealt (the
// Sapper's blast, the Dead Fuse) says `source: 'enemy'` and is credited to no weapon; the event enemyHit
// then carries `source: 'enemy'` too"; ENEMIES-behaviours.md l.283, l.305): whoever lands the hit copies
// the request's `source` to the event, as it copies `smite` and `shockSpent`; absent when the request has
// none. One clause, one test: an ordinary body; a part (contract 3A3), whose event is its own line.
// Every number here is the data's, the state's or one the test itself hands in and reads back.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { DataId, Enemy, EnemyHit, SimEvent } from '../../../src/sim/contract/index';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { makeBed } from './driver';
import type { Bed } from './driver';

/** The time limit of each test here, in milliseconds: none rides the loop; each makes one bed of the pack. */
const LIMIT_MS = 60_000;
const WEAPON = 'test.weapon' as DataId;

function hitOn(e: Enemy, amount: number, more: Partial<EnemyHit> = {}): EnemyHit {
  return { enemyId: e.id, amount, crit: false, weapon: WEAPON, ...more };
}

const hitsOf = (events: readonly SimEvent[], id: number): Extract<SimEvent, { type: 'enemyHit' }>[] =>
  events.filter((ev): ev is Extract<SimEvent, { type: 'enemyHit' }> => ev.type === 'enemyHit' && ev.id === id);

/** A body far from the rider's touch, whole. */
function stand(bed: Bed): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: rider.x + settingNumber('despawn_far_margin_L'), y: rider.y });
}

describe("the event enemyHit carries the request's `source` (contract 3, H13)", () => {
  it("a body: `source: 'enemy'` when the request says it, with a weapon's id or a null; absent when it does not", () => {
    const bed = makeBed();
    const e = stand(bed);
    bed.ctx.takeEvents();
    const small = e.maxHp / 8;
    enemies.damage(bed.state, bed.ctx, hitOn(e, small, { source: 'enemy' }));
    enemies.damage(bed.state, bed.ctx, hitOn(e, small, { source: 'enemy', weapon: null }));
    enemies.damage(bed.state, bed.ctx, hitOn(e, small));
    const told = hitsOf(bed.ctx.takeEvents(), e.id);
    expect(told.length).toBe(3);
    expect(told[0]!.source).toBe('enemy');
    expect(told[0]!.weapon).toBe(WEAPON);
    expect(told[1]!.source).toBe('enemy');
    expect(told[1]!.weapon).toBe(null);
    expect('source' in told[2]!).toBe(false);
  }, LIMIT_MS);

  it("a part: `source: 'enemy'` when the request says it; absent when it does not", () => {
    const bed = makeBed();
    const holder = stand(bed);
    const part = enemies.spawn(bed.state, bed.ctx, {
      body: holder.body, form: 'part', pos: { x: holder.pos.x, y: holder.pos.y + holder.radius * 4 }, hpMult: 1, hp: null, slot: -1, parent: holder.id,
    });
    bed.ctx.takeEvents();
    const small = holder.maxHp / 8;
    enemies.damage(bed.state, bed.ctx, hitOn(part, small, { source: 'enemy' }));
    enemies.damage(bed.state, bed.ctx, hitOn(part, small));
    const told = hitsOf(bed.ctx.takeEvents(), part.id);
    expect(told.length).toBe(2);
    expect(told[0]!.source).toBe('enemy');
    expect('source' in told[1]!).toBe(false);
  }, LIMIT_MS);
});
