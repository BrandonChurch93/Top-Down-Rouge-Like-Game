// A RAISED SOLID IS DRAWN (the lead's order of Dec 5, 2026, 3:56 AM MT, on the marks' painter's finding: "A
// RAISED SOLID IS NOT DRAWN ... red first (a live barrier is an item of the list at its place)"). A barrier
// (Contract 3, S1; src/sim/contract/types.ts, Barrier; src/sim/field/barriers.ts) stops the knight as a solid
// does: the Battlement Gargoyle's fallen block, Castellan Vane's pike rows, a Sand Ridge. It stands in
// state.field.barriers and not in state.field.solids, and the scene listed the second alone.
// Each live barrier is an item of the kind `solid`, of the look `barrier`, at its place, among the bodies by
// its ground anchor as every solid that stands is; with no painter of its own it is drawn by the stand-in of
// a solid of its shape (a round one as a Small solid, a long one as a Long).
// No number of the game is typed: every length is the knight's radius.
import { describe, expect, it } from 'vitest';
import { solidsOf } from '../../../src/sim/contract/index';
import type { Barrier, Ctx, State } from '../../../src/sim/contract/index';
import { barriersStep, lowerBarrier } from '../../../src/sim/field/barriers';
import * as data from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { BARRIER, SOLID_CLASSES, riderRadius, solidAnchorY } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem, rowOf } from '../../../src/scenes/level/table';
import { lookFor } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** A test's own limit: a demo state and a list, nothing rides the loop. */
const TEST_MS = 60_000;
const R = riderRadius();

function bed(): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
  const model = new SceneModel();
  model.tick(dev.state, dev.events);
  return { state: dev.state, model };
}

/** What the field's step reads of a tick's context: the data alone (src/sim/field/barriers.ts, barriersStep). */
const ctxOf = (_state: State): Ctx => ({ data: { number: data.settingNumber } }) as unknown as Ctx;

/** A barrier as the field lays one (src/sim/field/barriers.ts, raiseBarrier: the newest first, ids falling from -1). */
function raise(state: State, shape: Barrier['shape']): Barrier {
  const id = -1 - (state.field.barriers?.length ?? 0);
  const b: Barrier = { id, class: 'barrier', shape, until: state.clock.tick + 2, owner: 'boss' };
  state.field.barriers = [b, ...(state.field.barriers ?? [])];
  return b;
}

const solids = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'solid');

describe('a raised solid is drawn (the lead\'s order of Dec 5, 2026, 3:56 AM MT)', () => {
  it('names the class as the contract does, and asks no painter of the floors for it', () => {
    const b: Barrier['class'] = 'barrier';
    expect(BARRIER).toBe(b);
    // The list the floors' painter reads is not widened.
    expect((SOLID_CLASSES as readonly string[]).includes(BARRIER)).toBe(false);
    expect(lookFor('solid', BARRIER, '')).toBeNull();
  }, TEST_MS);

  it('lists a live barrier as a solid of the look barrier at its place: a round one and a long one', () => {
    const { state, model } = bed();
    const before = copy(model.list(state, 0));
    const { x, y } = state.rider.pos;
    const round = raise(state, { kind: 'circle', x: x + R * 4, y, r: R });
    const long = raise(state, { kind: 'capsule', x: x - R * 4, y: y - R, hx: R * 2, hy: R, r: R / 2 });
    // What blocks holds both (the contract's own reader).
    expect(solidsOf(state)).toContain(round);
    expect(solidsOf(state)).toContain(long);
    state.clock.tick++;
    model.tick(state, []);
    const after = copy(model.list(state, 0));
    expect(solids(after).length).toBe(solids(before).length + 2);
    const a = after.find((it) => it.kind === 'solid' && it.id === round.id)!;
    expect(a).toBeDefined();
    expect(a.look).toBe(BARRIER);
    expect(a.x).toBe(x + R * 4);
    expect(a.y).toBe(y);
    expect(a.size).toBe(R);
    expect(a.x2).toBe(0);
    expect(a.y2).toBe(0);
    const b = after.find((it) => it.kind === 'solid' && it.id === long.id)!;
    expect(b).toBeDefined();
    expect(b.look).toBe(BARRIER);
    expect(b.x).toBe(x - R * 4);
    expect(b.y).toBe(y - R);
    expect(b.size).toBe(R / 2);
    expect(b.x2).toBe(R * 2);
    expect(b.y2).toBe(R);
    // RED CONTROL: the list before the raise holds no solid of the look.
    expect(before.some((it) => it.look === BARRIER)).toBe(false);
  }, TEST_MS);

  it('draws it: the stand-in lays parts for a round one as for a Small solid, for a long one as for a Long', () => {
    const { state, model } = bed();
    const { x, y } = state.rider.pos;
    const round = raise(state, { kind: 'circle', x: x + R * 4, y, r: R });
    const long = raise(state, { kind: 'capsule', x: x - R * 4, y: y - R, hx: R * 2, hy: 0, r: R / 2 });
    state.clock.tick++;
    model.tick(state, []);
    const list = copy(model.list(state, 0));
    for (const [barrier, cls] of [[round, 'small'], [long, 'long']] as const) {
      const item = list.find((it) => it.kind === 'solid' && it.id === barrier.id)!;
      const got = recorder();
      // No painter answers: the stand-in is laid, once.
      expect(layItem(item, got.sink)).toBe(false);
      const want = recorder();
      rowOf('solid').parts({ ...item, look: cls }, want.sink);
      expect(got.parts.length).toBeGreaterThan(0);
      expect(got.parts).toEqual(want.parts);
      expect(got.parts.every((p) => p.alpha > 0)).toBe(true);
    }
  }, TEST_MS);

  it('lays it among the bodies by its ground anchor: over a body that stands higher up, under one that stands lower', () => {
    const { state, model } = bed();
    const bodies = state.enemies.filter((e) => !e.gone);
    expect(bodies.length).toBeGreaterThan(1);
    const [high, low] = [bodies[0]!, bodies[1]!];
    // Two bodies one over the other, the barrier's anchor between their feet.
    const { x, y } = state.rider.pos;
    high.prev = { x: x + R * 6, y: y - R * 3 };
    high.pos = { ...high.prev };
    low.prev = { x: x + R * 6, y: y + R * 3 };
    low.pos = { ...low.prev };
    const shape: Barrier['shape'] = { kind: 'circle', x: x + R * 6, y, r: R };
    const barrier = raise(state, shape);
    expect(solidAnchorY(shape)).toBeGreaterThan(high.pos.y);
    expect(solidAnchorY(shape)).toBeLessThan(low.pos.y);
    state.clock.tick++;
    model.tick(state, []);
    const list = copy(model.list(state, 0));
    const at = list.findIndex((it) => it.kind === 'solid' && it.id === barrier.id);
    const atHigh = list.findIndex((it) => it.kind === 'enemy' && it.id === high.id);
    const atLow = list.findIndex((it) => it.kind === 'enemy' && it.id === low.id);
    expect(at).toBeGreaterThanOrEqual(0);
    expect(atHigh).toBeGreaterThanOrEqual(0);
    expect(atLow).toBeGreaterThanOrEqual(0);
    expect(at).toBeGreaterThan(atHigh);
    expect(at).toBeLessThan(atLow);
  }, TEST_MS);

  it('lists it no more on the step it leaves the rules: lowered by its owner, or at its `until` by the field\'s own step', () => {
    const { state, model } = bed();
    const { x, y } = state.rider.pos;
    const lowered = raise(state, { kind: 'circle', x: x + R * 4, y, r: R });
    const timed = raise(state, { kind: 'circle', x: x - R * 4, y, r: R });
    const shown = (id: number): boolean => model.list(state, 0).some((it) => it.kind === 'solid' && it.id === id);
    state.clock.tick++;
    model.tick(state, []);
    expect(shown(lowered.id)).toBe(true);
    expect(shown(timed.id)).toBe(true);
    // Its owner takes it off before its time (src/sim/field/barriers.ts, lowerBarrier: Vane's pikes withdraw).
    expect(lowerBarrier(state, lowered.id)).toBe(true);
    expect(solidsOf(state)).not.toContain(lowered);
    state.clock.tick++;
    model.tick(state, []);
    expect(shown(lowered.id)).toBe(false);
    expect(shown(timed.id)).toBe(true);
    // The field's own step takes the other off in the first tick at or past its `until` (barriersStep).
    while (state.clock.tick < timed.until) {
      barriersStep(state, ctxOf(state));
      expect(solidsOf(state)).toContain(timed);
      state.clock.tick++;
      model.tick(state, []);
      expect(shown(timed.id)).toBe(state.clock.tick < timed.until || solidsOf(state).includes(timed));
    }
    barriersStep(state, ctxOf(state));
    expect(solidsOf(state)).not.toContain(timed);
    // The picture of the same step holds it no more: no wall is drawn where a rider may pass.
    expect(shown(timed.id)).toBe(false);
    expect(model.list(state, 0).some((it) => it.look === BARRIER)).toBe(false);
    // And none where the state holds no list of barriers.
    delete state.field.barriers;
    expect(model.list(state, 0).some((it) => it.look === BARRIER)).toBe(false);
  }, TEST_MS);

  it('lists no barrier that lies off the picture', () => {
    const { state, model } = bed();
    const { x, y } = state.rider.pos;
    const far = raise(state, { kind: 'circle', x: x + state.view.w * 4, y, r: R });
    const near = raise(state, { kind: 'circle', x: x + R * 4, y, r: R });
    state.clock.tick++;
    model.tick(state, []);
    const list = model.list(state, 0);
    expect(list.some((it) => it.kind === 'solid' && it.id === near.id)).toBe(true);
    expect(list.some((it) => it.kind === 'solid' && it.id === far.id)).toBe(false);
  }, TEST_MS);
});
