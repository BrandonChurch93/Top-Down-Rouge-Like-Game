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
// THE PAINTED ICE, THE LAY GLASS (the lead's ruling of Dec 4, 2026, 11:59 AM MT, on the manager's BUILD-56
// point 3: "THE PAINTED ICE PIECE IS THE ROAD; the code ice is the working look until a painted piece is
// kept"; "GLASS IS THE LAY THAT IS CUT"): where the book of frames a painter is handed holds the pieces of the
// part assets-src/body-ice (cut from the second take by its cut-pieces.py, packed into the shared pack by
// `npm run art`), the ice is laid of them and no shape of code is laid at all: a cluster BEHIND the body,
// seen through; the body under the pale wash of its own shape (the veil, on every held body); one or two thin
// panes before its sides, never over the face; an uneven row of three shards before its feet, set aside of
// its middle. Where the book holds no such piece (no pack entered; a pack made before the cut) the crystals
// of code stand, whole, as before. A generated working picture until Brandon has seen it.
//
// WHEN THE FREEZE ENDS the ice is gone at once, with no fade and no breaking (until the thaw of BUILD-56
// point 1 is built). PICK: the plan names the ice
// (GAME-PLAN-systems.md l.175) and the thaw's rule (game-plan/BALANCE-build.md l.94, LR80: "At the thaw the
// body, clocks and marks resume from the same point") and is silent on what the ice does then; the ice is
// laid for as long as the rules show the body frozen (Enemy.shown, E14) and for no tick more, so that what is
// drawn frozen is what the rules hold frozen.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { mixRgb } from './colour';
import { iceBlock } from './plan';

const HALF = 1 / 2;
const WHITE = 0xffffff;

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

/**
 * PICKS of the painted ice's lay (GLASS): the frames of the part, and shares of the ice's box and opacities,
 * none a number of the game. As shown on the sheets of Dec 4, 2026 (take 2, the lay `glass`), but for the
 * feet's row (the lead's word of 11:59 AM MT: the row "still reads to me as a flower": "lay the feet's row
 * uneven (pieces of unequal height, not mirrored about the body's middle, two or three and not a full fan)").
 */
export const GLASS = {
  /** The part of the shared pack that holds the pieces (assets-src/body-ice/part.json). */
  part: 'body-ice',
  /** The clusters that stand behind a held body, one a body by its id. */
  behind: ['cluster-1', 'cluster-2', 'cluster-3'],
  /** The row before the feet: three shards of unequal height in one picture. */
  row: 'row',
  /** The thin panes before the body's sides. */
  panes: ['pane-1', 'pane-2'],
  /** The fallen pieces of a thaw (BUILD-56 point 1); not laid on a held body. */
  fallen: ['heap', 'chunk'],
  /** How see-through each is laid (the approved ice is seen through): the cluster, a pane, the row. */
  seeBehind: 0.5,
  seePane: 0.36,
  seeBefore: 0.56,
  /** The cluster: as tall as this share of the ice's box (the code crystal's shaft and point together stood as high), its foot this share of the box's height above the box's foot (behind the feet). */
  tall: ICE.shaft + ICE.point,
  footBehind: 0.06,
  /** A pack's clusters stand unequal: each body's by its id at one of these shares of the height it would stand. */
  tallBy: [1, 0.94, 0.88],
  /** The row: as wide as this share of the ice's box, its middle this share of the box's width aside of the body's middle, its foot this share of the box's height below the box's foot (before the feet). */
  rowWide: 0.62,
  rowAside: 0.19,
  footBefore: 0.06,
  /**
   * The panes: the first stands before the body's BACK side, the second (on every second body) before its
   * FRONT side and lower, under the face. Each: its foot's middle this share of the box's width from the
   * box's middle, as tall as this share of the box's height.
   */
  paneAt: [0.33, 0.36],
  paneTall: [0.74, 0.42],
  /** The most pictures a body's ice is: the cluster, two panes, the row (the wash is the body's own shape, its painter's). */
  pictures: 4,
} as const;

/** What the ice asks of a frame: the size the pack says it stands for and its anchor (the shape of regular.ts, FrameBook). */
export type IceBook = (name: string) => { readonly wL: number; readonly hL: number; readonly ax: number; readonly ay: number } | null;
const GLASS_LAY: readonly string[] = [...GLASS.behind, GLASS.row, ...GLASS.panes].map((n) => `${GLASS.part}/${n}`);

/** Whether a book holds every piece the lay GLASS is laid of: no body is laid of half a look. */
export function glassStands(book: IceBook | null | undefined): book is IceBook {
  if (!book) return false;
  for (const name of GLASS_LAY) if (book(name) === null) return false;
  return true;
}

/**
 * One layer of the painted ice round a body's box: `behind` the cluster (laid before the body's own
 * pictures), `before` the panes and then the row (laid after the body and its wash). `back`: the side the
 * body's back is on (1 right, -1 left): the first pane stands there, away from the face. Every piece is laid
 * by the pack's own shape of it, its anchor the middle of its foot line, and none leaves the ice's box
 * sideways. Says how many pictures it laid.
 */
export function layGlass(sink: WorldSink, book: IceBook, cx: number, cy: number, w: number, h: number, id: number, alpha: number, layer: 'behind' | 'before', back: 1 | -1 = -1): number {
  if (!(w > 0) || !(h > 0) || !(alpha > 0)) return 0;
  const bw = w * (1 + 2 * ICE.pad), bh = h * (1 + 2 * ICE.pad), foot = cy + bh * HALF;
  const n = Math.abs(Math.trunc(id));
  /** One piece `tall` high (or, `wide` given, that wide), its foot's middle at (x, y), mirrored where `mirror` is -1. */
  const piece = (short: string, x: number, y: number, tall: number, wide: number, mirror: number, see: number): number => {
    const name = `${GLASS.part}/${short}`, p = book(name);
    if (p === null || !(p.wL > 0) || !(p.hL > 0)) return 0;
    // EVERY PIECE STAYS WITH ITS BODY (BUILD-57 point 7 (b): "the solid parts of a body's ice stay with that body and
    // close no gap to the next"): a piece wider than the ice's box is made smaller, its shape kept, and one that would
    // stand over the box's side is set inward until it stands inside
    const scale = Math.min(wide > 0 ? wide / p.wL : tall / p.hL, bw / p.wL);
    const pw = p.wL * scale, left = (mirror < 0 ? 1 - p.ax : p.ax) * pw;
    const at = Math.min(Math.max(x, cx - bw * HALF + left), cx + bw * HALF - (pw - left));
    sink.picture(name, at, y, mirror * pw, p.hL * scale, 0, WHITE, alpha * see, p.ax, p.ay);
    return 1;
  };
  if (layer === 'behind') {
    // THE CLUSTER FITS ITS BODY: of the clusters, those that held inside the ice's box still stand as high as the box
    // (a tall cluster behind a tall body, the wide low one behind a long low body); where none does, all of them
    const high = (short: string): number => { const p = book(`${GLASS.part}/${short}`); return p === null || !(p.wL > 0) ? 0 : Math.min(bh * GLASS.tall, (bw * p.hL) / p.wL); };
    const fits = GLASS.behind.filter((c) => high(c) >= bh);
    const of = fits.length > 0 ? fits : GLASS.behind;
    // by the body's id: the cluster, mirrored on every second turn through them, and its height's share on every second turn of those: neighbours wear different pictures behind them
    const turn = of.length, short = of[n % turn]!;
    return piece(short, cx, foot - bh * GLASS.footBehind, high(short) * GLASS.tallBy[Math.floor(n / (2 * turn)) % GLASS.tallBy.length]!, 0, Math.floor(n / turn) % 2 === 1 ? -1 : 1, GLASS.seeBehind);
  }
  // the panes lean away from the body's middle (the take's lean is to the right): the back one on every body, the front one on every second
  let laid = 0;
  const sides: number[] = n % 2 === 1 ? [back, -back] : [back];
  sides.forEach((side, k) => {
    laid += piece(GLASS.panes[(n + k) % GLASS.panes.length]!, cx + side * bw * GLASS.paneAt[k]!, foot, bh * GLASS.paneTall[k]!, 0, side, GLASS.seePane);
  });
  // the row: aside of the body's middle, before the front foot of a body with one pane and before the back foot of a body with two; its tallest shard (the take's left) outward
  const aside = n % 2 === 1 ? back : -back;
  laid += piece(GLASS.row, cx + aside * bw * GLASS.rowAside, foot + bh * GLASS.footBefore, 0, bw * GLASS.rowWide, -aside, GLASS.seeBefore);
  return laid;
}

const TURN = 2 * Math.PI;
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

/** The ice whole, or one of its halves round a body that stands in it: `under` it (the crystal's ICE.under shapes; the painted cluster), `over` it (the others). */
export type IceHalf = 'whole' | 'under' | 'over';

/** The ice's veil over a rimmed body's own shape: the plan's ice, as see-through as the shaft. */
export function iceVeil(): { readonly rgb: number; readonly alpha: number } {
  return { rgb: iceBlock().rgb, alpha: ICE.fill };
}

/** One solid shard of the ice's look, as `ICE.shards` lists them. */
export type IceShard = readonly [at: number, wide: number, long: number, lean: number, tone: number, facet: number];

/**
 * Lay the ice over a body whose box (what its picture covers on the ground) has its middle at (cx, cy) and is
 * `w` by `h` L. `alpha`: the body's own (a body that fades takes its ice with it). `half`: the whole ice,
 * or, round a body that stands IN its ice, the half laid under it and then the half laid over it.
 * `book`: the frames the asker's pack holds; where they hold the painted pieces (glassStands) the ice is the
 * lay GLASS (`under`: the cluster; `over`: the panes and the row; `whole`: all of them over the body, for a
 * body whose painter laid nothing under it), with `back` the side the body's back is on; else, and with no
 * book, the crystals of code.
 */
export function layIce(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number, half: IceHalf = 'whole', book: IceBook | null = null, back: 1 | -1 = -1): void {
  if (glassStands(book)) {
    if (half !== 'over') layGlass(sink, book, cx, cy, w, h, id, alpha, 'behind', back);
    if (half !== 'under') layGlass(sink, book, cx, cy, w, h, id, alpha, 'before', back);
  } else layCrystals(sink, cx, cy, w, h, id, alpha, ICE.shards, half);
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
export const frozenMark: WorldPainter = frozenMarkOf(null);

/**
 * That painter with the frames its pack holds (the register's book): the painted pieces where the book holds
 * them (all of them over the body, the first pane on the side the item does not look to), else the crystals
 * of code. `frozenMark` is the painter of code alone, whatever the packs hold.
 */
export function frozenMarkOf(book: IceBook | null): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const told = last !== null && last.id === item.id && last.now === (sink.now ?? 0) ? last : null;
    const back = item.facing < 0 ? 1 : -1;
    if (told === null) layIce(sink, item.x, item.y, 2 * item.size, 2 * item.size, item.id, 1, 'whole', book, back);
    else if (!told.iced) layIce(sink, told.cx, told.cy, told.w, told.h, item.id, told.alpha, 'whole', book, back);
  };
}

/** The scene's words of that item: its kind, its look and its form. */
export const FROZEN_ITEM = { kind: 'status', look: 'frozen', form: '' } as const;
