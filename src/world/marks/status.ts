// THE FIVE STATUS MARKS OVER A FOE, BY CODE (Q6; row O1755 of work/OWED.md, the lead's ruling of Dec 6, 2026,
// 4:37 AM MT: "the 5 status marks through him to the marks' painter"). WIRED since MARKS 165 (the lead's order
// of Dec 8, 2026, 8:57 AM MT): the scene's item of a body's row is answered by status-item.ts, which lays
// layStatusRow of this file; its rows of the register are index.ts, STATUS_ROWS. The dev pages hand the
// words by hand (dev/status-hand.ts).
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
// THE PICTURES (the look B; the lead's ruling of Dec 7, 2026, 7:03 PM MT: "the look of B is the aim ... A
// stands as working marks until B is built and looked at"; his order: "Your own module draws them from the
// pictures where it draws A today; A stays in the code until B is taken"): the five cut by a script from
// those two sheets (dev/status-cut.mjs; assets-src/marks/status/), each a frame of the register by its
// name. `layStatusPicture` lays a mark's picture fitted into the painted box of the mark by code, so a row
// keeps the room the code's marks leave; where the register holds no such frame it lays the mark by code.
// DEV ALONE: no pack of the game holds the five, and the row is laid by code unless it is asked otherwise.
//
// A mark is a list of unit parts in a box one long and one high about its middle (x to the right, y down),
// laid at any place and size: a function of its look alone. No clock, no random number, no memory but the
// five lists, which are worked once.
import type { WorldShape, WorldSink } from '../../contracts/world';
import { proseNumber, settingNumber } from '../../data/index';
import { frameInfo } from '../index';
import { STATUS_MARK_LOOKS, type StatusMarkLook } from './status-words';

// The five and their order: status-words.ts (a file with no import), said outward here as before.
export { STATUS_MARK_LOOKS, type StatusMarkLook };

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
 *   Its "stack pips" (GAME-PLAN-systems.md l.175) are laid apart, over the mark: statusPipParts.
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
 * THE PICTURES' NAMES: the part the five frames lie in, a frame a look (`<part>/<look>`). A PICK of this
 * file until the sheets' builder packs them "in the pack he picks" (the lead's ruling of Dec 7, 2026,
 * 7:03 PM MT): his part's name is written here then, and nowhere else.
 */
export const STATUS_PICTURE = { part: 'status-mark' } as const;

/** The name of a look's frame in the register. */
export const statusFrame = (look: string): string => `${STATUS_PICTURE.part}/${look}`;

/** A box in shares of a mark's size about its middle (x to the right, y down). */
export interface StatusBox { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number }

/** The corners of the unit shapes with straight sides, as the scene draws them (a disc has none). */
const CORNERS: Partial<Record<WorldShape, readonly (readonly [number, number])[]>> = {
  box: [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]],
  tri: [[0.5, 0], [-0.5, -0.5], [-0.5, 0.5]],
  diamond: [[LOZENGE, 0], [-LOZENGE, 0], [0, 0.5], [0, -0.5]],
};

const boxes = new Map<StatusMarkLook, StatusBox>();

/**
 * The painted box of the mark by code: the box about all its parts, outline and all. A row's marks stand a
 * pitch apart, so the room between two neighbours is what their two boxes leave of it.
 */
export function statusMarkBox(look: StatusMarkLook): StatusBox {
  const known = boxes.get(look);
  if (known) return known;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of statusMarkParts(look)) {
    const corners = CORNERS[p.shape];
    if (!corners) {
      // A round (every disc of the five is one): its radius each way.
      const r = Math.max(Math.abs(p.sx), Math.abs(p.sy));
      x0 = Math.min(x0, p.x - r); x1 = Math.max(x1, p.x + r); y0 = Math.min(y0, p.y - r); y1 = Math.max(y1, p.y + r);
      continue;
    }
    const c = Math.cos(p.rot);
    const s = Math.sin(p.rot);
    for (const [u, v] of corners) {
      const x = p.x + u * p.sx * c - v * p.sy * s;
      const y = p.y + u * p.sx * s + v * p.sy * c;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  const box: StatusBox = { x0, y0, x1, y1 };
  boxes.set(look, box);
  return box;
}

/**
 * Where a picture `wide` by `high` (its pixels, or any two numbers of its shape) lies in a mark: the
 * largest box of that shape within the painted box of the mark by code, on that box's middle. So a picture
 * never stands nearer to its neighbour in a row than the code's mark does. A picture of no breadth or no
 * height gets no box: the middle alone.
 */
export function statusPictureBox(look: StatusMarkLook, wide: number, high: number): StatusBox {
  const box = statusMarkBox(look);
  const mx = (box.x0 + box.x1) / 2;
  const my = (box.y0 + box.y1) / 2;
  if (!(wide > 0) || !(high > 0)) return { x0: mx, y0: my, x1: mx, y1: my };
  const kx = (box.x1 - box.x0) / wide;
  const ky = (box.y1 - box.y0) / high;
  // The side that fills the box is the box's own, to the last digit; the other as the shape gives.
  const across = kx <= ky ? box.x1 - box.x0 : wide * ky;
  const down = kx <= ky ? high * kx : box.y1 - box.y0;
  return { x0: mx - across / 2, y0: my - down / 2, x1: mx + across / 2, y1: my + down / 2 };
}

/**
 * Lays one mark FROM ITS PICTURE with the mark's middle at x, y, `size` long and high (in L): the frame of
 * its look, whole, in its fitted box (statusPictureBox, by the frame's own pixels), unturned and untinted.
 * The size and the place are this module's and not the pack's (`lay` of the sheets is not asked): a mark's
 * size is the plan's with a floor on the screen, no length of the ground, and its fit is the row's law.
 * Where the register holds no such frame the mark by code is laid: a status is never left unsaid for a
 * pack that did not come. Gives the parts laid: 1 for a picture, the code's count, none for a word that is
 * not one of the five and for a size or a strength that is none.
 */
export function layStatusPicture(sink: Pick<WorldSink, 'add' | 'picture'>, look: string, x: number, y: number, size: number, alpha = 1): number {
  if (!isStatusMark(look) || !(size > 0) || !(alpha > 0)) return 0;
  const name = statusFrame(look);
  const f = frameInfo(name);
  if (!f || !(f.w > 0) || !(f.h > 0)) return layStatusMark(sink, look, x, y, size, alpha);
  const fit = statusPictureBox(look, f.w, f.h);
  sink.picture(name, x + ((fit.x0 + fit.x1) / 2) * size, y + ((fit.y0 + fit.y1) / 2) * size, (fit.x1 - fit.x0) * size, (fit.y1 - fit.y0) * size, 0, 0xffffff, alpha, 0.5, 0.5);
  return 1;
}

/**
 * CHILL'S STACK PIPS (game-plan/GAME-PLAN-systems.md l.175, the row of Chill: "To be drawn: a snowflake with
 * stack pips for Chill"; MARKS 133). One pip a whole stack of Chill, a small round in the mark's own tone
 * with the marks' outline about it, laid by code over the mark by code; over the mark's picture it is laid
 * from its own picture where the register holds that (STATUS_PIP_PICTURE, MARKS 199), else by code. A pip
 * never leaves the mark's own painted box (statusMarkBox), so a row keeps its gaps and nothing reaches under
 * the row's foot. Never more pips than the stacks a foe carries before it Freezes (the same row of the plan:
 * at `status_chill_stacks_to_freeze` stacks the foe Freezes), read by name.
 * WHO SAYS THE STACKS: no word of the rules does yet (Enemy.shown names the status and no count); they are
 * handed by who knows them. None handed: no pip, the mark as it was.
 * THREE WAYS stand here (the lead's word of Dec 5, 2026, 3:56 AM MT: a sheet first). HIS LOOK of Dec 7, 2026,
 * 9:35 PM MT: `corner` is the working way on the dev page; the two others stay until he says they leave (the
 * script of the six landed sheets reads their stills):
 * `foot`: a row of pips on the middle of the box's foot, over the flake's lower arm; the flake whole.
 * `corner`: the pips in the box's lower corners, from the left; the flake whole.
 * `under`: the row of `foot`, and the flake made smaller over it, its head where it was: nothing overlaps.
 * PICKS of the look, shares of the mark's size: `r` a pip's own radius (the outline is the marks' `rim` about
 * it); `room` the least room between two pips' outlines and between the pips and a flake made smaller;
 * `way` the way laid where none is asked.
 */
export const STATUS_PIP_WAYS = ['foot', 'corner', 'under'] as const;
export type StatusPipWay = (typeof STATUS_PIP_WAYS)[number];
/** The stacks of a body's statuses, by the status's word, as who knows them hands them. */
export type StatusStacks = Partial<Record<string, number>>;
/**
 * A PIP'S LOOKS (MARKS 136; the lead's ruling of Dec 7, 2026, 9:35 PM MT: "at most two offers for the pip on
 * pale ground (a wider pale middle; a Frost-blue middle) ... dev alone"). On pale ground a pip's pale middle
 * is close to the ground's tone and the pip reads as an empty dark ring (MARKS 134).
 * `plain`: the pip as it was first, its middle of the mark's own tone. `wide`: its middle `wideR` in radius,
 * the same tone. `blue`: the plain pip's size, its middle in `blue`.
 * THE WORKING PIP IS THE BLUE ONE, laid where no look is asked (the lead's ruling of Dec 7, 2026, 10:36 PM MT:
 * "BLUE is the working pip ... at true size on the pale ground the plain and the wide pip run into the flake
 * and the blue one stands apart"). A working pick, Brandon's to refuse: the blue is no name of the plan. The
 * two not picked leave the code after his pick of the look, not before.
 * PICKS of the look: `wideR`, a share of the mark's size; `blue`, the hue of the shade of the reference's
 * flake (assets-src/fx-status/original/st1_marks_bare.png), stronger and darker, so that it stands apart from
 * the flake's own pale tones and from a pale ground. No name of the plan or the data says a Frost blue.
 */
export const STATUS_PIP_LOOKS = ['plain', 'wide', 'blue'] as const;
export type StatusPipLook = (typeof STATUS_PIP_LOOKS)[number];
export const STATUS_PIP = { r: 0.07, room: 0.03, way: 'corner', look: 'blue', wideR: 0.1, blue: 0x0b8bda } as const satisfies { r: number; room: number; way: StatusPipWay; look: StatusPipLook; wideR: number; blue: number };

/** A pip's own radius and its middle's tone in a look; a word that is no look is the working one. */
function pipOf(look: StatusMarkLook, pip: StatusPipLook): { r: number; colour: number } {
  const as: StatusPipLook = (STATUS_PIP_LOOKS as readonly unknown[]).includes(pip) ? pip : STATUS_PIP.look;
  return { r: as === 'wide' ? STATUS_PIP.wideR : STATUS_PIP.r, colour: as === 'blue' ? STATUS_PIP.blue : STATUS_MARK[look].mid };
}

/** The most pips a mark of this look may carry: Chill's, one fewer than the stacks at which a foe Freezes; no other mark carries one. */
export function statusPipMost(look: string): number {
  if (look !== 'chill') return 0;
  const most = Math.floor(settingNumber('status_chill_stacks_to_freeze')) - 1;
  return most > 0 ? most : 0;
}

/** How many pips a mark of this look shows for so many stacks: the whole stacks, none for no number, and never more than the most. */
export function statusPipCount(look: string, stacks: unknown): number {
  const most = statusPipMost(look);
  if (most === 0 || typeof stacks !== 'number' || !(stacks >= 1)) return 0;
  return Math.min(most, Math.floor(stacks));
}

/**
 * How the mark itself is laid when it carries `count` pips: `k` times its size, its middle `dy` of its size
 * lower. Whole and in its place (1, 0) but for the way `under`, which keeps the head of its painted box and
 * lifts its foot clear of the pips by `room`.
 */
export function statusPipFit(look: string, count: number, way: StatusPipWay, pip: StatusPipLook = STATUS_PIP.look): { k: number; dy: number } {
  if (way !== 'under' || !isStatusMark(look) || !(count >= 1) || statusPipMost(look) === 0) return { k: 1, dy: 0 };
  const box = statusMarkBox(look);
  const high = box.y1 - box.y0;
  const band = (pipOf(look, pip).r + STATUS_MARK.rim) * 2 + STATUS_PIP.room;
  const k = high > band ? (high - band) / high : 1;
  return { k, dy: box.y0 * (1 - k) };
}

/** The pips of a mark of this look that carries `count` of them, in the mark's box: under each its outline, over it its fill. */
export function statusPipParts(look: string, count: number, way: StatusPipWay, pip: StatusPipLook = STATUS_PIP.look): readonly StatusPart[] {
  const most = statusPipMost(look);
  const n = Math.min(most, Math.floor(count));
  if (!isStatusMark(look) || !(n >= 1)) return [];
  const box = statusMarkBox(look);
  const { r, colour } = pipOf(look, pip);
  const outer = r + STATUS_MARK.rim;
  const y = box.y1 - outer;
  const mid = (box.x0 + box.x1) / 2;
  const places: number[] = [];
  if (way === 'corner') {
    // From the left corner to the right, the most a mark may carry spread evenly between them.
    const left = box.x0 + outer;
    const right = box.x1 - outer;
    for (let i = 0; i < n; i++) places.push(most > 1 ? left + ((right - left) * i) / (most - 1) : left);
  } else {
    const pitch = outer * 2 + STATUS_PIP.room;
    for (let i = 0; i < n; i++) places.push(mid + pitch * (i - (n - 1) / 2));
  }
  const b: Build = { under: [], over: [] };
  for (const x of places) round(b, x, y, r, colour);
  return [...b.under, ...b.over];
}

/**
 * THE PIP'S PICTURE (MARKS 199; the keeper's row O2039). WHY: the renderer has no antialias, so a pip by
 * code, a round of a few pixels, takes another shape at every place of a walking foe (MARKS 192); a picture
 * carries its own soft edge. THE FRAME is the sheets' builder's (his mail of Dec 9, 2026, 3:38 PM MT): the
 * part `status-pip`, a part of its own made by code (assets-src/status-pip/draw.py, which READS `r`, `blue`,
 * `rim` and `outline` of this file and types none), its one frame `pip`: the working pip (blue), flat, at
 * the px a L of the five marks' cut. His part's name is written here, and nowhere else.
 * WHOEVER CHANGES `STATUS_PIP.r`, `STATUS_PIP.blue`, `STATUS_MARK.rim` or `STATUS_MARK.outline`: his script's
 * `--check` and his test then fail until he draws and packs again. Mail him.
 */
export const STATUS_PIP_PICTURE = { part: 'status-pip', frame: 'pip' } as const;

/** The name of the pip's frame in the register. */
export const statusPipFrame = (): string => `${STATUS_PIP_PICTURE.part}/${STATUS_PIP_PICTURE.frame}`;

/**
 * Lays the pips of one mark whose middle is at x, y and which is `size` long and high (in L), for so many
 * stacks, and gives the parts laid: none for a look that carries none, for no stack, and for a size or a
 * strength that is none.
 * `pictured`: the mark is laid from its picture (layStatusRow says it). Then each pip of the WORKING look
 * (STATUS_PIP.look: the frame is that look's alone) is ONE picture of the pip's frame where the register
 * holds it and the sink lays pictures: the frame's anchor on the middle the pip by code has, unturned and
 * untinted. ITS SIZE (a PICK, MARKS 199): the frame's own size on the ground (the pack's `wL`, `hL`: what
 * it stands for beside a mark of the plan's size `status_icon_L`, at which the five are cut and the pip is
 * drawn) times this mark's size over the plan's; so the round in the picture is 2 x (r + rim) of the mark's
 * size, as the pip by code is, at every size a mark is laid at. No frame, a frame of no size, another look,
 * a row by code: the pips by code, as before. A stack is never left unsaid for a pack that did not come.
 */
export function layStatusPips(sink: Pick<WorldSink, 'add'> & Partial<Pick<WorldSink, 'picture'>>, look: string, x: number, y: number, size: number, stacks: unknown, alpha = 1, way: StatusPipWay = STATUS_PIP.way, pip: StatusPipLook = STATUS_PIP.look, pictured = false): number {
  const count = statusPipCount(look, stacks);
  if (count === 0 || !(size > 0) || !(alpha > 0)) return 0;
  const parts = statusPipParts(look, count, way, pip);
  const f = pictured && pip === STATUS_PIP.look && typeof sink.picture === 'function' ? frameInfo(statusPipFrame()) : null;
  const plan = f ? proseNumber('status_icon_L') : 0;
  if (f && plan > 0 && f.wL > 0 && f.hL > 0 && Number.isFinite(f.wL) && Number.isFinite(f.hL) && parts.length === count * 2) {
    const k = size / plan;
    // The parts are every pip's outline, then every pip's middle (statusPipParts): the second half, the middles.
    for (const p of parts.slice(count)) sink.picture!(statusPipFrame(), x + p.x * size, y + p.y * size, f.wL * k, f.hL * k, 0, 0xffffff, alpha, f.ax, f.ay);
    return count;
  }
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
 * THE WAYS OF A ROW ACROSS, by name (MARKS 160; the lead's ruling of Dec 8, 2026, 5:48 AM MT on the sheet of
 * MARKS 159: "EVEN IS THE WAY of the row over a foe").
 * `even`: ONE LENGTH (statusRowGap) between the ROOMS (statusRowRoom) of two neighbours, and the rooms of the
 * row, from the first's left edge to the last's right, with their middle over x. The marks are not as broad
 * as each other: a step from middle to middle left about twice the bare room beside the narrow drop, and a
 * row that began with the drop stood to the right of its foe.
 * `step`: the row before that ruling, kept by name: a step of one size and the gap (STATUS_MARK.gap) from
 * middle to middle, the middles' middle over x. The dev page's rows under a boss's bar are built on it.
 * `way` the way laid where none is asked.
 */
export const STATUS_ROW_WAYS = ['even', 'step'] as const;
export type StatusRowWay = (typeof STATUS_ROW_WAYS)[number];
export const STATUS_ROW = { way: 'even' } as const satisfies { way: StatusRowWay };

/**
 * The box a mark is drawn in, in shares of its size about its middle: its picture's fitted box where
 * pictures are asked and the register holds its frame (as layStatusPicture lays it), else the box of the
 * mark by code; with `count` pips of a mark that carries them (Chill), the box about that and its pips in
 * the look `pip`, laid the working way (STATUS_PIP.way): a round each, its radius each way, in the corners
 * of the mark's box by code, so beside a picture narrower than that box.
 */
export function statusRowBox(look: StatusMarkLook, pictured = false, count = 0, pip: StatusPipLook = STATUS_PIP.look): StatusBox {
  const f = pictured ? frameInfo(statusFrame(look)) : undefined;
  const mark = f && f.w > 0 && f.h > 0 ? statusPictureBox(look, f.w, f.h) : statusMarkBox(look);
  let { x0, y0, x1, y1 } = mark;
  for (const p of statusPipParts(look, count, STATUS_PIP.way, pip)) {
    const r = Math.max(Math.abs(p.sx), Math.abs(p.sy));
    x0 = Math.min(x0, p.x - r); x1 = Math.max(x1, p.x + r); y0 = Math.min(y0, p.y - r); y1 = Math.max(y1, p.y + r);
  }
  return x0 === mark.x0 && x1 === mark.x1 && y0 === mark.y0 && y1 === mark.y1 ? mark : { x0, y0, x1, y1 };
}
/**
 * THE ROOM OF A MARK IN A ROW OF EVEN GAPS: the box about what is drawn of it and the most pips it may carry,
 * in the look `pip`: one breadth for a mark whatever stacks it bears, so that no mark of a row moves as
 * Chill's stacks grow.
 */
export function statusRowRoom(look: StatusMarkLook, pictured = false, pip: StatusPipLook = STATUS_PIP.look): StatusBox {
  return statusRowBox(look, pictured, statusPipMost(look), pip);
}
/**
 * THE ONE LENGTH BETWEEN THE ROOMS OF TWO NEIGHBOURS IN A ROW OF EVEN GAPS, in shares of a mark's size: the
 * least room the row of `step` leaves between two different marks of the five. PICK: no two marks stand
 * nearer than the nearest two did before, so no row is broader than it was.
 */
export function statusRowGap(pictured = false): number {
  let least = Infinity;
  for (const a of STATUS_MARK_LOOKS) for (const b of STATUS_MARK_LOOKS) if (a !== b) least = Math.min(least, 1 + STATUS_MARK.gap - statusRowRoom(a, pictured).x1 + statusRowRoom(b, pictured).x0);
  return least;
}
/**
 * The middle across of each mark of `shown` in a row about x, in the row's order, each `size` long, in a way
 * (STATUS_ROW_WAYS; none, or a word that is none: the working way). `pictured`: the rooms from the pictures.
 */
export function statusRowPlaces(shown: readonly string[], x: number, size: number, pictured = false, pip: StatusPipLook = STATUS_PIP.look, way: StatusRowWay = STATUS_ROW.way): { look: StatusMarkLook; x: number }[] {
  const row = statusRowOf(shown);
  if (way === 'step') {
    const pitch = size * (1 + STATUS_MARK.gap);
    const first = x - (pitch * (row.length - 1)) / 2;
    return row.map((look, i) => ({ look, x: first + pitch * i }));
  }
  const gap = statusRowGap(pictured);
  const rooms = row.map((look) => statusRowRoom(look, pictured, pip));
  // The rooms and the one length between two of them, in shares of the size: half of it to each side of x.
  const broad = rooms.reduce((sum, room) => sum + room.x1 - room.x0, 0) + gap * Math.max(0, row.length - 1);
  let from = x - (broad * size) / 2;
  return row.map((look, i) => {
    const at = from - rooms[i]!.x0 * size;
    from = at + (rooms[i]!.x1 + gap) * size;
    return { look, x: at };
  });
}

/**
 * Lays the short row of a body's marks: the five of `shown` in the row's order, side by side, the row's
 * middle over x and its foot at `foot`, each `size` long and high. Gives the marks laid. `pictured`: each
 * mark from its picture where the register holds it and the sink lays pictures (layStatusPicture); absent or
 * false, by code. `row`: the way of the row across (STATUS_ROW_WAYS); none, the working way. The rooms of a
 * row are those of the pips' working way whatever way of the pips is asked.
 */
export function layStatusRow(sink: Pick<WorldSink, 'add'> & Partial<Pick<WorldSink, 'picture'>>, shown: readonly string[], x: number, foot: number, size: number, alpha = 1, pictured = false, stacks: StatusStacks = {}, way: StatusPipWay = STATUS_PIP.way, pip: StatusPipLook = STATUS_PIP.look, row: StatusRowWay = STATUS_ROW.way): number {
  if (!(size > 0)) return 0;
  const picture = pictured ? sink.picture : undefined;
  const places = statusRowPlaces(shown, x, size, picture !== undefined, pip, row);
  const handed = stacks ?? {};
  places.forEach(({ look, x: cx }) => {
    const cy = foot - size / 2;
    // A mark that carries pips (Chill's stacks): the mark as its way lays it, then its pips over it.
    const count = statusPipCount(look, handed[look]);
    const fit = count > 0 ? statusPipFit(look, count, way, pip) : { k: 1, dy: 0 };
    if (picture) layStatusPicture({ add: sink.add.bind(sink), picture: picture.bind(sink) }, look, cx, cy + fit.dy * size, size * fit.k, alpha);
    else layStatusMark(sink, look, cx, cy + fit.dy * size, size * fit.k, alpha);
    if (count > 0) layStatusPips(sink, look, cx, cy, size, count, alpha, way, pip, picture !== undefined);
  });
  return places.length;
}

/**
 * WHERE A BODY'S ROW STANDS (game-plan/GAME-PLAN-systems.md l.182: "Icons sit in a short row above the foe
 * and under a boss's bar"), by the two facts the scene knows of a body: whether the bar at the top shows
 * its health, and whether it wears a small health mark of its own. `under-bar`: under that bar, and none
 * over the body (PICK, dev alone until the lead's look: the plan's "and" is read as each row in one place,
 * after Brandon's word of the small bar, BUILD-37 point 5: "a body whose health the large bar at the top
 * shows bears no small bar over it"). `over-mark`: over its health mark (the lead's ruling of Dec 7, 2026,
 * 6:16 PM MT). `over-body`: over the one top of its drawn body.
 */
export type StatusRowStands = 'under-bar' | 'over-mark' | 'over-body';
export function statusRowStands(barAtTop: boolean, healthMark: boolean): StatusRowStands {
  return barAtTop ? 'under-bar' : healthMark ? 'over-mark' : 'over-body';
}

/**
 * The size of a mark in the row under a boss's bar, in L at this picture: the plan's fixed size of a chip
 * of the HUD in points (game-plan/BALANCE-feel.md l.162, `hud_status_chip_pt`, read by name), by the
 * length of one point of the screen. It is a size on the SCREEN: the same pixels at every view of the
 * field, and not the size of a mark over a foe (statusMarkSizeL). No point handed: none (0), no row.
 */
export function statusChipSizeL(sink: Pick<WorldSink, 'pointL'>): number {
  const point = sink.pointL && sink.pointL > 0 ? sink.pointL : 0;
  return settingNumber('hud_status_chip_pt') * point;
}

/**
 * Where the foot of the row under a bar lies: the row's top stands `gap` of a mark's size under the bar's
 * lower edge `bottom` (y grows downward, as on the screen and in the field), so its foot a mark lower.
 * PICK (GAME-PLAN-systems.md l.182 says "under a boss's bar" and no more): the gap between two marks of a
 * row is the gap between the bar and its row.
 */
export function statusRowFootUnder(bottom: number, size: number): number {
  return bottom + size * STATUS_MARK.gap + size;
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

/**
 * Where the foot of a WALKING body's row lies, in L: `gap` of the mark's size over ONE top of the body,
 * `top` L over its place `y` (its feet): the highest it is drawn as it walks and as it stands, the same in
 * every step, so that the row does not hop with its stride. statusRowFoot stands on the box of the pictures
 * laid in one step, which rises and sinks with every stride (read back from a film's drawn steps, MARKS
 * 128: a hop of some device pixels in one step); it is right for a body that stands and for a still.
 * The law is the lead's of the health mark (his ruling of Dec 6, 2026, 12:57 AM MT, point 3, as it stands in
 * work/lead/ledger-dec5-e.txt l.105 and kit/PROGRESS.md, Decision 295: "the bar sits a few pixels over the
 * top of his drawn body at every view"; the scene built it so that the mark does not bob with a stride, in
 * the scene's own words at src/scenes/level/model.ts, healthLift), taken for the row (PICK: GAME-PLAN-
 * systems.md l.182 says no more than "a short row above the enemy"; the lead's ruling of Dec 7, 2026, 8:26
 * PM MT: KEEP, FINAL, on his look). Who knows that top is the scene, which measures it for the health mark
 * (model.ts, restTopOf): it is handed here. No top known (none, 0, no number): over the place by the gap.
 */
export function statusRowFootOver(y: number, top: number, size: number): number {
  return y - (Number.isFinite(top) && top > 0 ? top : 0) - size * STATUS_MARK.gap;
}
