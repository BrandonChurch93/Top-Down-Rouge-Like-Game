// The field's damage numbers are cut once the ride has ended, Defeat and Victory alike (the lead's ruling of
// Dec 6, 2026, 7:25 AM MT: on the still of Defeat inside a ring a gold figure of the lethal frame stood under
// the dim, left of the panel; "the field's damage numbers are cut once the ride has ended (Defeat and Victory
// alike), as they are under an overlay ... Red test first (a ride that dies with a number in the air: none is
// drawn on the first frame on which the results stand), then the cure").
// What the red showed (this file on the model before the cure): the rules take no step after the one that
// ends the ride, so the scene is ticked no more and a number in the air at that step neither ages nor goes:
// on the stored ride of land 1 that dies after its Revive two figures of the knight's own hits stood at the
// lethal step, and stood on under Defeat for as long as the screen did.
// What is held:
// 1. ON THE REAL RIDE that dies with a number in the air: numbers are listed at the step before the lethal
//    one (so the cut is needed), and none is listed at the lethal step, at any picture of the death moment
//    (counted as the app counts it, src/app/core.ts: the moment's ticks less the lethal step), nor on the
//    first picture on which the app's own reading of the screen (src/ui/flow.ts, runScreen) is Defeat.
// 2. ON THE SCENE'S DEMO STATE, an end laid by its route alone, for every route the contract names (Victory
//    is `clear`): the numbers of the step before are gone on the first picture, in a state the scene was not
//    ticked with and in one it was; every other mark of the scene stands as it stood.
// NOT HERE, and why: the death moment is the app's own count (RunUi.deathMomentLeft) and the state carries
// no word of it, so the scene cannot tell the moment from the results: the cut begins at the lethal step.
// The rule reads no view: the bed is laid at no view by name, and the stored ride is made again at the view
// it was recorded at (stored-ride.ts). No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { EndRoute, RunEnd, SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import { PHASE_1_WINDOWS, aspectOf, copy, windowPx } from './run';
import { storedRide } from './stored-ride';

/** The limit of a test of this file that rides no loop, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The limit of the test that rides the real loop. */
const RIDE_MS = 240_000;
/** The stored ride that dies with a number in the air: land 1's first level, a Revive taken, then the death. */
const RIDE = 'replays/la1-1-death-revive.json';
const WINDOW_OF: Record<string, string> = { computer: 'wide', ipad: 'ipad', phone: 'phoneUpright' };

/** Every way a ride ends, by the contract's own word (a route added to it fails this file's types until it is named here). */
const ROUTES: Record<EndRoute, string> = {
  clear: 'Victory',
  death: 'Defeat',
  endRun: 'End Run',
  restart: 'Restart',
  leave: 'Leave',
};

/** The marks of the scene's own, each with the ticks it lives. */
const LIFE: Record<string, number> = {
  trace: ticksOf(LIFE_S.trace), spark: ticksOf(LIFE_S.spark), burst: ticksOf(LIFE_S.burst), ring: ticksOf(LIFE_S.ring), number: ticksOf(LIFE_S.number),
};
const KINDS = Object.keys(LIFE);
const OTHERS = KINDS.filter((k) => k !== 'number');

const numbersOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'number');
const kindsOf = (list: readonly DrawItem[]): string[] => [...new Set(list.filter((it) => KINDS.includes(it.kind)).map((it) => it.kind))].sort();

/** A hit on one body, the death of another, a heal: every kind of mark the scene makes, at this tick. */
function events(state: State): SimEvent[] {
  const [hitBody, deadBody] = state.enemies.filter((e) => !e.gone && e.hp > 0);
  const weapon = state.meta.start.loadout.starter;
  return [
    { type: 'enemyHit', tick: state.clock.tick, id: hitBody!.id, weapon, amount: hitBody!.maxHp, crit: true, pos: { ...hitBody!.pos } },
    { type: 'enemyKilled', tick: state.clock.tick, id: deadBody!.id, body: deadBody!.body, form: deadBody!.form, weapon, credit: true, pos: { ...deadBody!.pos } },
    { type: 'riderHealed', tick: state.clock.tick, amount: 1, source: 'a test' },
  ];
}
/** One more tick of the rules with these events, and the list of a picture of it. */
function step(model: SceneModel, state: State, made: boolean): DrawItem[] {
  state.clock.tick++;
  state.run.gateTick++;
  model.tick(state, made ? events(state) : []);
  return copy(model.list(state, 0));
}
/** The end of the ride at this tick, laid by its route alone: the scene reads its route and its tick, no more. */
const endOf = (state: State, route: EndRoute): RunEnd => ({ route, tick: state.clock.tick } as unknown as RunEnd);

describe('the field\'s numbers once the ride has ended', () => {
  it('on the stored ride that dies with a number in the air: none is listed at the lethal step, through the death moment, or on the first picture of Defeat', () => {
    const { file, sim, inputsAt } = storedRide(RIDE);
    const win = windowPx(WINDOW_OF[file.capRow]!);
    const model = new SceneModel();
    model.setScreen(win.width, win.height);
    let before = 0;
    let atEnd = -1;
    // The loop is bound by the ride's own length.
    for (let n = 0; n < file.steps && sim.state.run.end === null; n++) {
      const report = sim.step(inputsAt(sim.state.run.gateTick));
      model.tick(sim.state, report.events);
      const numbers = numbersOf(model.list(sim.state, 0)).length;
      if (sim.state.run.end === null) before = numbers;
      else atEnd = numbers;
    }
    const state = sim.state;
    // The bed: the ride died, with numbers in the air at the step before (RED CONTROL: there the cut is needed).
    expect(state.run.end?.route).toBe('death');
    expect(before, 'numbers listed at the step before the lethal one').toBeGreaterThan(0);
    // THE RULE, at the lethal step.
    expect(atEnd, 'numbers listed at the lethal step').toBe(0);
    // The death moment as the app counts it (src/app/core.ts: the moment's ticks less the lethal step, one a call
    // of its loop); the rules take no step in it, so the scene is ticked no more and is only asked for pictures.
    const ui = freshRunUi();
    ui.deathMomentLeft = Math.max(0, ticksOf(settingNumber('death_moment_s')) - 1);
    const moment = ui.deathMomentLeft;
    let pictures = 0;
    // Bound: the moment's own count.
    for (let n = 0; n <= moment && runScreen(state, ui).id !== 'defeat'; n++) {
      expect(numbersOf(model.list(state, 0)).length, `numbers listed at picture ${n} of the death moment`).toBe(0);
      pictures++;
      if ((ui.deathMomentLeft ?? 0) > 0) ui.deathMomentLeft = ui.deathMomentLeft! - 1;
    }
    expect(pictures).toBe(moment);
    // THE RULE, on the first picture on which the results stand.
    expect(runScreen(state, ui).id).toBe('defeat');
    expect(numbersOf(model.list(state, 0)), 'numbers listed on the first picture of Defeat').toEqual([]);
  }, RIDE_MS);

  it('on the demo state: the numbers are gone on the first picture after each way a ride ends, and every other mark stands', () => {
    for (const route of Object.keys(ROUTES) as EndRoute[]) {
      const name = ROUTES[route];
      // (a) The ride ends at a step with no event of its own, over the marks of the step before; the scene is
      // not ticked with the ended state (a picture asked at once), then ticked with it.
      {
        // Not about the view: the bed's body is laid at no view, by name.
        const model = new SceneModel();
        const state = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE).state;
        step(model, state, false);
        const first = step(model, state, true);
        // RED CONTROL: the field shows its numbers, and every other kind of mark.
        expect(numbersOf(first).length, name).toBeGreaterThan(0);
        expect(kindsOf(first)).toEqual([...KINDS].sort());
        state.run.end = endOf(state, route);
        const notTicked = copy(model.list(state, 0));
        expect(numbersOf(notTicked), `${name}, not ticked`).toEqual([]);
        expect(kindsOf(notTicked), `${name}, not ticked`).toEqual([...OTHERS].sort());
        model.tick(state, []);
        const ticked = copy(model.list(state, 0));
        expect(numbersOf(ticked), `${name}, ticked`).toEqual([]);
        expect(kindsOf(ticked), `${name}, ticked`).toEqual([...OTHERS].sort());
      }
      // (b) The ending step's own events (the lethal hit's step, the boss's last): their numbers are not listed either.
      {
        const model = new SceneModel();
        const state = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE).state;
        step(model, state, false);
        state.clock.tick++;
        state.run.gateTick++;
        state.run.end = endOf(state, route);
        model.tick(state, events(state));
        const ending = copy(model.list(state, 0));
        expect(numbersOf(ending), `${name}, the ending step`).toEqual([]);
        expect(kindsOf(ending), `${name}, the ending step`).toEqual([...OTHERS].sort());
      }
    }
  }, TEST_MS);
});
