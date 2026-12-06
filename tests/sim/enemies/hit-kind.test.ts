// THE EVENT enemyHit SAYS A TICK OF A STATUS (T51; src/sim/contract/events.ts, enemyHit, `kind?: 'status'`;
// the lead's yes of Dec 5, 2026, 10:05 PM MT, "The word enemyHit kind status: YES"; game-plan/SOUND.md l.166,
// "a status sound only when the status takes hold; no sound for a tick of damage"): whoever lands the hit
// spreads the contract's one reading of the request's kind into its event (hitKindTold of hits.ts): the key
// says 'status' on a tick of a status and is absent on every blow and on a request that says no kind.
// One clause, one test, the two places this module sends the event from: an ordinary body; a part (contract
// 3A3), whose event is its own line. The body that hurts another with no request (the foe's blast) carries
// none and is not asked here: it reads no request. The sound's reading on the real loop through all three
// senders is the sound's own (tests/sound/ticks.test.ts).
// Every number here is the data's, the state's or one the test itself hands in and reads back.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { hitKindStrays } from '../../../src/sim/contract/index';
import type { DataId, Enemy, EnemyHit, HitKind, SimEvent } from '../../../src/sim/contract/index';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { makeBed } from './driver';
import type { Bed } from './driver';

/** The time limit of each test here, in milliseconds: none rides the loop; each makes one bed of the pack. */
const LIMIT_MS = 60_000;
const WEAPON = 'test.weapon' as DataId;

/** Every word of a hit's kind, by the type itself: tsc refuses this table when a word comes or goes. */
const WORDS: Record<HitKind, true> = { direct: true, area: true, status: true };
const KINDS = Object.keys(WORDS) as HitKind[];

function hitOn(e: Enemy, amount: number, more: Partial<EnemyHit> = {}): EnemyHit {
  return { enemyId: e.id, amount, crit: false, weapon: WEAPON, ...more };
}

type HitEvent = Extract<SimEvent, { type: 'enemyHit' }>;
const hitsOf = (events: readonly SimEvent[], id: number): HitEvent[] => events.filter((ev): ev is HitEvent => ev.type === 'enemyHit' && ev.id === id);

/** A body far from the rider's touch, whole. */
function stand(bed: Bed): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: rider.x + settingNumber('despawn_far_margin_L'), y: rider.y });
}

/** A hit of each word of the kind and one of no kind on the body, each a small share of its health; the events they sent, in that order. */
function told(bed: Bed, e: Enemy, health: number): HitEvent[] {
  bed.ctx.takeEvents();
  const small = health / (KINDS.length + 1) / 2;
  for (const kind of KINDS) enemies.damage(bed.state, bed.ctx, hitOn(e, small, { kind }));
  enemies.damage(bed.state, bed.ctx, hitOn(e, small));
  const events = hitsOf(bed.ctx.takeEvents(), e.id);
  expect(events.length).toBe(KINDS.length + 1);
  for (const ev of events) expect(hitKindStrays(ev)).toBe(false);
  return events;
}

/** What each event must say of the kind: the word 'status' for the request that said it, no key at all for the others. */
const WANT = [...KINDS.map((kind) => (kind === 'status' ? 'status' : undefined)), undefined];
const KEYED = [...KINDS.map((kind) => kind === 'status'), false];

describe("the event enemyHit carries `kind: 'status'` for a tick of a status and no key for a blow (T51, SOUND.md l.166)", () => {
  it('a body: the key on the tick alone; absent on a direct hit, on an area hit and on a request of no kind', () => {
    const bed = makeBed();
    const e = stand(bed);
    const events = told(bed, e, e.maxHp);
    expect(events.map((h) => h.kind)).toEqual(WANT);
    expect(events.map((h) => 'kind' in h)).toEqual(KEYED);
    expect(e.gone).toBe(false);
  }, LIMIT_MS);

  it("a part: the same, on the part's own line", () => {
    const bed = makeBed();
    const holder = stand(bed);
    const part = enemies.spawn(bed.state, bed.ctx, {
      body: holder.body, form: 'part', pos: { x: holder.pos.x, y: holder.pos.y + holder.radius * 4 }, hpMult: 1, hp: null, slot: -1, parent: holder.id,
    });
    const events = told(bed, part, holder.maxHp);
    expect(events.map((h) => h.kind)).toEqual(WANT);
    expect(events.map((h) => 'kind' in h)).toEqual(KEYED);
  }, LIMIT_MS);
});
