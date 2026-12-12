// A BODY'S FLASH RUNS OUT AFTER THE RUN'S END AS IT DOES BEFORE IT (the lead's ruling and order of Dec 6, 2026,
// 6:08 PM MT, on the knight's painter's finding on the built page of main d76bc4f5 under Flashing on: "EVERY
// ENEMY hit in the last ticks before the death of the knight STAYS A FLAT WHITE SHAPE through the death moment
// ... RULED: a fault; the flash of a body runs out after the end as it does before it (by the clock that runs
// on after the end, as the fall does)").
// THE CAUSE, as he read it and as it is: a flash and every mark of the scene's own age on the gate's count
// (model.ts, list, `flashNow`; Effect), and the app takes NO step of the rules after the one that ends the run
// (src/app/core.ts), so on the page the gate stands from the end and nothing of the scene grew older: the same
// root the knight's fall had before the app told its own count (view.ts, setSinceEnd; since-end.test.ts).
// THE CURE HELD HERE: where the app tells its count of steps since the end, the scene's marks age by it; where
// the gate counts on too (a tool, a replay that steps the rules past the end), by the greater of the two and
// never by their sum.
//  (1) by hand, to the tick: a body hit on the tick of the end carries the flash for the flash's own length of
//      the app's steps and no longer; the hit's spark is listed for a spark's own life and no longer; untold,
//      with the gate standing, both stand (RED CONTROL: a picture asked again is the same picture);
//  (2) the gate's count and the app's together are one count, not two;
//  (3) as the page ends a ride of the real rules (no step after the end): the bodies that are white on the
//      ending step's picture are white on none once the flash's length has gone by, through the view's own
//      door, and the state is not touched.
// No test of this file is about the view: the hand-made bed is laid at no view by name; the ride is the first
// ride's own. Every length is read from the scene's own readers of the data; the counts of steps are the
// test's own. No number of the game is typed.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, SimEvent, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, firstRideStart, viewOf } from '../../../src/sim/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG, FLASHING, hitFlashS } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { LIFE_S } from '../../../src/scenes/level/standin-style';
import { SceneModel, shareOf } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
let viewModule: ViewModule;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
});

/** A whole ride of the rules in one test: the machine's time for it (the lead's rule of T37: at least 240,000). */
const LONG_TEST_MS = 240_000;
/** A made-up run that reads no file. */
const TEST_MS = 60_000;
/** The most seeds the ride of (3) is looked for among: the test's own count, no number of the game. Twice the
 * twelve it was (the scene builder's lend to the enemies' builder, Dec 11, 2026, 10:05 PM MT: this value and
 * these words alone): over main e6621f0f with the enemies' movers (92312eb6) the first seed whose ride ends so
 * is the 4th at the data's own view and the 13th at a view of one, MEASURED; twelve found none at one. */
const SEEDS = 24;
/** The flash's length and a spark's life, in the rules' steps: the scene's own readers. */
const FLASH = ticksOf(hitFlashS());
const SPARK = ticksOf(LIFE_S.spark);

const flashed = (it: { flags: number }): boolean => (it.flags & FLAG.flash) !== 0;

/** The demo state at no view, one living regular of it hit on the tick the model is ticked with. */
function hitBed(): { state: State; model: SceneModel; id: number; born: number } {
  const dev = demoScene(aspectOf(PHASE_1_WINDOWS[0]), undefined, ZOOM_NONE);
  const model = new SceneModel();
  model.setFlashing(FLASHING.on);
  model.tick(dev.state, dev.events);
  const state = dev.state;
  const body = state.enemies.find((e) => e.form === 'regular' && !e.gone && e.hp > 0)!;
  // The demo's own marks run out first: the world goes on for the longest of the scene's lives (the loop's bound).
  for (let n = ticksOf(Math.max(...Object.values(LIFE_S))); n >= 0; n--) {
    state.clock.tick++;
    state.run.gateTick++;
    model.tick(state, []);
  }
  state.clock.tick++;
  state.run.gateTick++;
  const hit: SimEvent = { type: 'enemyHit', tick: state.clock.tick, id: body.id, weapon: state.meta.start.loadout.starter, amount: 1, crit: false, pos: { ...body.pos } };
  model.tick(state, [hit]);
  return { state, model, id: body.id, born: state.clock.tick };
}

/** The run ends on the tick the state stands at, by hand: the gate does not move. */
function endByHand(state: State): void {
  state.run.end = { route: 'death', tick: state.clock.tick, bankedGold: 0, runLevel: state.xp.level, kills: state.stats.kills };
}

const bodyOf = (list: DrawItem[], id: number): DrawItem => list.find((it) => it.kind === 'enemy' && it.id === id)!;
const sparks = (list: DrawItem[]): DrawItem[] => list.filter((it) => it.kind === 'spark');

describe('a body\'s flash and the scene\'s own marks after a run\'s end', () => {
  it('(1) by hand: untold with the gate standing the flash and the spark stand (RED CONTROL); told the app\'s steps, the flash lasts its own length and the spark its own life, and no longer', () => {
    const { state, model, id } = hitBed();
    expect(FLASH).toBeGreaterThan(0);
    expect(SPARK).toBeGreaterThan(0);
    expect(flashed(bodyOf(copy(model.list(state, 0)), id))).toBe(true);
    expect(sparks(copy(model.list(state, 0))).length).toBe(1);
    endByHand(state);
    // RED CONTROL: no count told and the gate standing: the picture asked again is the same picture.
    model.setSinceEnd(null);
    const still = JSON.stringify(copy(model.list(state, 0)));
    expect(JSON.stringify(copy(model.list(state, 0)))).toBe(still);
    expect(flashed(bodyOf(copy(model.list(state, 0)), id))).toBe(true);
    // Told: one step of the app is one step of age. The loop's bound is the longer of the two lives.
    const most = Math.max(FLASH, SPARK);
    for (let k = 0; k <= most; k++) {
      model.setSinceEnd(k);
      const list = copy(model.list(state, 0));
      expect(flashed(bodyOf(list, id)), `${k} steps after the end: the flash`).toBe(k < FLASH);
      expect(sparks(list).length, `${k} steps after the end: the spark`).toBe(k < SPARK ? 1 : 0);
      // Its share: its age in steps and the share the picture is drawn at (a world that stands: model.ts, shareOf).
      if (k < SPARK) expect(sparks(list)[0]!.t, `${k} steps after the end: the spark's share`).toBeCloseTo(Math.min(1, (k + shareOf(state, 0)) / SPARK), 9);
    }
    // The word is taken back (a new run's first pictures): nothing the end aged comes back at the same tick.
    model.setSinceEnd(most);
    model.setSinceEnd(null);
    expect(flashed(bodyOf(copy(model.list(state, 0)), id)), 'untold again, the gate standing').toBe(true);
    // A count under zero or not finite is no count.
    expect(() => model.setSinceEnd(-1)).toThrow();
    expect(() => model.setSinceEnd(Number.NaN)).toThrow();
  }, TEST_MS);

  it('(2) the gate that counts on after the end and the app\'s count are ONE count: the greater, never the sum', () => {
    const { state, model, id } = hitBed();
    endByHand(state);
    const gate = state.run.gateTick;
    // The loop's bound: the flash's length.
    for (let k = 0; k <= FLASH; k++) {
      // The gate alone (a tool that steps the rules past the end), as before the door.
      state.run.gateTick = gate + k;
      model.setSinceEnd(null);
      expect(flashed(bodyOf(copy(model.list(state, 0)), id)), `the gate ${k} on`).toBe(k < FLASH);
      // Both: the same age.
      model.setSinceEnd(k);
      expect(flashed(bodyOf(copy(model.list(state, 0)), id)), `the gate and the app ${k} on`).toBe(k < FLASH);
    }
    // While the run lives a count told is not read (the app tells none then; a stale word does no harm).
    const live = hitBed();
    live.model.setSinceEnd(FLASH);
    expect(flashed(bodyOf(copy(live.model.list(live.state, 0)), live.id)), 'a run that lives').toBe(true);
  }, TEST_MS);

  describe('(3) as the page ends a ride of the real rules', () => {
    /** What the enemies' painter is handed at a picture. */
    const seen: WorldItem[] = [];
    const painter: WorldPainter = (it) => { seen.push({ ...it }); };
    afterEach(() => { unregister('enemy', ANY, ANY); seen.length = 0; });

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

    it('the bodies white on the ending step\'s picture stay white untold (RED CONTROL) and are white on no picture once the flash\'s length of the app\'s steps has gone by; the state is not touched', () => {
      register('enemy', ANY, ANY, painter);
      const name = PHASE_1_WINDOWS[0];
      const px = windowPx(name);
      // Bound of a ride: twice a level's length (a step under a prompt is no tick).
      const MOST = ticksOf(settingNumber('level_length_s')) * 2;
      // THE RIDE: the first ride with the knight left standing, by the first of the test's own seeds (counted
      // from one, SEEDS of them at the most) whose ride ends with a body in its flash: a flash is short, and
      // most rides end with none.
      let found: { state: State; scene: InstanceType<ViewModule['LevelView']>; atEnd: number[] } | undefined;
      const whiteOf = (scene: InstanceType<ViewModule['LevelView']>, state: State, steps: number | null): number[] => {
        seen.length = 0;
        scene.setSinceEnd(steps);
        scene.draw(state, 0);
        return seen.filter(flashed).map((it) => it.id).sort((a, b) => a - b);
      };
      for (let seed = 1; seed <= SEEDS && found === undefined; seed++) {
        const sim = createSim({ ...firstRideStart(), view: viewOf(aspectOf(name)) }, seed, 'computer', buildModules());
        const scene = new viewModule.LevelView();
        scene.resize(px.width, px.height);
        scene.setFlashing(FLASHING.on);
        for (let steps = 0; sim.state.run.end === null && steps < MOST; steps++) scene.tick(sim.state, sim.step(answer(sim.state)).events);
        // The ending step's picture, as the app tells it (0).
        const atEnd = sim.state.run.end?.route === 'death' ? whiteOf(scene, sim.state, 0) : [];
        if (atEnd.length > 0) found = { state: sim.state, scene, atEnd };
        else scene.destroy();
      }
      expect(found, `a ride of the first ${SEEDS} seeds that ends with a body in its flash`).toBeDefined();
      const { state, scene, atEnd } = found!;
      const gate = state.run.gateTick;
      const worldTick = state.clock.tick;
      const white = (steps: number | null): number[] => whiteOf(scene, state, steps);
      // RED CONTROL: untold, the gate standing: the same bodies, picture after picture.
      expect(white(null)).toEqual(atEnd);
      expect(white(null)).toEqual(atEnd);
      // Told: no body begins a flash after the end, each ends within the flash's length, none is white after it.
      let before = atEnd;
      for (let k = 1; k <= FLASH; k++) {
        const now = white(k);
        for (const id of now) expect(before, `${k} steps after the end: body ${id} is white and was before`).toContain(id);
        if (k === FLASH) expect(now, `${k} steps after the end: the flash's length has gone by`).toEqual([]);
        before = now;
      }
      // And none under Defeat, long after: the death moment's length on.
      expect(white(FLASH + ticksOf(settingNumber('death_moment_s')))).toEqual([]);
      // Nothing of the rules moved.
      expect(state.run.gateTick).toBe(gate);
      expect(state.clock.tick).toBe(worldTick);
      scene.destroy();
    }, LONG_TEST_MS);
  });
});
