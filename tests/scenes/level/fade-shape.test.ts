// THE FADING BOX (the lead's row of Dec 7, 2026, 5:20 AM MT, from the marks' painter's measure, MARKS 109:
// "ONE new unit shape at the sink's door ...: A BOX THAT FADES ALONG ITS LENGTH, one colour, full strength at
// its near end and nothing at its far end, so the marks painter lays ONE part an end in place of three
// steps"; the name `fade` among the unit shapes: his yes of 5:29 AM MT).
//  1. The shape is one of the scene's unit shapes, a box one long and one wide about its middle as `box` is,
//     filled by a ramp of the scene's own making: white at full strength, then nothing, smoothed between; the
//     box's near edge (x = -1/2) lies on the middle of the ramp's first step and its far edge (x = +1/2) on the
//     middle of its last, so the strength falls evenly from the whole at the near end to nothing at the far.
//  2. On the view's sink `add('fade', ...)` lays ONE part: where, as long, as wide, turned, coloured and as
//     strong as asked; a picture with it holds one part more than the same picture without, and the same
//     count as with one `box` in its place.
// What the card draws of it is no test's to say (no card here): a still of the dev page, read back from the
// drawn picture, is in the report.
// No number of the game is typed: the lengths are the knight's radius and counts of the test's own.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ZOOM_NONE } from '../../../src/sim/contract/index';
import type { State } from '../../../src/sim/contract/index';
import type { WorldPainter, WorldShape } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { riderRadius } from '../../../src/scenes/level/kinds';
import type { ItemKind } from '../../../src/scenes/level/kinds';
import { STATIC_SHAPES } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, windowPx } from './run';

/** This file's own time limit, in milliseconds: it builds the scene's view. */
const TEST_MS = 60_000;

type ViewModule = typeof import('../../../src/scenes/level/view');
type ShapesModule = typeof import('../../../src/scenes/level/shapes');
type Pixi = typeof import('pixi.js');
let viewModule: ViewModule;
let shapesModule: ShapesModule;
let pixi: Pixi;
beforeAll(async () => {
  vi.stubGlobal('navigator', { userAgent: 'node', maxTouchPoints: 0 });
  pixi = await import('pixi.js');
  shapesModule = await import('../../../src/scenes/level/shapes');
  viewModule = await import('../../../src/scenes/level/view');
}, TEST_MS);

const lines: [ItemKind, string, string][] = [];
function paint(kind: ItemKind, painter: WorldPainter): void {
  unregister(kind, ANY, ANY);
  register(kind, ANY, ANY, painter);
  if (!lines.some((l) => l[0] === kind)) lines.push([kind, ANY, ANY]);
}
afterEach(() => {
  for (const [kind, look, form] of lines.splice(0)) unregister(kind, look, form);
});

/** The name, the contract's own (src/contracts/world.ts, WorldShape: the contract builder's pen, 78702cc0). */
const FADE = 'fade' satisfies WorldShape;
const R = riderRadius();
/** The test's own part: its length, its width, its turn, its colour and its strength. */
const LONG = R * 3;
const WIDE = R / 2;
const TURN = Math.PI / 6;
const COLOUR = 0x40c0ff;
const STRONG = 3 / 4;
/** How many steps the marks' painter lays an end in today (his words: "in place of three steps"). */
const STEPS = 3;

interface Fill { texture: import('pixi.js').Texture; matrix: import('pixi.js').Matrix | null }
/** The fills of a shape's context that wear a texture of their own. */
function ownFills(ctx: import('pixi.js').GraphicsContext): Fill[] {
  const out: Fill[] = [];
  for (const ins of ctx.instructions) {
    if (ins.action !== 'fill') continue;
    const style = (ins.data as { style?: { texture?: import('pixi.js').Texture; matrix?: import('pixi.js').Matrix | null } }).style;
    if (style?.texture && style.texture !== pixi.Texture.WHITE) out.push({ texture: style.texture, matrix: style.matrix ?? null });
  }
  return out;
}

describe('the fading box, a unit shape of the scene (`fade`)', () => {
  it('is a box about its middle, filled from the whole to nothing along its length', () => {
    expect(STATIC_SHAPES as readonly string[]).toContain(FADE);
    const shapes = shapesModule.makeStaticShapes() as Record<string, import('pixi.js').GraphicsContext>;
    const ctx = shapes[FADE]!;
    expect(ctx, 'the shape is made').toBeDefined();
    // As `box` lies: one long and one wide about the middle.
    const box = shapes['box']!.bounds;
    const b = ctx.bounds;
    expect([b.minX, b.minY, b.maxX, b.maxY]).toEqual([box.minX, box.minY, box.maxX, box.maxY]);
    // ONE fill, by a ramp of the scene's own.
    const fills = ownFills(ctx);
    expect(fills.length, 'one fill wears the ramp').toBe(1);
    expect(ctx.instructions.filter((i) => i.action === 'fill').length, 'and there is no other fill').toBe(1);
    const { texture, matrix } = fills[0]!;
    const source = texture.source;
    const bytes = source.resource as Uint8Array;
    const wide = source.width;
    expect(source.height).toBe(1);
    expect(wide).toBeGreaterThan(1);
    expect(bytes.length).toBe(wide * 4);
    // White at full strength first, nothing last, never rising between; the colour already times the
    // strength (the card is told so), so no dark seam is smoothed in.
    const FULL = (1 << 8) - 1;
    expect([...bytes.slice(0, 4)]).toEqual([FULL, FULL, FULL, FULL]);
    expect([...bytes.slice(-4)]).toEqual([0, 0, 0, 0]);
    for (let i = 0; i < wide; i++) {
      const a = bytes[i * 4 + 3]!;
      expect([bytes[i * 4], bytes[i * 4 + 1], bytes[i * 4 + 2]], `step ${i}: the colour times the strength`).toEqual([a, a, a]);
      if (i > 0) expect(a, `step ${i}: never rising`).toBeLessThanOrEqual(bytes[(i - 1) * 4 + 3]!);
      // Evenly: each step's strength is its place's share of the way.
      expect(a, `step ${i}: evenly`).toBe(Math.round(FULL * (1 - i / (wide - 1))));
    }
    expect(source.alphaMode).toBe('premultiplied-alpha');
    expect(source.scaleMode, 'smoothed between its steps').toBe('linear');
    // The near edge on the middle of the first step, the far edge on the middle of the last: where the fill's
    // own matrix carries the box's two ends, in steps of the ramp (the texture's whole frame, from 0).
    expect(matrix, 'the fill says where the ramp lies').not.toBeNull();
    expect([texture.frame.x, texture.frame.y, texture.frame.width, texture.frame.height]).toEqual([0, 0, wide, 1]);
    const back = matrix!.clone().invert();
    const near = back.apply({ x: b.minX, y: 0 });
    const far = back.apply({ x: b.maxX, y: 0 });
    expect(near.x).toBeCloseTo(1 / 2, 12);
    expect(far.x).toBeCloseTo(wide - 1 / 2, 12);
    // Across, the box's two sides lie on the ramp's one row from edge to edge.
    expect(back.apply({ x: 0, y: b.minY }).y).toBeCloseTo(0, 12);
    expect(back.apply({ x: 0, y: b.maxY }).y).toBeCloseTo(1, 12);
  }, TEST_MS);

  it('is laid as ONE part by the view, where and as it was asked', () => {
    for (const name of PHASE_1_WINDOWS) {
      const px = windowPx(name);
      const dev = demoScene(aspectOf(name), undefined, ZOOM_NONE);
      const state: State = dev.state;
      state.hazards = [];
      state.shapes = [];
      const { x, y } = state.rider.pos;
      let lay: 'nothing' | 'fade' | 'box' | 'steps' = 'nothing';
      let called = 0;
      // Laid once a picture, with the knight's first item: by a painter, into the picture's own sink (the
      // scene's measure of a look lays into a sink that answers no box: measure.ts).
      paint('rider', (_item, sink) => {
        if (typeof sink.laidBox !== 'function' || called++ > 0) return;
        if (lay === 'fade') sink.add(FADE, x, y, LONG, WIDE, TURN, COLOUR, STRONG);
        if (lay === 'box') sink.add('box', x, y, LONG, WIDE, TURN, COLOUR, STRONG);
        if (lay === 'steps') for (let i = 0; i < STEPS; i++) sink.add('box', x + (LONG / STEPS) * i, y, LONG / STEPS, WIDE, TURN, COLOUR, (STRONG * (STEPS - i)) / STEPS);
      });
      const scene = new viewModule.LevelView();
      scene.resize(px.width, px.height);
      scene.tick(state, dev.events);
      const parts = (what: typeof lay): number => { lay = what; called = 0; scene.draw(state, 1); return scene.counts().parts; };
      /** The parts shown that wear the ramp. */
      const faded = (): import('pixi.js').Graphics[] => {
        const out: import('pixi.js').Graphics[] = [];
        const walk = (node: import('pixi.js').Container): void => {
          if (!node.visible) return;
          if (node instanceof pixi.Graphics && ownFills(node.context).length > 0) out.push(node);
          for (const child of node.children) walk(child as import('pixi.js').Container);
        };
        walk(scene.root);
        return out;
      };
      const bare = parts('nothing');
      expect(called, `${name}: the painter was called`).toBeGreaterThan(0);
      expect(faded().length, `${name}: no fade laid, none shown`).toBe(0);
      expect(parts('fade'), `${name}: ONE part more`).toBe(bare + 1);
      const got = faded();
      expect(got.length, `${name}: one part wears the ramp`).toBe(1);
      const g = got[0]!;
      expect([g.position.x, g.position.y], `${name}: where`).toEqual([x, y]);
      expect([g.scale.x, g.scale.y], `${name}: as long and as wide`).toEqual([LONG, WIDE]);
      expect(g.rotation, `${name}: turned`).toBe(TURN);
      expect(g.tint, `${name}: its colour`).toBe(COLOUR);
      expect(g.alpha, `${name}: its strength at the near end`).toBe(STRONG);
      // As one box costs; and the three steps it stands in place of cost three.
      expect(parts('box'), `${name}: as one box`).toBe(bare + 1);
      expect(faded().length, `${name}: a box wears no ramp`).toBe(0);
      expect(parts('steps'), `${name}: the steps it stands for`).toBe(bare + STEPS);
      // And gone again in the picture after.
      expect(parts('nothing'), name).toBe(bare);
      expect(faded().length, name).toBe(0);
    }
  }, TEST_MS);
});
