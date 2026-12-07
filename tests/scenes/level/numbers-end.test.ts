// The field's damage numbers are cut once the ride has ended, Defeat and Victory alike (the lead's ruling of
// Dec 6, 2026, 7:25 AM MT: on the still of Defeat inside a ring a gold figure of the lethal frame stood under
// the dim, left of the panel; "the field's damage numbers are cut once the ride has ended (Defeat and Victory
// alike), as they are under an overlay ... Red test first (a ride that dies with a number in the air: none is
// drawn on the first frame on which the results stand), then the cure").
// What the red showed (this file on the model before the cure): the rules take no step after the one that
// ends the ride, so the scene is ticked no more and a number in the air at that step neither ages nor goes:
// on the stored ride of land 1 that died after its Revive (as it stood over main 06f459f6) two figures of
// the knight's own hits stood at the lethal step, and stood on under Defeat for as long as the screen did.
// What is held:
// 1. ON RIDES OF THE REAL RULES to a death (the first ride's start, the knight standing, a few seeds; the
//    scene told that every hit gets its number, by the setting's own word): at least one of them dies with
//    numbers listed at the step before the lethal one (so the cut is needed), and on every one none is
//    listed at the lethal step, at any picture of the death moment (counted as the app counts it,
//    src/app/core.ts: the moment's ticks less the lethal step), nor on the first picture on which the app's
//    own reading of the screen (src/ui/flow.ts, runScreen) is Defeat.
//    WHY NOT A STORED RIDE: the rides of replays/ are recorded anew at every round and whether one dies with
//    a number in the air is chance (the first writing of this test held it on replays/la1-1-death-revive.json
//    and its bed fell the moment round T51 landed: that ride now dies with none in the air).
// 2. ON THE SCENE'S DEMO STATE, an end laid by its route alone, for every route the contract names (Victory
//    is `clear`): the numbers of the step before are gone on the first picture, in a state the scene was not
//    ticked with and in one it was; every other mark of the scene stands as it stood.
// NOT HERE, and why: the death moment is the app's own count (RunUi.deathMomentLeft) and the state carries
// no word of it, so the scene cannot tell the moment from the results: the cut begins at the lethal step.
// The rule reads no view: the bed is laid at no view by name, and the rides begin at the data's own start
// (held as the data stands and with the other start laid over it). No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { EndRoute, InputBody, RunEnd, SimEvent, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart, viewOf } from '../../../src/sim/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { DAMAGE_NUMBERS, deathBurstTicks } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { freshRunUi, runScreen } from '../../../src/ui/flow';
import { PHASE_1_WINDOWS, aspectOf, copy, windowPx } from './run';

/** The limit of a test of this file that rides no loop, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The limit of the test that rides the real loop. */
const RIDE_MS = 240_000;
/**
 * The seeds of the test's own rides (the first ride's start, the knight standing, every screen answered): the
 * test's own, no number of the game. More than one, so the bed does not hang on one ride's last step.
 */
const SEEDS = PHASE_1_WINDOWS.map((_, k) => k + PHASE_1_WINDOWS.length);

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
  trace: ticksOf(LIFE_S.trace), spark: ticksOf(LIFE_S.spark), burst: deathBurstTicks(), ring: ticksOf(LIFE_S.ring), number: ticksOf(LIFE_S.number),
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
  it('on rides of the real rules to a death with a number in the air: none is listed at the lethal step, through the death moment, or on the first picture of Defeat', () => {
    const name = PHASE_1_WINDOWS[0];
    const win = windowPx(name);
    /** The seeds found to die with a number listed at the step before the lethal one: there the cut is needed. */
    const inTheAir: number[] = [];
    for (const seed of SEEDS) {
      const sim = createSim({ ...firstRideStart(), view: viewOf(aspectOf(name)) }, seed, 'computer', buildModules());
      const state: State = sim.state;
      const model = new SceneModel();
      model.setScreen(win.width, win.height);
      // Every hit gets its number (the setting's own word), so the bed does not hang on a crit's chance.
      model.setDamageNumbers(DAMAGE_NUMBERS.all);
      let before = 0;
      let atEnd = -1;
      // Bound: twice a level's length (a step under a prompt is no tick).
      const MOST = ticksOf(settingNumber('level_length_s')) * 2;
      for (let n = 0; n < MOST && state.run.end === null; n++) {
        const report = sim.step(answer(state));
        model.tick(state, report.events);
        const numbers = numbersOf(model.list(state, 0)).length;
        if (state.run.end === null) before = numbers;
        else atEnd = numbers;
      }
      expect(state.run.end?.route, `seed ${seed}`).toBe('death');
      if (before > 0) inTheAir.push(seed);
      // THE RULE, at the lethal step.
      expect(atEnd, `seed ${seed}: numbers listed at the lethal step`).toBe(0);
      // The death moment as the app counts it (src/app/core.ts: the moment's ticks less the lethal step, one a call
      // of its loop); the rules take no step in it, so the scene is ticked no more and is only asked for pictures.
      const ui = freshRunUi();
      ui.deathMomentLeft = Math.max(0, ticksOf(settingNumber('death_moment_s')) - 1);
      const moment = ui.deathMomentLeft;
      let pictures = 0;
      // Bound: the moment's own count.
      for (let n = 0; n <= moment && runScreen(state, ui).id !== 'defeat'; n++) {
        expect(numbersOf(model.list(state, 0)).length, `seed ${seed}: numbers listed at picture ${n} of the death moment`).toBe(0);
        pictures++;
        if ((ui.deathMomentLeft ?? 0) > 0) ui.deathMomentLeft = ui.deathMomentLeft! - 1;
      }
      expect(pictures).toBe(moment);
      // THE RULE, on the first picture on which the results stand.
      expect(runScreen(state, ui).id).toBe('defeat');
      expect(numbersOf(model.list(state, 0)), `seed ${seed}: numbers listed on the first picture of Defeat`).toEqual([]);
    }
    if (process.env['NUMBERS_SAY']) console.log(`seeds ${SEEDS.join(', ')}: died with a number in the air: ${inTheAir.join(', ') || 'none'}`);
    // The bed (RED CONTROL): a ride died with numbers in the air at the step before its lethal one.
    expect(inTheAir.length, 'rides that died with a number in the air').toBeGreaterThan(0);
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
