// The unit shapes of the stand-in art, drawn once by code as PixiJS graphics contexts and laid many times
// by the view. Every shape is white: its colour is the tint of the part that wears it, so the `standins`
// view can lay one flag colour over all. No typeface, no picture file: a digit is seven strokes.
//
// STAND-IN: these shapes end with the stand-in art (STAND-INS.md).
import { BufferImageSource, GraphicsContext, Matrix, Texture } from 'pixi.js';
import { STATIC_SHAPES } from './table';
import { LINE_SHARE, RATIO } from './standin-style';
import type { DynamicShape, StaticShape } from './table';

const WHITE = 0xffffff;
const TAU = Math.PI * 2;

/** The corners of a round of radius 1: enough of them to read as a circle at the size of a boss ring. */
function round(corners: number, radius = 1): number[] {
  const pts: number[] = [];
  for (let i = 0; i < corners; i++) {
    const a = (i / corners) * TAU;
    pts.push(Math.cos(a) * radius, Math.sin(a) * radius);
  }
  return pts;
}

/** A band between two radii from one angle to another, as one outline. */
function band(inner: number, outer: number, from: number, to: number, steps: number): number[] {
  const pts: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = from + ((to - from) * i) / steps;
    pts.push(Math.cos(a) * outer, Math.sin(a) * outer);
  }
  if (inner <= 0) {
    pts.push(0, 0);
    return pts;
  }
  for (let i = steps; i >= 0; i--) {
    const a = from + ((to - from) * i) / steps;
    pts.push(Math.cos(a) * inner, Math.sin(a) * inner);
  }
  return pts;
}

/** A whole ring between two radii: bands laid end to end, so no outline has a hole. */
function ringOf(ctx: GraphicsContext, inner: number, outer: number, bands: number, stepsEach: number): void {
  for (let i = 0; i < bands; i++) ctx.poly(band(inner, outer, (i / bands) * TAU, ((i + 1) / bands) * TAU, stepsEach)).fill(WHITE);
}

/** Dashes of a ring: every other band. */
function dashesOf(ctx: GraphicsContext, inner: number, outer: number, dashes: number, stepsEach: number): void {
  for (let i = 0; i < dashes; i++) ctx.poly(band(inner, outer, ((i + 0.2) / dashes) * TAU, ((i + 0.8) / dashes) * TAU, stepsEach)).fill(WHITE);
}

// A digit in a box 1 tall and 0.5 wide, of seven strokes: a top, b upper right, c lower right, d bottom,
// e lower left, f upper left, g middle.
const STROKE = RATIO.digitStroke;
const SEGMENTS: Record<string, [number, number, number, number]> = {
  a: [-0.25, -0.5, 0.5, STROKE],
  b: [0.25 - STROKE, -0.5, STROKE, 0.5],
  c: [0.25 - STROKE, 0, STROKE, 0.5],
  d: [-0.25, 0.5 - STROKE, 0.5, STROKE],
  e: [-0.25, 0, STROKE, 0.5],
  f: [-0.25, -0.5, STROKE, 0.5],
  g: [-0.25, -STROKE / 2, 0.5, STROKE],
};
const DIGIT_STROKES = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];

function digit(ctx: GraphicsContext, n: number): void {
  if (n === 1) {
    // A one is no bare bar (two of them side by side read as two bars): a stem in the middle, a flag that
    // falls from its top to the left, and a foot.
    ctx.rect(-STROKE / 2, -0.5, STROKE, 1).fill(WHITE);
    ctx.poly([-STROKE / 2, -0.5, -STROKE / 2, -0.5 + STROKE * 1.5, -0.25, -0.2, -0.25, -0.2 - STROKE * 1.5]).fill(WHITE);
    ctx.rect(-0.22, 0.5 - STROKE, 0.44, STROKE).fill(WHITE);
    return;
  }
  if (n === 3) {
    // A three of three whole bars reads as a mirrored E: its middle bar is short, its two bowls have cut
    // corners and a nick between them at the right.
    const right = 0.25;
    const inner = right - STROKE;
    const cut = STROKE * 0.6;
    const nick = STROKE * 0.5;
    const mid = STROKE / 2;
    const bar = -STROKE * 0.25;
    ctx.poly([
      -0.25, -0.5, right - cut, -0.5, right, -0.5 + cut, right, -nick, right - nick, 0, right, nick, right, 0.5 - cut, right - cut, 0.5,
      -0.25, 0.5, -0.25, 0.5 - STROKE, inner, 0.5 - STROKE, inner, mid, bar, mid, bar, -mid, inner, -mid, inner, -0.5 + STROKE, -0.25, -0.5 + STROKE,
    ]).fill(WHITE);
    return;
  }
  for (const seg of DIGIT_STROKES[n]!) {
    const [x, y, w, h] = SEGMENTS[seg]!;
    ctx.rect(x, y, w, h).fill(WHITE);
  }
}

// A tile of the ground's pattern in a cell of side 1: tufts of three blades, a few pebbles. Where they lie
// is the stand-in's look and nothing of the game.
const TUFTS: readonly (readonly [number, number][])[] = [
  [[-0.32, -0.3], [0.18, -0.36], [0.36, 0.08], [-0.12, 0.2], [-0.38, 0.38], [0.1, 0.42]],
  [[-0.4, -0.1], [-0.05, -0.38], [0.3, -0.2], [0.22, 0.3], [-0.22, 0.34]],
  [[-0.28, -0.4], [0.4, -0.38], [0.02, -0.05], [-0.4, 0.16], [0.34, 0.36], [-0.06, 0.4], [0.2, 0.1]],
];
const PEBBLES: readonly (readonly [number, number][])[] = [
  [[0.3, -0.12]],
  [[-0.3, 0.1], [0.4, 0.06]],
  [[-0.14, -0.2]],
];

function tile(ctx: GraphicsContext, n: number): void {
  const blade = 0.035;
  for (const [x, y] of TUFTS[n]!) {
    ctx.poly([x - blade, y, x - blade * 2.2, y - blade * 2.4, x - blade * 0.3, y]).fill(WHITE);
    ctx.poly([x - blade * 0.5, y, x, y - blade * 3.2, x + blade * 0.5, y]).fill(WHITE);
    ctx.poly([x + blade * 0.3, y, x + blade * 2.2, y - blade * 2.4, x + blade, y]).fill(WHITE);
  }
  for (const [x, y] of PEBBLES[n]!) ctx.poly(round(8, 0.022).map((v, i) => v + (i % 2 === 0 ? x : y))).fill(WHITE);
}

const BUILD: Record<StaticShape, (ctx: GraphicsContext) => void> = {
  // A disc for the many small things (a body, a coin): few corners, since each is laid hundreds of times a picture.
  disc: (ctx) => { ctx.poly(round(24)).fill(WHITE); },
  // A disc for the few large things (a hit shape's circle): corners enough to read as round at any reach.
  discBig: (ctx) => { ctx.poly(round(72)).fill(WHITE); },
  // Half a disc, its flat side on the y axis and its round side toward +x: the end of a capsule.
  half: (ctx) => { ctx.poly(band(0, 1, -Math.PI / 2, Math.PI / 2, 20).slice(0, -2)).fill(WHITE); },
  edge: (ctx) => ringOf(ctx, 1 - LINE_SHARE.edge, 1, 4, 12),
  edgeThin: (ctx) => ringOf(ctx, 1 - LINE_SHARE.edgeThin, 1, 4, 14),
  dash: (ctx) => dashesOf(ctx, 0.88, 1, 10, 3),
  arena: (ctx) => ringOf(ctx, 1 - LINE_SHARE.arena, 1, 8, 16),
  box: (ctx) => { ctx.rect(-0.5, -0.5, 1, 1).fill(WHITE); },
  // THE FADING BOX (the lead's row of Dec 7, 2026, 5:20 AM MT; MARKS 109: "A BOX THAT FADES ALONG ITS LENGTH,
  // one colour, full strength at its near end and nothing at its far end, so the marks painter lays ONE part
  // an end in place of three steps"): the box as `box` lies, one long (x) and one wide (y) about its middle,
  // filled by the ramp below. Its NEAR end is x = -1/2, where the part's strength stands whole; its FAR end
  // is x = +1/2, where nothing is left; between them the strength falls evenly. The fill's matrix carries the
  // ramp's steps to the box (in the texture's own steps: `global`): the near edge on the middle of the first
  // step and the far edge on the middle of the last, which is where the card's smoothing between two steps
  // begins and ends, so no stretch of the box stands flat.
  fade: (ctx) => {
    const ramp = fadeRamp();
    const steps = ramp.source.width;
    const span = 1 / (steps - 1);
    ctx.rect(-0.5, -0.5, 1, 1).fill({ texture: ramp, color: WHITE, textureSpace: 'global', matrix: new Matrix(span, 0, 0, 1, -0.5 - span / 2, -0.5) });
  },
  tri: (ctx) => { ctx.poly([0.5, 0, -0.5, -0.5, -0.5, 0.5]).fill(WHITE); },
  diamond: (ctx) => { ctx.poly([0, -0.5, 0.36, 0, 0, 0.5, -0.36, 0]).fill(WHITE); },
  tile0: (ctx) => tile(ctx, 0),
  tile1: (ctx) => tile(ctx, 1),
  tile2: (ctx) => tile(ctx, 2),
  d0: (ctx) => digit(ctx, 0),
  d1: (ctx) => digit(ctx, 1),
  d2: (ctx) => digit(ctx, 2),
  d3: (ctx) => digit(ctx, 3),
  d4: (ctx) => digit(ctx, 4),
  d5: (ctx) => digit(ctx, 5),
  d6: (ctx) => digit(ctx, 6),
  d7: (ctx) => digit(ctx, 7),
  d8: (ctx) => digit(ctx, 8),
  d9: (ctx) => digit(ctx, 9),
};

/**
 * How many steps the ramp of `fade` holds: the two ends alone. The card smooths evenly between two steps,
 * and an even fall asks no more. A measure of the texture, no number of the game.
 */
const RAMP_STEPS = 2;
/** The most a step of the ramp holds: a byte. */
const BYTE_FULL = 0xff;
let ramp: Texture | null = null;

/**
 * The ramp `fade` is filled by, made once and never drawn into: one row of steps, white at full strength
 * first and nothing last, evenly between, each step's colour already times its strength (the card is told
 * so: `premultiplied-alpha`), so that smoothing between a white step and an empty one lays no dark seam.
 * Made of bytes by code: no canvas, no picture file, nothing of the machine.
 */
function fadeRamp(): Texture {
  if (ramp) return ramp;
  const bytes = new Uint8Array(RAMP_STEPS * 4);
  for (let i = 0; i < RAMP_STEPS; i++) bytes.fill(Math.round(BYTE_FULL * (1 - i / (RAMP_STEPS - 1))), i * 4, i * 4 + 4);
  ramp = new Texture({ source: new BufferImageSource({ resource: bytes, width: RAMP_STEPS, height: 1, alphaMode: 'premultiplied-alpha', scaleMode: 'linear' }) });
  return ramp;
}

/** The contexts of the static shapes, made once for a view (the ramp of `fade` is one for all of them). */
export function makeStaticShapes(): Record<StaticShape, GraphicsContext> {
  const out = {} as Record<StaticShape, GraphicsContext>;
  for (const name of STATIC_SHAPES) {
    const ctx = new GraphicsContext();
    BUILD[name](ctx);
    // Many small parts go to the card in one batch.
    ctx.batchMode = 'batch';
    out[name] = ctx;
  }
  return out;
}

/**
 * The four corners of a cut box (`fadeCut`, `boxCut`; src/contracts/world.ts, WorldShape; row O3598), as x, y
 * pairs: the box one long and one wide about its middle, ONE corner of each end drawn in toward the middle
 * along x. `p0` is the near end (x = -1/2), `p1` the far end (x = +1/2), each a share of the length: a plus
 * number draws in the corner at y = +1/2, a minus number the corner at y = -1/2, 0 none.
 * PICK (the scene's builder, the form settled with the marks' painter on Dec 13, 2026, 6:54 PM MT): a number
 * is held between -1 and 1, so the cut only takes away; two corners of one side that would cross are held
 * where they meet, each giving way by its own share; a number that is no number is 0. To undo: this
 * function, its branch in makeDynamicShape below, the two names in table.ts, measure.ts, view.ts and
 * src/contracts/world.ts, and tests/scenes/level/fade-slant-shape.test.ts.
 * PICK (the scene's builder, the same day): any numbers are taken as they are asked, none rounded to a ladder of
 * slants; the view makes ONE outline for each pair asked and keeps it as it keeps a ring's (view.ts,
 * dynamicShape, DYNAMIC_SHAPES_KEPT). What the made outlines cost is NOT MEASURED. To undo: round p0 and
 * p1 to steps in view.ts, dynamicShape, for these two names.
 */
export function cutBox(p0: number, p1: number): number[] {
  const near = Number.isFinite(p0) ? Math.min(Math.max(p0, -1), 1) : 0;
  const far = Number.isFinite(p1) ? Math.min(Math.max(p1, -1), 1) : 0;
  let nearPlus = Math.max(near, 0);
  let farPlus = Math.max(far, 0);
  let nearMinus = Math.max(-near, 0);
  let farMinus = Math.max(-far, 0);
  if (nearPlus + farPlus > 1) { nearPlus /= nearPlus + farPlus; farPlus = 1 - nearPlus; }
  if (nearMinus + farMinus > 1) { nearMinus /= nearMinus + farMinus; farMinus = 1 - nearMinus; }
  return [-0.5 + nearMinus, -0.5, 0.5 - farMinus, -0.5, 0.5 - farPlus, 0.5, -0.5 + nearPlus, 0.5];
}

/**
 * A shape made for its numbers. Of outer radius 1 at angle 0: an annulus by its inner share (p0); a sector
 * by its half angle in radians (p0) and its inner share (p1). One long and one wide about its middle: a cut
 * box by the slants of its near end (p0) and its far end (p1), `fadeCut` filled by the ramp of `fade` laid
 * as on the whole box, `boxCut` white.
 */
export function makeDynamicShape(shape: DynamicShape, p0: number, p1: number): GraphicsContext {
  const ctx = new GraphicsContext();
  if (shape === 'fadeCut' || shape === 'boxCut') {
    if (shape === 'boxCut') ctx.poly(cutBox(p0, p1)).fill(WHITE);
    else {
      // The ramp as `fade` wears it (BUILD.fade above): the near edge of the WHOLE box on the middle of the
      // first step and its far edge on the middle of the last, whatever the cut takes away.
      const ramp = fadeRamp();
      const span = 1 / (ramp.source.width - 1);
      ctx.poly(cutBox(p0, p1)).fill({ texture: ramp, color: WHITE, textureSpace: 'global', matrix: new Matrix(span, 0, 0, 1, -0.5 - span / 2, -0.5) });
    }
  } else if (shape === 'annulus') {
    const inner = Math.min(Math.max(p0, 0), 1);
    if (inner <= 0) ctx.poly(round(64)).fill(WHITE);
    else ringOf(ctx, inner, 1, 8, 12);
  } else {
    const half = Math.min(Math.max(p0, 0), Math.PI);
    // As fine as the ring's own rim (ringOf above: 8 bands of 12 steps, a step of a 48th of a half turn), so
    // that a fan's far arc and the part of a ring a painter lays as true sectors beside a hole
    // (src/world/marks/hole.ts) are the same polygon as the whole ring's (the marks painter's ask, MARKS 96;
    // the lead's order of Dec 6, 2026, 10:54 PM MT; before it a 24th, and the far rim stepped where a hole
    // first met it). The view alone reads these outlines (view.ts, dynamicShape); no rule of the game does.
    const steps = Math.max(2, Math.ceil((half * 2) / (Math.PI / 48)));
    // Bands of a right angle at most, so no outline bends back on itself.
    const bands = Math.max(1, Math.ceil((half * 2) / (Math.PI / 2)));
    const each = Math.max(1, Math.ceil(steps / bands));
    const inner = Math.min(Math.max(p1, 0), 1);
    for (let i = 0; i < bands; i++) {
      ctx.poly(band(inner, 1, -half + (half * 2 * i) / bands, -half + (half * 2 * (i + 1)) / bands, each)).fill(WHITE);
    }
  }
  ctx.batchMode = 'batch';
  return ctx;
}
