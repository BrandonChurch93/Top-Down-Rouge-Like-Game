// The ice block over a frozen body (game-plan/GAME-PLAN-systems.md l.175: `an ice block over the body for
// Freeze`), drawn by code alone: no generated picture, no frame of a pack. It is laid over the body from the
// sink's own boxes and points, in the plan's colours (plan.ts, iceBlock): the same body at the same moment
// gives the same block. It reads no clock at all: ice stands still. What it remembers is one body, from that
// body's painting to the scene's `frozen` item right after it in the same picture (`last`, below).
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { iceBlock } from './plan';

/**
 * PICKS of the block's look: shares of the block and of a turn, none a number of the game. The plan names the
 * block (GAME-PLAN-systems.md l.175) and says of frozen things only `faceted ice glints`
 * (game-plan/ENEMIES-behaviours.md l.65); it gives no size, no opacity and no drawing.
 */
export const ICE = {
  /**
   * The most shapes one block is: the block in three (its corners are chipped off), its top face, two glints,
   * the light line's two sides, the dark line's four, and each point of its crown twice (dark, then ice).
   */
  parts: 18,
  /** The block stands this share of the body's box clear of it on every side: the body is inside the ice. */
  pad: 0.1,
  /** The body shows through the ice. */
  fill: 0.52,
  /** The top face: this share of the block's height from its top, denser ice by this opacity more. */
  face: 0.24,
  faceAlpha: 0.4,
  /** The two glints: across the front face at this share of a turn, each a share of the block's shorter side long, at this opacity. */
  glintTurn: -1 / 8,
  glintLong: 0.46,
  glintShort: 0.24,
  glintAlpha: 0.85,
  /** Where each glint's middle lies from the block's, as shares of its width and height. */
  glintAt: [[-0.16, 0.02], [0.2, 0.26]],
  /**
   * The crown: points of solid ice that stand on the block's top (the frost of the approved pictures is
   * pointed crystal: FX4-6, FX4-7). Each: where its middle lies along the top as a share of the block's width
   * from its middle, its width as a share of the block's width, its height as a share of the block's shorter
   * side, and how far it leans from upright as a share of a turn (crystal grows askew, a crown stands
   * straight). The points stand above the body, never over it.
   */
  crown: [[-0.3, 0.3, 0.34, -0.035], [0.06, 0.38, 0.52, 0.012], [0.36, 0.24, 0.26, 0.045]],
  /** The block leans by the body's id, so that a frozen pack is not one stamp: at most this share of a turn either way. */
  lean: 0.012,
} as const;

const TURN = 2 * Math.PI;
const HALF = 1 / 2;
/** The golden share: neighbouring ids lie far apart on it. A constant of arithmetic. */
const GOLDEN = (Math.sqrt(5) - 1) / 2;

/** The lean of the block over the body `id`, in radians: the same for the same body in every picture. */
export function iceLeanOf(id: number): number {
  const share = (Math.abs(id) * GOLDEN) % 1;
  return (share * 2 - 1) * ICE.lean * TURN;
}

/**
 * Lay the block over a body whose box (what its picture covers on the ground) has its middle at (cx, cy) and
 * is `w` by `h` L. `alpha`: the body's own (a body that fades takes its ice with it). A line is a whole count
 * of device px where the sink gives a pixel's length, never under one; else its width of the plan in L.
 */
export function layIce(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number): void {
  if (!(w > 0) || !(h > 0) || !(alpha > 0)) return;
  const ice = iceBlock();
  const bw = w * (1 + 2 * ICE.pad), bh = h * (1 + 2 * ICE.pad);
  const rot = iceLeanOf(id), cos = Math.cos(rot), sin = Math.sin(rot);
  const pixelL = sink.pixelL ?? 0;
  const whole = (l: number): number => (pixelL > 0 ? Math.max(1, Math.round(l / pixelL)) * pixelL : l);
  const dark = whole(ice.darkL), light = whole(ice.lightL);
  /** A box of the block: its middle (dx, dy) from the block's, in the block's own leaning space. */
  const box = (dx: number, dy: number, sx: number, sy: number, rgb: number, a: number, turn = 0): void => {
    sink.add('box', cx + dx * cos - dy * sin, cy + dx * sin + dy * cos, sx, sy, rot + turn, rgb, a * alpha);
  };
  // the block, its four corners chipped off by the two lines' width: the middle band, and a strip above and below
  const chip = dark + light;
  box(0, 0, bw, bh - 2 * chip, ice.rgb, ICE.fill);
  box(0, (chip - bh) * HALF, bw - 2 * chip, chip, ice.rgb, ICE.fill);
  box(0, (bh - chip) * HALF, bw - 2 * chip, chip, ice.rgb, ICE.fill);
  // its top face: denser ice under the top strip
  box(0, chip + (ICE.face * bh - bh) * HALF, bw, bh * ICE.face - chip, ice.rgb, ICE.faceAlpha);
  // two glints across the front face
  const short = Math.min(bw, bh);
  box(ICE.glintAt[0][0] * bw, ICE.glintAt[0][1] * bh, short * ICE.glintLong, dark, ice.lightRgb, ICE.glintAlpha, ICE.glintTurn * TURN);
  box(ICE.glintAt[1][0] * bw, ICE.glintAt[1][1] * bh, short * ICE.glintShort, light, ice.lightRgb, ICE.glintAlpha, ICE.glintTurn * TURN);
  // the outline pair: the light line inside along the top and the lit side, the dark line outside; neither
  // runs round a chipped corner
  box(0, (light - bh) * HALF, bw - 2 * chip, light, ice.lightRgb, 1);
  box((light - bw) * HALF, 0, light, bh - 2 * chip, ice.lightRgb, 1);
  box(0, -(bh + dark) * HALF, bw - 2 * chip, dark, ice.darkRgb, 1);
  box(0, (bh + dark) * HALF, bw - 2 * chip, dark, ice.darkRgb, 1);
  box(-(bw + dark) * HALF, 0, dark, bh - 2 * chip, ice.darkRgb, 1);
  box((bw + dark) * HALF, 0, dark, bh - 2 * chip, ice.darkRgb, 1);
  // the crown, over the top line: each point in the dark line's colour, a line larger, then in solid ice;
  // its foot lies the two lines' width under the block's top, so a point that leans opens no gap over it
  const up = rot - TURN / 4;
  const point = (dx: number, wide: number, tall: number, lean: number, grow: number, rgb: number): void => {
    // a `tri` points along its own x and is as long as it is scaled: its middle lies half its length up
    const dy = chip - bh * HALF - tall * HALF;
    sink.add('tri', cx + dx * cos - dy * sin, cy + dx * sin + dy * cos, tall + 2 * grow, wide + 2 * grow, up + lean * TURN, rgb, alpha);
  };
  for (const [at, wide, tall, lean] of ICE.crown) {
    const w0 = Math.min(wide, 2 * (HALF - Math.abs(at))) * (bw - 2 * chip), t0 = tall * short + chip;
    point(at * (bw - 2 * chip), w0, t0, lean, dark, ice.darkRgb);
    point(at * (bw - 2 * chip), w0, t0, lean, 0, ice.rgb);
  }
  if (last !== null && last.id === id && last.now === (sink.now ?? 0)) last.iced = true;
  else last = { id, now: sink.now ?? 0, cx, cy, w, h, alpha, iced: true };
}

/**
 * The one body a painter told of last: whose it was, at which moment of the rules, the box it stands in and
 * whether its ice is laid. It lives from a body's painting to the scene's `frozen` item listed right after it
 * in the same picture, and is asked by the body's id and the picture's moment: so the same list gives the
 * same picture, and nothing is carried from one moment to the next.
 */
let last: { id: number; now: number; cx: number; cy: number; w: number; h: number; alpha: number; iced: boolean } | null = null;

/**
 * The box the ice was laid round last: the body's id, the box's middle and its sides in L, the body's opacity;
 * null where the last body told wears no ice. For a dev page and a test that holds where the ice lies, by
 * the box and never by the shapes of its look.
 */
export function icedBox(): { id: number; cx: number; cy: number; w: number; h: number; alpha: number } | null {
  if (last === null || !last.iced) return null;
  const { id, cx, cy, w, h, alpha } = last;
  return { id, cx, cy, w, h, alpha };
}

/** A painter tells the box of the body it has just painted (its middle and its sides in L, and its opacity). */
export function noteBody(sink: WorldSink, id: number, cx: number, cy: number, w: number, h: number, alpha: number): void {
  last = { id, now: sink.now ?? 0, cx, cy, w, h, alpha, iced: false };
}

/**
 * The painter of the scene's item `status`, `frozen` (R78 of kit/REQUESTS.md; the form agreed with the
 * scene's agent on Dec 3, 2026, 12:56 PM MT): one item right after the body the rules show frozen
 * (Enemy.shown, E14), with the body's id, its drawn place, its radius, its facing and its flags.
 * - The body before it was painted and wears its ice already: nothing more is laid.
 * - The body before it was painted without ice (a helper: regular.ts, frozenOf): the block round its box.
 * - No painter told of that body (a stand-in of the scene's): PICK: a block round the stand-in's disc, its
 *   middle the item's place and its sides the item's diameter (the scene draws a stand-in round its place by
 *   its radius; the plan gives the block no size).
 */
export const frozenMark: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  const told = last !== null && last.id === item.id && last.now === (sink.now ?? 0) ? last : null;
  if (told === null) layIce(sink, item.x, item.y, 2 * item.size, 2 * item.size, item.id, 1);
  else if (!told.iced) layIce(sink, told.cx, told.cy, told.w, told.h, item.id, told.alpha);
};

/** The scene's words of that item: its kind, its look and its form. */
export const FROZEN_ITEM = { kind: 'status', look: 'frozen', form: '' } as const;
