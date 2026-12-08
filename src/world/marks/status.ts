// THE FIVE STATUS MARKS OVER A FOE, BY CODE (Q6; row O1755 of work/OWED.md, the lead's ruling of Dec 6, 2026,
// 4:37 AM MT: "the 5 status marks through him to the marks' painter"). NOT WIRED: no row of the scene lists
// a mark of these five yet, and nothing here is registered (index.ts). A dev page hands the word by hand
// (dev/status-hand.ts) until the lead has looked at the sheet.
//
// What the plan and the kit ask (STATED):
//   references/kit/KIT-PARTS.md l.282: "Bleed (a falling drop), Burn (a flame), Chill (a snowflake), Shock
//     (a spark), Rot (a cracked spore)", "Each in its element's hue and bold enough for the small size over a
//     foe; not the element icon made small. Told apart by shape. No icon for Smite or Freeze".
//   game-plan/GAME-PLAN-systems.md l.173 to l.178 (the column `Icon`); l.182: "Icons sit in a short row above
//     the foe and under a boss's bar. Each is told apart by its shape, never by colour alone."
//   game-plan/BALANCE-feel.md l.161: "Overhead enemy status icon | 0.40 L (min 14.0 pt)": read by name below.
//   src/sim/contract/types.ts, SHOWN_STATUSES: "the order the scene draws them in".
//
// THE LOOK (kit/PROGRESS.md item 198, the pick that stands until Brandon answers): "ST1 (bare shapes) with
// ST2's four-pointed star for Shock is in use by name". The two sheets are the effects' painter's references
// (assets-src/fx-status/original/st1_marks_bare.png, st2_marks_badge.png). This part generates no picture
// (kit/03-METHOD.md l.114), so each mark is that sheet's SHAPE laid from the scene's unit shapes: a dark
// outline all round, one flat tone of the element within and one lighter touch. Its colours are read off
// ST1 (PICKS, each named below): the outline, the middle tone and the light of each mark.
//
// A mark is a list of unit parts in a box one long and one high about its middle (x to the right, y down),
// laid at any place and size: a function of its look alone. No clock, no random number, no memory but the
// five lists, which are worked once.
import type { WorldShape, WorldSink } from '../../contracts/world';
import { proseNumber, settingNumber } from '../../data/index';

/** The five, in the order the rules show them (src/sim/contract/types.ts, SHOWN_STATUSES), which is the row's. */
export const STATUS_MARK_LOOKS = ['bleed', 'burn', 'chill', 'rot', 'shock'] as const;
export type StatusMarkLook = (typeof STATUS_MARK_LOOKS)[number];

/** The half breadth of the scene's unit lozenge (src/scenes/level/shapes.ts, `diamond`: 0.36 of its length each way). */
const LOZENGE = 0.36;
const QUARTER = Math.PI / 2;

/**
 * PICKS of the look, every one a share of the mark's size, a share of a turn or a colour: no length, speed
 * or time of the game stands here.
 * `rim`: the dark outline's breadth (ST1's outline is about a quarter to a third of a mark's painted area).
 * `gap`: the room between two marks of a row and under the row's foot (the effects' painter's reference lays
 * a tenth of the mark's size, assets-src/fx-status/RECIPE.md l.22).
 * `above`: where no laid box of the body is known, the row's foot over the body's place in its radius (a
 * painted body stands higher than its circle; the effects' stun mark stands at 1.9 with its middle).
 * `outline`: ST1's outline, the same on all five.
 * The colours of each mark: `mid` the tone the most of it is, `light` its lit touch, both the middle and the
 * lightest fifth of ST1's own mark; Shock's are ST1's too (ST2's star is its SHAPE alone). Bleed is Steel's:
 * silver, not red (the effects' painter's pick, RECIPE.md l.19: a red drop would sit near the danger colour).
 * Rot's `crack` is the violet of ST1's crack.
 */
export const STATUS_MARK = {
  rim: 0.06,
  gap: 0.1,
  above: 1.5,
  outline: 0x010101,
  bleed: { mid: 0x8790a5, light: 0xe7e9ed },
  burn: { mid: 0xf77604, light: 0xfdd65b },
  chill: { mid: 0xd5e4ea, light: 0xfdfcfd },
  rot: { mid: 0x6e8710, light: 0xb5cb43, crack: 0x33103d },
  shock: { mid: 0x93a3f5, light: 0xfbfbfd },
} as const;

/** One unit part of a mark: the sink's own words, in the mark's box (one long, one high, about its middle). */
export interface StatusPart { readonly shape: WorldShape; readonly x: number; readonly y: number; readonly sx: number; readonly sy: number; readonly rot: number; readonly colour: number }

/** A mark being built: what lies under (the outline, all of it first) and what lies over it, in the order laid. */
interface Build { readonly under: StatusPart[]; readonly over: StatusPart[] }

const part = (shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, colour: number): StatusPart => ({ shape, x, y, sx, sy, rot, colour });

/** A round of radius `r` about x, y, with the outline about it. */
function round(b: Build, x: number, y: number, r: number, colour: number): void {
  b.under.push(part('disc', x, y, r + STATUS_MARK.rim, r + STATUS_MARK.rim, 0, STATUS_MARK.outline));
  b.over.push(part('disc', x, y, r, r, 0, colour));
}

/** A bar `long` by `wide` about x, y, turned by `rot`, with the outline about it. */
function bar(b: Build, x: number, y: number, long: number, wide: number, rot: number, colour: number): void {
  b.under.push(part('box', x, y, long + STATUS_MARK.rim * 2, wide + STATUS_MARK.rim * 2, rot, STATUS_MARK.outline));
  b.over.push(part('box', x, y, long, wide, rot, colour));
}

/**
 * A tongue: a triangle with its point at ax, ay and the middle of its foot at bx, by, `wide` at the foot,
 * with the outline about it: the same triangle grown about the middle of its inner circle, so that the
 * outline is `rim` broad at right angles to every side.
 */
function tongue(b: Build, ax: number, ay: number, bx: number, by: number, wide: number, colour: number): void {
  const long = Math.hypot(ax - bx, ay - by);
  if (!(long > 0) || !(wide > 0)) return;
  const ux = (ax - bx) / long;
  const uy = (ay - by) / long;
  const rot = Math.atan2(uy, ux);
  b.over.push(part('tri', (ax + bx) / 2, (ay + by) / 2, long, wide, rot, colour));
  const inner = (long * wide) / (wide + 2 * Math.hypot(long, wide / 2));
  const k = (inner + STATUS_MARK.rim) / inner;
  // The middle of the inner circle, and the grown triangle's own middle: half its length from its foot.
  const ix = bx + ux * inner;
  const iy = by + uy * inner;
  const fx = ix + (bx - ix) * k;
  const fy = iy + (by - iy) * k;
  b.under.push(part('tri', fx + (ux * long * k) / 2, fy + (uy * long * k) / 2, long * k, wide * k, rot, STATUS_MARK.outline));
}

/** A lozenge about x, y, `across` at its middle and `long` from point to point along `rot` (0: upright), with the outline about it. */
function lozenge(b: Build, x: number, y: number, across: number, long: number, rot: number, colour: number): void {
  const p = across / 2;
  const q = long / 2;
  if (!(p > 0) || !(q > 0)) return;
  const inner = (p * q) / Math.hypot(p, q);
  const k = (inner + STATUS_MARK.rim) / inner;
  b.under.push(part('diamond', x, y, (p * k) / LOZENGE, long * k, rot, STATUS_MARK.outline));
  b.over.push(part('diamond', x, y, p / LOZENGE, long, rot, colour));
}

/** A part with no outline of its own, over all that was laid: a lit touch, a crack. */
function touch(b: Build, shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, colour: number): void {
  b.over.push(part(shape, x, y, sx, sy, rot, colour));
}

/**
 * THE SHAPES, each in the mark's box (shares of its size; y down, so the box's head is -1/2).
 *
 * bleed, a falling drop: a round belly low in the box and a point over it, whose foot lies inside the
 *   belly so that the two are one outline; a lit touch on the belly's left.
 * burn, a flame: a round foot and three tongues, the middle one the tallest and leaning a little, the left
 *   and the right lower and leaning out; a lighter heart, a round and a tongue, with no outline of its own.
 * chill, a snowflake: three bars through the middle, a sixth of a turn apart, one of them upright (six
 *   arms), and a short bar across each arm at `tickAt` of the way out; a lit round on the middle.
 *   NOT BUILT: the plan's "stack pips" (GAME-PLAN-systems.md l.175): no word says a body's stacks.
 * rot, a cracked spore: a round body with `knobs` small rounds on its line, and a crack down it in three
 *   strokes that turn at each joint; two lit knobs.
 * shock, a spark: ST2's four-pointed star, an upright lozenge crossed by a shorter one, and a lit lozenge
 *   on the middle.
 */
const SHAPE = {
  bleed: { belly: { y: 0.23, r: 0.21 }, tip: { y: -0.34, foot: 0.1, wide: 0.34 }, lit: { x: -0.08, y: 0.18, r: 0.06 } },
  burn: {
    foot: { y: 0.17, r: 0.27 },
    tongues: [
      { ax: 0.03, ay: -0.33, bx: 0, by: 0.14, wide: 0.36 },
      { ax: -0.3, ay: -0.12, bx: -0.08, by: 0.2, wide: 0.24 },
      { ax: 0.31, ay: -0.06, bx: 0.09, by: 0.2, wide: 0.24 },
    ],
    heart: { y: 0.25, r: 0.13, ax: 0.02, ay: -0.1, by: 0.22, wide: 0.22 },
  },
  chill: { arm: 0.86, wide: 0.1, tick: 0.2, tickWide: 0.075, tickAt: 0.25, lit: 0.07 },
  rot: {
    body: 0.3, knobs: 6, knob: 0.085, knobAt: 0.3, firstTurn: 1 / 24, lit: [1, 4], litR: 0.05,
    crack: [{ x0: 0.03, y0: -0.26, x1: -0.07, y1: -0.08 }, { x0: -0.07, y0: -0.08, x1: 0.07, y1: 0.08 }, { x0: 0.07, y0: 0.08, x1: -0.02, y1: 0.26 }],
    crackWide: 0.075,
  },
  shock: { tall: { across: 0.34, long: 0.66 }, flat: { across: 0.3, long: 0.56 }, lit: { across: 0.12, long: 0.34 } },
} as const;

function build(look: StatusMarkLook): readonly StatusPart[] {
  const b: Build = { under: [], over: [] };
  const turn = Math.PI * 2;
  if (look === 'bleed') {
    const s = SHAPE.bleed;
    const c = STATUS_MARK.bleed;
    round(b, 0, s.belly.y, s.belly.r, c.mid);
    tongue(b, 0, s.tip.y, 0, s.tip.foot, s.tip.wide, c.mid);
    touch(b, 'disc', s.lit.x, s.lit.y, s.lit.r, s.lit.r, 0, c.light);
  } else if (look === 'burn') {
    const s = SHAPE.burn;
    const c = STATUS_MARK.burn;
    round(b, 0, s.foot.y, s.foot.r, c.mid);
    for (const t of s.tongues) tongue(b, t.ax, t.ay, t.bx, t.by, t.wide, c.mid);
    touch(b, 'disc', 0, s.heart.y, s.heart.r, s.heart.r, 0, c.light);
    const long = Math.hypot(s.heart.ax, s.heart.ay - s.heart.by);
    touch(b, 'tri', s.heart.ax / 2, (s.heart.ay + s.heart.by) / 2, long, s.heart.wide, Math.atan2(s.heart.ay - s.heart.by, s.heart.ax), c.light);
  } else if (look === 'chill') {
    const s = SHAPE.chill;
    const c = STATUS_MARK.chill;
    for (let i = 0; i < 3; i++) bar(b, 0, 0, s.arm, s.wide, QUARTER + (turn * i) / 6, c.mid);
    for (let i = 0; i < 6; i++) {
      const a = QUARTER + (turn * i) / 6;
      bar(b, Math.cos(a) * s.tickAt, Math.sin(a) * s.tickAt, s.tick, s.tickWide, a + QUARTER, c.mid);
    }
    touch(b, 'disc', 0, 0, s.lit, s.lit, 0, c.light);
  } else if (look === 'rot') {
    const s = SHAPE.rot;
    const c = STATUS_MARK.rot;
    round(b, 0, 0, s.body, c.mid);
    for (let i = 0; i < s.knobs; i++) {
      const a = turn * (s.firstTurn + i / s.knobs);
      round(b, Math.cos(a) * s.knobAt, Math.sin(a) * s.knobAt, s.knob, c.mid);
    }
    for (const i of s.lit) {
      const a = turn * (s.firstTurn + i / s.knobs);
      touch(b, 'disc', Math.cos(a) * s.knobAt, Math.sin(a) * s.knobAt, s.litR, s.litR, 0, c.light);
    }
    for (const k of s.crack) {
      const long = Math.hypot(k.x1 - k.x0, k.y1 - k.y0);
      // Each stroke runs past its joints by half its breadth, so no joint gapes.
      touch(b, 'box', (k.x0 + k.x1) / 2, (k.y0 + k.y1) / 2, long + s.crackWide, s.crackWide, Math.atan2(k.y1 - k.y0, k.x1 - k.x0), c.crack);
    }
  } else {
    const s = SHAPE.shock;
    const c = STATUS_MARK.shock;
    lozenge(b, 0, 0, s.tall.across, s.tall.long, 0, c.mid);
    lozenge(b, 0, 0, s.flat.across, s.flat.long, QUARTER, c.mid);
    touch(b, 'diamond', 0, 0, s.lit.across / 2 / LOZENGE, s.lit.long, 0, c.light);
    touch(b, 'diamond', 0, 0, s.lit.across / 2 / LOZENGE, s.lit.long, QUARTER, c.light);
  }
  return [...b.under, ...b.over];
}

const built = new Map<StatusMarkLook, readonly StatusPart[]>();

/** Whether a word is one of the five. */
export function isStatusMark(look: string): look is StatusMarkLook {
  return (STATUS_MARK_LOOKS as readonly string[]).includes(look);
}

/** The unit parts of a mark, in the order laid: its outline whole, then what lies in it. The list is the part's own: read it. */
export function statusMarkParts(look: StatusMarkLook): readonly StatusPart[] {
  let parts = built.get(look);
  if (!parts) {
    parts = build(look);
    built.set(look, parts);
  }
  return parts;
}

/**
 * Lays one mark with its middle at x, y, `size` long and high (in L), and gives how many parts it laid:
 * none for a word that is not one of the five, and none for a size that is none.
 */
export function layStatusMark(sink: Pick<WorldSink, 'add'>, look: string, x: number, y: number, size: number, alpha = 1): number {
  if (!isStatusMark(look) || !(size > 0) || !(alpha > 0)) return 0;
  const parts = statusMarkParts(look);
  for (const p of parts) sink.add(p.shape, x + p.x * size, y + p.y * size, p.sx * size, p.sy * size, p.rot, p.colour, alpha);
  return parts.length;
}

/**
 * The size of a mark in this picture, in L: the plan's size, and never under its floor on the screen
 * (game-plan/BALANCE-feel.md l.161), both read by name. A list drawn for no screen holds no floor.
 */
export function statusMarkSizeL(sink: Pick<WorldSink, 'pointL'>): number {
  const point = sink.pointL && sink.pointL > 0 ? sink.pointL : 0;
  return Math.max(proseNumber('status_icon_L'), settingNumber('status_icon_min_pt') * point);
}

/** The five of `shown` in the row's order, each once: what a row of them holds. */
export function statusRowOf(shown: readonly string[]): StatusMarkLook[] {
  return STATUS_MARK_LOOKS.filter((look) => shown.includes(look));
}

/**
 * Lays the short row of a body's marks: the five of `shown` in the row's order, side by side with `gap`
 * between them, the row's middle over x and its foot at `foot`, each `size` long and high. Gives the
 * marks laid.
 */
export function layStatusRow(sink: Pick<WorldSink, 'add'>, shown: readonly string[], x: number, foot: number, size: number, alpha = 1): number {
  const row = statusRowOf(shown);
  if (row.length === 0 || !(size > 0)) return 0;
  const pitch = size * (1 + STATUS_MARK.gap);
  const first = x - (pitch * (row.length - 1)) / 2;
  row.forEach((look, i) => layStatusMark(sink, look, first + pitch * i, foot - size / 2, size, alpha));
  return row.length;
}

/**
 * Where the foot of a body's row lies, in L: `gap` of the mark's size over the head of the body's own
 * pictures where the sink can say their box (WorldSink.laidBox, asked after the body was laid), else over
 * the body's place by `above` of its radius.
 */
export function statusRowFoot(sink: Pick<WorldSink, 'laidBox'>, id: number, y: number, radius: number, size: number): number {
  const box = sink.laidBox ? sink.laidBox(id) : null;
  const head = box ? box.y0 : y - radius * STATUS_MARK.above;
  return head - size * STATUS_MARK.gap;
}
