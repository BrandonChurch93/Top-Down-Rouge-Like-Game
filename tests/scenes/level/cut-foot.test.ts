// `cutFoot`, the twelfth number of a sink's `picture` (the contract's builder's sentence of Dec 5, 2026, on
// agent/contract-t48 461e781b, src/contracts/world.ts, WorldSink.picture; the lead's ruling of 9:15 AM MT): "the
// share of the whole frame's height that is NOT drawn, taken from the frame's own lower edge (its foot, in the
// frame's own space: before the mirror and before the turn ...). What is left is drawn exactly where it lies
// when the frame is drawn whole ... nothing is moved, scaled or stretched to fill the cut ... 0 or absent: the
// frame whole, as before this word. 1 or more: nothing is drawn ... The sink holds it into 0 to 1. The sink of
// the draw reads it (the scene's, src/scenes/level/view.ts)."
// The word is not on this main's contract yet: the test's painter says the twelfth number through a type of
// its own.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container, Sprite, Texture } from 'pixi.js';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { riderRadius } from '../../../src/scenes/level/kinds';
import { solidCircle } from '../../../src/sim/contract/index';
import type { Solid, State } from '../../../src/sim/contract/index';
import { WASH_TURN } from '../../../src/scenes/level/wash';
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
const FRAME = 'test/cut-foot';
const WHITE = 0xffffff;
/** The test's own sheet and the frame in it, in pixels: a frame that is not the whole sheet. No number of the game. */
const SHEET = { w: 256, h: 256 };
const IN_SHEET = { x: 32, y: 48, w: 120, h: 160 };
/** The test's own picture: this many of the solid's radius wide and high, and its anchor in the frame. No number of the game. */
const WIDE = 6;
const HIGH = 8;
const AX = 1 / 2;
const AY = 3 / 4;
/** The test's own shares of the frame's height that are not drawn, and its turn. No number of the game. */
const QUARTER = 1 / 4;
const MOST = 7 / 8;
const TURN = Math.PI / 16;
/** How near two places of the ground are held, in L, and two rows of the sheet, in pixels. No number of the game. */
const NEAR = 1e-9;

/** `picture` with the twelfth number, as the contract's sentence gives it. */
type PictureCut = (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean, cutFoot?: number) => void;

/** What the test's painter says this picture: the cut (undefined: eleven numbers, as before the word), the mirror down, the turn. */
const say: { cut: number | undefined; down: boolean; rot: number } = { cut: undefined, down: false, rot: 0 };

const painter: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  const sx = WIDE * item.size;
  const sy = (say.down ? -1 : 1) * HIGH * item.size;
  if (say.cut === undefined) sink.picture(FRAME, item.x, item.y, sx, sy, say.rot, WHITE, 1, AX, AY);
  else (sink.picture as PictureCut)(FRAME, item.x, item.y, sx, sy, say.rot, WHITE, 1, AX, AY, false, say.cut);
};

let frameTexture: Texture;
afterEach(() => {
  unregister('solid', 'small', ANY);
  viewModule.setFrameSource(null);
  say.cut = undefined;
  say.down = false;
  say.rot = 0;
});

interface Bed { state: State; scene: InstanceType<ViewModule['LevelView']>; solid: Solid; r: number }

function bed(): Bed {
  register('solid', 'small', ANY, painter);
  const source = new pixi.TextureSource({ width: SHEET.w, height: SHEET.h });
  frameTexture = new pixi.Texture({ source, frame: new pixi.Rectangle(IN_SHEET.x, IN_SHEET.y, IN_SHEET.w, IN_SHEET.h) });
  viewModule.setFrameSource((name) => (name === FRAME ? frameTexture : null));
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
  state.rider.pos = { x: solid.shape.x, y: solid.shape.y + solid.shape.r + riderRadius() * (HIGH + 2) };
  state.rider.prev = { ...state.rider.pos };
  const px = windowPx(window);
  const scene = new viewModule.LevelView();
  scene.resize(px.width, px.height);
  scene.tick(state, []);
  return { state, scene, solid, r };
}

function drawn(b: Bed): Sprite[] {
  b.state.clock.tick++;
  b.scene.tick(b.state, []);
  b.scene.draw(b.state, 1);
  const world = b.scene.root.children[0] as Container;
  return (world.children as Container[]).filter((c): c is Sprite => c.visible && c.label !== WASH_TURN && c instanceof pixi.Sprite && (c as Sprite).texture.source === frameTexture.source);
}

/** Where the frame's pixel (u, v), from the frame's top left, lies on the ground when the frame is drawn WHOLE as the painter lays it. */
function whole(b: Bed, u: number, v: number): { x: number; y: number } {
  const kx = (WIDE * b.r) / IN_SHEET.w;
  const ky = ((say.down ? -1 : 1) * HIGH * b.r) / IN_SHEET.h;
  const ox = (u - AX * IN_SHEET.w) * kx;
  const oy = (v - AY * IN_SHEET.h) * ky;
  const c = Math.cos(say.rot);
  const s = Math.sin(say.rot);
  return { x: b.solid.shape.x + ox * c - oy * s, y: b.solid.shape.y + ox * s + oy * c };
}

/** The one sprite shown is the frame less its lowest `cut` of the height, each pixel left where the whole frame has it. */
function expectCut(b: Bed, shown: Sprite[], cut: number): void {
  expect(shown.length).toBe(1);
  const p = shown[0]!;
  expect(p.texture).not.toBe(frameTexture);
  const f = p.texture.frame;
  // Of the frame: every column, and the rows from its top down to the cut; nothing of the sheet beside the frame.
  expect(f.x).toBe(IN_SHEET.x);
  expect(f.width).toBe(IN_SHEET.w);
  // The frame's top row, NEAR as the height beside it is: the view counts a piece's rows back from the picture's
  // place on the ground (src/scenes/level/view.ts, piece: py + (y0 - y) / ky), and that place moves with the start
  // view; at 0.67 a frame mirrored down the screen comes back a float's last place off the sheet's row
  // (48.00000000000003 for 48; row O3283). The columns stay exact: the cut holds them to the frame's own sides.
  expect(Math.abs(f.y - IN_SHEET.y)).toBeLessThan(NEAR);
  expect(Math.abs(f.height - IN_SHEET.h * (1 - cut))).toBeLessThan(NEAR);
  // Not moved, not scaled, not stretched: the size of a pixel, the mirror and the turn are the whole frame's ...
  expect(Math.abs(p.scale.x - (WIDE * b.r) / IN_SHEET.w)).toBeLessThan(NEAR);
  expect(Math.abs(p.scale.y - ((say.down ? -1 : 1) * HIGH * b.r) / IN_SHEET.h)).toBeLessThan(NEAR);
  expect(p.rotation).toBe(say.rot);
  expect(p.alpha).toBe(1);
  // ... and the piece's own corner (the frame's top left pixel) lies where the whole frame has it.
  const corner = whole(b, 0, 0);
  const ax = p.anchor.x * f.width;
  const ay = p.anchor.y * f.height;
  const c = Math.cos(p.rotation);
  const s = Math.sin(p.rotation);
  const x = p.position.x + (-ax * p.scale.x) * c - (-ay * p.scale.y) * s;
  const y = p.position.y + (-ax * p.scale.x) * s + (-ay * p.scale.y) * c;
  expect(Math.abs(x - corner.x)).toBeLessThan(NEAR);
  expect(Math.abs(y - corner.y)).toBeLessThan(NEAR);
}

describe('the view reads cutFoot, the twelfth number of a picture', () => {
  it('absent, 0 and under 0: the frame whole, one sprite that wears the frame itself (the red control)', () => {
    const b = bed();
    for (const cut of [undefined, 0, -QUARTER]) {
      say.cut = cut;
      const shown = drawn(b);
      expect(shown.length).toBe(1);
      expect(shown[0]!.texture).toBe(frameTexture);
    }
    b.scene.destroy();
  }, TEST_MS);

  it('a share between: the frame less that share of its height from its own lower edge, the rest where the whole frame has it; and whole again the picture after', () => {
    const b = bed();
    for (const cut of [QUARTER, MOST]) {
      say.cut = cut;
      expectCut(b, drawn(b), cut);
    }
    say.cut = undefined;
    const again = drawn(b);
    expect(again.length).toBe(1);
    expect(again[0]!.texture).toBe(frameTexture);
    b.scene.destroy();
  }, TEST_MS);

  it('the foot is the frame\'s own: mirrored down the screen, and turned, the same rows of the frame go', () => {
    const b = bed();
    say.cut = QUARTER;
    say.down = true;
    expectCut(b, drawn(b), QUARTER);
    say.down = false;
    say.rot = TURN;
    expectCut(b, drawn(b), QUARTER);
    say.down = true;
    expectCut(b, drawn(b), QUARTER);
    b.scene.destroy();
  }, TEST_MS);

  it('1 and more: nothing is drawn', () => {
    const b = bed();
    for (const cut of [1, 1 + QUARTER]) {
      say.cut = cut;
      expect(drawn(b).length).toBe(0);
    }
    b.scene.destroy();
  }, TEST_MS);
});
