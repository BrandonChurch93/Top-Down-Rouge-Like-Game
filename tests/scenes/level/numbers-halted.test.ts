// THE FIELD'S OWN NUMBERS UNDER A SCREEN OF THE APP'S OWN THAT HALTS THE FIELD: THE DOOR (the lead's order of
// Dec 8, 2026, 10:09 AM MT, row O1734's sixth screen: "the numbers of the field are cut at the step the
// lost-controller prompt opens over live play"; "ONE sha over your head, the door on the view, failing test
// first on the scenes own state (a number that stood the step before is gone at the step the door is called;
// nothing comes back when the field goes on; every other mark runs its own length)").
// WHY A DOOR: the lost-controller prompt is the app's own layer (src/ui/flow.ts, RunUi.controllerLost) and
// the state carries no word of it, so numbersCut (model.ts; numbers-cut.test.ts) cannot see it. The door is
// the scene's own, as setSinceEnd is: setFieldHalted(on). Who calls it is the apps builder, with his own
// failing test on the flow; that test is the proof that a number stands under the prompt today.
// What is held, on the scene's demo state:
// 1. A number that stood the step before is gone at the call, in a picture asked at once with no tick (the
//    app takes no step of the rules under its prompt) and at every step after it; every other mark runs
//    its own length, and every item that is no number is the same as on a scene never told.
// 2. Nothing comes back when the field goes on, with no tick between the two calls and with ticks between;
//    a new number then runs whole.
// 3. The numbers of a step's own hits under the door are not listed either; its other marks are.
// 4. The same word told twice changes nothing; told false on a scene never told changes nothing.
// 5. The view's door hands the word to its model, and the word stands through reset(), as the app's other
//    words do (setSinceEnd).
// The rule reads no view: the bed is laid at no view by name. No number of the game is typed.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { deathBurstTicks } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});

/** A test's own limit: a demo state and its lists, nothing rides the loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;

/** The door, as the red test asks it: a scene that has none is told nothing, and the clauses fail by what they hold. */
type Door = { setFieldHalted?: (on: boolean) => void; fieldHalted?: () => boolean };
const halt = (scene: object, on: boolean): void => { (scene as Door).setFieldHalted?.(on); };
const halted = (scene: object): boolean | undefined => (scene as Door).fieldHalted?.();

/** The marks of the scene's own, each with the ticks it lives. */
const LIFE: Record<string, number> = {
  trace: ticksOf(LIFE_S.trace), spark: ticksOf(LIFE_S.spark), burst: deathBurstTicks(), ring: ticksOf(LIFE_S.ring), number: ticksOf(LIFE_S.number),
};
const KINDS = Object.keys(LIFE);
const OTHERS = KINDS.filter((k) => k !== 'number');
const LONGEST = Math.max(...Object.values(LIFE));

const numbersOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'number');
const notNumbers = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind !== 'number');
const kindsOf = (list: readonly DrawItem[]): string[] => [...new Set(list.filter((it) => KINDS.includes(it.kind)).map((it) => it.kind))].sort();
/** The kinds but the number whose life is not spent `n` ticks after the marks were made. */
const othersAlive = (n: number): string[] => OTHERS.filter((k) => n < LIFE[k]!).sort();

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
/** One more step of the game with the world held: the gate's tick goes on, the world's stands. */
function held(model: SceneModel, state: State): DrawItem[] {
  state.run.gateTick++;
  model.tick(state, []);
  return copy(model.list(state, 0));
}
function begin(): { model: SceneModel; state: State } {
  // Not about the view: the bed's body is laid at no view, by name.
  return { model: new SceneModel(), state: demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE).state };
}
/** Two scenes on two states made alike, both one step past a step that made every kind of mark. */
function pair(): { told: { model: SceneModel; state: State }; untold: { model: SceneModel; state: State } } {
  const told = begin();
  const untold = begin();
  for (const bed of [told, untold]) {
    step(bed.model, bed.state, false);
    const first = step(bed.model, bed.state, true);
    // RED CONTROL: the field shows its numbers, and every other kind of mark.
    expect(numbersOf(first).length).toBeGreaterThan(0);
    expect(kindsOf(first)).toEqual([...KINDS].sort());
  }
  return { told, untold };
}

describe('the field\'s numbers under a screen of the app\'s own that halts the field (setFieldHalted)', () => {
  it('a number that stood the step before is gone at the call, with no tick, and at every step under it; every other item is as on a scene never told', () => {
    const { told, untold } = pair();
    // The state carries no word of the app's screen: no screen of the rules, no Pause, no end.
    expect(told.state.run.overlay).toBeNull();
    expect(told.state.run.pause).toBeNull();
    expect(told.state.run.end).toBeNull();
    halt(told.model, true);
    // A picture asked at once (the app takes no step of the rules under its prompt): no number.
    const atOnce = copy(told.model.list(told.state, 0));
    const plain = copy(untold.model.list(untold.state, 0));
    expect(numbersOf(plain).length).toBeGreaterThan(0);
    expect(numbersOf(atOnce), 'at the call, not ticked').toEqual([]);
    expect(atOnce).toEqual(notNumbers(plain));
    // The steps under it: no number at any; every other mark for its own length; every other item the same.
    for (let n = 1; n <= LONGEST; n++) {
      const list = held(told.model, told.state);
      const other = held(untold.model, untold.state);
      expect(numbersOf(list), `step ${n}`).toEqual([]);
      expect(kindsOf(list), `step ${n}`).toEqual(othersAlive(n));
      expect(list, `step ${n}`).toEqual(notNumbers(other));
    }
  }, TEST_MS);

  it('nothing comes back when the field goes on, with no tick between the two calls and with ticks between; a new number runs whole', () => {
    expect(LIFE['number']!).toBeGreaterThan(ticksOf(0) + PHASE_1_WINDOWS.length);
    for (const between of [0, 1, PHASE_1_WINDOWS.length]) {
      const { model, state } = begin();
      step(model, state, false);
      expect(numbersOf(step(model, state, true)).length).toBeGreaterThan(0);
      halt(model, true);
      for (let n = 0; n < between; n++) expect(numbersOf(held(model, state)), `${between} between, ${n}`).toEqual([]);
      halt(model, false);
      // The numbers' life is not spent: they are gone all the same, at once and at the next step.
      expect(numbersOf(copy(model.list(state, 0))), `${between} between, the field goes on, not ticked`).toEqual([]);
      expect(numbersOf(step(model, state, false)), `${between} between, the field goes on`).toEqual([]);
      const again = numbersOf(step(model, state, true));
      expect(again.length).toBeGreaterThan(0);
      for (const it of again) expect(it.t).toBe(0);
      for (let n = 1; n < LIFE['number']!; n++) expect(numbersOf(step(model, state, false)).length, `${between} between, on ${n}`).toBeGreaterThan(0);
      expect(numbersOf(step(model, state, false))).toEqual([]);
    }
  }, TEST_MS);

  it('the numbers of a step\'s own hits under the door are not listed, its other marks are; nothing of them comes back', () => {
    const { model, state } = begin();
    step(model, state, false);
    halt(model, true);
    const under = step(model, state, true);
    expect(numbersOf(under), 'a step under the door').toEqual([]);
    expect(kindsOf(under)).toEqual(othersAlive(0));
    halt(model, false);
    // At once, with no tick, and at the next step.
    expect(numbersOf(copy(model.list(state, 0))), 'the field goes on, not ticked').toEqual([]);
    expect(numbersOf(step(model, state, false))).toEqual([]);
  }, TEST_MS);

  it('the same word told twice changes nothing, and false told to a scene never told changes nothing', () => {
    const { told, untold } = pair();
    halt(told.model, false);
    expect(copy(told.model.list(told.state, 0))).toEqual(copy(untold.model.list(untold.state, 0)));
    expect(step(told.model, told.state, true)).toEqual(step(untold.model, untold.state, true));
    halt(told.model, true);
    const once = copy(told.model.list(told.state, 0));
    halt(told.model, true);
    expect(copy(told.model.list(told.state, 0))).toEqual(once);
    expect(numbersOf(once)).toEqual([]);
    expect(halted(told.model)).toBe(true);
    expect(halted(untold.model)).toBe(false);
  }, TEST_MS);

  it('the view\'s door hands the word to its model, and the word stands through reset()', () => {
    const scene = new viewModule.LevelView();
    expect(halted(scene)).toBe(false);
    halt(scene, true);
    expect(halted(scene)).toBe(true);
    scene.reset();
    expect(halted(scene), 'after reset()').toBe(true);
    halt(scene, false);
    expect(halted(scene)).toBe(false);
    scene.destroy();
  }, TEST_MS);
});
