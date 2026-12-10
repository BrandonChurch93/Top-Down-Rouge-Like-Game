// CONTRACT 3, H13 (src/sim/contract/modules.ts, EnemyHit.weapon: "a hit no weapon of the rider dealt (the
// Sapper's blast, the Dead Fuse) says `source: 'enemy'` and is credited to no weapon; the event enemyHit
// then carries `source: 'enemy'` too"; ENEMIES-behaviours.md l.283, l.305): whoever lands the hit copies
// the request's `source` to the event, as it copies `smite` and `shockSpent`; absent when the request has
// none. One clause, one test: an ordinary body; a part (contract 3A3), whose event is its own line.
// Every number here is the data's, the state's or one the test itself hands in and reads back.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { DataId, Enemy, EnemyHit, SimEvent, Vec } from '../../../src/sim/contract/index';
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

// R113 (src/sim/contract/events.ts, enemyHit.from; the lead's order of Dec 4, 2026, 2:39 PM MT): "It is the
// request's own word (EnemyHit.from, modules.ts), copied by whoever lands the hit into a place of the event's
// own (never the request's object) ... Absent when the hit has no place of its own to come from, and on
// every hit whose source is not an enemy, whatever its request holds".
describe("the event enemyHit carries the place a foe's blow came from (R113)", () => {
  /** A place beside the body that is neither its own nor the rider's. */
  const beside = (e: Enemy): Vec => ({ x: e.pos.x + e.radius, y: e.pos.y - e.radius });

  it("a body: the request's `from` on a foe's hit, a place of the event's own; none on a foe's hit with no place, none on the knight's whatever its request holds", () => {
    const bed = makeBed();
    const e = stand(bed);
    bed.ctx.takeEvents();
    const small = e.maxHp / 8;
    const place = beside(e);
    enemies.damage(bed.state, bed.ctx, hitOn(e, small, { source: 'enemy', weapon: null, from: place }));
    enemies.damage(bed.state, bed.ctx, hitOn(e, small, { source: 'enemy', weapon: null }));
    enemies.damage(bed.state, bed.ctx, hitOn(e, small, { from: place }));
    const told = hitsOf(bed.ctx.takeEvents(), e.id);
    expect(told.map((h) => h.from)).toEqual([place, undefined, undefined]);
    expect(told.map((h) => 'from' in h)).toEqual([true, false, false]);
    expect(told[0]!.from).not.toBe(place);
  }, LIMIT_MS);

  it("a part: the same, on the part's own line", () => {
    const bed = makeBed();
    const holder = stand(bed);
    const part = enemies.spawn(bed.state, bed.ctx, {
      body: holder.body, form: 'part', pos: { x: holder.pos.x, y: holder.pos.y + holder.radius * 4 }, hpMult: 1, hp: null, slot: -1, parent: holder.id,
    });
    bed.ctx.takeEvents();
    const small = holder.maxHp / 8;
    const place = beside(part);
    enemies.damage(bed.state, bed.ctx, hitOn(part, small, { source: 'enemy', weapon: null, from: place }));
    enemies.damage(bed.state, bed.ctx, hitOn(part, small, { source: 'enemy', weapon: null }));
    enemies.damage(bed.state, bed.ctx, hitOn(part, small, { from: place }));
    const told = hitsOf(bed.ctx.takeEvents(), part.id);
    expect(told.map((h) => h.from)).toEqual([place, undefined, undefined]);
    expect(told.map((h) => 'from' in h)).toEqual([true, false, false]);
    expect(told[0]!.from).not.toBe(place);
  }, LIMIT_MS);
});
