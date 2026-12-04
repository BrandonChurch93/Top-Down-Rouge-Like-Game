// THE LOOKS OF THE ICE THAT ARE NOT THE GAME'S, kept for the sheets alone (the lead's mail of Dec 4, 2026, 6:00
// AM MT: the block then built "reads over a giant as a flat pale box with three small points on top, not as
// ice"; the sheet set it beside two offers; the lead picked offer B, the crystals, at 7:39 AM MT, and the game's
// ice, ../ice.ts, is the crystals since). NOT BUILT IN THE GAME: only this folder's dev page reads this file.
// Each look is laid as the game's ice is (`layIce`): over the body's box, from the sink's boxes and points
// alone, in the plan's three colours (plan.ts, iceBlock) and mixes of them, by code, no generated picture, no
// clock. Every number here is a share of the ice's box or of a turn: a PICK of a look, none a number of the game.
//   THE FORMER BLOCK (the game's ice until Dec 4, 2026): a pale block round the body, its corners chipped, a
//   denser top face, two glints, an outline pair, and a crown of three solid points on its top.
//   OFFER B AS THE SHEET SHOWED IT: the game's crystals with the two shards before the body where the offer
//   had them, before the lead's hold moved them clear of the body's middle (layOffered, at the file's end).
//   OFFER A, THE CUT BLOCK (the lead's): no straight side left whole. Each side is a bevel that comes to a
//   point, the lit one pale and the other deep, so the block is cut like a stone and no box; the front face is
//   cut in three tones with light edges above and dark edges below; the crown is grown from the block's own
//   corners, each corner's crystal leaning out along its bevel.
import type { WorldSink } from '../../../contracts/world';
import { ICE, iceGround, iceLeanOf, layCrystals } from '../ice';
import type { IceShard } from '../ice';
import { iceBlock } from '../plan';

const TURN = 2 * Math.PI;
const HALF = 1 / 2;
const UP = -TURN / 4;

/** The look of the former block, as the game had it until Dec 4, 2026 (../ice.ts at 8ccedfa2): its own shares, kept as they were. */
export const BLOCK = {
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
} as const;

/** The look of offer A: shares of the block's width, height or shorter side, shares of a turn, opacities. Its tones are the ice's own (ICE.pale, ICE.deep). */
export const OFFER = {
  a: {
    /** The core, the front face the body shows through: this share of the block's width (wider than the body's box and an elite's rim round it). */
    core: 0.92,
    /** The bevels, the lit one and the other: [how far its point stands out (share of the width), how much of the side it takes (share of the height), where its middle lies along the side from the block's middle (share of the height), opacity]. */
    bevels: [[0.11, 0.76, -0.12, 0.66], [0.08, 0.8, 0.1, 0.62]],
    /** The face's cuts: [the middle of its foot along the core (share of the core's width), which edge it grows from (-1 the top, 1 the foot), its width (share of the core's width), its length (share of the height), its turn, its tone (1 pale, 2 deep), its opacity]. */
    cuts: [[-0.14, -1, 0.62, 0.64, -0.035, 1, 0.46], [0.2, 1, 0.56, 0.52, -0.03, 2, 0.44]],
    /** The crown, from corner to corner: [its foot's middle along the top (share of the core's width from the middle), width (share of the block's width), height (share of the shorter side), lean (share of a turn), lit]. */
    crown: [[-0.4, 0.3, 0.36, -0.05, 0], [-0.03, 0.36, 0.58, 0.008, 1], [0.38, 0.27, 0.28, 0.045, 0]],
    /** The lit facet of a crown's point: its width and height as shares of the point's own, set toward the lit side by this share of its width. */
    facet: [0.44, 0.8, -0.22],
  },
} as const;

/** OFFER A, the cut block. The same words as `layIce` (../ice.ts). */
export function layCutBlock(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number): void {
  if (!(w > 0) || !(h > 0) || !(alpha > 0)) return;
  const { ice, bw, bh, short, dark, light, tones, box, line, tri, shard } = iceGround(sink, cx, cy, w, h, id, alpha);
  const A = OFFER.a;
  const core = bw * A.core, c = core * HALF, top = -bh * HALF, foot = bh * HALF;
  // the front face: the body shows through it; narrower than the block, the bevels close its sides
  box(0, 0, core, bh, ice.rgb, BLOCK.fill);
  // the face's cuts, each a point from the top or the foot across the face, in its tone
  for (const [at, edge, wide, long, turn, tone, a] of A.cuts) tri(at * core, edge * foot, long * bh, wide * core, edge * UP + turn * TURN, tones[tone]!, a);
  // the bevels: the lit side pale, the other deep; each takes a part of its side and comes to a point
  const [lit, away] = A.bevels;
  tri(-c, lit[2] * bh, lit[0] * bw, lit[1] * bh, TURN * HALF, tones[1], lit[3]);
  tri(c, away[2] * bh, away[0] * bw, away[1] * bh, 0, tones[2], away[3]);
  // the edges: light along the top and down the lit bevel to its point; dark from that point down, along the
  // foot, and round the other bevel
  const lx = -c - lit[0] * bw, ly = lit[2] * bh, ax = c + away[0] * bw, ay = away[2] * bh;
  const l0 = (lit[2] - lit[1] * HALF) * bh, l1 = (lit[2] + lit[1] * HALF) * bh, a0 = (away[2] - away[1] * HALF) * bh, a1 = (away[2] + away[1] * HALF) * bh;
  line(-c, top + light * HALF, c, top + light * HALF, light, ice.lightRgb);
  line(-c, l0, lx, ly, light, ice.lightRgb);
  line(lx, ly, -c, l1, dark, ice.darkRgb);
  line(-c, foot + dark * HALF, c, foot + dark * HALF, dark, ice.darkRgb);
  line(c, a1, ax, ay, dark, ice.darkRgb);
  line(ax, ay, c, a0, dark, ice.darkRgb);
  // the crown, grown from the corners: each a solid point with the dark line round it; the lit one's facet
  for (const [at, wide, tall, lean, isLit] of A.crown) shard(at * core, top + dark + light, tall * short, wide * bw, UP + lean * TURN, tones[0], isLit ? A.facet : null);
}

/** THE FORMER BLOCK. The same words as `layIce` (../ice.ts). */
export function layBlock(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number): void {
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
  box(0, 0, bw, bh - 2 * chip, ice.rgb, BLOCK.fill);
  box(0, (chip - bh) * HALF, bw - 2 * chip, chip, ice.rgb, BLOCK.fill);
  box(0, (bh - chip) * HALF, bw - 2 * chip, chip, ice.rgb, BLOCK.fill);
  // its top face: denser ice under the top strip
  box(0, chip + (BLOCK.face * bh - bh) * HALF, bw, bh * BLOCK.face - chip, ice.rgb, BLOCK.faceAlpha);
  // two glints across the front face
  const short = Math.min(bw, bh);
  box(BLOCK.glintAt[0][0] * bw, BLOCK.glintAt[0][1] * bh, short * BLOCK.glintLong, dark, ice.lightRgb, BLOCK.glintAlpha, BLOCK.glintTurn * TURN);
  box(BLOCK.glintAt[1][0] * bw, BLOCK.glintAt[1][1] * bh, short * BLOCK.glintShort, light, ice.lightRgb, BLOCK.glintAlpha, BLOCK.glintTurn * TURN);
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
  for (const [at, wide, tall, lean] of BLOCK.crown) {
    const w0 = Math.min(wide, 2 * (HALF - Math.abs(at))) * (bw - 2 * chip), t0 = tall * short + chip;
    point(at * (bw - 2 * chip), w0, t0, lean, dark, ice.darkRgb);
    point(at * (bw - 2 * chip), w0, t0, lean, 0, ice.rgb);
  }
}

/**
 * OFFER B AS THE SHEET SHOWED IT (Dec 4, 2026, 6:30 AM MT), before the lead's hold of 7:39 AM MT: the game's
 * crystals with the two shards before the body where the offer had them, over the body's middle. Kept so that
 * a sheet can set the offer beside what is built. The game's own shards: ../ice.ts, ICE.shards.
 */
export const OFFERED_SHARDS: readonly IceShard[] = [ICE.shards[0], ICE.shards[1], [-0.16, 0.2, 0.26, -0.025, 1, 0], [0.24, 0.18, 0.2, 0.035, 0, 0]];
export function layOffered(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number): void {
  layCrystals(sink, cx, cy, w, h, id, alpha, OFFERED_SHARDS);
}

/** How many shapes a look lays on one body: counted on a sink that draws nothing (the sheet says it beside the game's `ICE.parts`). */
export function shapesOf(lay: (sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number) => void): number {
  let n = 0;
  lay({ now: 0, add: () => { n++; }, picture: () => { /* an offer lays no picture */ } } as unknown as WorldSink, 0, 0, 1, 1, 0, 1);
  return n;
}
