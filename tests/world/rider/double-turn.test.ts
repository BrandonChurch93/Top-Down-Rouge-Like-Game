// A turn begun inside an unfinished turn, the painter against the scene itself (R22 of kit/REQUESTS.md, on main
// since T29): the rider's item is the one the scene's model lists, with its own `since` and `sinceBefore`, not one
// made up here, and the painter lays it.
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
/** The widths the painter lays for the item at a time: one a picture, the shadow first. */
function widths(item: WorldItem, now: number): number[] {
  const got: number[] = [];
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (_f, _x, _y, sx) => { got.push(sx); } };
  riderPainter(every)(item, sink);
  return got;
}
const turn = (state: State): void => { state.rider.facing = state.rider.facing === 1 ? -1 : 1; };

describe('a turn inside a turn: the rider\'s painter on the scene\'s own item', () => {
  const flip = riderPlan().flipTicks;

  it('holds the squash on a flip above no time, the file\'s own hand\'s', () => {
    expect(flip).toBeGreaterThan(1);
  });

  it('the scene names the turn before, and the second turn starts where the first stood: no jump of width on any tick, no picture of no width at any quarter of a tick, whole again in the time he was away', () => {
    expect(flip).toBeGreaterThanOrEqual(4);
    for (let back = 1; back < flip; back += 1) {
      const { model, state } = begin();
      model.setReduceMotion(false);
      const start = step(model, state);
      const home = start.facing;
      const seen: number[] = [poseAt(start, state.clock.tick).width];
      const look = (item: WorldItem): void => {
        seen.push(poseAt(item, state.clock.tick).width);
        for (const share of [0, 0.25, 0.5, 0.75]) {
          const laid = widths(item, state.clock.tick + share);
          expect(laid.length).toBeGreaterThan(1);
          for (const w of laid.slice(1)) expect(w).not.toBe(0);
        }
      };
      // he turns away, and `back` ticks on, the flip not done, he turns home again
      turn(state);
      let item = step(model, state);
      const first = state.clock.tick;
      expect(item.since).toBe(first);
      look(item);
      for (let k = 1; k < back; k += 1) { item = step(model, state); look(item); }
      turn(state);
      item = step(model, state);
      expect(item.facing).toBe(home);
      expect(item.since).toBe(first + back);
      expect(item.sinceBefore).toBe(first);
      look(item);
      for (let k = 1; k <= flip; k += 1) { item = step(model, state); look(item); }
      // from one tick to the next the width moves by a step of the flip at most, the tick of the second turn too
      for (let i = 1; i < seen.length; i += 1) expect(Math.abs(seen[i]! - seen[i - 1]!)).toBeLessThanOrEqual(2 / flip + 1e-9);
      // he is whole again, facing home, `back` ticks after the second turn and not before
      expect(poseAt(item, first + 2 * back).width).toBe(home);
      if (back > 1) expect(Math.abs(poseAt(item, first + 2 * back - 1).width)).toBeLessThan(1);
      expect(seen[seen.length - 1]).toBe(home);
    }
  });

  // MEASURED on the scene's own item (Dec 3, 2026, the tree of main 7fcf9876, which gives `sinceBefore` and no
  // `turnFrom`): five turns each 1 to 4 ticks after the last jump on the third, fourth and fifth (at 3 ticks apart
  // by a width of 1.0, where a step of the flip is a third). The scene's builder gives `turnFrom` in SCENE 27
  // (on main since 2b954df4, T31), and from that tree on this test runs. It skipped itself where a scene's item
  // carried none; that guard is gone (Dec 11, 2026, the keeper's LOT PG): where the scene's item carries none
  // this test is red, and not unrun.
  it('takes a third turn inside the second, and every turn of a row, up where he stood, where the scene gives turnFrom: rows of five turns 1 to 5 ticks apart, no jump of width on any tick, no picture of no width at any quarter of a tick', () => {
    const given = (item: WorldItem): number | undefined => item.turnFrom;
    {
      const { model, state } = begin();
      model.setReduceMotion(false);
      step(model, state);
      turn(state);
      expect(given(step(model, state)), 'the scene\'s item names where the turn before stood (turnFrom)').toBeDefined();
    }
    const rows: number[][] = [];
    for (let gap = 1; gap < flip; gap += 1) rows.push([gap, gap, gap, gap]);
    rows.push([1, 3, 2, 4], [4, 1, 1, 5], [2, 5, 1, 3], [3, 3, 1, 1]);
    for (const row of rows) {
      const { model, state } = begin();
      model.setReduceMotion(false);
      let item = step(model, state);
      let last = poseAt(item, state.clock.tick).width;
      const look = (): void => {
        const w = poseAt(item, state.clock.tick).width;
        expect(Math.abs(w - last), `gaps ${row.join(', ')}, tick ${state.clock.tick}`).toBeLessThanOrEqual(2 / flip + 1e-9);
        last = w;
        for (const share of [0, 0.25, 0.5, 0.75]) {
          const laid = widths(item, state.clock.tick + share);
          expect(laid.length).toBeGreaterThan(1);
          for (const l of laid.slice(1)) expect(l).not.toBe(0);
        }
      };
      turn(state);
      item = step(model, state);
      expect(given(item)).toBe(item.since);
      look();
      for (const gap of row) {
        for (let k = 1; k < gap; k += 1) { item = step(model, state); look(); }
        turn(state);
        item = step(model, state);
        expect(given(item)).toBeLessThanOrEqual(item.since!);
        look();
      }
      for (let k = 0; k <= flip; k += 1) { item = step(model, state); look(); }
      expect(last).toBe(state.rider.facing);
    }
  });

  it('under Reduce motion the scene names neither turn, and he is whole at the new facing on every tick', () => {
    const { model, state } = begin();
    model.setReduceMotion(true);
    step(model, state);
    for (let n = 0; n < 3; n += 1) {
      turn(state);
      const item = step(model, state);
      expect(item.since).toBeUndefined();
      expect(item.sinceBefore).toBeUndefined();
      expect(poseAt(item, state.clock.tick).width).toBe(state.rider.facing);
    }
  });
});
