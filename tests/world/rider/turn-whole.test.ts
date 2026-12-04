// BUILD-38 (the manager, Dec 3, 2026, 10:55 PM MT, on Brandon's own words of the knight as built: `I didn't realize
// he was going to look like paper when he turned.`): `A turn narrows the rider by nothing. On the tick his facing
// changes he is laid mirrored, whole, whatever he rides.` The length of the flip is the data's (`facing_flip_s`,
// by one row of pipeline/OVERRIDES.tsv against game-plan/BALANCE-feel.md l.520; the data agent's), and this test
// reads it there: it is red for as long as the data gives the flip any ticks.
// The painter against the scene itself, at full motion: the rider's item is the one the scene's model lists.
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import type { State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { SAFETY_RING, poseAt, riderPainter } from '../../../src/world/rider/index';
import type { FrameBook } from '../../../src/world/rider/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from '../../scenes/level/run';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own, and none stands on
// vitest's. This file's tests ride the scene's own model on a made state.
const LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: LIMIT_MS });

// every frame one L wide: a layer's width is then the share of the whole it is laid at, signed by the side
const every: FrameBook = () => ({ wL: 1, hL: 2, ax: 0.5, ay: 0.9 });

function begin(): { model: SceneModel; state: State } {
  const got = { model: new SceneModel(), state: demoScene(aspectOf(PHASE_1_WINDOWS[0])).state };
  got.model.setReduceMotion(false);
  return got;
}
function step(model: SceneModel, state: State): WorldItem {
  state.clock.tick++;
  model.tick(state, []);
  return copy(model.list(state, 0)).find((it) => it.kind === 'rider' && it.form !== SAFETY_RING)! as unknown as WorldItem;
}
function widths(item: WorldItem, now: number): number[] {
  const got: number[] = [];
  const sink: WorldSink = { now, add: () => { throw new Error('the painted rider lays no stand-in shape'); }, picture: (_f, _x, _y, sx) => { got.push(sx); } };
  riderPainter(every)(item, sink);
  return got;
}
const turn = (state: State): void => { state.rider.facing = state.rider.facing === 1 ? -1 : 1; };
// the ticks between the turns of a row: one turn alone, turns on following ticks, turns some ticks apart
const ROWS = [[], [1], [1, 1, 1, 1], [2, 2, 2], [3, 3, 3, 3], [1, 3, 2, 4], [5, 1, 6], [12, 12]];
const AFTER = 12;

describe('a turn at full motion: the rider is mirrored whole (BUILD-38)', () => {
  it('on the tick his facing changes he is laid mirrored and whole: every layer at its whole width on the side he now faces', () => {
    for (const row of ROWS) {
      const { model, state } = begin();
      step(model, state);
      for (const gap of [0, ...row]) {
        for (let k = 1; k < gap; k += 1) step(model, state);
        turn(state);
        const item = step(model, state);
        expect(item.facing).toBe(state.rider.facing);
        expect(poseAt(item, state.clock.tick).width, `gaps ${row.join(', ')}, tick ${state.clock.tick}`).toBe(state.rider.facing);
        const laid = widths(item, state.clock.tick);
        expect(laid.length).toBeGreaterThan(1);
        for (const w of laid.slice(1)) expect(w).toBe(state.rider.facing);
      }
    }
  });

  it('on no tick of a turn, nor between two ticks, is his width under the whole', () => {
    for (const row of ROWS) {
      const { model, state } = begin();
      let item = step(model, state);
      const look = (): void => {
        for (const share of [0, 0.25, 0.5, 0.75]) {
          const laid = widths(item, state.clock.tick + share);
          expect(laid.length).toBeGreaterThan(1);
          for (const w of laid.slice(1)) expect(Math.abs(w), `gaps ${row.join(', ')}, tick ${state.clock.tick + share}`).toBe(1);
        }
      };
      for (const gap of [0, ...row]) {
        for (let k = 1; k < gap; k += 1) { item = step(model, state); look(); }
        turn(state);
        item = step(model, state);
        look();
      }
      for (let k = 0; k < AFTER; k += 1) { item = step(model, state); look(); }
    }
  });
});
