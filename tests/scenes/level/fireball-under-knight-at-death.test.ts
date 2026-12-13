// O1831 (the knight's painter's line of Dec 6, 2026, 6:37 PM MT; the lead's sc184 of Dec 10, 2026, 3:24 PM MT):
// "on the built page ... a fire's picture (the knight's own weapon by its look; Fireball stands in Defeat's
// list of that ride) lies ACROSS the horse's legs and across the white shape of the felling hit and stands
// still with the world through the first eight pictures of the death moment and under Defeat"; RULED: "at the
// death moment the Fireballs picture goes UNDER the knight".
// The Fireball shows one shape, its blast's circle, a tell while the ball is in the air and live while it
// hits (src/sim/weapons/fireball.ts, burst). Held here: through the death moment and after it, the world
// standing, that circle is listed under the knight and over every enemy and its marks, tell and live, in the
// rules' list and kept by the scene alike; a shape that is not of the row stays over him (RED CONTROL).
// The state is the scene's demo state with shapes laid by hand; every length is the knight's radius or a
// named time. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FIREBALL_LOOK, isKnight, isShapeUnderTheKnight, riderRadius } from '../../../src/scenes/level/kinds';
import type { DrawItem, ItemKind } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

/** Places a picture is asked at between two steps: no number of the game. */
const SHARES = [0, 0.5, 1] as const;
/** What the blast lies over: every body and the marks a body carries. */
const UNDER_IT: readonly ItemKind[] = ['gem', 'coin', 'pickup', 'chest', 'enemy', 'status', 'swing', 'health'];
const R = riderRadius();
/** The death moment's length in the rules' ticks, and as long again after it (Defeat stands over the same picture). */
const MOMENT = ticksOf(settingNumber('death_moment_s'));
const STEPS = 2 * MOMENT;
/** The ids of the shapes laid here, by what each is. */
const ID = { tell: 1, live: 2, starter: 3 } as const;
const BLASTS = [ID.tell, ID.live] as const;
/** A made-up run that reads no file: the machine's time for it. No number of the game. */
const TEST_MS = 60_000;

function laid(state: State, id: number, weapon: string, phase: WeaponShape['phase'], x: number, y: number): void {
  const tick = state.clock.tick;
  // Held past the end of what is looked at: the world stands at the death and the rules' list with it.
  state.shapes.push({ id, slot: 0, weapon, form: 'base', from: tick, until: tick + STEPS, phase, shape: { kind: 'circle', x, y, r: R * 2 } });
}

/** The demo scene with a Fireball's blast as a tell and one live, both across the knight, and the starter's circle; ticked once, alive. */
function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name));
  const state = dev.state;
  const { x, y } = state.rider.pos;
  state.shapes = [];
  // The one down the screen from him lies across the horse's legs; the other on his own place.
  laid(state, ID.tell, FIREBALL_LOOK, 'tell', x, y + R);
  laid(state, ID.live, FIREBALL_LOOK, 'live', x, y);
  laid(state, ID.starter, state.meta.start.loadout.starter, 'live', x, y);
  const model = new SceneModel();
  model.tick(state, dev.events);
  return { state, model };
}

/** The run ends by death at this step, as the rules write it. */
function fell(state: State): void {
  state.rider.hp = 0;
  state.run.end = { route: 'death', tick: state.clock.tick, bankedGold: 0, runLevel: state.xp.level, kills: state.stats.kills };
}

const shapeAt = (list: DrawItem[], id: number): number => list.findIndex((it) => it.kind === 'shape' && it.id === id);

/** The order's terms on one picture's list. */
function held(list: DrawItem[], where: string): void {
  const knight = list.findIndex(isKnight);
  expect(knight, where).toBeGreaterThanOrEqual(0);
  // The picture is a full one: bodies and a health mark.
  for (const kind of ['enemy', 'health'] as const) expect(list.some((it) => it.kind === kind), `${where}: ${kind}`).toBe(true);
  for (const id of BLASTS) {
    const at = shapeAt(list, id);
    expect(at, `${where}: blast ${id} is listed`).toBeGreaterThanOrEqual(0);
    expect(at, `${where}: blast ${id} under the knight`).toBeLessThan(knight);
    for (const kind of UNDER_IT) for (const it of list.filter((i) => i.kind === kind)) {
      // The striking part of a body that winds up is laid over the knight (model.ts): it is no body under him.
      if (it.windPart === true) continue;
      expect(list.indexOf(it), `${where}: blast ${id} over ${kind} ${it.id}`).toBeLessThan(at);
    }
  }
  // RED CONTROL: a shape that is not of the row stays over him.
  expect(shapeAt(list, ID.starter), `${where}: the starter's shape over the knight`).toBeGreaterThan(knight);
}

describe('at the death moment the Fireball\'s picture lies under the knight (O1831)', () => {
  it('names the Fireball\'s circle a shape under the knight, and the starter\'s not', () => {
    expect(isShapeUnderTheKnight(FIREBALL_LOOK, 'circle')).toBe(true);
    const starter = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state.meta.start.loadout.starter;
    expect(starter).not.toBe(FIREBALL_LOOK);
    expect(isShapeUnderTheKnight(starter, 'circle')).toBe(false);
  }, TEST_MS);

  it('alive, the step before the end: under him', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      for (const share of SHARES) held(firsts(copy(model.list(state, share))), `${name}, alive, share ${share}`);
    }
  }, TEST_MS);

  it('at the step that ends the run and at every step of the death moment and as long again, the world standing: under him', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      fell(state);
      const worldTick = state.clock.tick;
      for (let k = 0; k <= STEPS; k++) {
        if (k > 0) {
          state.run.gateTick++;
          model.tick(state, []);
        }
        expect(state.clock.tick).toBe(worldTick);
        for (const share of SHARES) held(firsts(copy(model.list(state, share))), `${name}, ${k} steps after the end, share ${share}`);
      }
    }
  }, TEST_MS);

  it('a blast that left the rules\' list at the ending step and is kept by the scene: under him while it is listed', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      state.shapes = [];
      state.clock.tick++;
      state.run.gateTick++;
      fell(state);
      model.tick(state, []);
      let listed = 0;
      for (let k = 0; k <= STEPS; k++) {
        if (k > 0) {
          state.run.gateTick++;
          model.tick(state, []);
        }
        for (const share of SHARES) {
          const list = firsts(copy(model.list(state, share)));
          const where = `${name}, kept, ${k} steps after the end, share ${share}`;
          const knight = list.findIndex(isKnight);
          expect(knight, where).toBeGreaterThanOrEqual(0);
          for (const id of BLASTS) {
            const at = shapeAt(list, id);
            if (at < 0) continue;
            listed++;
            expect(at, `${where}: blast ${id} under the knight`).toBeLessThan(knight);
          }
        }
      }
      expect(listed, `${name}: a kept blast is listed in some picture`).toBeGreaterThan(0);
    }
  }, TEST_MS);
});
