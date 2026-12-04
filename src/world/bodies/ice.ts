// The ice over a frozen body (game-plan/GAME-PLAN-systems.md l.175: `an ice block over the body for Freeze`),
// drawn by code alone: no generated picture, no frame of a pack. It is laid over the body from the sink's own
// boxes and points, in the plan's colours (plan.ts, iceBlock) and mixes of them: the same body at the same
// moment gives the same ice. It reads no clock at all: ice stands still. What it remembers is one body, from
// that body's painting to the scene's `frozen` item right after it in the same picture (`last`, below).
//
// ITS LOOK IS THE CRYSTALS (offer B of the sheet of Dec 4, 2026; the lead's pick of 7:39 AM MT that day, the
// manager's to overturn; OWED O1114), after the approved frost, FX4-6 and FX4-7: long pointed crystal that
// grows from the ground. No block at all: the body stands in one tall crystal, a shaft with a point over its
// head, one facet lit and one turned away; solid shards grow from the foot beside it. The block it stood in
// before, and offer A, are kept for the sheets alone beside this folder's dev page.
//
// A BODY THAT WEARS A RIM (an elite) stands IN the crystal, not under it (the lead's second hold, Dec 4, 2026,
// 7:39 AM MT: "a frozen ELITE keeps its gold rim readable through the crystal"; MEASURED that morning with
// the whole crystal over it: the gold line's contrast to its own dark line fell from about 6.8 to about 2,
// and the gold lost its colour). Its painter lays the crystal's see-through half first (ICE.under), then the
// rim and the body, then the ice's VEIL over the body's own shape (as see-through as the shaft), then the
// crystal's edges and the shards before it: the rim's two lines lie over the shaft at their full strength.
// A body with no rim wears the whole crystal over it, as the sheet showed it.
//
// WHEN THE FREEZE ENDS the ice is gone at once, with no fade and no breaking. PICK: the plan names the ice
// (GAME-PLAN-systems.md l.175) and the thaw's rule (game-plan/BALANCE-build.md l.94, LR80: "At the thaw the
// body, clocks and marks resume from the same point") and is silent on what the ice does then; the ice is
// laid for as long as the rules show the body frozen (Enemy.shown, E14) and for no tick more, so that what is
// drawn frozen is what the rules hold frozen.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { mixRgb } from './colour';
import { iceBlock } from './plan';

/**
 * PICKS of the ice's look: shares of its box (the body's box and a margin), of a turn, and opacities, none a
 * number of the game. The plan names the ice (GAME-PLAN-systems.md l.175) and says of frozen things only
 * `faceted ice glints` (game-plan/ENEMIES-behaviours.md l.65); it gives no size, no opacity and no drawing.
 */
export const ICE = {
  /**
   * The shapes the ice of one body is, on every body: the two shards behind the tall crystal (the first with
   * its lit facet: three and two), the crystal's shaft and its point, its two facets, its five edges, and the
   * two shards before it (two each).
   */
  parts: 18,
  /**
   * The first of them, laid UNDER a body that wears a rim (an elite): the two shards behind, the shaft, the
   * point and the two facets. The other half (the five edges, the two shards before) is laid over it.
   */
  under: 9,
  /** The ice's box stands this share of the body's box clear of it on every side. */
  pad: 0.1,
  /** The ice leans by the body's id, so that a frozen pack is not one stamp: at most this share of a turn either way. */
  lean: 0.012,
  /** The tones: the plan's ice mixed toward the ivory line by this share (the lit faces), toward the dark edge by this (the faces turned away). */
  pale: 0.6,
  deep: 0.22,
  /** The tall crystal: its width (share of the box's), its shaft's height from the foot and its point's height (shares of the box's height). */
  wide: 1,
  shaft: 0.78,
  point: 0.46,
  /** The body shows through the tall crystal. */
  fill: 0.5,
  /** Its lit facet and the facet turned away: strips down the shaft's two sides, each [this share of its width, at this opacity]. */
  lit: [0.3, 0.42],
  away: [0.24, 0.34],
  /**
   * The solid shards at its foot: [foot's middle (share of the box's width from the middle), width (share of
   * the width), length (share of the height), lean (share of a turn), tone (0 ice, 1 pale, 2 deep), lit facet
   * or none]. The first `behind` of them stand behind the tall crystal, the others before it.
   */
  shards: [[-0.45, 0.38, 0.58, -0.04, 0, 1], [0.46, 0.34, 0.46, 0.045, 2, 0], [-0.3, 0.2, 0.26, -0.025, 1, 0], [0.33, 0.18, 0.2, 0.035, 0, 0]],
  behind: 2,
  /** The lit facet of a shard: its width and length as shares of the shard's own, set toward the lit side by this share of its width. */
  facet: [0.44, 0.8, -0.22],
  /**
   * No solid ice over the body's middle (the lead's word of Dec 4, 2026, 7:39 AM MT: the shards "stand in
   * front of the feet": "keep them from covering the body's middle on the smallest body"). PICK: the middle
   * is this share of the body's box across, about the crystal's own middle line; every shard stands and
   * points outside it (tests/world/bodies/frozen.test.ts).
   */
  clear: 1 / 3,
} as const;

const TURN = 2 * Math.PI;
const HALF = 1 / 2;
const UP = -TURN / 4;
/** The golden share: neighbouring ids lie far apart on it. A constant of arithmetic. */
const GOLDEN = (Math.sqrt(5) - 1) / 2;

/** The lean of the ice over the body `id`, in radians: the same for the same body in every picture. */
export function iceLeanOf(id: number): number {
  const share = (Math.abs(id) * GOLDEN) % 1;
  return (share * 2 - 1) * ICE.lean * TURN;
}

/**
 * What a look of the ice stands on (the crystals here; the sheets' other looks beside the dev page): the
 * ice's box round the body's, its lean, the plan's colours and the tones mixed of them, its two lines, and
 * the pens that lay a box, a line, a point and a solid shard in the box's own leaning space. A line is a
 * whole count of device px where the sink gives a pixel's length, never under one; else its width of the plan
 * in L.
 */
export function iceGround(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number) {
  const ice = iceBlock();
  const bw = w * (1 + 2 * ICE.pad), bh = h * (1 + 2 * ICE.pad);
  const rot = iceLeanOf(id), cos = Math.cos(rot), sin = Math.sin(rot);
  const pixelL = sink.pixelL ?? 0;
  const whole = (l: number): number => (pixelL > 0 ? Math.max(1, Math.round(l / pixelL)) * pixelL : l);
  const dark = whole(ice.darkL), light = whole(ice.lightL);
  const tones = [ice.rgb, mixRgb(ice.rgb, ice.lightRgb, ICE.pale), mixRgb(ice.rgb, ice.darkRgb, ICE.deep)] as const;
  /** A box: its middle (dx, dy) from the ice's, in the ice's own leaning space. */
  const box = (dx: number, dy: number, sx: number, sy: number, rgb: number, a: number, turn = 0): void => {
    sink.add('box', cx + dx * cos - dy * sin, cy + dx * sin + dy * cos, sx, sy, rot + turn, rgb, a * alpha);
  };
  /** A line from one point of the ice's space to another, `wide` across. */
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

/** The crystal whole, or one of its halves round a body that wears a rim: `under` it (ICE.under shapes), `over` it (the others). */
export type IceHalf = 'whole' | 'under' | 'over';

/** The ice's veil over a rimmed body's own shape: the plan's ice, as see-through as the shaft. */
export function iceVeil(): { readonly rgb: number; readonly alpha: number } {
  return { rgb: iceBlock().rgb, alpha: ICE.fill };
}

/** One solid shard of the ice's look, as `ICE.shards` lists them. */
export type IceShard = readonly [at: number, wide: number, long: number, lean: number, tone: number, facet: number];

/**
 * Lay the ice over a body whose box (what its picture covers on the ground) has its middle at (cx, cy) and is
 * `w` by `h` L. `alpha`: the body's own (a body that fades takes its ice with it). `half`: the whole crystal,
 * or, round a body that wears a rim, the half laid under it and then the half laid over it.
 */
export function layIce(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number, half: IceHalf = 'whole'): void {
  layCrystals(sink, cx, cy, w, h, id, alpha, ICE.shards, half);
  // the half under a rimmed body is no ice worn yet: its painter tells the box and lays the other half
  if (half === 'under' || !(w > 0) || !(h > 0) || !(alpha > 0)) return;
  if (last !== null && last.id === id && last.now === (sink.now ?? 0)) last.iced = true;
  else last = { id, now: sink.now ?? 0, cx, cy, w, h, alpha, iced: true };
}

/**
 * The crystals with the shards named: the game's own are `ICE.shards` (layIce, and nothing of the game names
 * others); a sheet may lay the shards where the offer had them, beside the game's.
 */
export function layCrystals(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number, shards: readonly IceShard[], half: IceHalf = 'whole'): void {
  if (!(w > 0) || !(h > 0) || !(alpha > 0)) return;
  const { ice, bw, bh, dark, light, tones, box, line, tri, shard } = iceGround(sink, cx, cy, w, h, id, alpha);
  const foot = bh * HALF, wide = ICE.wide * bw, hw = wide * HALF, neck = foot - ICE.shaft * bh, tip = neck - ICE.point * bh;
  const grow = (list: readonly IceShard[]): void => {
    for (const [at, w0, long, lean, tone, facet] of list) shard(at * bw, foot, long * bh, w0 * bw, UP + lean * TURN, tones[tone]!, facet ? ICE.facet : null);
  };
  if (half !== 'over') {
    // the shards behind the tall crystal, beside the body
    grow(shards.slice(0, ICE.behind));
    // the tall crystal: its shaft from the foot and its point over the body's head; the body shows through
    box(0, (foot + neck) * HALF, wide, foot - neck, ice.rgb, ICE.fill);
    tri(0, neck, neck - tip, wide, UP, ice.rgb, ICE.fill);
    // its lit facet down one side and the facet turned away down the other
    box(-hw + ICE.lit[0] * hw, (foot + neck) * HALF, ICE.lit[0] * wide, foot - neck, tones[1], ICE.lit[1]);
    box(hw - ICE.away[0] * hw, (foot + neck) * HALF, ICE.away[0] * wide, foot - neck, tones[2], ICE.away[1]);
  }
  if (half === 'under') return;
  // its edges: light up the lit side to the tip, and the ridge of the lit facet to the tip; dark down the other side
  line(-hw + light * HALF, foot, -hw + light * HALF, neck, light, ice.lightRgb);
  line(-hw, neck, 0, tip, light, ice.lightRgb);
  line(-hw + ICE.lit[0] * wide, neck, 0, tip, light, ice.lightRgb);
  line(0, tip, hw, neck, dark, ice.darkRgb);
  line(hw + dark * HALF, neck, hw + dark * HALF, foot, dark, ice.darkRgb);
  // the shards before it, at the foot and outside the body's middle (ICE.clear)
  grow(shards.slice(ICE.behind));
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
 * - The body before it was painted without ice (a helper: regular.ts, frozenOf): the ice round its box.
 * - No painter told of that body (a stand-in of the scene's): PICK: the ice round the stand-in's disc, the
 *   box's middle the item's place and its sides the item's diameter (the scene draws a stand-in round its
 *   place by its radius; the plan gives the ice no size).
 */
export const frozenMark: WorldPainter = (item: WorldItem, sink: WorldSink): void => {
  const told = last !== null && last.id === item.id && last.now === (sink.now ?? 0) ? last : null;
  if (told === null) layIce(sink, item.x, item.y, 2 * item.size, 2 * item.size, item.id, 1);
  else if (!told.iced) layIce(sink, told.cx, told.cy, told.w, told.h, item.id, told.alpha);
};

/** The scene's words of that item: its kind, its look and its form. */
export const FROZEN_ITEM = { kind: 'status', look: 'frozen', form: '' } as const;
