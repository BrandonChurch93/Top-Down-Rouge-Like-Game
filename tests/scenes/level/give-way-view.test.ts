// The view cuts a solid's picture where it gives way (the lead's ruling of Dec 4, 2026, 2:18 PM MT: (1) "THE
// FOOT OF A SOLID IS NEVER THINNED", (2) "A LONG SOLID GIVES WAY ONLY WHERE THE THING BEHIND IT LIES", (5) the
// knight "is laid under the thinned part ...; the foot covers nothing of him"): view.ts, piece. Each piece is
// a sprite that wears a window on the frame's own sheet, so the pieces together are the picture: the same
// pixels of the sheet at the same places of the ground, edge to edge, none twice.
// The view's own bookkeeping, with no canvas: what the pixels are is looked at on the sheet of the hand-in
// (work/reports/scene_builder.md). No number of the game is typed: the shares are read from the data, every
// length is the solid's radius, and the sheet and the frame are the test's own.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Container, Sprite, Texture } from 'pixi.js';
import type { WorldItem, WorldPainter, WorldSink } from '../../../src/contracts/world';
import { settingNumber } from '../../../src/data/index';
import { PHASE_1_BODIES, demoScene, placeBody } from '../../../src/scenes/level/dev/demo-state';
import { FOOT_RAMP_STEPS } from '../../../src/scenes/level/give-way';
import { riderRadius, solidGivesS, solidOverKnightShare, solidSeenThroughShare } from '../../../src/scenes/level/kinds';
import { solidCapsule, solidCircle, ticksOf } from '../../../src/sim/contract/index';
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
const FRAME = 'test/solid';
const WHITE = 0xffffff;
/** The test's own sheet and the frame in it, in pixels: a frame that is not the whole sheet, so a window on it is told from the sheet. No number of the game. */
const SHEET = { w: 256, h: 256 };
const IN_SHEET = { x: 32, y: 48, w: 120, h: 160 };
/** The test's own picture of a round solid: this many of its radius wide and high over its anchor; a long one's is as long as the solid. No number of the game. */
const WIDE = 6;
const HIGH = 8;
const LONG = 24;
/** The test's turned wall: its spine and its picture stand this far off the level, in radians. No number of the game. */
const TURN = Math.PI / 16;
/** Pixels of the sheet two sums are held equal to. No number of the game. */
const CLOSE = 6;

const painter: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  const wide = item.x2 !== 0 ? 2 * (Math.hypot(item.x2, item.y2) + item.size) : WIDE * item.size;
  // A wall's picture is turned as its spine runs (as the floors' walls are: src/world/floors/solids.ts).
  sink.picture(FRAME, item.x, item.y, wide, HIGH * item.size, Math.atan2(item.y2, item.x2), WHITE, 1, 0.5, 1);
};

let frameTexture: Texture;
afterEach(() => {
  for (const look of ['small', 'long']) unregister('solid', look, ANY);
  viewModule.setFrameSource(null);
});

interface Bed { state: State; scene: InstanceType<ViewModule['LevelView']>; solid: Solid }

function bed(long: boolean, turn = 0): Bed {
  register('solid', long ? 'long' : 'small', ANY, painter);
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
  const solid: Solid = long
    ? { id: 1, class: 'long', shape: solidCapsule(v.x, v.y + v.h / 4, LONG * r, 2 * r, 0) }
    : { id: 1, class: 'small', shape: solidCircle(v.x + v.w / 4, v.y + v.h / 8, r) };
  if (turn !== 0 && solid.shape.kind === 'capsule') {
    const half = Math.hypot(solid.shape.hx, solid.shape.hy);
    solid.shape = { ...solid.shape, hx: half * Math.cos(turn), hy: half * Math.sin(turn) };
  }
  state.field.solids = [solid];
  // The knight before the solid and clear of it.
  state.rider.pos = { x: solid.shape.x, y: solid.shape.y + solid.shape.r + riderRadius() * 2 };
  state.rider.prev = { ...state.rider.pos };
  const px = windowPx(window);
  const scene = new viewModule.LevelView();
  scene.resize(px.width, px.height);
  scene.tick(state, []);
  return { state, scene, solid };
}

function settle(b: Bed): void {
  for (let i = 0; i <= ticksOf(solidGivesS()); i++) {
    b.state.clock.tick++;
    b.scene.tick(b.state, []);
  }
  b.scene.draw(b.state, 1);
}

const world = (scene: { root: Container }): Container => scene.root.children[0] as Container;
/** The sprites shown that wear the test's sheet, in the order drawn. */
function pieces(b: Bed): Sprite[] {
  return (world(b.scene).children as Container[]).filter((c): c is Sprite => c.visible && c.label !== WASH_TURN && c instanceof pixi.Sprite && (c as Sprite).texture.source === frameTexture.source);
}
/** The place among the box's children of the first sprite shown that wears no piece of the test's sheet and lies after `after`: none here but the knight's where he is painted; -1 where none. */
const at = (b: Bed, node: Container): number => world(b.scene).children.indexOf(node);

/** A piece in the frame's own pixels (from the frame's top left) and on the ground, in L. */
interface Cut { u0: number; v0: number; u1: number; v1: number; x0: number; y0: number; x1: number; y1: number; alpha: number }
function cutOf(s: Sprite): Cut {
  const f = s.texture.frame;
  const u0 = f.x - IN_SHEET.x;
  const v0 = f.y - IN_SHEET.y;
  return { u0, v0, u1: u0 + f.width, v1: v0 + f.height, x0: s.position.x, y0: s.position.y, x1: s.position.x + f.width * s.scale.x, y1: s.position.y + f.height * s.scale.y, alpha: s.alpha };
}

/** The pixels of the frame the cuts cover, each counted once: their areas summed, less nothing where none lies on another. */
function covered(cuts: Cut[]): { area: number; overlap: number } {
  let area = 0;
  let overlap = 0;
  cuts.forEach((c, i) => {
    area += (c.u1 - c.u0) * (c.v1 - c.v0);
    for (const d of cuts.slice(i + 1)) {
      const w = Math.min(c.u1, d.u1) - Math.max(c.u0, d.u0);
      const h = Math.min(c.v1, d.v1) - Math.max(c.v0, d.v0);
      if (w > 0 && h > 0) overlap += w * h;
    }
  });
  return { area, overlap };
}

describe('the view cuts a solid\'s picture where it gives way', () => {
  it('draws a whole solid as one sprite that wears the frame itself', () => {
    const b = bed(false);
    settle(b);
    const shown = pieces(b);
    expect(shown.length).toBe(1);
    expect(shown[0]!.texture).toBe(frameTexture);
    expect(shown[0]!.alpha).toBe(1);
    b.scene.destroy();
  }, TEST_MS);

  it('(1) a round solid a body is hidden behind: the foot whole, FOOT_RAMP_STEPS steps over it, the rest at the share; the pieces are the picture, each pixel once, each at its own place of the ground', () => {
    const b = bed(false);
    const s = b.solid.shape;
    placeBody(b.state, PHASE_1_BODIES[0]!, s.x, s.y - s.r * 2);
    settle(b);
    const shown = pieces(b);
    expect(shown.length).toBe(2 + FOOT_RAMP_STEPS);
    for (const p of shown) expect(p.texture).not.toBe(frameTexture);
    const cuts = shown.map(cutOf).sort((p, q) => p.v0 - q.v0);
    // Together they are the frame, each pixel once.
    const { area, overlap } = covered(cuts);
    expect(area).toBeCloseTo(IN_SHEET.w * IN_SHEET.h, CLOSE);
    expect(overlap).toBe(0);
    // Each lies where the whole picture has those pixels: its anchor's (0.5, 1) on the solid's place.
    const kx = WIDE * s.r / IN_SHEET.w;
    const ky = HIGH * s.r / IN_SHEET.h;
    for (const c of cuts) {
      expect(c.x0).toBeCloseTo(s.x - WIDE * s.r / 2 + c.u0 * kx, CLOSE);
      expect(c.y0).toBeCloseTo(s.y - HIGH * s.r + c.v0 * ky, CLOSE);
      expect(c.x1 - c.x0).toBeCloseTo((c.u1 - c.u0) * kx, CLOSE);
      expect(c.y1 - c.y0).toBeCloseTo((c.v1 - c.v0) * ky, CLOSE);
    }
    // The lowest is the foot: from the top of the solid's ground shape down, whole. The topmost is at the share; the ramp between rises toward the foot.
    const foot = cuts[cuts.length - 1]!;
    expect(foot.alpha).toBe(1);
    expect(foot.y0).toBeCloseTo(s.y - s.r, CLOSE);
    expect(foot.y1).toBeCloseTo(s.y, CLOSE);
    expect(cuts[0]!.alpha).toBeCloseTo(solidSeenThroughShare(), CLOSE);
    for (let i = 1; i < cuts.length; i++) expect(cuts[i]!.alpha).toBeGreaterThan(cuts[i - 1]!.alpha);
    // Whole again once the body is gone: one sprite, the frame itself, at its whole strength.
    b.state.enemies = [];
    settle(b);
    const again = pieces(b);
    expect(again.length).toBe(1);
    expect(again[0]!.texture).toBe(frameTexture);
    expect(again[0]!.alpha).toBe(1);
    b.scene.destroy();
  }, TEST_MS);

  it('(2) a long solid a body is hidden behind: whole along its length but before the body; the pieces are the picture, each pixel once, and the foot whole from end to end', () => {
    const b = bed(true);
    const s = b.solid.shape;
    const x0 = s.x - LONG * s.r / 2;
    const e = placeBody(b.state, PHASE_1_BODIES[0]!, x0 + LONG * s.r / 4, s.y - s.r * 2);
    settle(b);
    const cuts = pieces(b).map(cutOf);
    const { area, overlap } = covered(cuts);
    expect(area).toBeCloseTo(IN_SHEET.w * IN_SHEET.h, CLOSE);
    expect(overlap).toBe(0);
    // The foot: every piece that reaches the picture's lower edge is whole, and together they run from end to end.
    const feet = cuts.filter((c) => Math.abs(c.v1 - IN_SHEET.h) < 1 / 2);
    expect(feet.every((c) => c.alpha === 1)).toBe(true);
    expect(feet.reduce((sum, c) => sum + (c.u1 - c.u0), 0)).toBeCloseTo(IN_SHEET.w, CLOSE);
    // Over the foot: at the share right before the body, whole at both ends of the wall.
    const over = cuts.filter((c) => Math.abs(c.v0) < 1 / 2);
    const before = over.find((c) => c.x0 <= e.pos.x && c.x1 >= e.pos.x)!;
    expect(before.alpha).toBeCloseTo(solidSeenThroughShare(), CLOSE);
    const ends = [over.find((c) => Math.abs(c.u0) < 1 / 2)!, over.find((c) => Math.abs(c.u1 - IN_SHEET.w) < 1 / 2)!];
    for (const end of ends) expect(end.alpha).toBe(1);
    // Most of the part over the foot stands whole.
    const whole = over.filter((c) => c.alpha === 1).reduce((sum, c) => sum + (c.u1 - c.u0), 0);
    expect(whole).toBeGreaterThan(IN_SHEET.w / 2);
    b.scene.destroy();
  }, TEST_MS);

  it('(2) a wall whose picture is turned: every piece is turned as the picture and lies where the whole picture has those pixels; the pieces are the picture, each pixel once, and the stretch before the body alone is thinned', () => {
    const b = bed(true, TURN);
    const s = b.solid.shape;
    if (s.kind !== 'capsule') throw new Error('the test\'s wall is long');
    const turn = Math.atan2(s.hy, s.hx);
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const long = 2 * (Math.hypot(s.hx, s.hy) + s.r);
    // The knight before the wall and clear of it, across its spine.
    b.state.rider.pos = { x: s.x - sin * (s.r + riderRadius() * 2), y: s.y + cos * (s.r + riderRadius() * 2) };
    b.state.rider.prev = { ...b.state.rider.pos };
    // A body behind the wall, a quarter of its length from its left end, close over the foot.
    const along = -long / 4;
    const across = -s.r * 2;
    placeBody(b.state, PHASE_1_BODIES[0]!, s.x + along * cos - across * sin, s.y + along * sin + across * cos);
    settle(b);
    const shown = pieces(b);
    expect(shown.length).toBeGreaterThan(1);
    for (const p of shown) expect(p.rotation).toBe(turn);
    const kx = long / IN_SHEET.w;
    const ky = HIGH * s.r / IN_SHEET.h;
    for (const p of shown) {
      // The piece's own corner in the frame's pixels, from the frame's top left ...
      const u0 = p.texture.frame.x - IN_SHEET.x;
      const v0 = p.texture.frame.y - IN_SHEET.y;
      // ... lies where the whole picture, turned about its anchor (0.5, 1) on the wall's place, has it.
      const ox = (u0 - IN_SHEET.w / 2) * kx;
      const oy = (v0 - IN_SHEET.h) * ky;
      expect(p.position.x).toBeCloseTo(s.x + ox * cos - oy * sin, CLOSE);
      expect(p.position.y).toBeCloseTo(s.y + ox * sin + oy * cos, CLOSE);
      expect(p.scale.x).toBeCloseTo(kx, CLOSE);
      expect(p.scale.y).toBeCloseTo(ky, CLOSE);
    }
    const cuts = shown.map(cutOf);
    const { area, overlap } = covered(cuts);
    expect(area).toBeCloseTo(IN_SHEET.w * IN_SHEET.h, CLOSE);
    expect(overlap).toBe(0);
    // The foot whole from end to end; over it, thinned before the body and whole at both ends.
    const feet = cuts.filter((c) => Math.abs(c.v1 - IN_SHEET.h) < 1 / 2);
    expect(feet.every((c) => c.alpha === 1)).toBe(true);
    expect(feet.reduce((sum, c) => sum + (c.u1 - c.u0), 0)).toBeCloseTo(IN_SHEET.w, CLOSE);
    const over = cuts.filter((c) => Math.abs(c.v0) < 1 / 2);
    const u = IN_SHEET.w / 2 + along / kx;
    const before = over.find((c) => c.u0 <= u && c.u1 >= u)!;
    expect(before.alpha).toBeCloseTo(solidSeenThroughShare(), CLOSE);
    for (const end of [over.find((c) => Math.abs(c.u0) < 1 / 2)!, over.find((c) => Math.abs(c.u1 - IN_SHEET.w) < 1 / 2)!]) expect(end.alpha).toBe(1);
    expect(over.filter((c) => c.alpha === 1).reduce((sum, c) => sum + (c.u1 - c.u0), 0)).toBeGreaterThan(IN_SHEET.w / 2);
    b.scene.destroy();
  }, TEST_MS);

  it('(5) the knight behind a solid: the foot is drawn before him, whole; the part over it after him, at his share', () => {
    const b = bed(false);
    const s = b.solid.shape;
    // The knight is laid by a painter of the test, one picture, so his place among the children is known.
    const KNIGHT = 'test/knight';
    const knight = new pixi.Texture({ source: new pixi.TextureSource({ width: SHEET.w, height: SHEET.h }) });
    viewModule.setFrameSource((name) => (name === FRAME ? frameTexture : name === KNIGHT ? knight : null));
    register('rider', ANY, ANY, (item, sink) => sink.picture(KNIGHT, item.x, item.y, item.size * 2, item.size * 2, 0, WHITE, 1));
    try {
      b.state.rider.pos = { x: s.x, y: s.y - s.r - riderRadius() };
      b.state.rider.prev = { ...b.state.rider.pos };
      settle(b);
      const shown = pieces(b);
      const rider = (world(b.scene).children as Container[]).find((c) => c.visible && c instanceof pixi.Sprite && (c as Sprite).texture === knight)!;
      expect(rider).toBeDefined();
      const under = shown.filter((p) => at(b, p) < at(b, rider));
      const over = shown.filter((p) => at(b, p) > at(b, rider));
      // Before him: the foot, whole, and the ramp over it down to nothing (nothing else is left of the part over the foot in its own place).
      const low = under.map(cutOf).sort((p, q) => q.v0 - p.v0);
      expect(low.length).toBe(1 + FOOT_RAMP_STEPS);
      const foot = low[0]!;
      expect(foot.alpha).toBe(1);
      expect(foot.y0).toBeCloseTo(s.y - s.r, CLOSE);
      for (let i = 1; i < low.length; i++) expect(low[i]!.alpha).toBeLessThan(low[i - 1]!.alpha);
      // After him: the part over the foot, up from the foot's top, its topmost piece at his share, the ramp down to nothing at the foot.
      const cuts = over.map(cutOf).sort((p, q) => p.v0 - q.v0);
      expect(cuts.length).toBe(1 + FOOT_RAMP_STEPS);
      expect(cuts[0]!.alpha).toBeCloseTo(solidOverKnightShare(), CLOSE);
      for (const c of cuts) expect(c.y1).toBeLessThanOrEqual(foot.y0 + 1 / 10 ** CLOSE);
      for (let i = 1; i < cuts.length; i++) expect(cuts[i]!.alpha).toBeLessThan(cuts[i - 1]!.alpha);
      // The foot and what is laid after him are the picture, each pixel once; the ramp before him lies under the ramp after him, step on step.
      const { area, overlap } = covered([foot, ...cuts]);
      expect(area).toBeCloseTo(IN_SHEET.w * IN_SHEET.h, CLOSE);
      expect(overlap).toBe(0);
      const steps = cuts.slice(1).sort((p, q) => q.v0 - p.v0);
      low.slice(1).forEach((c, i) => {
        expect(c.v0).toBeCloseTo(steps[i]!.v0, CLOSE);
        expect(c.v1).toBeCloseTo(steps[i]!.v1, CLOSE);
      });
    } finally {
      unregister('rider', ANY, ANY);
    }
    b.scene.destroy();
  }, TEST_MS);
});
