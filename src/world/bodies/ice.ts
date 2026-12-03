// The ice block over a frozen body (game-plan/GAME-PLAN-systems.md l.175: `an ice block over the body for
// Freeze`), drawn by code alone: no generated picture, no frame of a pack. It is laid over the body from the
// sink's own boxes, in the plan's colours (plan.ts, iceBlock), and it keeps no memory: the same body at the
// same moment gives the same block. It reads no clock at all: ice stands still.
import type { WorldSink } from '../../contracts/world';
import { iceBlock } from './plan';

/**
 * PICKS of the block's look: shares of the block and of a turn, none a number of the game. The plan names the
 * block (GAME-PLAN-systems.md l.175) and says of frozen things only `faceted ice glints`
 * (game-plan/ENEMIES-behaviours.md l.65); it gives no size, no opacity and no drawing.
 */
export const ICE = {
  /**
   * The most boxes one block is: the block in three (its corners are chipped off), its top face, two glints,
   * the light line's two sides, the dark line's four.
   */
  parts: 12,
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
}
