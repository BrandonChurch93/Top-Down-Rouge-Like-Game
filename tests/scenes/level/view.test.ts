// The view's own bookkeeping, with no canvas: PixiJS only wants a `navigator` to be imported under Node, and
// nothing here draws. What the pictures look like is seen in the stills of dev/still.mjs.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import type { LevelScene } from '../../../src/contracts/level-scene';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { ZOOM_NONE, ticksOf } from '../../../src/sim/contract/index';
import { capScene, demoScene } from '../../../src/scenes/level/dev/demo-state';
import { SceneModel } from '../../../src/scenes/level/model';
import { STAND_IN_FLAG_COLOUR } from '../../../src/scenes/level/standin-style';
import { STAND_INS } from '../../../src/scenes/level/standins';
import { WASH_TURN } from '../../../src/scenes/level/wash';
import { PHASE_1_WINDOWS, asAsked, aspectOf, copy, layRow, madeRun, recorder, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
type IndexModule = typeof import('../../../src/scenes/level/index');
let viewModule: ViewModule;
let indexModule: IndexModule;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  viewModule = await import('../../../src/scenes/level/view');
  indexModule = await import('../../../src/scenes/level/index');
});

const world = (scene: LevelScene): Container => scene.root.children[0] as Container;
/**
 * The parts shown, as asked: a node that turns the wash's gate (wash.ts) is no part, and what the dim lays about
 * its bit is no part of the list (run.ts, asAsked): since row O2162 was widened the line of a weapon's stand-in
 * is laid a second time in a picture that holds a mark, and the demo's picture holds both.
 */
const laid = (scene: LevelScene): Container[] => asAsked(world(scene).children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN);

/** The parts the table gives for a state, as the view should lay them. */
function expectedParts(dev: ReturnType<typeof demoScene>, alpha: number, ticked: (m: SceneModel) => void) {
  const model = new SceneModel();
  ticked(model);
  const rec = recorder();
  // The table is asked as the view asks it: by a sink that counts the washes (view.ts, the sink's `wash`).
  // A tell's row lays its grown part first there (table.ts, hazard; row O407); the recorder notes a wash part
  // in its turn, as it notes every other.
  const sink = { ...rec.sink, wash: rec.sink.add };
  for (const it of copy(model.list(dev.state, alpha))) layRow(it, sink);
  return rec.parts.filter((p) => p.sx !== 0 && p.sy !== 0 && p.alpha > 0);
}

/**
 * A long made-up run in one test (measured over 200 ms alone): the machine's time for it, under a loaded whole run
 * too (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own). No number of the game.
 */
const HEAVY_TEST_MS = 60_000;

describe('the view of a level\'s scene', () => {
  it('is what createLevelScene makes, with the contract\'s whole surface', () => {
    const scene = indexModule.createLevelScene();
    expect(scene).toBeInstanceOf(viewModule.LevelView);
    for (const name of ['resize', 'tick', 'draw', 'setDiagnostic', 'standIns', 'reset', 'destroy'] as const) expect(typeof scene[name]).toBe('function');
    expect(scene.standIns()).toEqual(STAND_INS);
    scene.destroy();
  });

  it('fills the canvas with the logical view, with no bar, in each window of Phase 1', () => {
    for (const name of PHASE_1_WINDOWS) {
      const px = windowPx(name);
      const dev = demoScene(aspectOf(name));
      const scene = indexModule.createLevelScene();
      scene.resize(px.width, px.height);
      scene.tick(dev.state, dev.events);
      scene.draw(dev.state, 1);
      const w = world(scene);
      const k = w.scale.x;
      expect(w.scale.y).toBe(k);
      // The view covers the canvas in both directions, and the camera's centre is the canvas's centre.
      expect(dev.state.view.w * k).toBeGreaterThanOrEqual(px.width - 1e-6);
      expect(dev.state.view.h * k).toBeGreaterThanOrEqual(px.height - 1e-6);
      expect(k).toBeCloseTo(Math.max(px.width / dev.state.view.w, px.height / dev.state.view.h), 9);
      expect(w.position.x + dev.state.view.x * k).toBeCloseTo(px.width / 2, 6);
      expect(w.position.y + dev.state.view.y * k).toBeCloseTo(px.height / 2, 6);
      // The ground's field, the first part, reaches past every edge of the canvas.
      const field = laid(scene)[0]!;
      expect(field.position.x * k + w.position.x - (field.scale.x * k) / 2).toBeLessThanOrEqual(0);
      expect(field.position.x * k + w.position.x + (field.scale.x * k) / 2).toBeGreaterThanOrEqual(px.width);
      expect(field.position.y * k + w.position.y - (field.scale.y * k) / 2).toBeLessThanOrEqual(0);
      expect(field.position.y * k + w.position.y + (field.scale.y * k) / 2).toBeGreaterThanOrEqual(px.height);
      scene.destroy();
    }
  });

  it('fills a canvas of another shape than the view too: the larger scale holds, so no bar shows', () => {
    const dev = demoScene(aspectOf('wide'));
    const px = windowPx('phoneUpright');
    const scene = indexModule.createLevelScene();
    scene.resize(px.width, px.height);
    scene.draw(dev.state, 1);
    const k = world(scene).scale.x;
    expect(dev.state.view.w * k).toBeGreaterThanOrEqual(px.width);
    expect(dev.state.view.h * k).toBeCloseTo(px.height, 6);
    scene.destroy();
  });

  it('lays exactly the parts the table gives, in order, each at its place, size, turn, colour and alpha', () => {
    const px = windowPx('wide');
    // Not about the view: the bed is laid at the window itself, by name (the lead's rule of Dec 5, 2026, 7:56 PM MT).
    // A closer view lays the demo's marks across its solids, and the line's cut about a solid (stood-cut.ts) is no part the table gives.
    const dev = demoScene(aspectOf('wide'), undefined, ZOOM_NONE);
    const scene = indexModule.createLevelScene();
    scene.resize(px.width, px.height);
    scene.tick(dev.state, dev.events);
    scene.draw(dev.state, 0.5);
    const want = expectedParts(dev, 0.5, (m) => m.tick(dev.state, dev.events));
    const got = laid(scene);
    expect(got.length).toBe(want.length);
    want.forEach((p, i) => {
      const g = got[i]!;
      expect([g.position.x, g.position.y, g.scale.x, g.scale.y, g.alpha, g.tint]).toEqual([p.x, p.y, p.sx, p.sy, p.alpha, p.colour]);
      expect(g.rotation).toBeCloseTo(p.rot, 12);
    });
    scene.destroy();
  });

  it('lays the flag colour over every stand-in in the `standins` view, and frames the canvas in it', () => {
    const px = windowPx('wide');
    // Not about the view: the bed is laid at the window itself, by name (the lead's rule of Dec 5, 2026, 7:56 PM MT).
    const dev = demoScene(aspectOf('wide'), undefined, ZOOM_NONE);
    const scene = indexModule.createLevelScene();
    scene.resize(px.width, px.height);
    scene.tick(dev.state, dev.events);
    scene.setDiagnostic('standins');
    scene.draw(dev.state, 0.5);
    const want = expectedParts(dev, 0.5, (m) => m.tick(dev.state, dev.events));
    const got = laid(scene);
    expect(got.length).toBe(want.length);
    want.forEach((p, i) => expect(got[i]!.tint).toBe(viewModule.flagged(p.colour)));
    // The flag over white is the flag itself; over any colour no channel is above the flag's.
    expect(viewModule.flagged(0xffffff)).toBe(STAND_IN_FLAG_COLOUR);
    for (const p of want) {
      const t = viewModule.flagged(p.colour);
      for (const shift of [16, 8, 0]) expect((t >>> shift) & 255).toBeLessThanOrEqual((STAND_IN_FLAG_COLOUR >>> shift) & 255);
    }
    const frame = scene.root.children[scene.root.children.length - 1] as Container;
    expect(frame.tint).toBe(STAND_IN_FLAG_COLOUR);
    expect(frame.getLocalBounds().width).toBe(px.width);
    expect(frame.getLocalBounds().height).toBe(px.height);
    // Back to the plain view: the colours are the table's again and the frame is gone.
    scene.setDiagnostic('none');
    scene.draw(dev.state, 0.5);
    laid(scene).forEach((g, i) => expect(g.tint).toBe(want[i]!.colour));
    expect(frame.getLocalBounds().width).toBe(0);
    expect(() => scene.setDiagnostic('no_such_view' as 'none')).toThrow(/no_such_view/);
    scene.destroy();
  });

  it('makes no new object for a body in a picture: the pool holds, at the event cap of the Computer row', () => {
    const px = windowPx('wide');
    const dev = capScene(aspectOf('wide'), 'computer');
    const scene = indexModule.createLevelScene() as InstanceType<ViewModule['LevelView']>;
    scene.resize(px.width, px.height);
    scene.tick(dev.state, dev.events);
    // One round of pictures through a tick: the pool grows to the most parts any of them lays.
    const round = (): void => { for (let i = 0; i < 8; i++) scene.draw(dev.state, i / 8); };
    round();
    const first = scene.counts();
    const objects = world(scene).children.slice();
    expect(first.parts).toBeGreaterThan(dev.state.enemies.length);
    expect(first.pool).toBeGreaterThanOrEqual(first.parts);
    // Every round after it makes nothing: the same objects, in the same places of the pool.
    round();
    round();
    const later = scene.counts();
    expect(later.pool).toBe(first.pool);
    expect(later.dynamicShapes).toBe(first.dynamicShapes);
    expect(world(scene).children.length).toBe(objects.length);
    world(scene).children.forEach((c, i) => expect(c).toBe(objects[i]));
    scene.destroy();
  }, HEAVY_TEST_MS);

  it('gives the same picture for the same run whatever draws came between, and nothing after reset()', () => {
    const px = windowPx('ipad');
    const quiet = madeRun('ipad');
    const busy = madeRun('ipad');
    const a = indexModule.createLevelScene();
    const b = indexModule.createLevelScene();
    a.resize(px.width, px.height);
    b.resize(px.width, px.height);
    const snapshot = (scene: LevelScene) => laid(scene).map((g) => [g.position.x, g.position.y, g.scale.x, g.scale.y, g.rotation, g.alpha, g.tint]);
    for (let i = 0; i < 24; i++) {
      a.tick(quiet.dev.state, quiet.step());
      b.tick(busy.dev.state, busy.step());
      for (let k = 0; k < i % 3; k++) b.draw(busy.dev.state, (k + 1) / 4);
    }
    a.draw(quiet.dev.state, 0.5);
    b.draw(busy.dev.state, 0.5);
    expect(snapshot(b)).toEqual(snapshot(a));
    // After reset() the scene's own marks are gone: it draws as a new scene draws the same state.
    a.reset();
    expect(laid(a).length).toBe(0);
    a.draw(quiet.dev.state, 0.5);
    const fresh = indexModule.createLevelScene();
    fresh.resize(px.width, px.height);
    fresh.draw(quiet.dev.state, 0.5);
    expect(snapshot(a)).toEqual(snapshot(fresh));
    for (const s of [a, b, fresh]) s.destroy();
  });

  it('lays the picture before a step of the zoom over the picture of the tick under Reduce motion, and lets it fade', () => {
    const px = windowPx('wide');
    const dev = demoScene(aspectOf('wide'));
    const state = dev.state;
    const base = state.view.base;
    const end = settingNumber('boss_camera_max_zoom_out');
    const fades = ticksOf(proseNumber('reduce_motion_boss_camera_crossfade_s'));
    const scene = indexModule.createLevelScene();
    scene.resize(px.width, px.height);
    scene.setReduceMotion(true);
    const ghost = scene.root.children[1] as Container;
    const tick = (zoom: number): void => {
      state.clock.tick++;
      state.view.zoom = zoom;
      state.view.w = base.w * zoom;
      state.view.h = base.h * zoom;
      scene.tick(state, []);
    };
    tick(ZOOM_NONE);
    tick(ZOOM_NONE);
    scene.draw(state, 1);
    expect(ghost.visible).toBe(false);
    const scaleBefore = world(scene).scale.x;
    // The step: the picture of the tick at the new scale, and over it the picture before at the old one, whole.
    tick(end);
    scene.draw(state, 0);
    expect(world(scene).scale.x).toBeCloseTo(scaleBefore / end);
    expect(ghost.visible).toBe(true);
    expect(ghost.alpha).toBe(1);
    expect(ghost.scale.x).toBeCloseTo(scaleBefore);
    // The rectangle before was the smaller: it holds parts, and no more than the picture of the tick does.
    const before = (ghost.children as Container[]).filter((c) => c.visible && c.label !== WASH_TURN).length;
    expect(before).toBeGreaterThan(0);
    expect(before).toBeLessThanOrEqual(laid(scene).length);
    // It fades by the tick, is laid once, and is gone when the cross-fade has run.
    const parts = ghost.children.length;
    tick(end);
    scene.draw(state, 0);
    expect(ghost.alpha).toBeCloseTo(1 - 1 / fades);
    expect(ghost.children.length).toBe(parts);
    for (let i = 1; i < fades; i++) tick(end);
    scene.draw(state, 0);
    expect(ghost.visible).toBe(false);
    // With motion nothing is laid over the picture.
    scene.setReduceMotion(false);
    tick(ZOOM_NONE);
    scene.draw(state, 0);
    expect(ghost.visible).toBe(false);
    scene.destroy();
  });

  it('says so when asked for a picture before it has a canvas, or given a canvas of no size', () => {
    const dev = demoScene(aspectOf('wide'));
    const scene = indexModule.createLevelScene();
    expect(() => scene.draw(dev.state, 0)).toThrow(/resize/);
    expect(() => scene.resize(0, 100)).toThrow(/size/);
    scene.destroy();
    scene.destroy();
  });
});
