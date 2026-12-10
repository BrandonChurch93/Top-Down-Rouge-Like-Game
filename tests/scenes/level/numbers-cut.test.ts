// The field's own numbers are cut at the step a screen opens that halts the field (the lead's ruling of
// Dec 6, 2026, 2:51 AM MT, and his order of 3:02 AM MT, row 2: the row "stands ONLY IF a red test on a real
// ride shows a number of the field drawn under such a screen. Build the test first on the Level Up hand, the
// chest, the evolution reveal, the evolve or fuse choice, the banish prompt and the lost-controller prompt").
// What the red showed (this file on the model before the cure): a number aged by the gate's ticks under a
// held world (marks-held.test.ts) and so was listed under the screen for what was left of its life; on the
// stored ride of land 1 a number stood under the Level Up hand, under a chest's reveal, under its evolve or
// fuse choice and under its summary.
// What is held:
// 1. ON THE REAL RIDES (the rules' own screens): at no step under the Level Up hand or a chest (its reveal,
//    its choice, its summary) is a number listed; the rides met each of them, and met the hand and the chest
//    opening over numbers that stood the step before (so the cut was needed there).
//    THE RIDES (the lead's sc52 of Dec 9, 2026, 4:55 PM MT, and his sc53 of 5:05 PM): the stored rides of
//    land 1's first level in turn (RIDES), each screen read from the first ride that holds one; a ride is
//    played only while a screen is still unmet. Why: a stored ride is recorded anew at each join that moves
//    the rules, and which screens one rider's ride meets is that ride's luck (over the contract builder's
//    25420c13 the ride of the first file as it was stored met no evolve or fuse choice: this test was red on
//    it). PICK: the two rides of the level that run to its clear, in the order of replays/README.md; the
//    rule (no number under a screen) is held on every ride played. To undo: RIDES back to its first file.
// 2. ON THE SCENE'S DEMO STATE, a screen laid by its kind alone (the scene reads no more of it): the hand,
//    the hand with its Banish prompt, the chest in each stage, the Revive prompt, and Pause in each of its
//    stages. The numbers of the step before and of the opening step itself are gone at the opening step,
//    in a state the scene was ticked with and in one it was not; every other mark runs its own length as
//    before; when the field goes on nothing comes back, and a new number runs whole.
// NOT HERE, and why: the lost-controller prompt is the app's own layer (src/ui/flow.ts, RunUi.controllerLost)
// and the state carries no word of it: the scene cannot see it (named to the lead as the app's row).
// The evolution's reveal after a choice is the app's too; under it the rules' chest stands, which is held.
// The rule reads no view: the beds are laid at no view by name. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { deathBurstTicks } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { PHASE_1_WINDOWS, aspectOf, copy, windowPx } from './run';
import { storedRide } from './stored-ride';

/** The limit of a test of this file that rides no loop, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The limit of the test that rides the real loop. */
const RIDE_MS = 240_000;
/** The stored rides of land 1's first level to its end, in the order they are read (replays/README.md). */
const RIDES = ['replays/la1-1-none-seed-0.json', 'replays/la1-1-all-seed-0.json'];
/** The screens the rides must meet between them: the hand, and a chest with a reveal, a choice and a summary. */
const SCREENS = ['hand', 'chest reveal', 'chest choice', 'chest summary'];
const WINDOW_OF: Record<string, string> = { computer: 'wide', ipad: 'ipad', phone: 'phoneUpright' };

type Overlay = NonNullable<State['run']['overlay']>;
type Pause = NonNullable<State['run']['pause']>;
/** The screens of the rules that halt the field, each laid by its kind alone: the scene reads no more of one. */
const OVERLAYS: Record<string, Overlay> = {
  'the Level Up hand': { kind: 'hand', banishAsk: null } as unknown as Overlay,
  'the hand\'s Banish prompt': { kind: 'hand', banishAsk: PHASE_1_WINDOWS.length } as unknown as Overlay,
  'a chest\'s reveal': { kind: 'chest', stage: 'reveal' } as unknown as Overlay,
  'a chest\'s evolve or fuse choice': { kind: 'chest', stage: 'choice' } as unknown as Overlay,
  'a chest\'s summary': { kind: 'chest', stage: 'summary' } as unknown as Overlay,
  'the Revive prompt': { kind: 'revive' } as unknown as Overlay,
};
const PAUSES: Pause['stage'][] = ['menu', 'leave', 'endRun', 'restart'];

/** The marks of the scene's own, each with the ticks it lives. */
const LIFE: Record<string, number> = {
  trace: ticksOf(LIFE_S.trace), spark: ticksOf(LIFE_S.spark), burst: deathBurstTicks(), ring: ticksOf(LIFE_S.ring), number: ticksOf(LIFE_S.number),
};
const KINDS = Object.keys(LIFE);
const OTHERS = KINDS.filter((k) => k !== 'number');
const LONGEST = Math.max(...Object.values(LIFE));

const numbersOf = (list: readonly DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'number');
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

describe('the field\'s numbers under a screen that halts the field', () => {
  it('on the stored rides of land 1: no number is listed at any step under the Level Up hand or a chest, and both opened over numbers', () => {
    /** A screen's steps, the steps of it a number was listed at, and its openings over a field whose last step listed a number. */
    const seen = new Map<string, { steps: number; under: number; first: string; openedOverNumbers: number }>();
    const unmet = (): string[] => SCREENS.filter((key) => (seen.get(key)?.steps ?? 0) === 0);
    let played = 0;
    // The loop is bound by the list of the rides.
    for (const ride of RIDES) {
      if (unmet().length === 0) break;
      played++;
      // Not about the view: the stored ride is made again at the view it was recorded at, read from the ride itself (stored-ride.ts);
      // a ride laid at another view is another ride (the taps no longer meet their screens).
      const { file, sim, inputsAt } = storedRide(ride);
      const win = windowPx(WINDOW_OF[file.capRow]!);
      const model = new SceneModel();
      model.setScreen(win.width, win.height);
      let fieldSteps = 0;
      let fieldWithNumbers = 0;
      let lastField = 0;
      let before: Overlay | null = null;
      // The loop is bound by the ride's own length.
      for (let n = 0; n < file.steps && sim.state.run.end === null; n++) {
        const report = sim.step(inputsAt(sim.state.run.gateTick));
        model.tick(sim.state, report.events);
        const numbers = numbersOf(model.list(sim.state, 0)).length;
        const o = sim.state.run.overlay;
        if (o === null) {
          fieldSteps++;
          if (numbers > 0) fieldWithNumbers++;
          lastField = numbers;
        } else {
          const key = o.kind === 'chest' ? `chest ${o.stage}` : o.kind;
          let s = seen.get(key);
          if (!s) { s = { steps: 0, under: 0, first: '', openedOverNumbers: 0 }; seen.set(key, s); }
          s.steps++;
          if (numbers > 0) { s.under++; if (s.first === '') s.first = `${ride} step ${sim.state.run.gateTick}`; }
          if (before === null && lastField > 0) s.openedOverNumbers++;
        }
        before = o;
      }
      if (process.env['NUMBERS_SAY']) console.log(`${ride}: ${fieldSteps} steps of the field, ${fieldWithNumbers} with a number; so far ${[...seen].map(([key, s]) => `${key}: ${s.steps} steps, ${s.under} with a number, opened over numbers ${s.openedOverNumbers}`).join('; ')}`);
      // The field's numbers are the game's on each ride played (RED CONTROL of the bed).
      expect(fieldWithNumbers, ride).toBeGreaterThan(0);
      expect(fieldSteps, ride).toBeGreaterThan(fieldWithNumbers);
    }
    // The rides met the screens between them.
    expect(played).toBeGreaterThan(0);
    expect(unmet(), `the screens no stored ride of ${RIDES.join(', ')} met`).toEqual([]);
    // A hand and a chest opened over numbers that stood the step before: there the cut is seen.
    expect(seen.get('hand')!.openedOverNumbers).toBeGreaterThan(0);
    expect([...seen].filter(([key]) => key.startsWith('chest')).reduce((sum, [, s]) => sum + s.openedOverNumbers, 0)).toBeGreaterThan(0);
    // THE RULE: under none of them is a number listed, at any step.
    for (const [key, s] of seen) expect(s.under, `${key}: steps of ${s.steps} with a number listed (the first at ${s.first})`).toBe(0);
  }, RIDE_MS);

  it('on the demo state: the numbers are gone at the step each screen of the rules or Pause opens, the other marks run on, and nothing comes back', () => {
    const screens: [string, (state: State, on: boolean) => void][] = [
      ...Object.entries(OVERLAYS).map(([name, o]): [string, (state: State, on: boolean) => void] => [name, (state, on) => { state.run.overlay = on ? o : null; }]),
      ...PAUSES.map((stage): [string, (state: State, on: boolean) => void] => [`Pause (${stage})`, (state, on) => { state.run.pause = on ? { stage } : null; }]),
    ];
    for (const [name, lay] of screens) {
      // (a) The screen opens at a step with no event of its own, over the marks of the step before.
      {
        const { model, state } = begin();
        step(model, state, false);
        const first = step(model, state, true);
        // RED CONTROL: the field shows its numbers, and every other kind of mark.
        expect(numbersOf(first).length, name).toBeGreaterThan(0);
        expect(kindsOf(first)).toEqual([...KINDS].sort());
        // A state the scene was not ticked with (a picture asked at once): no number.
        lay(state, true);
        expect(numbersOf(copy(model.list(state, 0))), `${name}, not ticked`).toEqual([]);
        // The steps under it: no number at any; every other mark for its own length.
        for (let n = 1; n <= LONGEST; n++) {
          const list = held(model, state);
          expect(numbersOf(list), `${name} ${n}`).toEqual([]);
          expect(kindsOf(list), `${name} ${n}`).toEqual(othersAlive(n));
        }
      }
      // (b) It opens within the numbers' life and closes within it: nothing comes back; a new number runs whole.
      {
        const { model, state } = begin();
        step(model, state, false);
        expect(numbersOf(step(model, state, true)).length).toBeGreaterThan(0);
        lay(state, true);
        expect(numbersOf(held(model, state)), name).toEqual([]);
        lay(state, false);
        expect(LIFE['number']!).toBeGreaterThan(ticksOf(0) + PHASE_1_WINDOWS.length);
        expect(numbersOf(step(model, state, false)), `${name}, the field goes on`).toEqual([]);
        const again = numbersOf(step(model, state, true));
        expect(again.length).toBeGreaterThan(0);
        for (const it of again) expect(it.t, name).toBe(0);
        for (let n = 1; n < LIFE['number']!; n++) expect(numbersOf(step(model, state, false)).length, `${name} on ${n}`).toBeGreaterThan(0);
        expect(numbersOf(step(model, state, false))).toEqual([]);
      }
      // (c) The opening step's own events (the hit that earns the level): their numbers are not listed either.
      {
        const { model, state } = begin();
        step(model, state, false);
        lay(state, true);
        const opening = step(model, state, true);
        expect(numbersOf(opening), `${name}, the opening step`).toEqual([]);
        expect(kindsOf(opening)).toEqual(othersAlive(0));
        lay(state, false);
        expect(numbersOf(step(model, state, false)), name).toEqual([]);
      }
    }
  }, TEST_MS);
});
