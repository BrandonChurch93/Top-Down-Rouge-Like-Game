// A DOOR FOR THE APP: WHERE THE SMALL HEALTH BARS OF THE LAST PICTURE STAND (floor reader 6's ask of Dec 10,
// 2026, 3:37 AM MT for the screens' app builder, on the keeper's row O1829: the app's edge marker lies across
// the Ironclad Captain's small bar; the lead's order: "the edge marker gives way to its own body"). The app
// cannot read where a small bar stands: its lift is the scene's (model.ts, healthLift and barRise). The door
// hands, for each item of the kind `health` of a living body the last picture listed, the body's id and the
// item's x, y and size, in L: the bar's middle and the body's radius. None before a first tick, after
// reset() and while the Revive prompt hides the bars.
// WITH IT, THE CAMERA OF THAT PICTURE (his question (b): "whether your camera stands off state.view in a
// picture ... and if so how the app reads by how much"): between two ticks the picture's camera lies between
// the view of the tick before and state.view (model.ts, cameraAt), so a second door hands it: the middle and
// the size of the last picture, in L, as State.view says its own. Null where the first hands none for want of
// a picture: before a first picture and after reset().
// The state is the scene's demo state. No number of the game is typed.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { State } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { MOUNT_BAR_ID } from '../../../src/scenes/level/mount-bar';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, unregister } from '../../../src/world/index';
import { installField } from '../../../src/world/marks/index';
import type { PackJson } from '../../../src/world/sheets/pack';
import { drop, hold } from '../../../src/world/sheets/pack';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** Places a picture is asked at between two ticks: no number of the game. */
const ALPHAS = [0, 0.5, 1] as const;

/** One bar of the door. */
interface Bar { id: number; x: number; y: number; size: number }
/** The door's name on the model and on the view (model.ts, view.ts). */
const DOOR = 'listedBars';
/** What the door hands now, copied: the list is the scene's own. Undefined where the scene has no such door. */
function barsOf(model: SceneModel): Bar[] | undefined {
  const door: unknown = Reflect.get(model, DOOR);
  if (typeof door !== 'function') return undefined;
  return (door.call(model) as readonly Bar[]).map((b) => ({ ...b }));
}

/** The camera of a picture: its middle and its size, in L (model.ts, Camera). */
interface Cam { x: number; y: number; w: number; h: number }
/** The second door's name on the model and on the view. */
const CAMERA_DOOR = 'pictureCamera';
/** What the second door hands now, copied. Undefined where the scene has no such door. */
function cameraOf(model: SceneModel): Cam | null | undefined {
  const door: unknown = Reflect.get(model, CAMERA_DOOR);
  if (typeof door !== 'function') return undefined;
  const cam = door.call(model) as Cam | null;
  return cam === null ? null : { x: cam.x, y: cam.y, w: cam.w, h: cam.h };
}
const viewOf = (state: State): Cam => ({ x: state.view.x, y: state.view.y, w: state.view.w, h: state.view.h });

/** The bars of living bodies in a picture's list, as the door is to hand them. */
const barsIn = (state: State, list: readonly DrawItem[]): Bar[] =>
  list.filter((it) => it.kind === 'health' && state.enemies.some((e) => e.id === it.id)).map((it) => ({ id: it.id, x: it.x, y: it.y, size: it.size }));

function begin(name: (typeof PHASE_1_WINDOWS)[number]): { state: State; model: SceneModel } {
  const dev = demoScene(aspectOf(name));
  return { state: dev.state, model: new SceneModel() };
}

/** One tick on, every living body a step to the right of where it stood: the places of two ticks differ. */
function step(state: State, model: SceneModel): void {
  state.clock.tick++;
  for (const e of state.enemies) {
    e.prev = { ...e.pos };
    e.pos = { x: e.pos.x + e.radius, y: e.pos.y };
  }
  model.tick(state, []);
}

describe('the door of the small health bars the last picture listed (floor reader 6\'s ask of Dec 10, 2026, 3:37 AM MT; the keeper\'s row O1829)', () => {
  it('hands none before a first tick', () => {
    expect(barsOf(new SceneModel())).toEqual([]);
  }, TEST_MS);

  it('hands each health item of a living body of the last picture, its id, its place and its size, in the order listed, at every share of a step and in every window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      step(state, model);
      step(state, model);
      const at: Bar[][] = [];
      for (const alpha of ALPHAS) {
        const list = copy(model.list(state, alpha));
        const want = barsIn(state, list);
        expect(want.length, `${name}, alpha ${alpha}`).toBeGreaterThan(0);
        expect(barsOf(model), `${name}, alpha ${alpha}`).toEqual(want);
        at.push(want);
      }
      // The place is the picture's, not the tick's: a body that moved stands elsewhere at each share of the step.
      const first = at[0]![0]!;
      const last = at[2]!.find((b) => b.id === first.id)!;
      expect(last.x).not.toBe(first.x);
    }
  }, TEST_MS);

  it('keeps the bars of the picture when the picture before a cut is listed after it (view.ts, the ghost)', () => {
    const { state, model } = begin(PHASE_1_WINDOWS[0]);
    step(state, model);
    const want = barsIn(state, copy(model.list(state, 0.5)));
    expect(want.length).toBeGreaterThan(0);
    model.list(state, 0.5, true);
    expect(barsOf(model)).toEqual(want);
  }, TEST_MS);

  it('hands none while the Revive prompt hides the bars, and the bars again on the picture after it closes', () => {
    const { state, model } = begin(PHASE_1_WINDOWS[0]);
    step(state, model);
    model.list(state, 0);
    expect(barsOf(model)!.length).toBeGreaterThan(0);
    const before = state.run.overlay;
    state.run.overlay = { kind: 'revive', inputFrom: state.run.gateTick };
    const hidden = copy(model.list(state, 0));
    expect(barsIn(state, hidden)).toEqual([]);
    expect(barsOf(model)).toEqual([]);
    state.run.overlay = before;
    const back = copy(model.list(state, 0));
    expect(barsOf(model)).toEqual(barsIn(state, back));
    expect(barsOf(model)!.length).toBeGreaterThan(0);
  }, TEST_MS);

  it('hands none after reset()', () => {
    const { state, model } = begin(PHASE_1_WINDOWS[0]);
    step(state, model);
    model.list(state, 0);
    expect(barsOf(model)!.length).toBeGreaterThan(0);
    model.reset();
    expect(barsOf(model)).toEqual([]);
  }, TEST_MS);
});

describe('the door of the camera of the last picture (floor reader 6\'s question (b) of Dec 10, 2026, 3:37 AM MT)', () => {
  it('hands null before a first picture and after reset()', () => {
    const { state, model } = begin(PHASE_1_WINDOWS[0]);
    expect(cameraOf(model)).toBeNull();
    step(state, model);
    expect(cameraOf(model)).toBeNull();
    model.list(state, 0);
    expect(cameraOf(model)).not.toBeNull();
    model.reset();
    expect(cameraOf(model)).toBeNull();
  }, TEST_MS);

  it('hands the view of the tick before at the start of a step, state.view at its end, and the place between them between, in every window of Phase 1; the picture before a cut listed after it changes nothing', () => {
    for (const name of PHASE_1_WINDOWS) {
      const { state, model } = begin(name);
      step(state, model);
      const before = viewOf(state);
      // The rules move the view by a share of its own width: no number of the game.
      state.view.x += state.view.w / 8;
      step(state, model);
      const now = viewOf(state);
      expect(now.x).not.toBe(before.x);
      model.list(state, 0);
      expect(cameraOf(model), `${name}, the start`).toEqual(before);
      model.list(state, 1);
      expect(cameraOf(model), `${name}, the end`).toEqual(now);
      model.list(state, 0.5);
      const mid = cameraOf(model)!;
      expect(mid.x, name).toBeCloseTo((before.x + now.x) / 2);
      expect(mid.y, name).toBeCloseTo((before.y + now.y) / 2);
      model.list(state, 0.5, true);
      expect(cameraOf(model), `${name}, after the picture before a cut`).toEqual(mid);
    }
  }, TEST_MS);
});

describe('the door of the small health bars with the marks\' painter\'s bars of the common pack: the bar under the mount is no body\'s', () => {
  /** The committed pack that holds the health marks (mount-bar-door.test.ts). */
  const COMMON: PackJson = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  beforeAll(() => {
    hold(COMMON);
    expect(installField()).toBe(true);
  });
  afterAll(() => {
    unregister('number', ANY, ANY);
    unregister('health', ANY, ANY);
    drop(COMMON);
  });

  it('leaves out the bar under the mount, a health item of the picture that is no body\'s, and hands every painted bar of a living body', () => {
    const { state, model } = begin(PHASE_1_WINDOWS[0]);
    model.setMountHealthBar(true);
    step(state, model);
    for (const alpha of ALPHAS) {
      const list = copy(model.list(state, alpha));
      expect(list.some((it) => it.kind === 'health' && it.id === MOUNT_BAR_ID), 'the mount\'s bar is listed').toBe(true);
      expect(state.enemies.some((e) => e.id === MOUNT_BAR_ID)).toBe(false);
      const want = barsIn(state, list);
      expect(want.length).toBeGreaterThan(0);
      const said = barsOf(model);
      expect(said).toEqual(want);
      expect(said!.some((b) => b.id === MOUNT_BAR_ID)).toBe(false);
    }
  }, TEST_MS);
});
