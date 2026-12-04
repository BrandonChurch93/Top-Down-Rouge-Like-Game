// CONTRACT 3B (Dec 3, 2026): the four flips held back from contract 3 until every reader took the wider
// type, and the field's first free place along a way. The README, "CONTRACT 3B: the four flips, cut".
// The word 'solid' of a hazard's effect has a file of its own (hazard-effect.test.ts).
// No number is typed: each is read from the data, from the state or from the lists.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import {
  CONTRACT_3_EVENTS, EVENT_TYPES, PICKUP_KINDS, addHazard, hashState, makeFixture, shapeBox, stubModules,
} from '../../../src/sim/contract/index';
import type {
  AnyShape, EnemyHit, FieldModule, Fixture, Hazard, Pickup, PickupKind, SimEvent, Vec,
} from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { readLimit } from '../integration/limits';

readLimit();

/** His body's radius, and a length that is clear of it: a box that far from him does not touch him. */
const BODY = settingNumber('rider_body_radius_L');
const GAP = settingNumber('prop_min_gap_L');
/** A share of his health that is no whole of it. */
const SHARE = settingNumber('revive_health');
/** A length of time of the plan: any setting in seconds serves. */
const A_WHILE_S = settingNumber('victory_settle_s');

/** A live box of his body's half width, laid along +x from `from` L before his centre, that hurts. */
function boxOver(f: Fixture, from: number): Hazard {
  const at = f.state.rider.pos;
  const h = addHazard(f.state, {
    ownerId: -1, owner: 'enemies', attack: 'box', class: 'Hit', phase: 'live',
    shape: shapeBox(at.x - from, at.y, at.x - from + BODY, at.y, BODY), liveAt: f.state.clock.tick, endAt: f.state.clock.tick + f.ctx.ticks(A_WHILE_S),
    once: true, own: {},
  });
  h.raw = f.state.rider.maxHp * SHARE;
  f.ctx.takeEvents();
  return h;
}

describe('contract 3B: a hazard may be a box', () => {
  it('Hazard.shape is every shape: tsc holds the line, and a box on a hazard is plain data the hash takes', () => {
    const wide: [AnyShape] extends [Hazard['shape']] ? true : false = true;
    expect(wide).toBe(true);
    const f = makeFixture();
    const before = hashState(f.state);
    const h = boxOver(f, 0);
    expect(h.shape.kind).toBe('box');
    expect(JSON.parse(JSON.stringify(h.shape))).toEqual(h.shape);
    expect(hashState(f.state)).not.toBe(before);
  });

  it('the real rider is hurt by a live box over him and not by the same box a clear way off', () => {
    const told = (from: number): number => {
      const f = makeFixture({ modules: { rider } });
      boxOver(f, from);
      rider.takeHits(f.state, f.ctx);
      return f.ctx.takeEvents().filter((e) => e.type === 'riderHit').length;
    };
    expect(told(0)).toBeGreaterThan(0);
    expect(told(BODY + BODY + BODY + GAP)).toBe(0);
  });
});

describe('contract 3B: a pickup\'s kind is a word of the plan', () => {
  it('Pickup.kind is PickupKind: tsc holds the lines, and every word of the list makes a pickup', () => {
    const typed: [Pickup['kind']] extends [PickupKind] ? true : false = true;
    expect(typed).toBe(true);
    // @ts-expect-error A word that is no kind of the plan does not build on a pickup.
    const wrong: Pickup['kind'] = 'none';
    expect(PICKUP_KINDS as readonly string[]).not.toContain(wrong);
    const { state } = makeFixture();
    const made: Pickup[] = PICKUP_KINDS.map((kind) => ({ id: state.nextId.pickup++, pos: { ...state.rider.pos }, kind, amount: 0 }));
    expect(made.map((p) => p.kind)).toEqual([...PICKUP_KINDS]);
  });
});

describe('contract 3B: a hit no weapon dealt may say so with a null', () => {
  it('the call and the event take a null weapon with source enemy, and a weapon\'s id as before', () => {
    const { state, ctx, modules } = makeFixture({});
    const e = modules.enemies.spawn(state, ctx, { body: 'none', form: 'regular', pos: state.rider.pos, hpMult: SHARE, hp: null, slot: -1 });
    const none: EnemyHit = { enemyId: e.id, amount: e.hp, weapon: null, source: 'enemy', crit: false };
    const dealt: EnemyHit = { enemyId: e.id, amount: e.hp, weapon: state.meta.start.loadout.starter, crit: false };
    // What a module that lands a hit does with it: the event carries the request's weapon and source as given.
    for (const hit of [none, dealt]) {
      ctx.emit({ type: 'enemyHit', id: hit.enemyId, weapon: hit.weapon, amount: hit.amount, crit: hit.crit, pos: { ...e.pos }, ...(hit.source ? { source: hit.source } : {}) });
    }
    const events = ctx.takeEvents().filter((x): x is Extract<SimEvent, { type: 'enemyHit' }> => x.type === 'enemyHit');
    expect(events.map((x) => [x.weapon, x.source])).toEqual([[null, 'enemy'], [dealt.weapon, undefined]]);
    // The request and the event say it with the same type. tsc holds these two lines.
    const same: [EnemyHit['weapon']] extends [Extract<SimEvent, { type: 'enemyHit' }>['weapon']] ? true : false = true;
    expect(same).toBe(true);
  });
});

describe('contract 3B: one list of every event name', () => {
  it('EVENT_TYPES holds every name once, the names contract 3 brought among them', () => {
    expect(new Set(EVENT_TYPES).size).toBe(EVENT_TYPES.length);
    const all: readonly string[] = EVENT_TYPES;
    expect(CONTRACT_3_EVENTS.filter((name) => !all.includes(name))).toEqual([]);
    // Every event is a name of EVENT_TYPES alone. tsc holds this line.
    const named: [Exclude<SimEvent['type'], (typeof EVENT_TYPES)[number]>] extends [never] ? true : false = true;
    expect(named).toBe(true);
  });
});

describe('contract 3B: the field\'s first free place along a way, an optional call', () => {
  it('the stub field has none; a hand that reads it guarded gets no answer', () => {
    const { state, ctx } = makeFixture();
    expect(stubModules().field.freePlaceAlong).toBeUndefined();
    expect(ctx.modules.field.freePlaceAlong?.(state, ctx, state.rider.pos, BODY, 0, 0)).toBeUndefined();
  });

  it('a field that carries it is asked through the registry with the place, the radius and the way', () => {
    const asked: [Vec, number, number, number][] = [];
    const field: FieldModule = {
      ...stubModules().field,
      freePlaceAlong(_state, _ctx, pos, radius, wx, wy): Vec {
        asked.push([{ ...pos }, radius, wx, wy]);
        return { x: pos.x + wx * radius, y: pos.y + wy * radius };
      },
    };
    const { state, ctx } = makeFixture({ modules: { field } });
    const at = state.rider.pos;
    // A unit way along +x, made of the radius itself so that no number is typed.
    const way = BODY / BODY;
    expect(ctx.modules.field.freePlaceAlong?.(state, ctx, at, BODY, way, way - way)).toEqual({ x: at.x + BODY, y: at.y });
    expect(asked).toEqual([[{ ...at }, BODY, way, way - way]]);
  });
});
