// The rider's item says his fall and the safety after a rise by the three fields a body says its act by
// (the lead's ruling of Dec 3, 2026, 12:37 PM MT; kit/REQUESTS.md R75; the manager's BUILD-31, 2 (e) and
// 3 (c)): `state` 'risen' with `until` the rules' rider.reviveSafetyUntil while it runs and `stateSince` the
// tick of the rise; `state` 'down' with `stateSince` the tick the run ended by death. Proved on a ride of
// the real rules that dies, rises by its bought Revive and dies again, and by hand on the demo state.
// Every expected tick is read from the rules' state or from the events; none is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, SimEvent, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart, viewOf } from '../../../src/sim/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, RIDER_STATE, STATUS_FROZEN, isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

const riderOf = (model: SceneModel, state: State, alpha = 0): DrawItem => copy(model.list(state, alpha)).find(isKnight)!;
/** How many rings of his safety a picture lists (R85: one while he is `risen`, none at any other time). */
const ringsIn = (model: SceneModel, state: State): number => model.list(state, 0).filter((it) => it.kind === 'rider' && !isKnight(it)).length;
const three = (it: DrawItem): [string | undefined, number | undefined, number | undefined] => [it.state, it.stateSince, it.until];
const NONE: ReturnType<typeof three> = [undefined, undefined, undefined];

/** The answer to whatever stands open: Rise again at the prompt, the first choice of every other; else he stands. */
function answer(state: State): InputBody[] {
  const overlay = state.run.overlay;
  if (overlay === null) return [];
  if (state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
  if (overlay.kind === 'chest') {
    if (overlay.stage === 'reveal') return [{ type: 'skip' }];
    if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }];
    return [{ type: 'prompt', prompt: 'chestCollect' }];
  }
  if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
  if (overlay.cards.length === 0) return [{ type: 'skip' }];
  return [{ type: 'pick', position: 0 }];
}

/** A whole ride of the rules in one test: the machine's time for it, on a busy machine too (no number of the game). */
const LONG_TEST_MS = 240_000;

describe('the rider\'s fall and the safety after a rise, on his item', () => {
  it('on a ride of the real rules with the Revive bought: nothing while he lives, `risen` to the rules\' tick through each safety, `down` from the death that ends the run', () => {
    const start = firstRideStart();
    const sim = createSim({ ...start, purchases: { ...start.purchases, revive: true }, view: viewOf(aspectOf(PHASE_1_WINDOWS[0])) }, 1, 'computer', buildModules());
    const model = new SceneModel();
    const safety = ticksOf(settingNumber('revive_safety_s'));
    // The most steps the test's ride takes: twice a level's length (a step under a prompt is no tick).
    const MOST = ticksOf(settingNumber('level_length_s')) * 2;
    let rises = 0;
    /** The world ticks at which a picture said `risen`, in the order they came. */
    const safeAt: number[] = [];
    let lastUntil = 0;
    let riseStep = -1;
    let firstSafeStep = -1;
    let roseAt = -1;
    let steps = 0;
    while (sim.state.run.end === null && steps < MOST) {
      const report = sim.step(answer(sim.state));
      steps++;
      model.tick(sim.state, report.events);
      const rose = report.events.find((e) => e.type === 'revived');
      // Each rise is read on its own: the checks after the ride are of the last one.
      if (rose) { rises++; roseAt = rose.tick; riseStep = steps; firstSafeStep = -1; safeAt.length = 0; }
      const it = riderOf(model, sim.state);
      const until = sim.state.rider.reviveSafetyUntil;
      if (sim.state.run.end !== null) break;
      if (until !== 0) {
        safeAt.push(sim.state.clock.tick);
        if (firstSafeStep < 0) firstSafeStep = steps;
        lastUntil = until;
        expect(three(it)).toEqual([RIDER_STATE.risen, roseAt, until]);
        expect(ringsIn(model, sim.state)).toBe(1);
        expect(until).toBeGreaterThan(sim.state.clock.tick);
        // The rules write it at the rise as the plan's safety from that tick.
        if (rose) expect(until).toBe(rose.tick + safety);
      } else {
        expect(three(it)).toEqual(NONE);
        expect(ringsIn(model, sim.state)).toBe(0);
      }
    }
    expect(rises).toBe(settingNumber('revive_charges'));
    // Said from the tick of the rise to the last tick before the rules' end, with no tick missed.
    // Said from the picture of the step the rise came in to the last tick before the rules' end, no tick missed.
    expect(firstSafeStep).toBe(riseStep);
    expect(safeAt[safeAt.length - 1]).toBe(lastUntil - 1);
    expect(new Set(safeAt).size).toBe(safeAt[safeAt.length - 1]! - safeAt[0]! + 1);
    expect(safeAt.length).toBeGreaterThan(safety / 2);
    const end = sim.state.run.end!;
    expect(end.route).toBe('death');
    for (const alpha of [0, 0.5, 1]) {
      const it = riderOf(model, sim.state, alpha);
      expect(three(it)).toEqual([RIDER_STATE.down, end.tick, undefined]);
      expect(it.flags & FLAG.down).toBe(FLAG.down);
      expect(ringsIn(model, sim.state)).toBe(0);
    }
    // A scene that saw no tick of the ride says the same fall from the state alone.
    expect(three(riderOf(new SceneModel(), sim.state))).toEqual([RIDER_STATE.down, end.tick, undefined]);
  }, LONG_TEST_MS);

  it('by hand: none of the three with no safety and no end (RED CONTROL); the rise\'s tick only where the scene saw the rise; the end that is no death says nothing; no other item takes the words', () => {
    const { state } = demoScene(aspectOf(PHASE_1_WINDOWS[0]));
    const model = new SceneModel();
    model.tick(state, []);
    expect(state.rider.reviveSafetyUntil).toBe(0);
    expect(state.run.end).toBeNull();
    expect(three(riderOf(model, state))).toEqual(NONE);
    // The rules' timer with no event seen: the word and the end, no beginning.
    const until = state.clock.tick + ticksOf(settingNumber('revive_safety_s'));
    state.rider.reviveSafetyUntil = until;
    expect(three(riderOf(model, state))).toEqual([RIDER_STATE.risen, undefined, until]);
    // The event, then the rules moving the end (the rewards a rise opened close): the end follows the rules.
    state.clock.tick++;
    const rose: SimEvent = { type: 'revived', tick: state.clock.tick };
    model.tick(state, [rose]);
    expect(three(riderOf(model, state))).toEqual([RIDER_STATE.risen, rose.tick, until]);
    state.rider.reviveSafetyUntil = until + 1;
    expect(three(riderOf(model, state))).toEqual([RIDER_STATE.risen, rose.tick, until + 1]);
    for (const o of copy(model.list(state, 0))) if (o.kind !== 'rider' && o.kind !== 'enemy' && o.kind !== 'swing' && o.kind !== 'shape' && !(o.kind === 'status' && o.look === STATUS_FROZEN)) expect(three(o), o.kind).toEqual(NONE);
    // Taken back by the rules: gone; a reset forgets the rise.
    state.rider.reviveSafetyUntil = 0;
    expect(three(riderOf(model, state))).toEqual(NONE);
    model.reset();
    state.rider.reviveSafetyUntil = until;
    expect(three(riderOf(model, state))).toEqual([RIDER_STATE.risen, undefined, until]);
    // An end of the run: by death it is the fall, over a safety that still stands; by another route nothing.
    const end = { route: 'death' as const, tick: state.clock.tick, bankedGold: 0, runLevel: state.xp.level, kills: state.stats.kills };
    state.run.end = end;
    expect(three(riderOf(model, state))).toEqual([RIDER_STATE.down, end.tick, undefined]);
    // The tick of the end, not the tick of the picture: a clock that went on leaves it.
    state.clock.tick++;
    expect(three(riderOf(model, state))).toEqual([RIDER_STATE.down, end.tick, undefined]);
    state.rider.reviveSafetyUntil = 0;
    state.run.end = { ...end, route: 'clear' };
    expect(three(riderOf(model, state))).toEqual(NONE);
    expect(RIDER_STATE.risen).not.toBe(RIDER_STATE.down);
  });
});
