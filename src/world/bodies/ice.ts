// The ice over a frozen body (game-plan/GAME-PLAN-systems.md l.175: `an ice block over the body for Freeze`),
// drawn by code alone: no generated picture, no frame of a pack. It is laid over the body from the sink's own
// boxes and points, in the plan's colours (plan.ts, iceBlock) and mixes of them: the same body at the same
// moment gives the same ice. It reads no clock but the picture's own moment (`sink.now`), and that only for the
// telling of a long hold's end (HOLD_END, below): else ice stands still. What it remembers is one body, from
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
// WHEN THE FREEZE ENDS ON A BODY THAT LIVES, THE ICE BREAKS AND FALLS AWAY (the manager's BUILD-56 point 1,
// RULED: "THE ICE NEVER LEAVES A LIVING BODY IN ONE FRAME"; the plan names the ice, GAME-PLAN-systems.md l.175,
// and the thaw's rule, game-plan/BALANCE-build.md l.94, LR80, and is silent on how the ice leaves). The rules
// are not touched: the ice is laid as held for as long as the rules show the body frozen (Enemy.shown, E14)
// and for no tick more; from the thaw's own tick the body is drawn free and never as held, and the thaw is an
// item of its own (THAWED_ITEM, thawMarkOf, layThaw, below): the first picture is already broken, a fallen
// heap at the feet and one or two chunks that drop straight down beside the body, at the place the ice stood,
// while the body moves on; all of it thins and is gone, and nothing is left on the floor. No piece flies, no
// flash, no sound, never the danger colour. Under Reduce Motion the ice as it stood fades plainly and nothing
// moves. It is lesser than any death (smaller, weaker, shorter: plan.ts, thawTimes) and lays nothing of a
// body. The pieces are two frames of the shared pack, shared by every body. Until the scene lists the item
// (asked of the lead on Dec 4, 2026) the ice goes at once, as before.
//
// A LONG HOLD TELLS ITS END BEFORE IT COMES (the manager's BUILD-56 point 1 (g), work/manager/BUILD-56.md l.14;
// kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.30; the mapper's row O1222): for the last ordinary
// Freeze's length of a hold longer than an ordinary Freeze the ice trembles sideways as one piece, ever wider,
// while the body in it stands; under Reduce Motion nothing moves and the ice thins once to the strength its
// plain fade begins at. The ordinary Freeze tells nothing. HOLD_END, holdEndAt, below.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { mixRgb } from './colour';
import { FLAG } from '../sheets/words';
import { settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { iceBlock, thawTimes } from './plan';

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
  /**
   * THE WASH AT HALF (the lead's pick of the four lays, Dec 4, 2026, 2:20 PM MT: BOTH, "the wash at half its
   * strength" and the tall cluster): the pale wash over a held body's own shape, in the painted ice, at this
   * share of the code ice's veil (ICE.fill).
   */
  wash: 0.5,
  /** How see-through each is laid (the approved ice is seen through): the cluster, a pane, the row. */
  seeBehind: 0.5,
  seePane: 0.36,
  seeBefore: 0.56,
  /**
   * THE ROW OVER A DANGER MARK (the lead's ruling of Dec 4, 2026, 3:14 PM MT, point 2: "If it is the ice at the
   * feet, the same switch thins or cuts it over a mark and the allowance goes to none"): the row of a body whose
   * ice lies over a mark (iceOverMark) at this share of its opacity. PICK: a half, the least thinning measured
   * to hide no patch of a mark in the eight cases of the marks' judge (at its full opacity the row hides 9 of
   * 285 that the bare held pack leaves seen; at a half and at a quarter none:
   * assets-src/body-ice/proof/mark-measures.json, tests/world/bodies/ice-mark-proof.test.ts). To undo: 1.
   */
  rowOnMark: 0.5,
  /**
   * THE WASH OVER A DANGER MARK (the lead's ruling of Dec 4, 2026, 4:12 PM MT, on the stills of 4:10 PM MT:
   * "over a live mark a held body wears NO cluster, the row before the feet at a half, AND ITS WASH AT THE WHOLE
   * STRENGTH"): with no cluster and the wash at half the bodies over a mark read as set free; at this share of
   * the code ice's veil (ICE.fill) they read as bodies of frost. It lies on the body's own pixels and hides no
   * patch of a mark (0 of 285: assets-src/body-ice/proof/mark-measures.json). The cost, taken by the lead as a
   * named fault of the look: the body's own colours pale there, and one state has two looks in one pack.
   */
  washOnMark: 1,
  /**
   * The cluster: as tall as this share of the ice's box (the code crystal's shaft and point together stood as
   * high), its foot this share of the box's height above the box's foot (behind the feet). THE TALL CLUSTER
   * (BOTH; the lead, Dec 4, 2026, 1:35 PM MT: "UPWARD the box is not the bound: the tall cluster may rise over
   * its body's head to the take's own height ... its breadth inside the box's breadth"): it stands so high
   * whatever the box's breadth (layGlass).
   */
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
 * One piece of the painted ice, `tall` high (or, `wide` given, that wide), its foot's middle at (x, y),
 * mirrored where `mirror` is -1, in the ice's box `bw` wide about `cx`. Says how many pictures it laid.
 * EVERY PIECE STAYS WITH ITS BODY (BUILD-57 point 7 (b): "the solid parts of a body's ice stay with that body
 * and close no gap to the next"): a piece wider than the ice's box is made smaller, its shape kept, and one
 * that would stand over the box's side is set inward until it stands inside.
 */
function layPiece(sink: WorldSink, book: IceBook, short: string, cx: number, bw: number, x: number, y: number, tall: number, wide: number, mirror: number, alpha: number): number {
  const name = `${GLASS.part}/${short}`, p = book(name);
  if (p === null || !(p.wL > 0) || !(p.hL > 0) || !(alpha > 0)) return 0;
  const scale = Math.min(wide > 0 ? wide / p.wL : tall / p.hL, bw / p.wL);
  const pw = p.wL * scale, left = (mirror < 0 ? 1 - p.ax : p.ax) * pw;
  const at = Math.min(Math.max(x, cx - bw * HALF + left), cx + bw * HALF - (pw - left));
  sink.picture(name, at, y, mirror * pw, p.hL * scale, 0, WHITE, alpha, p.ax, p.ay);
  return 1;
}

/**
 * THE TALL CLUSTER behind the body of the id's turn `n`, in an ice's box `bw` by `bh`: which piece, how high and
 * how wide it stands, mirrored or not, and where its foot's middle lies about a middle line `cx`.
 * It stands as high as the lay (the share GLASS.tall of the box, by GLASS.tallBy) whatever the box's breadth.
 * PICK for the breadth (as shown on the sheets of the lays, Dec 4, 2026, 2:18 PM MT): of the clusters, by the
 * body's id, those whose own shape at that height stands inside the box's breadth; where none does (a body
 * whose box is higher than wide: the Boar Raider), those taller than wide, their breadth pressed to the box's
 * (the shape NOT kept there). To undo: any other choice of the breadth, or a take painted for the upright box.
 * By the body's id: the piece, mirrored on every second turn through them, and its height's share on every
 * second turn of those: neighbours wear different pictures behind them. Null where the book holds no cluster.
 */
function clusterOf(book: IceBook, bw: number, bh: number, n: number): { short: string; high: number; wide: number; mirror: 1 | -1; ax: number; ay: number; at: (cx: number) => number } | null {
  const shapes = GLASS.behind.map((short) => ({ short, p: book(`${GLASS.part}/${short}`) })).filter((c): c is { short: (typeof GLASS.behind)[number]; p: NonNullable<ReturnType<IceBook>> } => c.p !== null && c.p.wL > 0 && c.p.hL > 0);
  const tall = bh * GLASS.tall;
  const fits = shapes.filter((c) => tall * (c.p.wL / c.p.hL) <= bw);
  const upright = shapes.filter((c) => c.p.hL > c.p.wL);
  const of = fits.length > 0 ? fits : upright.length > 0 ? upright : shapes;
  if (of.length === 0) return null;
  const turn = of.length, { short, p } = of[n % turn]!;
  const high = tall * GLASS.tallBy[Math.floor(n / (2 * turn)) % GLASS.tallBy.length]!;
  const wide = Math.min(high * (p.wL / p.hL), bw), mirror = Math.floor(n / turn) % 2 === 1 ? -1 : 1;
  const left = (mirror < 0 ? 1 - p.ax : p.ax) * wide;
  return { short, high, wide, mirror, ax: p.ax, ay: p.ay, at: (cx) => Math.min(Math.max(cx, cx - bw * HALF + left), cx + bw * HALF - (wide - left)) };
}

type Cluster = ReturnType<typeof clusterOf>;

/**
 * THE BOX OF A BODY'S OWN ICE on the ground, in L, [x0, y0, x1, y1]: the ice's breadth about the body's middle,
 * from the top of the cluster that body wears to the foot of its row. What is asked of the marks (iceOverMark).
 */
export function iceBoxOf(book: IceBook, cx: number, cy: number, w: number, h: number, id: number, cluster?: Cluster): [x0: number, y0: number, x1: number, y1: number] {
  const bw = w * (1 + 2 * ICE.pad), bh = h * (1 + 2 * ICE.pad), foot = cy + bh * HALF;
  const c = cluster === undefined ? clusterOf(book, bw, bh, Math.abs(Math.trunc(id))) : cluster;
  return [cx - bw * HALF, foot - bh * GLASS.footBehind - (c === null ? bh : c.high), cx + bw * HALF, foot + bh * GLASS.footBefore];
}

/**
 * The places a sink that has no box answer is asked at: a grid of the ice's box, its corners among them.
 * PICK, none a number of the game: every painted mark is a union of rounds of `mark_paint_outset_L` (the
 * card's shape grown by it: kit/REQUESTS.md R87), so a grid whose half diagonal is no more than that radius
 * misses no round whose middle lies in the box (tests/world/bodies/ice-mark.test.ts holds it on the smallest
 * body's ice); what it can miss is a mark that reaches into the box from outside by less than a step's sag.
 */
export const MARK_GRID = { across: 3, down: 4 } as const;

/** An answer: whether the ice lies over a mark, and the box's corner it was asked for (the same id at another place is another scene's body: asked anew). */
type Answer = { over: boolean; x0: number; y0: number };
/** The answers of one tick of one sink, by the body's id: one test a body a tick. */
type Answers = { tick: number; by: Map<number, Answer> };
const asked = new WeakMap<WorldSink, Answers>();
/** The last sink asked and its answers (a painter's sink is one object for a run: no look-up a body). */
let askedOf: WorldSink | null = null, answers: Answers | null = null;

/**
 * THE CLUSTER GIVES WAY WHERE A MARK IS, AND ONLY THERE, and the row before the feet is thinned there
 * (GLASS.rowOnMark) (the lead's ruling of Dec 4, 2026, 3:14 PM MT, on
 * game-plan/BALANCE-weapons.md l.1208, enemy danger marks must stay readable over every effect of the
 * player's, and game-plan/BALANCE-feel.md l.190, floor shown clear is floor the game counts as clear): whether
 * any part of the ice of the held body `id` (iceBoxOf) lies over a danger mark of this picture AS PAINTED.
 * BY BODY, one test a tick (point 3 of the ruling: "not a cut to the pixel"): the answer of a body is kept for
 * the tick, so its ice under it, its ice over it and the scene's item after it ask once, and a picture between
 * two ticks asks nothing. No answer outlives its tick, and none is given to another tick's number (a clock
 * that went back: a new run, a replay) or to the same id at another place.
 * AT ONCE BOTH WAYS (point 4: "The cluster goes on the tick the mark is first painted under it, at once"; PICK
 * for the way back, which the ruling leaves to the painter: at once too, with motion as under Reduce Motion:
 * a hold is short, and a cluster that faded in would keep a memory a body). Nothing is kept beyond the tick.
 * The sink says it: by the contract's `markOver` (src/contracts/world.ts, WorldSink: a box of the ground
 * against the marks as painted, never a missile or a warning), where it has it; ABSENT is "cannot say", never
 * a no, and the fallback is the contract's `inMark` at the places of MARK_GRID (which says yes near a drawn
 * enemy missile too: the cluster gives way there as well, a known fault of the fallback that ends when the
 * sink has `markOver`); a sink that has neither cannot say, and the ice is laid as outside every mark.
 */
export function iceOverMark(sink: WorldSink, book: IceBook, cx: number, cy: number, w: number, h: number, id: number, cluster?: Cluster): boolean {
  if (sink.markOver === undefined && sink.inMark === undefined) return false;
  const tick = Math.floor(sink.now ?? 0);
  if (askedOf !== sink || answers === null) {
    askedOf = sink;
    answers = asked.get(sink) ?? null;
    if (answers === null) { answers = { tick, by: new Map() }; asked.set(sink, answers); }
  }
  if (answers.tick !== tick) { answers.tick = tick; answers.by.clear(); }
  const [x0, y0, x1, y1] = iceBoxOf(book, cx, cy, w, h, id, cluster);
  const known = answers.by.get(id);
  if (known !== undefined && known.x0 === x0 && known.y0 === y0) return known.over;
  let over = false;
  if (sink.markOver !== undefined) over = sink.markOver(x0, y0, x1, y1);
  else {
    for (let j = 0; j < MARK_GRID.down && !over; j++) {
      const y = y0 + ((y1 - y0) * j) / (MARK_GRID.down - 1);
      for (let i = 0; i < MARK_GRID.across && !over; i++) over = sink.inMark!(x0 + ((x1 - x0) * i) / (MARK_GRID.across - 1), y);
    }
  }
  answers.by.set(id, { over, x0, y0 });
  return over;
}

// Kept only across the two halves and wash of one body, never across pack changes or ticks.
type Glass = { book: IceBook; cluster: Cluster; overMark: boolean };
export function glassForBody(sink: WorldSink, book: IceBook, cx: number, cy: number, w: number, h: number, id: number): Glass | null {
  if (!glassStands(book)) return null;
  const cluster = clusterOf(book, w * (1 + 2 * ICE.pad), h * (1 + 2 * ICE.pad), Math.abs(Math.trunc(id)));
  return { book, cluster, overMark: iceOverMark(sink, book, cx, cy, w, h, id, cluster) };
}

/**
 * One layer of the painted ice round a body's box: `behind` the tall cluster (clusterOf; none while the body's
 * ice lies over a danger mark: iceOverMark), laid before the body's own pictures, `before` the panes and then the row (laid after the body and its wash). `back`: the side the
 * body's back is on (1 right, -1 left): the first pane stands there, away from the face. Every piece is laid
 * by the pack's own shape of it, its anchor the middle of its foot line, and none leaves the ice's box
 * sideways. Says how many pictures it laid.
 */
export function layGlass(sink: WorldSink, book: IceBook, cx: number, cy: number, w: number, h: number, id: number, alpha: number, layer: 'behind' | 'before', back: 1 | -1 = -1, end: HoldEnd | null = null, glass?: Glass): number {
  if (!(w > 0) || !(h > 0) || !(alpha > 0)) return 0;
  const bw = w * (1 + 2 * ICE.pad), bh = h * (1 + 2 * ICE.pad), foot = cy + bh * HALF;
  const n = Math.abs(Math.trunc(id));
  // THE TELLING OF A LONG HOLD'S END (HOLD_END): every piece stands about the ice's middle moved sideways by the
  // one length, and is as strong as the one share says; the mark under it is asked at the body's own place
  const mx = cx + holdEndShiftL(end, bw, id);
  alpha *= holdEndSee(end);
  const piece = (short: string, x: number, y: number, tall: number, wide: number, mirror: number, see: number): number => layPiece(sink, book, short, mx, bw, x, y, tall, wide, mirror, alpha * see);
  if (layer === 'behind') {
    // THE CLUSTER GIVES WAY WHERE A MARK IS (iceOverMark): no cluster while any part of this body's ice lies over a danger mark
    if (glass?.overMark ?? iceOverMark(sink, book, cx, cy, w, h, id)) return 0;
    const c = glass ? glass.cluster : clusterOf(book, bw, bh, n);
    if (c === null || !(alpha > 0)) return 0;
    sink.picture(`${GLASS.part}/${c.short}`, c.at(mx), foot - bh * GLASS.footBehind, c.mirror * c.wide, c.high, 0, WHITE, alpha * GLASS.seeBehind, c.ax, c.ay);
    return 1;
  }
  // the panes lean away from the body's middle (the take's lean is to the right): the back one on every body, the front one on every second
  let laid = 0;
  const sides: number[] = n % 2 === 1 ? [back, -back] : [back];
  sides.forEach((side, k) => {
    laid += piece(GLASS.panes[(n + k) % GLASS.panes.length]!, mx + side * bw * GLASS.paneAt[k]!, foot, bh * GLASS.paneTall[k]!, 0, side, GLASS.seePane);
  });
  // the row: aside of the body's middle, before the front foot of a body with one pane and before the back foot of a body with two; its tallest shard (the take's left) outward
  const aside = n % 2 === 1 ? back : -back;
  // over a danger mark the row is thinned (GLASS.rowOnMark): the same answer as the cluster's, asked once a body a tick
  const over = glass?.overMark ?? iceOverMark(sink, book, cx, cy, w, h, id);
  const see = over ? GLASS.seeBefore * GLASS.rowOnMark : GLASS.seeBefore;
  laid += piece(GLASS.row, mx + aside * bw * GLASS.rowAside, foot + bh * GLASS.footBefore, 0, bw * GLASS.rowWide, -aside, see);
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

/**
 * THE VEIL OF A BODY WHOSE KEY HOLDS ITS DARK EDGE (the sheets' word `baked`; regular.ts): the colour its own picture
 * is drawn in while it is held, in the place of a wash laid over it. The colour times the picture: the dark edge stays
 * dark (MEASURED on the trial's stills, assets-src/body-common/proof/edge-dark.json: the edge at 23.6 of 255 against
 * 42.8 two-layered and 75.1 under the wash), the body goes cold, no draw is added and a held body is one picture fewer.
 * PICK: the plan's ice whole, in the painted ice and the code ice, clear of a mark and over one (the wash's two
 * strengths were the wash's own; the way shown to the lead, Dec 6, 2026, 7:31 AM MT, is the whole colour).
 */
export function iceTint(): number {
  return iceBlock().rgb;
}

/** The ice's veil over a rimmed body's own shape: the plan's ice, as see-through as the shaft. */
export function iceVeil(book: IceBook | Glass | null = null, overMark = false): { readonly rgb: number; readonly alpha: number } {
  // in the painted ice the wash is at half (GLASS.wash, the lay BOTH), at the whole strength on a body whose ice lies over
  // a danger mark (GLASS.washOnMark: iceOverMark's answer, its painter's to ask); the code ice's veil is as it was
  const painted = typeof book === 'function' ? glassStands(book) : book !== null;
  return { rgb: iceBlock().rgb, alpha: painted ? ICE.fill * (overMark ? GLASS.washOnMark : GLASS.wash) : ICE.fill };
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
 * book, the crystals of code. `end`: where the telling of a long hold's end stands (holdEndAt), null for the
 * ice that stands still; the box the ice is noted by stays the body's own.
 */
export function layIce(sink: WorldSink, cx: number, cy: number, w: number, h: number, id: number, alpha: number, half: IceHalf = 'whole', book: IceBook | Glass | null = null, back: 1 | -1 = -1, end: HoldEnd | null = null): void {
  const glass = typeof book === 'object' && book !== null ? book : undefined;
  const frames = typeof book === 'function' ? (glassStands(book) ? book : null) : glass?.book;
  if (frames) {
    if (half !== 'over') layGlass(sink, frames, cx, cy, w, h, id, alpha, 'behind', back, end, glass);
    if (half !== 'under') layGlass(sink, frames, cx, cy, w, h, id, alpha, 'before', back, end, glass);
  } else layCrystals(sink, cx + holdEndShiftL(end, w * (1 + 2 * ICE.pad), id), cy, w, h, id, alpha * holdEndSee(end), ICE.shards, half);
  // the half under a rimmed body is no ice worn yet: its painter tells the box and lays the other half
  if (half === 'under' || !(w > 0) || !(h > 0) || !(alpha > 0)) return;
  if (last !== null && last.id === id && last.now === (sink.now ?? 0) && last.held) last.iced = true;
  else last = { id, now: sink.now ?? 0, cx, cy, w, h, alpha, iced: true, held: true, within: false, moves: false };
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
 * whether its ice is laid, and whether its painter said that motion is on (`moves`: the bit reduceMotion read
 * off the body's own item and found clear; a painter that says nothing of it has not said so). It lives from a body's painting to the scene's `frozen` item listed right after it
 * in the same picture, and is asked by the body's id and the picture's moment: so the same list gives the
 * same picture, and nothing is carried from one moment to the next.
 */
let last: { id: number; now: number; cx: number; cy: number; w: number; h: number; alpha: number; iced: boolean; held: boolean; within: boolean; moves: boolean } | null = null;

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

/**
 * A painter tells the box of the body it has just painted (its middle and its sides in L, and its opacity).
 * The one record is written again and none is made a body: a painter may tell every body it paints.
 * `held`: the body is held (the word a painter that tells held bodies alone need not say). The scene's `frozen`
 * item reads the box of a body told HELD alone (one told free is taken for a stand-in's, as before the thaw);
 * the scene's `thawed` item reads the box of either.
 * `within`: this painter stands a held body IN its ice (it lays the half under the body itself: regular.ts).
 * The thaw under Reduce Motion reads it: of such a body's ice the half that stood OVER it fades and the half
 * that stood under it is not laid (the thaw's item comes after its body: what stood behind the body would
 * step before it); a body told without it wore its ice whole over it, and the whole fades.
 */
export function noteBody(sink: WorldSink, id: number, cx: number, cy: number, w: number, h: number, alpha: number, held = true, within = false, moves = false): void {
  if (last === null) { last = { id, now: sink.now ?? 0, cx, cy, w, h, alpha, iced: false, held, within, moves }; return; }
  last.id = id; last.now = sink.now ?? 0; last.cx = cx; last.cy = cy; last.w = w; last.h = h; last.alpha = alpha; last.iced = false; last.held = held; last.within = within; last.moves = moves;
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
    const told = last !== null && last.id === item.id && last.now === (sink.now ?? 0) && last.held ? last : null;
    const back = item.facing < 0 ? 1 : -1;
    // the item's own two ticks are the hold's (the scene's model: `stateSince` the hold's first tick, `until` its end; R104)
    // PICK (kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.30, "Under Reduce Motion the telling is a still
    // change and no shake"; src/contracts/world.ts, WorldFlags, reduceMotion: the bit stands on a held living body's
    // own item and on the thaw's, NOT on this one): this ice shakes only where the body's own painter said, in this
    // picture, that motion is on (noteBody, `moves`). Round a body no painter told of, and round a body whose painter
    // says nothing of motion, the telling is the still change: an ice that shakes under the option is the worse fault.
    const end = holdEndAt(item.stateSince, item.until, sink.now ?? 0, !(told !== null && told.moves));
    if (told === null) layIce(sink, item.x, item.y, 2 * item.size, 2 * item.size, item.id, 1, 'whole', book, back, end);
    else if (!told.iced) layIce(sink, told.cx, told.cy, told.w, told.h, item.id, told.alpha, 'whole', book, back, end);
  };
}

/**
 * PICKS of the telling of a long hold's end (BUILD-56 point 1 (g): "A LONG HOLD TELLS ITS END BEFORE IT COMES";
 * "Under Reduce Motion the telling is a still change and no shake"): a count and a share of the ice's box, none
 * a number of the game; its times are the plan's by name (holdEndTimes). The plan and the manager's ruling
 * give the telling no look.
 * - WHEN: a hold is long where it is longer than an ordinary Freeze (`status_freeze_s`: "The ordinary Freeze
 *   of 0.75 s needs none"), and the telling is its last ordinary Freeze's length: what the player learned as
 *   `a Freeze` is what is left. The Phial's hold (`phial_freeze_s`) and its half on an elite are long.
 * - WHAT: the ice trembles sideways as one piece and the body in it stands (a body never moves in a hold:
 *   plan.ts, held); from nothing at the telling's first tick to its whole reach at the last, so the eye is
 *   led to the end and no tick pops. No piece leaves, nothing is added, tinted or flashed, no shape.
 */
export const HOLD_END = {
  /** The whole swings from side to side in a telling. */
  swings: 6,
  /**
   * The widest the ice goes from its place, a share of the ice's box's width: under the margin the ice stands out of the body's box by
   * (ICE.pad) and a half, so the body's middle is never bare, and under the panes' place aside of the middle (GLASS.paneAt), so no pane
   * comes over the face. LOOKED AT FIRST at 0.05 (Dec 9, 2026; the dev page's stills): a regular Boar Raider's ice went 2.6 px aside at
   * most in the wide window and 3.1 px on the upright phone: too little to plan by; this share is the second look.
   */
  reach: 0.08,
} as const;

/** Where a telling stands: the ticks of it spent, their share of the whole telling (0 on its first tick, under 1 on its last), and whether the device asks for Reduce Motion. */
export interface HoldEnd { spent: number; share: number; reduce: boolean }

/** The telling's two times in ticks: its length (an ordinary Freeze's, `status_freeze_s`) and the length of its still change under Reduce Motion (the plan's named fade, `mark_preview_close_s`: plan.ts, thawTimes). */
export function holdEndTimes(): { tellTicks: number; easeTicks: number } {
  return { tellTicks: ticksOf(settingNumber('status_freeze_s')), easeTicks: thawTimes().fadeTicks };
}

/**
 * The telling of the hold from the tick `since` to the tick `until`, at the picture's moment `now`: null where
 * there is none (the hold is not said, is no longer than an ordinary Freeze, is not yet in its last ordinary
 * Freeze's length, or is over).
 */
export function holdEndAt(since: number | undefined, until: number | undefined, now: number, reduce: boolean): HoldEnd | null {
  if (since === undefined || until === undefined) return null;
  const { tellTicks } = holdEndTimes();
  const left = until - now;
  if (!(until - since > tellTicks) || !(left > 0) || left > tellTicks) return null;
  const spent = tellTicks - left;
  return { spent, share: spent / tellTicks, reduce };
}

/**
 * How far the ice of the body `id` stands sideways of its place in a telling, in L, in a box `bw` wide: nothing
 * with no telling, at its first tick and under Reduce Motion. EVERY SECOND BODY GOES THE OTHER WAY FIRST (by its
 * id): a pack held by one Phial tells on one tick, and ice that went one way on all of them would read as the
 * picture shaking, not as each body's ice giving.
 */
export function holdEndShiftL(end: HoldEnd | null, bw: number, id = 0): number {
  if (end === null || end.reduce || !(end.share > 0)) return 0;
  const first = Math.abs(Math.trunc(id)) % 2 === 1 ? -1 : 1;
  return first * HOLD_END.reach * bw * end.share * Math.sin(TURN * HOLD_END.swings * end.share);
}

/** How strong the ice is in a telling, a share of its held strength: whole with motion; under Reduce Motion it thins in the plan's named fade to the strength its plain fade begins at (THAW.fadeFrom) and stays. */
export function holdEndSee(end: HoldEnd | null): number {
  if (end === null || !end.reduce) return 1;
  const { easeTicks } = holdEndTimes();
  return 1 - (1 - THAW.fadeFrom) * Math.min(1, end.spent / easeTicks);
}

/** The scene's words of that item: its kind, its look and its form. */
export const FROZEN_ITEM = { kind: 'status', look: 'frozen', form: '' } as const;

/**
 * PICKS of the thaw's look (BUILD-56 point 1): shares of the ice's box, of the thaw's own time and opacities,
 * none a number of the game; its two times are the plan's by name (plan.ts, thawTimes).
 */
export const THAW = {
  /** The fallen heap at the feet, then the chunk that drops: the two frames a thaw is laid of, shared by every body. */
  heap: GLASS.fallen[0],
  chunk: GLASS.fallen[1],
  /** The heap: as wide as this share of the ice's box, its middle this share of the box's width aside of the body's middle (the side the row stood on), as see-through as this at the thaw's tick: weaker than the row and the cluster it was (GLASS.seeBefore, GLASS.seeBehind). */
  heapWide: 0.7,
  heapAside: 0.1,
  seeHeap: 0.46,
  /**
   * The chunks: the first drops beside the body's BACK, the second (on every second body, as the second pane)
   * beside its FRONT, smaller and from lower. Each: its foot's middle this share of the box's width from the
   * box's middle, as tall as this share of the box's height, its foot at the thaw's tick this share of the
   * box's height above the box's foot.
   */
  chunkAt: [0.34, 0.36],
  chunkTall: [0.3, 0.22],
  chunkFrom: [0.34, 0.2],
  seeChunk: 0.42,
  /** A chunk is down after this share of the break; it drops faster as it drops (by the square of its share): it falls, it is not thrown. */
  down: 0.55,
  /** Every piece is as strong as at the thaw's tick until this share of the break is spent, then thins evenly to nothing at its end. */
  holds: 0.3,
  /** The most pictures the thaw of one body is: the heap and two chunks. Fewer than the held ice's (GLASS.pictures). */
  pictures: 3,
  /** The ice of code: the solid shards at the foot alone, each this share as long as it stood at the thaw's tick, sinking to nothing; no shaft, no point, no line of the tall crystal. */
  low: 0.5,
  /** The shapes the thaw of one body is with the ice of code: each shard its dark line and its face. */
  shapes: 2 * ICE.shards.length,
  /**
   * Under Reduce Motion: the ice as it stood, still, begun at this share of its held strength (the first picture is already not the held
   * one) and thinning evenly to nothing. Of a body that stood IN its ice, the half that stood over it alone: the thaw is laid after its
   * body, and the cluster that stood behind the body would step before it (a pop, where a plain fade is asked).
   */
  fadeFrom: 0.7,
} as const;

/** Whether a book holds the fallen pieces a thaw is laid of. */
export function thawStands(book: IceBook | null | undefined): book is IceBook {
  return !!book && book(`${GLASS.part}/${THAW.heap}`) !== null && book(`${GLASS.part}/${THAW.chunk}`) !== null;
}

/**
 * The thaw of the ice that stood round a body's box (its middle at (cx, cy), `w` by `h` L: the place the body
 * was held at), `t` of its life spent (0 at the thaw's own tick, 1 at its end: plan.ts, thawTimes().ticks).
 * `alpha`: the body's own. `reduce`: Reduce Motion is on. `back`: the side the body's back is on.
 * With the pieces in the book: the heap and one or two chunks; else the foot's shards of code. Under Reduce
 * Motion the ice as it stood (the lay GLASS; of the ice of code the foot's shards alone), thinning: `stood` says which of it lay over the
 * body, the half `over` (a body that stood in its ice) or the `whole` (a body that wore it whole over it).
 * Says how many pictures and shapes it laid. It reads no clock and keeps nothing: the same body at the same
 * share gives the same picture.
 */
export function layThaw(sink: WorldSink, book: IceBook | null, cx: number, cy: number, w: number, h: number, id: number, alpha: number, t: number, reduce: boolean, back: 1 | -1 = -1, stood: 'over' | 'whole' = 'over'): number {
  if (!(w > 0) || !(h > 0) || !(alpha > 0) || !(t >= 0)) return 0;
  const times = thawTimes(), age = t * times.ticks;
  if (reduce) {
    const left = 1 - age / times.fadeTicks;
    if (!(left > 0)) return 0;
    const a = alpha * THAW.fadeFrom * left;
    if (glassStands(book)) return (stood === 'whole' ? layGlass(sink, book, cx, cy, w, h, id, a, 'behind', back) : 0) + layGlass(sink, book, cx, cy, w, h, id, a, 'before', back);
    // the ice of code: the foot's shards as the moving thaw's first picture has them, still, thinning; never the tall crystal (over a body that has walked on, in its walking picture's box, it stood larger than the hold: the thaw's sheet stopped on it, Dec 4, 2026, 2:58 PM MT)
    const { bw, bh, tones, shard } = iceGround(sink, cx, cy, w, h, id, a * THAW.seeHeap);
    for (const [at, w0, long, lean, tone] of ICE.shards) shard(at * bw, bh * HALF, long * bh * THAW.low, w0 * bw, UP + lean * TURN, tones[tone]!, null);
    return THAW.shapes;
  }
  const spent = age / times.breakTicks;
  if (!(spent < 1)) return 0;
  const thin = spent <= THAW.holds ? 1 : (1 - spent) / (1 - THAW.holds);
  if (!thawStands(book)) {
    // as see-through as the painted thaw's heap: a solid shard changed its few pixels more than the hold had changed its many (the thaw's sheet stopped on it, Dec 4, 2026, 2:46 PM MT)
    const { bw, bh, tones, shard } = iceGround(sink, cx, cy, w, h, id, alpha * thin * THAW.seeHeap);
    for (const [at, w0, long, lean, tone] of ICE.shards) shard(at * bw, bh * HALF, long * bh * THAW.low * (1 - spent), w0 * bw, UP + lean * TURN, tones[tone]!, null);
    return THAW.shapes;
  }
  const bw = w * (1 + 2 * ICE.pad), bh = h * (1 + 2 * ICE.pad), foot = cy + bh * HALF;
  const n = Math.abs(Math.trunc(id));
  // the chunks first (they drop beside the body, behind the heap), then the heap before the feet
  const fall = Math.min(1, spent / THAW.down);
  const sides: number[] = n % 2 === 1 ? [back, -back] : [back];
  let laid = 0;
  sides.forEach((side, k) => {
    laid += layPiece(sink, book, THAW.chunk, cx, bw, cx + side * bw * THAW.chunkAt[k]!, foot - bh * THAW.chunkFrom[k]! * (1 - fall * fall), bh * THAW.chunkTall[k]!, 0, side, alpha * THAW.seeChunk * thin);
  });
  const aside = n % 2 === 1 ? back : -back;
  laid += layPiece(sink, book, THAW.heap, cx, bw, cx + aside * bw * THAW.heapAside, foot + bh * GLASS.footBefore, 0, bw * THAW.heapWide, -aside, alpha * THAW.seeHeap * thin);
  return laid;
}

/**
 * The scene's words of the thaw's item (asked of the lead for kit/REQUESTS.md on Dec 4, 2026; PICK until it
 * is listed): one item `status`, `thawed`, right after a living body, from the first tick `frozen` is gone
 * from its Enemy.shown and for thawTimes().ticks ticks: `id` the body's; `x`, `y` the body's shown place AT
 * THE THAW'S TICK (the ice falls where it stood); `x2`, `y2` the body's shown place in this picture; `size`
 * its radius; `facing` its; `t` the share of the thaw's life that is spent; `flags` the body's, and the bit
 * `reduceMotion` while the option is on. None for a dead body, none for a body held anew.
 */
export const THAWED_ITEM = { kind: 'status', look: 'thawed', form: '' } as const;

/**
 * The painter of that item, with the frames its pack holds. The body before it told its box (regular.ts tells
 * every body's): the ice falls round that box, set where the body stood at the thaw's tick. No painter told
 * of that body (a stand-in of the scene's; a body whose painter tells a held body alone): PICK, as
 * frozenMarkOf's: round the disc of the item's radius at the item's place.
 */
export function thawMarkOf(book: IceBook | null): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const told = last !== null && last.id === item.id && last.now === (sink.now ?? 0) ? last : null;
    const back = item.facing < 0 ? 1 : -1;
    const reduce = (item.flags & FLAG.reduceMotion) !== 0;
    if (told === null) layThaw(sink, book, item.x, item.y, 2 * item.size, 2 * item.size, item.id, 1, item.t, reduce, back, 'whole');
    else layThaw(sink, book, item.x + (told.cx - item.x2), item.y + (told.cy - item.y2), told.w, told.h, item.id, told.alpha, item.t, reduce, back, told.within ? 'over' : 'whole');
  };
}
