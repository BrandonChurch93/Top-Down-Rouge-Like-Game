// Contract 2 (Dec 2, 2026): the solids on the state and their hash rule, the window's one call of the loop,
// the y line, the Smite flag of a hit and the Fire death of a leaving. Additive: nothing here moves a run.
// No expected number is typed: each is read from the data or from the state.
import { describe, expect, it } from 'vitest';
import { atan2, cos, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import {
  CLOCKWISE, EVENT_TYPES, hashState, leftOf, makeFixture, noteDeparture, planPoint, rightOf, sharedStatus, solidCircle,
  solidsOf, stubModules, VIEW_UNITS_PER_L,
} from '../../../src/sim/contract/index';
import type { Enemy, EnemyHit, FieldModule, Fixture, SimEvent, Solid } from '../../../src/sim/contract/index';
import { idle, spied, testSim } from '../loop/doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

const NEAR = 12;
const SMALL = settingNumber('prop_small_radius_L');
const GAP = settingNumber('prop_min_gap_L');

/** A body of the stub enemies, as revision 1's tests make one. */
function body(f: Fixture): Enemy {
  return f.modules.enemies.spawn(f.state, f.ctx, { body: 'none', form: 'regular', pos: f.state.rider.pos, hpMult: settingNumber('revive_health'), hp: null, slot: -1 });
}

describe('contract 2: the solids on the state', () => {
  it('a new state holds no list; solidsOf gives an empty one that cannot be written', () => {
    const { state } = makeFixture({});
    expect(state.field.solids).toBeUndefined();
    expect(solidsOf(state)).toEqual([]);
    expect(Object.isFrozen(solidsOf(state))).toBe(true);
    const list: Solid[] = [{ id: 1, class: 'small', shape: solidCircle(GAP, GAP, SMALL) }];
    state.field.solids = list;
    expect(solidsOf(state)).toBe(list);
  });

  it('the hash, rule 8: no list and an empty list hash as before; a solid in the window is hashed', () => {
    const { state } = makeFixture({});
    const none = hashState(state);
    state.field.solids = [];
    expect(hashState(state)).toBe(none);
    const one: Solid = { id: 1, class: 'small', shape: solidCircle(GAP, GAP, SMALL) };
    state.field.solids = [one];
    const withOne = hashState(state);
    expect(withOne).not.toBe(none);
    state.field.solids = [{ ...one, shape: solidCircle(GAP, 0 - GAP, SMALL) }];
    expect(hashState(state)).not.toBe(withOne);
    // Rule 3 holds for the solids as for every list of things with an id.
    const two: Solid = { id: 2, class: 'medium', shape: solidCircle(0 - GAP, GAP, settingNumber('prop_medium_radius_L')) };
    state.field.solids = [one, two];
    const inOrder = hashState(state);
    state.field.solids = [two, one];
    expect(hashState(state)).toBe(inOrder);
    delete state.field.solids;
    expect(hashState(state)).toBe(none);
  });

  it('the stub field has no window call, and a run of stubs never makes a list', () => {
    expect(stubModules().field.solidsWindow).toBeUndefined();
    const sim = testSim(stubModules());
    idle(sim, sim.data.stepHz);
    expect(sim.state.field.solids).toBeUndefined();
  });

  it('the loop calls the field\'s window when it takes a view, in play and in Pause, and at no other input', () => {
    const log: string[] = [];
    const seen: { w: number; paused: boolean }[] = [];
    const field: FieldModule = {
      ...stubModules().field,
      solidsWindow(state) {
        seen.push({ w: state.view.base.w, paused: state.run.pause !== null });
        state.field.solids = [];
      },
    };
    const sim = testSim(spied({ ...stubModules(), field }, log));
    sim.step();
    expect(log).not.toContain('field.solidsWindow');
    const base = sim.state.view.base;
    const wider = { type: 'view' as const, w: (base.w + GAP) * VIEW_UNITS_PER_L, h: base.h * VIEW_UNITS_PER_L };
    sim.step([wider]);
    expect(log.filter((l) => l === 'field.solidsWindow')).toHaveLength(1);
    // It is called after the base is written: it sees the new window.
    expect(seen).toEqual([{ w: base.w + GAP, paused: false }]);
    sim.step([{ type: 'pause' }]);
    const tick = sim.state.clock.tick;
    sim.step([{ type: 'view', w: base.w * VIEW_UNITS_PER_L, h: base.h * VIEW_UNITS_PER_L }]);
    expect(sim.state.clock.tick).toBe(tick);
    expect(seen).toEqual([{ w: base.w + GAP, paused: false }, { w: base.w, paused: true }]);
    sim.step([{ type: 'options', reduceMotion: true }]);
    sim.step([{ type: 'steer', x: 0, y: 0 }]);
    expect(seen).toHaveLength(2);
  });
});

describe('contract 2: which way y grows', () => {
  const half = settingNumber('courtyard_size_L') / 2;

  it('the plan\'s north (G1 at (0, +half the courtyard)) is up the screen: the smaller y of the state', () => {
    const north = planPoint(0, half);
    expect(north).toEqual({ x: 0, y: 0 - half });
    expect(north.y).toBeLessThan(0);
    expect(planPoint(half, 0)).toEqual({ x: half, y: 0 });
    expect(Object.is(planPoint(half, 0).y, 0)).toBe(true);
    const back = planPoint(north.x, north.y);
    expect(back).toEqual({ x: 0, y: half });
  });

  it('clockwise as the player sees it: north, east, south, west; the angle of the state grows in it', () => {
    const round = [planPoint(0, half), planPoint(half, 0), planPoint(0, 0 - half), planPoint(0 - half, 0)];
    for (let i = 0; i < round.length; i++) {
      const from = round[i]!;
      const to = round[(i + 1) % round.length]!;
      const turned = rightOf(atan2(from.y, from.x));
      expect(cos(turned)).toBeCloseTo(to.x / half, NEAR);
      expect(sin(turned)).toBeCloseTo(to.y / half, NEAR);
      expect(turned - atan2(from.y, from.x)).toBeGreaterThan(0);
    }
    expect(CLOCKWISE).toBeGreaterThan(0);
  });

  it('facing north the knight\'s left is the west of the plan, the left of the screen, and his right the east', () => {
    const north = planPoint(0, half);
    const facing = atan2(north.y, north.x);
    const west = planPoint(0 - half, 0);
    const east = planPoint(half, 0);
    expect(cos(leftOf(facing))).toBeCloseTo(west.x / half, NEAR);
    expect(sin(leftOf(facing))).toBeCloseTo(west.y / half, NEAR);
    expect(cos(rightOf(facing))).toBeCloseTo(east.x / half, NEAR);
    expect(sin(rightOf(facing))).toBeCloseTo(east.y / half, NEAR);
    expect(west.x).toBeLessThan(0);
  });
});

describe('contract 2: the Smite flag of a hit and the Fire death of a leaving', () => {
  it('a hit may say that Smite acted on it, and the event carries it; no new event name', () => {
    const f = makeFixture({});
    const { state, ctx } = f;
    const e = body(f);
    const hit: EnemyHit = { enemyId: e.id, amount: e.hp, weapon: state.meta.start.loadout.starter, crit: false, smite: true };
    ctx.emit({ type: 'enemyHit', id: hit.enemyId, weapon: hit.weapon, amount: hit.amount, crit: hit.crit, pos: { ...e.pos }, smite: hit.smite });
    ctx.emit({ type: 'enemyHit', id: hit.enemyId, weapon: hit.weapon, amount: hit.amount, crit: hit.crit, pos: { ...e.pos } });
    const events = ctx.takeEvents().filter((x): x is Extract<SimEvent, { type: 'enemyHit' }> => x.type === 'enemyHit');
    expect(events.map((x) => x.smite)).toEqual([true, undefined]);
    expect(new Set<string>(EVENT_TYPES).size).toBe(EVENT_TYPES.length);
  });

  it('a body that leaves with no Burn leaves a record with no `burning` key: the record is what it was', () => {
    const f = makeFixture({});
    const { state } = f;
    const e = body(f);
    const record = noteDeparture(state, e, true, null);
    expect('burning' in record).toBe(false);
    sharedStatus(e).burning = false;
    expect('burning' in noteDeparture(state, e, true, null)).toBe(false);
  });

  it('a body that leaves burning says so on its record, whatever killed it or took it off', () => {
    const f = makeFixture({});
    const { state } = f;
    const e = body(f);
    sharedStatus(e).burning = true;
    expect(noteDeparture(state, e, true, state.meta.start.loadout.starter).burning).toBe(true);
    expect(noteDeparture(state, e, false, null).burning).toBe(true);
    expect(state.departed.map((d) => d.burning)).toEqual([true, true]);
  });
});
