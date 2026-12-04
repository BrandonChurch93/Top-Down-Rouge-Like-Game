// Reduce motion, the painter against the scene itself (R18 of kit/REQUESTS.md, SCENE 16): the rider's item is
// the one the scene's model lists with the setting on, not one made up here, and the painter lays it.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import type { State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { SAFETY_RING, poseAt, riderPainter, riderPlan } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from '../../scenes/level/run';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests ride the scene's own model on a made state.
const LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: LIMIT_MS });

// THE FLIP'S LENGTH IN THIS FILE IS THE FILE'S OWN HAND'S, ABOVE NO TIME, NOT THE DATA'S (BUILD-38, the manager on
// Brandon's words of Dec 3, 2026: the data's `facing_flip_s` goes to 0 by a row of pipeline/OVERRIDES.tsv and he is
// mirrored whole; the flip's code is kept and runs for a value above 0; the lead's ruling of 11:20 PM MT, point 4:
// `green with the row AND with a flip above 0 given by the test's own hand, so no later move of the value reddens
// them`). The scene's model and the rider's painter both read the name through src/data/index, so both get the
// hand's value here and the squash is held from the scene's item to the laid picture. The hand's value: the plan's
// own (game-plan/BALANCE-feel.md l.520), kept in the data's record where a row moved it; else the data's as it
// stands; and were that no time, six ticks. The turn at the data's own value is held in turn-whole.test.ts.
const { FLIP } = vi.hoisted(() => ({ FLIP: 'facing_flip_s' }));
vi.mock('../../../src/data/index', async (theirs) => {
  const real = await theirs<typeof import('../../../src/data/index')>();
  const record = (await import('../../../src/data/provenance/settings.json')).default as unknown as Record<string, { overridden?: { plan_value: string } } | undefined>;
  const moved = record[FLIP]?.overridden;
  const plan = moved ? Number(moved.plan_value) : real.settingNumber('facing_flip_s');
  const hand = plan > 0 ? plan : 6 / real.settingNumber('sim_step_hz');
  return { ...real, settingNumber: (name: string) => (name === FLIP ? hand : real.settingNumber(name as never)) };
});

const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });

function begin(): { model: SceneModel; state: State } {
  return { model: new SceneModel(), state: demoScene(aspectOf(PHASE_1_WINDOWS[0])).state };
}
/** One more tick of the rules, and the rider's item as the scene lists it. */
function step(model: SceneModel, state: State): WorldItem {
  state.clock.tick++;
  model.tick(state, []);
  return copy(model.list(state, 0)).find((it) => it.kind === 'rider' && it.form !== SAFETY_RING)! as unknown as WorldItem;
}
/** The widths the painter lays for the item at a tick: one a picture. */
function widths(item: WorldItem, now: number): number[] {
  const got: number[] = [];
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (_f, _x, _y, sx) => { got.push(sx); } };
  riderPainter(every)(item, sink);
  return got;
}
const turn = (state: State): void => { state.rider.facing = state.rider.facing === 1 ? -1 : 1; };

describe('Reduce motion: the rider\'s painter on the scene\'s own item', () => {
  const flip = riderPlan().flipTicks;

  it('flips at once: from the tick he turns the scene\'s rider is laid at the new facing\'s full width, on every tick of what would be the squash', () => {
    const { model, state } = begin();
    model.setReduceMotion(true);
    step(model, state);
    for (let n = 0; n < 2; n += 1) {
      turn(state);
      for (let k = 0; k <= flip; k += 1) {
        const item = step(model, state);
        expect(item.since).toBeUndefined();
        expect(item.facing).toBe(state.rider.facing);
        expect(poseAt(item, state.clock.tick).width).toBe(state.rider.facing);
        // every layer but the shadow is as wide as its frame, on the side he faces
        const laid = widths(item, state.clock.tick);
        expect(laid.length).toBeGreaterThan(1);
        for (const w of laid.slice(1)) expect(w).toBe(state.rider.facing);
      }
    }
  });

  it('and with the setting off the same turn of the same scene is the squash: narrower than whole on its first tick, whole again after the flip\'s length (the file\'s own hand\'s, above no time)', () => {
    const { model, state } = begin();
    model.setReduceMotion(false);
    step(model, state);
    turn(state);
    const first = step(model, state);
    expect(first.since).toBe(state.clock.tick);
    expect(Math.abs(poseAt(first, state.clock.tick).width)).toBeLessThan(1);
    let item = first;
    for (let k = 0; k < Math.ceil(flip); k += 1) item = step(model, state);
    expect(poseAt(item, state.clock.tick).width).toBe(state.rider.facing);
  });
});
