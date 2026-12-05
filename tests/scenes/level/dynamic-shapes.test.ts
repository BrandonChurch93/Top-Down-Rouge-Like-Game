// The shapes the view makes for their numbers (view.ts, dynamicShape; the mapper's O1546, found by the marks'
// painter: "the scene lets all its made shapes go once it holds more than its set number"). Past the set
// number the view lets go only of the shapes the last picture did not ask for: a shape asked for in every
// picture is made once and stands, whatever is made beside it.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container, Graphics, GraphicsContext } from 'pixi.js';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { riderRadius } from '../../../src/scenes/level/kinds';
import { solidCircle } from '../../../src/sim/contract/index';
import type { Solid, State } from '../../../src/sim/contract/index';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

type ViewModule = typeof import('../../../src/scenes/level/view');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let pixi: Pixi;

beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });
  viewModule = await import('../../../src/scenes/level/view');
});

/** The machine's time for a test that draws the view (the lead's rule of Dec 4, 2026, 1:22 AM MT). No number of the game. */
const TEST_MS = 60_000;
/** The test's own colours, by which its two parts are found among the picture's. No number of the game. */
const STEADY_TINT = 0x123456;
const MOVING_TINT = 0x654321;
/** The inner share of the test's steady ring. No number of the game. */
const STEADY_SHARE = 1 / 2;
/** How many pictures past the set number the test draws. No number of the game. */
const PAST = 8;

/** The picture's number, which the moving ring's inner share is made of: a new shape every picture. */
let nth = 0;
const movingShare = (n: number, of: number): number => (n + 1) / (of + 2);

const painter: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  sink.add('annulus', item.x, item.y, item.size, item.size, 0, STEADY_TINT, 1, STEADY_SHARE, 0);
  sink.add('annulus', item.x, item.y, item.size, item.size, 0, MOVING_TINT, 1, movingShare(nth, pictures()), 0);
};
const pictures = (): number => viewModule.DYNAMIC_SHAPES_KEPT + PAST;

afterEach(() => {
  unregister('solid', 'small', ANY);
  nth = 0;
});

interface Bed { state: State; scene: InstanceType<ViewModule['LevelView']> }

function bed(): Bed {
  register('solid', 'small', ANY, painter);
  const window = PHASE_1_WINDOWS[0];
  const dev = demoScene(aspectOf(window));
  const state = dev.state;
  const v = state.view;
  state.enemies = [];
  state.hazards = [];
  const r = settingNumber('prop_small_radius_L');
  const solid: Solid = { id: 1, class: 'small', shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, r) };
  state.field.solids = [solid];
  // The knight before the solid and clear of it: it gives way to nothing and is laid by its painter alone.
  state.rider.pos = { x: solid.shape.x, y: solid.shape.y + solid.shape.r + riderRadius() * 4 };
  state.rider.prev = { ...state.rider.pos };
  const px = windowPx(window);
  const scene = new viewModule.LevelView();
  scene.resize(px.width, px.height);
  scene.tick(state, []);
  return { state, scene };
}

/** One picture more; the shapes its steady and its moving part wear. */
function drawn(b: Bed): { steady: GraphicsContext; moving: GraphicsContext } {
  b.state.clock.tick++;
  b.scene.tick(b.state, []);
  b.scene.draw(b.state, 1);
  nth++;
  const world = b.scene.root.children[0] as Container;
  const shown = (world.children as Container[]).filter((c): c is Graphics => c.visible && c instanceof pixi.Graphics);
  const steady = shown.filter((g) => g.tint === STEADY_TINT);
  const moving = shown.filter((g) => g.tint === MOVING_TINT);
  expect(steady.length).toBe(1);
  expect(moving.length).toBe(1);
  return { steady: steady[0]!.context, moving: moving[0]!.context };
}

describe('the shapes the view makes for their numbers', () => {
  it('a shape asked for in every picture is made once and stands past the set number, while a new shape is made beside it every picture; the shapes no picture asks for any more are let go', () => {
    const b = bed();
    const first = drawn(b);
    const before = b.scene.counts().dynamicShapes;
    const seen = new Set<GraphicsContext>([first.moving]);
    let most = before;
    for (let i = 1; i < pictures(); i++) {
      const now = drawn(b);
      // The steady shape is the one made at the first picture, at every picture.
      expect(now.steady).toBe(first.steady);
      // The moving one is new each picture (the test's own control: the set number is passed by new shapes).
      expect(seen.has(now.moving)).toBe(false);
      seen.add(now.moving);
      most = Math.max(most, b.scene.counts().dynamicShapes);
    }
    expect(seen.size).toBe(pictures());
    // The set number was passed, and what is kept past it is not every shape ever made.
    expect(most).toBeGreaterThan(viewModule.DYNAMIC_SHAPES_KEPT);
    expect(b.scene.counts().dynamicShapes).toBeLessThan(before + pictures() - 1);
    b.scene.destroy();
  }, TEST_MS);
});
