// The event `enemyHit` names the place a foe's blow came from (R113, kit/REQUESTS.md; the lead's order of
// Dec 4, 2026, 1:09 PM MT: "the event enemyHit names no place of a blast"; the scene's line of 1:09 PM MT:
// "on the event `enemyHit` with `source: 'enemy'`, `from?: Vec`, the place the blow came from (the middle of
// the blast or of the body that dealt it) on the tick of the hit, in L on the state's ground as `pos` is;
// absent when the hit has no place of its own to come from, and on every hit whose source is not an enemy").
// The request has held the word since contract 2 (modules.ts, EnemyHit.from); the event carries it now where
// the hit is a foe's, so the scene turns the spark by it. The contract holds the word and its sentence;
// whoever lands the hit fills it. No number of the game is typed: the places are the fixture's own.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture } from '../../../src/sim/contract/index';
import type { EnemyHit, SimEvent, Vec } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

type Hit = Extract<SimEvent, { type: 'enemyHit' }>;
const GAP = settingNumber('rider_body_radius_L');
const FULL = 1;

describe('enemyHit.from: the place a foe\'s blow came from', () => {
  it('a foe\'s hit carries the place of its request, a place of its own; a hit with no place, and the knight\'s hit, carry none', () => {
    const { state, ctx, modules } = makeFixture({});
    const e = modules.enemies.spawn(state, ctx, { body: 'none', form: 'regular', pos: state.rider.pos, hpMult: FULL, hp: null, slot: -1 });
    const blast: Vec = { x: e.pos.x + GAP, y: e.pos.y - GAP };
    const foes: EnemyHit = { enemyId: e.id, amount: e.hp, weapon: null, crit: false, source: 'enemy', from: blast };
    const placeless: EnemyHit = { enemyId: e.id, amount: e.hp, weapon: null, crit: false, source: 'enemy' };
    const knights: EnemyHit = { enemyId: e.id, amount: e.hp, weapon: state.meta.start.loadout.starter, crit: false, from: { ...state.rider.pos } };
    // What a module that lands a hit does with it: the place goes to the event only on a foe's hit that has one.
    for (const hit of [foes, placeless, knights]) {
      ctx.emit({
        type: 'enemyHit', id: hit.enemyId, weapon: hit.weapon, amount: hit.amount, crit: hit.crit, pos: { ...e.pos },
        ...(hit.source === 'enemy' ? { source: hit.source } : {}),
        ...(hit.source === 'enemy' && hit.from !== undefined ? { from: { ...hit.from } } : {}),
      });
    }
    const events = ctx.takeEvents().filter((x): x is Hit => x.type === 'enemyHit');
    expect(events.map((x) => x.from)).toEqual([blast, undefined, undefined]);
    expect(events.map((x) => 'from' in x)).toEqual([true, false, false]);
    // a place of the event's own: the request's object is not handed on
    expect(events[0]!.from).not.toBe(blast);
    // the blow's way is from that place to the struck body's, which is no place the knight stands at
    expect([e.pos.x - events[0]!.from!.x, e.pos.y - events[0]!.from!.y]).toEqual([-GAP, GAP]);
  });

  it('the request and the event say the place with the same type: a Vec or absent (held by tsc)', () => {
    const same: [EnemyHit['from']] extends [Hit['from']] ? true : false = true;
    const back: [Hit['from']] extends [EnemyHit['from']] ? true : false = true;
    expect([same, back]).toEqual([true, true]);
    // @ts-expect-error a place is a Vec, not an id of a body
    const wrong: Hit = { type: 'enemyHit', tick: 0, id: 0, weapon: null, amount: 0, crit: false, pos: { x: 0, y: 0 }, source: 'enemy', from: 0 };
    expect(wrong.type).toBe('enemyHit');
  });
});
