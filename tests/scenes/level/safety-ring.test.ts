// The ring of the knight's safety on the floor, one item more (kit/REQUESTS.md R85 and R86; the lead's ruling
// of Dec 4, 2026, 3:45 AM MT: "while the rider's item says state 'risen', a SECOND item of kind 'rider' with
// form 'safetyRing', listed among the floor paint where RING_REVIVE_FLOOR is, with his item's x, y, size,
// size2, facing, flags, state, stateSince and until"). It is there for as long as his own item says `risen`
// and at no other time; the knight's own item is asked by isKnight, never by the kind alone; the scene's
// stand-in lays nothing for it. Every expected value is read from the state, the data or the scene's lists.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, GROUND_SHAPE_LOOKS, RIDER_FORM, RIDER_STATE, RING_REVIVE_FLOOR, isGroundShape, isKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { DRAW_TABLE, casesOf, layItem } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** The machine's time for a test that lists the demo state in every window (no number of the game). */
const RING_TEST_MS = 60_000;
/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;
/** The kinds that lie under the ring, and those that lie over it: the floor paint's own two lists (revive-floor.test.ts). */
const UNDER: readonly ItemKind[] = ['ground', 'arena', 'warning', 'hazard'];
const OVER: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health', 'shot', 'trace', 'spark', 'burst', 'number'];

const ringsOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'rider' && it.form === RIDER_FORM.safetyRing);
const knightsOf = (list: readonly DrawItem[]): DrawItem[] => list.filter(isKnight);
/** The nine things the ring's item carries of his. */
const carried = (it: DrawItem): unknown[] => [it.x, it.y, it.size, it.size2, it.facing, it.flags, it.state, it.stateSince, it.until];

/** The demo state with a ground shape of the knight's about him and the rules' safety running to `until`. */
function safe(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel; until: number; events: SimEvent[] } {
  const dev = demoScene(aspectOf(name));
  const state = dev.state;
  const first = state.shapes![0]!;
  state.shapes!.push({ ...first, id: first.id + 1, slot: first.slot + 1, weapon: GROUND_SHAPE_LOOKS[1]!, shape: { kind: 'circle', x: state.rider.pos.x, y: state.rider.pos.y, r: riderRadius() * 2 } });
  const until = state.clock.tick + ticksOf(settingNumber('revive_safety_s'));
  state.rider.reviveSafetyUntil = until;
  return { state, model: new SceneModel(), until, events: dev.events };
}

describe('the ring of the knight\'s safety, one item more on the floor', () => {
  it('names the two words of a rider\'s form, and isKnight tells the knight\'s own item from the ring', () => {
    expect(RIDER_FORM.own).toBe('');
    expect(RIDER_FORM.safetyRing).not.toBe(RIDER_FORM.own);
    expect(isKnight({ kind: 'rider', form: RIDER_FORM.own })).toBe(true);
    expect(isKnight({ kind: 'rider', form: RIDER_FORM.safetyRing })).toBe(false);
    expect(isKnight({ kind: 'enemy', form: RIDER_FORM.own })).toBe(false);
  });

  it('with no safety there is the knight\'s item alone (RED CONTROL); while he is `risen` there is one ring more, with his nine things, in every window of Phase 1 and at every place between two ticks', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model, until, events } = safe(name);
      // Red control: the same state with no safety lists him alone.
      state.rider.reviveSafetyUntil = 0;
      model.tick(state, events);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        expect([knightsOf(list).length, ringsOf(list).length], name).toEqual([1, 0]);
      }
      state.rider.reviveSafetyUntil = until;
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        expect([knightsOf(list).length, ringsOf(list).length], name).toEqual([1, 1]);
        const knight = knightsOf(list)[0]!;
        const ring = ringsOf(list)[0]!;
        expect(knight.state).toBe(RIDER_STATE.risen);
        expect(knight.until).toBe(until);
        expect(carried(ring)).toEqual(carried(knight));
        expect(ring.id).toBe(knight.id);
        expect(ring.size).toBe(riderRadius());
        expect(ring.size2).toBeGreaterThan(0);
        // Nothing of his moments: the ring is no second knight.
        expect([ring.speed, ring.since, ring.hitAt, ring.value]).toEqual([undefined, undefined, undefined, 0]);
      }
    }
  }, RING_TEST_MS);

  it('carries his flags and his facing as they stand: Reduce Motion, the other facing, the tick of the rise once the scene saw it', () => {
    const { state, model, until, events } = safe(PHASE_1_WINDOWS[0]);
    model.setReduceMotion(true);
    state.rider.facing = state.rider.facing === 1 ? -1 : 1;
    state.clock.tick++;
    const rose: SimEvent = { type: 'revived', tick: state.clock.tick };
    model.tick(state, [...events, rose]);
    const list = copy(model.list(state, 0));
    const knight = knightsOf(list)[0]!;
    const ring = ringsOf(list)[0]!;
    expect(knight.flags & FLAG.reduceMotion).toBe(FLAG.reduceMotion);
    expect(knight.facing).toBe(state.rider.facing);
    expect([knight.state, knight.stateSince, knight.until]).toEqual([RIDER_STATE.risen, rose.tick, until]);
    expect(carried(ring)).toEqual(carried(knight));
  });

  it('is listed among the floor paint: over the ground\'s things and the ground shapes, right over a revive\'s floor paint, under the loose things, every body and the knight', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model, events } = safe(name);
      const rose: SimEvent = { type: 'revived', tick: state.clock.tick };
      model.tick(state, [...events, rose]);
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const ring = ringsOf(list)[0]!;
        const at = list.indexOf(ring);
        expect(at).toBeGreaterThan(-1);
        const grounded = list.filter((it) => it.kind === 'shape' && isGroundShape(it.look));
        expect(grounded.length).toBeGreaterThan(0);
        for (const it of grounded) expect(list.indexOf(it)).toBeLessThan(at);
        for (const kind of UNDER) for (const it of list.filter((i) => i.kind === kind && i.line !== true)) expect(list.indexOf(it), kind).toBeLessThan(at);
        for (const kind of OVER) for (const it of list.filter((i) => i.kind === kind)) expect(list.indexOf(it), kind).toBeGreaterThan(at);
        expect(list.some((it) => it.kind === 'enemy')).toBe(true);
        expect(list.some((it) => it.kind === 'gem')).toBe(true);
        expect(at).toBeLessThan(list.findIndex(isKnight));
        // Where a revive's floor paint is: the item right before the ring.
        const floor = list.filter((it) => it.kind === 'ring' && it.look === RING_REVIVE_FLOOR);
        expect(floor.length).toBe(1);
        expect(list.indexOf(floor[0]!)).toBe(at - 1);
      }
    }
  }, RING_TEST_MS);

  it('goes when the rules take the safety back, and is not there in a fall: a run ended by death lists him alone, over a safety that still stands', () => {
    const { state, model, events } = safe(PHASE_1_WINDOWS[0]);
    model.tick(state, events);
    expect(ringsOf(model.list(state, 0)).length).toBe(1);
    state.run.end = { route: 'death', tick: state.clock.tick, bankedGold: 0, runLevel: state.xp.level, kills: state.stats.kills };
    const fallen = copy(model.list(state, 0));
    expect(knightsOf(fallen)[0]!.state).toBe(RIDER_STATE.down);
    expect([knightsOf(fallen).length, ringsOf(fallen).length]).toEqual([1, 0]);
    state.run.end = null;
    expect(ringsOf(model.list(state, 0)).length).toBe(1);
    state.rider.reviveSafetyUntil = 0;
    const after = copy(model.list(state, 0));
    expect([knightsOf(after).length, ringsOf(after).length]).toEqual([1, 0]);
  });

  it('the stand-in lays nothing for the ring and the knight\'s own stand-in as before; the ring\'s form holds no stand-in id', () => {
    const { state, model, events } = safe(PHASE_1_WINDOWS[0]);
    model.tick(state, events);
    const list = copy(model.list(state, 0));
    const ring = recorder();
    layItem(ringsOf(list)[0]!, ring.sink);
    expect([ring.parts.length, ring.pictures.length]).toEqual([0, 0]);
    const knight = recorder();
    layItem(knightsOf(list)[0]!, knight.sink);
    expect(knight.parts.length).toBeGreaterThan(0);
    // No stand-in is drawn for the ring, so its form holds no stand-in id: the knight's own form is the row's one case.
    expect(casesOf('rider')).toEqual([['', RIDER_FORM.own]]);
    expect(DRAW_TABLE.rider.standIns.length).toBeGreaterThan(0);
  });
});
