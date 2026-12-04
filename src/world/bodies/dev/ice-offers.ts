// TWO OFFERS of the ice over a frozen body, for ONE SHEET beside the block as built (the lead's mail of Dec 4,
// 2026, 6:00 AM MT: the built block "reads over a giant as a flat pale box with three small points on top, not
// as ice"). NOT BUILT IN THE GAME: only this folder's dev page reads this file, and the game's ice stays
// ../ice.ts until Brandon picks. Each offer is laid as the built block is (`layIce`): over the body's box, from
// the sink's boxes and points alone, in the plan's three colours (plan.ts, iceBlock) and mixes of them, by
// code, no generated picture, no clock. Every number here is a share of the block or of a turn: a PICK of a
// look, none a number of the game.
//   OFFER A, THE CUT BLOCK (the lead's): no straight side left whole. Each side is a bevel that comes to a
//   point, the lit one pale and the other deep, so the block is cut like a stone and no box; the front face is
//   cut in three tones with light edges above and dark edges below; the crown is grown from the block's own
//   corners, each corner's crystal leaning out along its bevel.
//   OFFER B, THE CRYSTALS (the bodies' painter's, after the approved frost, FX4-6 and FX4-7: long pointed
//   crystal that grows from the ground): no block at all. The body stands in one tall crystal, a shaft with
//   a point over its head, one facet lit and one turned away; solid shards grow from the foot beside it and
//   before it.
import type { WorldSink } from '../../../contracts/world';
import { ICE, iceLeanOf } from '../ice';
import { iceBlock } from '../plan';
import { mixRgb } from '../regular';

const TURN = 2 * Math.PI;
const HALF = 1 / 2;
const UP = -TURN / 4;

/** The looks of the two offers: shares of the block's width, height or shorter side, shares of a turn, opacities. */
export const OFFER = {
  /** The tones: the plan's ice mixed toward the ivory line by this share (the lit faces), toward the dark edge by this (the faces turned away). */
  pale: 0.6,
  deep: 0.22,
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
  b: {
    /** The tall crystal: its width (share of the block's), its shaft's height from the foot and its point's height (shares of the block's height), its opacity. */
    wide: 1, shaft: 0.78, point: 0.46, alpha: 0.5,
    /** Its lit facet and the facet turned away: strips down the shaft's two sides, each this share of its width, at this opacity. */
    lit: [0.3, 0.42], away: [0.24, 0.34],
    /** The shards beside it and before it: [foot's middle (share of the width from the middle), width (share of the width), length (share of the height), lean (share of a turn), tone (0 ice, 1 pale, 2 deep), lit facet or none]. */
    shards: [[-0.45, 0.38, 0.58, -0.04, 0, 1], [0.46, 0.34, 0.46, 0.045, 2, 0], [-0.16, 0.2, 0.26, -0.025, 1, 0], [0.24, 0.18, 0.2, 0.035, 0, 0]],
    /** How many of the shards stand behind the tall crystal (the first of the list); the others before it. */
    behind: 2,
    /** The lit facet of a shard: its width and length as shares of the shard's own, set toward the lit side by this share of its width. */
    facet: [0.44, 0.8, -0.22],
  },
} as const;

/** What both offers stand on: the block's box as the built block has it, its lean, its colours and its two lines. */
function ground(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number) {
  const ice = iceBlock();
  const bw = w * (1 + 2 * ICE.pad), bh = h * (1 + 2 * ICE.pad);
  const rot = iceLeanOf(id), cos = Math.cos(rot), sin = Math.sin(rot);
  const pixelL = sink.pixelL ?? 0;
  const whole = (l: number): number => (pixelL > 0 ? Math.max(1, Math.round(l / pixelL)) * pixelL : l);
  const dark = whole(ice.darkL), light = whole(ice.lightL);
  const tones = [ice.rgb, mixRgb(ice.rgb, ice.lightRgb, OFFER.pale), mixRgb(ice.rgb, ice.darkRgb, OFFER.deep)] as const;
  /** A box: its middle (dx, dy) from the block's, in the block's own leaning space. */
  const box = (dx: number, dy: number, sx: number, sy: number, rgb: number, a: number, turn = 0): void => {
    sink.add('box', cx + dx * cos - dy * sin, cy + dx * sin + dy * cos, sx, sy, rot + turn, rgb, a * alpha);
  };
  /** A line from one point of the block's space to another, `wide` across. */
  const line = (x1: number, y1: number, x2: number, y2: number, wide: number, rgb: number, a = 1): void => {
    box((x1 + x2) * HALF, (y1 + y2) * HALF, Math.hypot(x2 - x1, y2 - y1), wide, rgb, a, Math.atan2(y2 - y1, x2 - x1));
  };
  /** A point: the middle of its foot at (fx, fy), `long` from foot to tip, `wide` at its foot, pointing along `dir` (0 right, UP up); `grow`: larger by this on every side (the dark line under a solid point). */
  const tri = (fx: number, fy: number, long: number, wide: number, dir: number, rgb: number, a: number, grow = 0): void => {
    const mx = fx + Math.cos(dir) * long * HALF, my = fy + Math.sin(dir) * long * HALF;
    sink.add('tri', cx + mx * cos - my * sin, cy + mx * sin + my * cos, long + 2 * grow, wide + 2 * grow, rot + dir, rgb, a * alpha);
  };
  /** A solid point with the dark line round it, and its lit facet where asked (`facet`: width, length, set aside, as shares). */
  const shard = (fx: number, fy: number, long: number, wide: number, dir: number, rgb: number, facet: readonly [number, number, number] | null): void => {
    tri(fx, fy, long, wide, dir, ice.darkRgb, 1, dark);
    tri(fx, fy, long, wide, dir, rgb, 1);
    if (facet) tri(fx + Math.sin(dir) * facet[2] * wide, fy - Math.cos(dir) * facet[2] * wide, long * facet[1], wide * facet[0], dir, tones[1], 1);
  };
  return { ice, bw, bh, short: Math.min(bw, bh), dark, light, tones, box, line, tri, shard };
}

/** OFFER A, the cut block. The same words as `layIce` (../ice.ts). */
export function layCutBlock(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number): void {
  if (!(w > 0) || !(h > 0) || !(alpha > 0)) return;
  const { ice, bw, bh, short, dark, light, tones, box, line, tri, shard } = ground(sink, cx, cy, w, h, id, alpha);
  const A = OFFER.a;
  const core = bw * A.core, c = core * HALF, top = -bh * HALF, foot = bh * HALF;
  // the front face: the body shows through it; narrower than the block, the bevels close its sides
  box(0, 0, core, bh, ice.rgb, ICE.fill);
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

/** OFFER B, the crystals. The same words as `layIce` (../ice.ts). */
export function layCrystals(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number): void {
  if (!(w > 0) || !(h > 0) || !(alpha > 0)) return;
  const { ice, bw, bh, dark, light, tones, box, line, tri, shard } = ground(sink, cx, cy, w, h, id, alpha);
  const B = OFFER.b;
  const foot = bh * HALF, wide = B.wide * bw, hw = wide * HALF, neck = foot - B.shaft * bh, tip = neck - B.point * bh;
  const grow = (list: readonly (readonly [number, number, number, number, number, number])[]): void => {
    for (const [at, w0, long, lean, tone, facet] of list) shard(at * bw, foot, long * bh, w0 * bw, UP + lean * TURN, tones[tone]!, facet ? B.facet : null);
  };
  // the shards behind the tall crystal, beside the body
  grow(B.shards.slice(0, B.behind));
  // the tall crystal: its shaft from the foot and its point over the body's head; the body shows through
  box(0, (foot + neck) * HALF, wide, foot - neck, ice.rgb, B.alpha);
  tri(0, neck, neck - tip, wide, UP, ice.rgb, B.alpha);
  // its lit facet down one side and the facet turned away down the other
  box(-hw + B.lit[0] * hw, (foot + neck) * HALF, B.lit[0] * wide, foot - neck, tones[1], B.lit[1]);
  box(hw - B.away[0] * hw, (foot + neck) * HALF, B.away[0] * wide, foot - neck, tones[2], B.away[1]);
  // its edges: light up the lit side to the tip, and the ridge of the lit facet to the tip; dark down the other side
  line(-hw + light * HALF, foot, -hw + light * HALF, neck, light, ice.lightRgb);
  line(-hw, neck, 0, tip, light, ice.lightRgb);
  line(-hw + B.lit[0] * wide, neck, 0, tip, light, ice.lightRgb);
  line(0, tip, hw, neck, dark, ice.darkRgb);
  line(hw + dark * HALF, neck, hw + dark * HALF, foot, dark, ice.darkRgb);
  // the shards before it, at the foot
  grow(B.shards.slice(B.behind));
}

/** How many shapes an offer lays on one body: counted on a sink that draws nothing (the sheet says it beside the built block's `ICE.parts`). */
export function shapesOf(lay: (sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number) => void): number {
  let n = 0;
  lay({ now: 0, add: () => { n++; }, picture: () => { /* an offer lays no picture */ } } as unknown as WorldSink, 0, 0, 1, 1, 0, 1);
  return n;
}
