// The scene on a run of the real rules: the loop and the modules of the registry (src/sim/index.ts), steered
// in a circle. Whatever the modules put in the state and send as events, the model lists it and the table
// has a row and a look for it: a word the scene does not know would throw here by name.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, buildModules, createSim, firstRideStart, viewOf } from '../../../src/sim/index';
import type { SimEvent } from '../../../src/sim/index';
import { isKnight } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { rowOf } from '../../../src/scenes/level/table';
import { PHASE_1_WINDOWS, aspectOf, copy, recorder } from './run';

/** A run of the real rules: one second of the rules a quarter turn of the steering, for `seconds`. */
function ride(window: string, seconds: number, each: (state: ReturnType<typeof createSim>['state'], events: SimEvent[]) => void): void {
  const sim = createSim({ ...firstRideStart(), view: viewOf(aspectOf(window)) }, 1, 'computer', buildModules());
  const hz = settingNumber('sim_step_hz');
  for (let i = 0; i < seconds * hz; i++) {
    const turn = (i / hz) * (Math.PI / 2);
    const report = sim.step([{ type: 'steer', x: Math.round(Math.cos(turn) * STEER_GRID), y: Math.round(Math.sin(turn) * STEER_GRID) }]);
    each(sim.state, report.events);
  }
}

/**
 * A ride of the real rules in one test: the machine's time for it, under a loaded whole run too (the lead's
 * rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own). No number of the game.
 */
const LONG_TEST_MS = 240_000;

describe('the scene on a run of the real rules', () => {
  // The length of the test's run: the scene's longest mark lived many times over (a length of the test, no number of the game).
  const seconds = Math.ceil(LIFE_S.number * 16);

  it('lists and draws every tick of a steered run in each window of Phase 1, with no kind unknown', () => {
    for (const name of PHASE_1_WINDOWS) {
      const model = new SceneModel();
      let ticks = 0;
      let moved = false;
      ride(name, seconds, (state, events) => {
        model.tick(state, events);
        ticks++;
        if (state.rider.pos.x !== state.rider.prev.x || state.rider.pos.y !== state.rider.prev.y) moved = true;
        if (ticks % 7 !== 0) return;
        const rec = recorder();
        const list = model.list(state, 0.5);
        expect(list[0]!.kind).toBe('ground');
        expect(list.filter(isKnight).length).toBe(1);
        for (const it of list) rowOf(it.kind).parts(it, rec.sink);
        expect(rec.parts.length).toBeGreaterThan(list.length - 1);
        for (const p of rec.parts) expect(Number.isFinite(p.x + p.y + p.sx + p.sy + p.rot + p.alpha)).toBe(true);
      });
      expect(ticks).toBe(seconds * settingNumber('sim_step_hz'));
      expect(moved).toBe(true);
    }
  }, LONG_TEST_MS);

  it('gives the same lists for the same run played twice, one of them drawn between its ticks', () => {
    const lists: string[][] = [[], []];
    for (const [which, busy] of [[0, false], [1, true]] as const) {
      const model = new SceneModel();
      let n = 0;
      ride('wide', seconds, (state, events) => {
        model.tick(state, events);
        n++;
        if (busy) for (let k = 0; k < n % 3; k++) model.list(state, k / 3);
        if (n % 5 === 0) lists[which]!.push(JSON.stringify(copy(model.list(state, 0.5))));
      });
    }
    expect(lists[0]!.length).toBeGreaterThan(0);
    expect(lists[1]).toEqual(lists[0]);
  }, LONG_TEST_MS);
});
