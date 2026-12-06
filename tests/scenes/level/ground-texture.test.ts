// THE ONE TEXTURE OF THE GROUND LOOKS (the lead's order of Dec 5, 2026, 8:18 PM MT; src/scenes/level/ground-cap.ts):
// the layer of the ground looks of the tick's own picture is drawn into ONE texture the scene owns, sized to
// the layer's rectangle on the screen in steps, grown and shrunk with it, destroyed when no ground look stands
// and at reset, and shown by one picture at the cap's strength (kinds.ts, groundShownAt) on the rectangle's
// own pixels. Here: the view's own bookkeeping, with no canvas. What the card holds on a ride (how many
// textures are drawn into, and their sides) is counted on the dev page (src/scenes/level/dev/ground-textures.mjs).
// No number of the game is typed: the step is the module's own, the strength the data's, every length the
// knight's radius or the window's.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container } from 'pixi.js';
import { settingNumber } from '../../../src/data/index';
import { ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, State, WeaponShape } from '../../../src/sim/contract/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { CAP_SHOWN, CAP_STEP_PX, CAP_TURN, capSide } from '../../../src/scenes/level/ground-step';
import { GROUND_SHAPE_LOOKS, groundShownAt, riderRadius } from '../../../src/scenes/level/kinds';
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

const R = riderRadius();
/** The slack of a product of floats, in pixels of the screen: no number of the game. */
const SLACK_PX = 1e-6;
/** A turn of the whole scene the test lays to stand for a shake's roll, in radians: the test's own, no number of the game. */
const TEST_ROLL = 0.05;

function laid(state: State, id: number, weapon: string, shape: AnyShape): WeaponShape {
  const tick = state.clock.tick;
  const sh: WeaponShape = { id, slot: 0, weapon, form: 'base', from: tick, until: tick + ticksOf(settingNumber('arrival_grace_s')), phase: 'live', shape };
  state.shapes.push(sh);
  return sh;
}

/** The demo scene in a window, with one ground look of the radius `r` at the knight (0: none) and no other shape. */
function bed(name: string, r: number) {
  const dev = demoScene(aspectOf(name));
  const size = windowPx(name);
  const scene = new viewModule.LevelView();
  scene.resize(size.width, size.height);
  const set = (radius: number): void => {
    dev.state.shapes = [];
    if (radius > 0) laid(dev.state, 1, GROUND_SHAPE_LOOKS[0]!, { kind: 'circle', x: dev.state.rider.pos.x, y: dev.state.rider.pos.y, r: radius });
  };
  set(r);
  scene.tick(dev.state, dev.events);
  scene.draw(dev.state, 0);
  return { dev, scene, size, set };
}

const boxOf = (scene: { root: Container }): Container => scene.root.children[0] as Container;
const layerOf = (scene: { root: Container }): Container | undefined => (boxOf(scene).children as Container[]).find((c) => c.label === viewModule.GROUND_LAYER);

/** The layer's rectangle on the canvas in whole pixels, read from the layer itself: its own bounds cut to the canvas. */
function rectOf(layer: Container, size: { width: number; height: number }): { x: number; y: number; w: number; h: number } {
  const b = layer.getBounds();
  const x0 = Math.max(0, Math.floor(b.minX)), y0 = Math.max(0, Math.floor(b.minY));
  const x1 = Math.min(size.width, Math.ceil(b.maxX)), y1 = Math.min(size.height, Math.ceil(b.maxY));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

describe('the step of the texture\'s sides', () => {
  it('a side is the next whole step at or over the rectangle\'s: never under it, never a whole step over it', () => {
    expect(Number.isInteger(CAP_STEP_PX)).toBe(true);
    expect(CAP_STEP_PX).toBeGreaterThan(0);
    for (let px = 1; px <= CAP_STEP_PX * 4; px++) {
      const side = capSide(px);
      expect(side % CAP_STEP_PX, String(px)).toBe(0);
      expect(side, String(px)).toBeGreaterThanOrEqual(px);
      expect(side - px, String(px)).toBeLessThan(CAP_STEP_PX);
    }
    // RED CONTROL: the engine's pool rounds a side up to the next power of two, which is a whole step and
    // more over a side one pixel past a power of two that is some steps long.
    const past = CAP_STEP_PX * 4 + 1;
    expect(2 ** Math.ceil(Math.log2(past)) - past).toBeGreaterThan(CAP_STEP_PX);
    expect(capSide(past) - past).toBeLessThan(CAP_STEP_PX);
  });

  it('throws by name on a side of nothing', () => {
    expect(() => capSide(0)).toThrow(/above 0/);
    expect(() => capSide(Number.NaN)).toThrow(/above 0/);
  });
});

describe('the one texture of the ground looks', () => {
  for (const name of PHASE_1_WINDOWS) {
    it(`${name}: a ground look stands: one texture, its sides the rectangle's rounded up one step, between two turns of the cap, shown right after by one picture at the cap's strength on the rectangle's own pixels`, () => {
      const { dev, scene, size } = bed(name, R * 2);
      // Twice: the second picture finds the texture of the first.
      for (let round = 0; round < 2; round++) {
        if (round > 0) scene.draw(dev.state, 0);
        const layer = layerOf(scene)!;
        expect(layer.visible).toBe(true);
        // No filter of the engine stands on the layer: no texture of the engine's pool is drawn into for it.
        expect((layer.filters as unknown as unknown[] | null) ?? []).toEqual([]);
        const got = scene.groundTexture();
        expect(got.made).toBe(1);
        expect(got.gone).toBe(0);
        const now = got.now!;
        const rect = rectOf(layer, size);
        expect(rect.w).toBeGreaterThan(0);
        expect(rect.h).toBeGreaterThan(0);
        expect([now.x, now.y, now.w, now.h]).toEqual([rect.x, rect.y, rect.w, rect.h]);
        expect([now.textureWide, now.textureHigh]).toEqual([capSide(rect.w), capSide(rect.h)]);
        expect(now.textureWide - rect.w).toBeLessThan(CAP_STEP_PX);
        expect(now.textureHigh - rect.h).toBeLessThan(CAP_STEP_PX);
        // In the picture's box: [the cap's turn, the layer, the cap's turn, the cap's picture], all shown.
        const kids = boxOf(scene).children as Container[];
        const at = kids.indexOf(layer);
        expect([kids[at - 1]!.label, kids[at + 1]!.label, kids[at + 2]!.label]).toEqual([CAP_TURN, CAP_TURN, CAP_SHOWN]);
        expect([kids[at - 1]!.visible, kids[at + 1]!.visible, kids[at + 2]!.visible]).toEqual([true, true, true]);
        expect(kids.filter((c) => c.label === CAP_TURN).length).toBe(2);
        expect(kids.filter((c) => c.label === CAP_SHOWN).length).toBe(1);
        const pic = kids[at + 2] as InstanceType<Pixi['Sprite']>;
        expect(pic).toBeInstanceOf(pixi.Sprite);
        expect(pic.alpha).toBe(groundShownAt());
        expect(pic.blendMode).toBe('normal');
        expect([pic.texture.source.pixelWidth, pic.texture.source.pixelHeight]).toEqual([now.textureWide, now.textureHigh]);
        // A pixel of the texture on a pixel of the screen, its first corner on the rectangle's.
        const m = pic.getGlobalTransform(new pixi.Matrix(), false);
        expect(Math.abs(m.a - 1) + Math.abs(m.b) + Math.abs(m.c) + Math.abs(m.d - 1)).toBeLessThan(SLACK_PX);
        expect(Math.abs(m.tx - rect.x) + Math.abs(m.ty - rect.y)).toBeLessThan(SLACK_PX);
      }
      scene.destroy();
    });
  }

  it('the picture stays on the screen\'s own pixels where the whole scene is turned (a shake\'s roll): the rectangle is the turned layer\'s', () => {
    const { dev, scene, size } = bed(PHASE_1_WINDOWS[0], R * 2);
    const flat = scene.groundTexture().now!;
    scene.root.rotation = TEST_ROLL;
    scene.draw(dev.state, 0);
    const layer = layerOf(scene)!;
    const now = scene.groundTexture().now!;
    const rect = rectOf(layer, size);
    // The bed bites: the turned layer lies elsewhere than the flat one.
    expect([flat.x, flat.y]).not.toEqual([now.x, now.y]);
    const kids = boxOf(scene).children as Container[];
    const pic = kids[kids.indexOf(layer) + 2]!;
    const m = pic.getGlobalTransform(new pixi.Matrix(), false);
    expect(Math.abs(m.a - 1) + Math.abs(m.b) + Math.abs(m.c) + Math.abs(m.d - 1)).toBeLessThan(SLACK_PX);
    // The canvas is the scene's own: turned with it. The rectangle is the layer's bounds within it, on whole pixels.
    expect(now.w).toBeGreaterThan(0);
    expect(now.x).toBeGreaterThanOrEqual(Math.floor(layer.getBounds().minX));
    expect(now.x + now.w).toBeLessThanOrEqual(Math.ceil(layer.getBounds().maxX));
    expect(Math.abs(m.tx - now.x) + Math.abs(m.ty - now.y)).toBeLessThan(SLACK_PX);
    expect(rect.w).toBeGreaterThan(0);
    scene.destroy();
  });

  it('it grows and shrinks with the rectangle, one texture all the while; a look larger than the window is held to the canvas', () => {
    const name = PHASE_1_WINDOWS[0];
    const { dev, scene, size, set } = bed(name, R);
    const sides: number[][] = [];
    const longest = Math.max(dev.state.view.w, dev.state.view.h);
    for (const r of [R, R * 4, longest, R * 4, R]) {
      set(r);
      scene.draw(dev.state, 0);
      const got = scene.groundTexture();
      const rect = rectOf(layerOf(scene)!, size);
      expect([got.now!.textureWide, got.now!.textureHigh], String(r)).toEqual([capSide(rect.w), capSide(rect.h)]);
      expect(got.made, String(r)).toBe(1);
      expect(got.gone, String(r)).toBe(0);
      sides.push([got.now!.textureWide, got.now!.textureHigh]);
    }
    // It grew, and it came back: the small look's texture after the large one is the small look's again.
    expect(sides[1]![0]!).toBeGreaterThan(sides[0]![0]!);
    expect(sides[4]).toEqual(sides[0]);
    expect(sides[3]).toEqual(sides[1]);
    // The look over the whole window: the canvas's own sides, one step up, and no more.
    expect(sides[2]).toEqual([capSide(size.width), capSide(size.height)]);
    scene.destroy();
  });

  it('no ground look stands: no texture stands, and the cap\'s turns and its picture are not shown; the next ground look makes one anew; reset destroys it', () => {
    const { dev, scene, set } = bed(PHASE_1_WINDOWS[0], R * 2);
    expect(scene.groundTexture().now).not.toBeNull();
    const capNodes = (): Container[] => (boxOf(scene).children as Container[]).filter((c) => c.label === CAP_TURN || c.label === CAP_SHOWN);
    expect(capNodes().length).toBeGreaterThan(0);
    set(0);
    scene.draw(dev.state, 0);
    expect(scene.groundTexture()).toEqual({ now: null, made: 1, gone: 1 });
    expect(capNodes().map((c) => c.visible)).toEqual(capNodes().map(() => false));
    expect(layerOf(scene)!.visible).toBe(false);
    set(R * 2);
    scene.draw(dev.state, 0);
    expect(scene.groundTexture().now).not.toBeNull();
    expect([scene.groundTexture().made, scene.groundTexture().gone]).toEqual([2, 1]);
    scene.reset();
    expect(scene.groundTexture()).toEqual({ now: null, made: 2, gone: 2 });
    expect(capNodes().map((c) => c.visible)).toEqual(capNodes().map(() => false));
    scene.destroy();
  });

  it('destroy lets the texture go', () => {
    const { scene } = bed(PHASE_1_WINDOWS[0], R * 2);
    expect(scene.groundTexture().made).toBe(1);
    scene.destroy();
    expect(scene.groundTexture()).toEqual({ now: null, made: 1, gone: 1 });
  });

  it('RED CONTROL: laid plainly (a dev page\'s switch, nothing of the game\'s) the layer is drawn into no texture; switched on again the next picture has one', () => {
    viewModule.setGroundCapped(false);
    try {
      const { dev, scene } = bed(PHASE_1_WINDOWS[0], R * 2);
      expect(layerOf(scene)!.visible).toBe(true);
      expect(scene.groundTexture()).toEqual({ now: null, made: 0, gone: 0 });
      viewModule.setGroundCapped(true);
      scene.draw(dev.state, 0);
      expect(scene.groundTexture().now).not.toBeNull();
      scene.destroy();
    } finally {
      viewModule.setGroundCapped(true);
    }
  });
});
