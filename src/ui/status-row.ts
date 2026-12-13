// THE ROW OF STATUS MARKS UNDER A BOSS'S BAR (the keeper's row O2008; game-plan/GAME-PLAN-systems.md l.182,
// "under a boss's bar"; the lead's ruling of Dec 8, 2026, 3:31 AM MT). The lay is column C of MARKS 151 (the
// marks painter's way `level`, src/world/marks/dev/status-bar.ts of 65f2dd3893ec21a5118f0c215414fa97adcdc8ad):
// the first mark's left edge on the bar's left end, one length between the rooms of two neighbours, the tops
// level, the order of the contract, the row grown from the left end with no kept places and no strip behind
// it, every place on whole pixels. Chill's pips are drawn by code: blue, as many as its stacks; on the computer
// they are a meter of parts at the mark's foot (PIP_FORM, the lead's sh3bo).
// Pure: no Pixi, no page. Every length here is in device pixels of the window; `rowElements` turns a laid row
// into elements of a layout. What reads a run's state and a bar's file is src/ui/status-row-bar.ts.
import { settingNumber } from '../data/index';
import type { ShownStatus } from '../sim/contract/index';
import { COMMITTED } from './kit-register';
import type { KitRegister } from './kit-register';
import type { LayoutElement } from './layouts';
import { pinnedRect } from './window-rule';
import type { Family, Pin, Rect, WindowLayout } from './window-rule';

/** The five statuses that have a mark, in the order of the contract (src/sim/contract/types.ts, SHOWN_STATUSES): the row's order. */
export const ROW_KINDS = ['bleed', 'burn', 'chill', 'rot', 'shock'] as const satisfies readonly ShownStatus[];
export type RowKind = (typeof ROW_KINDS)[number];
/** The part of the kit that is a status's mark (KIT 117, the kit builder's names). */
export const partOfKind = (kind: RowKind): string => `icon.status.${kind}`;
/** The one mark that carries pips, and the setting its most is read from (one fewer than the stacks at which a foe Freezes). */
export const PIP_KIND: RowKind = 'chill';
const FREEZE_AT = 'status_chill_stacks_to_freeze';
/** The plan's size of a chip of the HUD (game-plan/BALANCE-feel.md l.162), by name. */
const CHIP = 'hud_status_chip_pt';

/**
 * THE SIZE OF A MARK'S CHIP, ONE NUMBER IN ONE PLACE FOR EACH WINDOW (the lead's ruling of Dec 8, 2026, 3:44 AM
 * MT: "The row is built at the number of the PLAN in every window ... the size is ONE number in ONE place for
 * each window, and 24 on the computer must be a change of that one line"): in the units of the family's layout
 * (pt on the touch families, px on the computer), the plan's number in every touch family; the computer's is
 * the PICK at its line (sh3bm). The room and every mark
 * follow this line; the top strip does not grow by the row (O2008C).
 */
const CHIP_UNITS: Record<Family, () => number> = {
  // PICK sh3bm (row O2170; the lead's ruling of Dec 13, 2026, 8:32 AM MT, on the sheets of the built page, where at
  // the plan's 16 px one pip of Chill and two were not told apart at true size: "the row under a boss bar is drawn
  // at 24 px on the computer, by the ONE line CHIP_UNITS.computer of src/ui/status-row.ts and no other line, as the
  // greater of hud_status_chip_pt and status_icon_plain_min_px, so that no new word and no new number enters the
  // data"; the marks painter's word of 8:33:17 AM MT: yes, the floor of his own rule 2 (b) of kit/addenda/050 for
  // a plain foe's mark). THE LETTER IT LEAVES: rule 3 of kit/addenda/050, "The row under a boss's bar keeps
  // `hud_status_chip_pt`", and the plan's size of a chip on the computer (game-plan/BALANCE-feel.md l.162). A
  // WORKING SIZE until Brandon has seen it (rule 8 of that addendum keeps his word over it). The floor is read in
  // the computer's own units, as the chip is. Addendum 062 (kit/addenda), rules 1 to 3, names 050 and says this
  // size for the computer; from it on that sentence of 050's rule 3 holds for the iPad and both phones alone.
  // To undo: the line as it stood,
  // `computer: () => settingNumber(CHIP),`, and the clause of tests/ui/status-row.test.ts that holds the greater.
  computer: () => Math.max(settingNumber(CHIP), settingNumber('status_icon_plain_min_px')), // THE ONE LINE of the computer
  ipad: () => settingNumber(CHIP),
  upright_phone: () => settingNumber(CHIP),
  sideways_phone: () => settingNumber(CHIP),
};
export const chipUnits = (family: Family): number => CHIP_UNITS[family]();
/** The chip in whole device pixels of a window. */
export const chipPx = (lay: WindowLayout): number => Math.round(chipUnits(lay.family) * lay.pxPerUnit);

/**
 * PICKS OF THE LOOK, each a share of the chip or a colour, and each the marks painter's own, said again here
 * and held to his by tests/ui/status-row.test.ts (src/world/marks/status.ts: STATUS_MARK.gap, .rim and
 * .outline, STATUS_PIP.r and .blue; the blue pip is the working pip by the lead's ruling of Dec 7, 2026, 10:36
 * PM MT). Said again and not read from there: that module reads the register of the painted world, and this
 * one is read by the rule of the top strip (src/ui/hud-top.ts: "Pure: no Pixi, no page"), which the rides of
 * the rules read. `gap`: the room under the foot the row stands under, and what the even gap is reckoned
 * from. `pip`: the radius of a pip's blue middle. `rim`: the breadth of its dark outline.
 */
export const ROW_LOOK = { gap: 0.1, pip: 0.07, rim: 0.06, blue: '#0b8bda', outline: '#010101' } as const;
const HALF = 2; // a round's radius of its breadth

/** How the pips of a mark are drawn: `rounds`, the blue rounds in its lower corners; `meter`, a dark bar at its foot with a part for each stack it may bear. */
export type PipForm = 'rounds' | 'meter';
/**
 * THE FORM OF THE PIPS, ONE WORD IN ONE PLACE FOR EACH WINDOW. This module lays the row under a boss's bar and
 * no other row (its one caller is src/ui/status-row-bar.ts, bindStatusRow); a mark over a foe without a bar is
 * drawn by src/world/marks and reads nothing of this.
 * PICK sh3bo (row O2170; the lead's ruling of Dec 13, 2026, 9:31 AM MT, on the marks painter's sheet of the pip,
 * his form C: "YES TO C, A WORKING LOOK for the Chill mark in the row under a boss bar on the computer at 24
 * ... the iPad and both phones keep the pip of today, and so does a mark over a foe without a bar; nothing of C
 * goes into a kit picture, it is drawn by code as the pip of today is"; addendum 062 (kit/addenda), rules 5, 6
 * and 10, says the same). A WORKING LOOK until Brandon has seen it. To undo: `computer: 'rounds'`, and the
 * clauses of tests/ui/status-row-meter.test.ts that hold the meter.
 */
export const PIP_FORM: Record<Family, PipForm> = {
  computer: 'meter', // THE ONE LINE of the computer's form
  ipad: 'rounds',
  upright_phone: 'rounds',
  sideways_phone: 'rounds',
};
export const pipForm = (family: Family): PipForm => PIP_FORM[family];
/**
 * PICKS OF THE METER'S LOOK, the marks painter's measures of his form C (his mail of Dec 13, 2026, 9:32:22 AM
 * MT; his scratch that drew the sheet is in no file of the game, so they are said here and nowhere read):
 * `part`, the height of a part as a share of the chip; `unlit`, the tone of a part no stack lights ("MY OWN
 * number ... a pick to tag", his words). The dark of the bar is the outline of the row, its rim the rim of a
 * pip, a lit part the blue of a pip (ROW_LOOK). To undo: the form of the computer back to `rounds` (PIP_FORM).
 */
export const METER_LOOK = { part: 0.12, unlit: '#46525e' } as const;

/** The shape of a mark's picture: its breadth and height in its own pixels. */
export type MarkShapes = Partial<Record<RowKind, readonly [number, number]>>;
/** The shapes of the five as the register holds them: a part's own picture, its bleed not counted. A part the register does not hold has none. */
export function shapesOf(register: KitRegister = COMMITTED): MarkShapes {
  const out: MarkShapes = {};
  for (const kind of ROW_KINDS) {
    const row = register.parts[partOfKind(kind)];
    if (row === undefined) continue;
    const [w, h] = row.size;
    const wide = w - (row.bleed?.left ?? 0) - (row.bleed?.right ?? 0);
    const high = h - (row.bleed?.top ?? 0) - (row.bleed?.bottom ?? 0);
    if (wide > 0 && high > 0) out[kind] = [wide, high];
  }
  return out;
}

export interface Size { w: number; h: number }
/**
 * What is drawn of each mark at a chip of `chip` pixels, in whole pixels.
 * PICK (the painter fits each picture into the painted box of its mark by code, `statusPictureBox` of
 * src/world/marks/status.ts, which this module may not read, see ROW_LOOK; his boxes are the five pictures at
 * one scale to within two hundredths of a chip, the tallest as high as the chip: STATED in his mail of Dec 8,
 * 2026, 3:33 AM MT, and held within a pixel by the test once the register holds the five): the five at ONE
 * scale, the longest side of any of them as long as the chip. A mark whose part the register does not hold is
 * a square of the chip (the plain stand-in face stands there: the honest sign that a piece is missing).
 */
export function markSizes(chip: number, shapes: MarkShapes = shapesOf()): Record<RowKind, Size> {
  const longest = Math.max(0, ...ROW_KINDS.flatMap((kind) => shapes[kind] ?? []));
  const out = {} as Record<RowKind, Size>;
  for (const kind of ROW_KINDS) {
    const shape = shapes[kind];
    out[kind] = shape === undefined || !(longest > 0) ? { w: chip, h: chip } : { w: Math.max(1, Math.round((shape[0] * chip) / longest)), h: Math.max(1, Math.round((shape[1] * chip) / longest)) };
  }
  return out;
}

/** The most pips the mark that carries them may show: one fewer than the stacks at which a foe Freezes. */
export const pipMost = (): number => Math.max(0, Math.floor(settingNumber(FREEZE_AT)) - 1);
/** How many pips a mark shows for so many stacks: none on a mark that carries none; on the one that does, its whole stacks, at least one while it shows and never more than the most. */
export function pipCount(kind: RowKind, stacks: number | undefined): number {
  if (kind !== PIP_KIND) return 0;
  return Math.min(pipMost(), Math.max(1, Math.floor(stacks ?? 1)));
}
/** A pip at a chip: the breadth of its blue middle and of its outline each way, in whole pixels (so the two are rounds about one middle). */
export function pipSize(chip: number): { middle: number; rim: number; whole: number } {
  const middle = Math.max(1, Math.round(ROW_LOOK.pip * HALF * chip));
  const rim = Math.max(1, Math.round(ROW_LOOK.rim * chip));
  return { middle, rim, whole: middle + rim * HALF };
}

export interface Box { x: number; y: number; w: number; h: number }
export interface Part extends Box { lit: boolean }
export interface Meter extends Box { parts: Part[] }
/**
 * THE METER OF A MARK (the marks painter's form C, in whole pixels as he would hold it: "1 px all round and 2
 * between" at a chip of 24): a dark bar as broad as what is drawn of the mark, a part and a rim above and below
 * it high, its foot on the mark's foot, laid over the mark; in it as many parts as the most pips, each as broad
 * as the bar leaves for it with a rim at either end and one between two (the pixels left over lie between the
 * parts), the first a rim from the left end, the last a rim from the right; the first `lit` of them lit.
 */
export function meterOf(mark: Box, chip: number, most: number, lit: number): Meter {
  const rim = pipSize(chip).rim;
  const high = Math.max(1, Math.round(METER_LOOK.part * chip));
  const y = mark.y + mark.h - high - rim * HALF;
  const wide = most > 0 ? Math.max(1, Math.floor((mark.w - rim * (most + 1)) / most)) : 0;
  const parts: Part[] = [];
  for (let i = 0; i < most; i++) parts.push({ x: mark.x + rim + (most > 1 ? Math.round(((mark.w - rim * HALF - wide) * i) / (most - 1)) : 0), y: y + rim, w: wide, h: high, lit: i < lit });
  return { x: mark.x, y, w: mark.w, h: high + rim * HALF, parts };
}

/**
 * THE ONE LENGTH BETWEEN THE ROOMS OF TWO NEIGHBOURS (MARKS 151, `barEvenGap`): the least room a row of chips,
 * a chip and the gap from middle to middle, leaves between two different marks of the five, so what it leaves
 * between the two broadest; in whole pixels and never under one.
 */
export function evenGap(chip: number, sizes: Record<RowKind, Size>): number {
  const [first = chip, second = chip] = ROW_KINDS.map((kind) => sizes[kind].w).sort((a, b) => b - a);
  return Math.max(1, Math.round(chip * (1 + ROW_LOOK.gap) - (first + second) / HALF));
}

/** How far under the foot it stands under the row's top lies, and its foot (the room of a chip): whole pixels. */
export const rowTopPx = (footPx: number, chip: number): number => Math.round(footPx + ROW_LOOK.gap * chip);
export const rowFootPx = (footPx: number, chip: number): number => rowTopPx(footPx, chip) + chip;

export interface Pip { x: number; y: number; whole: number; rim: number }
/** A mark of the row: what is drawn of it, and its pips in the one form the row is laid in (`pips` the rounds; `meter` the meter, and then no round). */
export interface Mark { kind: RowKind; x: number; y: number; w: number; h: number; pips: Pip[]; meter?: Meter }
export interface Row { marks: Mark[]; room: { x: number; y: number; w: number; h: number } }
/** The stacks of a body's statuses by the status's word, as who knows them hands them. */
export type Stacks = Partial<Record<string, number>>;

/**
 * The row laid: `left` the bar's left end, `foot` the foot it stands under, both in device pixels of the window;
 * `shown` the statuses the body shows (any order, any other word passed over). Each mark stands with its top
 * on the row's top; the first with its left edge on the bar's left end (rounded to the pixel), each next one
 * the even gap after the one before. A mark's room is its own breadth whatever its stacks: the pips stand in
 * its lower corners, the first at the left, the most spread evenly to the right.
 * `room` is the room of all five, whether or not a mark shows.
 * `form`: how the pips are drawn (PIP_FORM); as a meter the mark carries no round, and its meter shows the most
 * parts with as many lit as it would have rounds.
 */
export function layRow(left: number, foot: number, chip: number, shown: readonly string[], stacks: Stacks = {}, shapes: MarkShapes = shapesOf(), form: PipForm = 'rounds'): Row {
  const sizes = markSizes(chip, shapes);
  const gap = evenGap(chip, sizes);
  const x0 = Math.round(left);
  const y = rowTopPx(foot, chip);
  const most = pipMost();
  const pip = pipSize(chip);
  const marks: Mark[] = [];
  let x = x0;
  for (const kind of ROW_KINDS) {
    if (!shown.includes(kind)) continue;
    const { w, h } = sizes[kind];
    const pips: Pip[] = [];
    const count = pipCount(kind, stacks[kind]);
    if (form === 'meter' && count > 0) {
      marks.push({ kind, x, y, w, h, pips, meter: meterOf({ x, y, w, h }, chip, most, count) });
    } else {
      for (let i = 0; i < count; i++) pips.push({ x: x + (most > 1 ? Math.round(((w - pip.whole) * i) / (most - 1)) : 0), y: y + h - pip.whole, whole: pip.whole, rim: pip.rim });
      marks.push({ kind, x, y, w, h, pips });
    }
    x += w + gap;
  }
  const wide = ROW_KINDS.reduce((sum, kind) => sum + sizes[kind].w, 0) + gap * (ROW_KINDS.length - 1);
  return { marks, room: { x: x0, y, w: wide, h: chip } };
}

/** The box of a layout whose place in the window, by its pin, is `px` (the window rule turned about: a box's place is its own offset times the scale from its anchor). */
export function boxAt(lay: WindowLayout, px: { x: number; y: number; w: number; h: number }, pin: Pin): [number, number, number, number] {
  const k = lay.pxPerUnit;
  const width = px.w / k;
  const height = px.h / k;
  const at: Rect = pinnedRect(lay, { x: 0, y: 0, width, height }, pin);
  return [(px.x - at.x) / k, (px.y - at.y) / k, width, height];
}

/** The names of the row's elements: the room of five, a mark, a pip's outline and its middle. */
export const ROOM_NAME = 'boss status row';
export const markName = (kind: RowKind): string => `boss status ${kind}`;
export const pipName = (kind: RowKind, n: number, middle: boolean): string => `boss status ${kind} pip ${n}${middle ? '' : ' rim'}`;
/** The names of a meter's elements: its dark bar, and its parts from the left. */
export const meterName = (kind: RowKind): string => `boss status ${kind} meter`;
export const partName = (kind: RowKind, n: number): string => `boss status ${kind} meter part ${n}`;

/**
 * A laid row as elements of a layout, pinned as the bar is: first the room of five, ONE element that draws
 * nothing (no fill, no part, no word) and holds the room whether or not a mark shows, so that what is laid
 * clear of the HUD stays clear of the row (src/ui/edge-marker.ts, clearOfHud); then each mark by its part in
 * the box of what is drawn of it; then a pip's dark round and its blue round over it, or, of a mark laid with
 * a meter, its dark bar and over it each part, blue where it is lit.
 */
export function rowElements(row: Row, lay: WindowLayout, pin: Pin): LayoutElement[] {
  const out: LayoutElement[] = [{ name: ROOM_NAME, box: boxAt(lay, row.room, pin), pin }];
  for (const m of row.marks) out.push({ name: markName(m.kind), part: partOfKind(m.kind), box: boxAt(lay, m, pin), pin });
  for (const m of row.marks) {
    if (m.meter !== undefined) {
      out.push({ name: meterName(m.kind), fill: ROW_LOOK.outline, box: boxAt(lay, m.meter, pin), pin });
      m.meter.parts.forEach((p, i) => out.push({ name: partName(m.kind, i + 1), fill: p.lit ? ROW_LOOK.blue : METER_LOOK.unlit, box: boxAt(lay, p, pin), pin }));
    }
    m.pips.forEach((p, i) => {
      out.push({ name: pipName(m.kind, i + 1, false), shape: 'ellipse', fill: ROW_LOOK.outline, box: boxAt(lay, { x: p.x, y: p.y, w: p.whole, h: p.whole }, pin), pin });
      out.push({ name: pipName(m.kind, i + 1, true), shape: 'ellipse', fill: ROW_LOOK.blue, box: boxAt(lay, { x: p.x + p.rim, y: p.y + p.rim, w: p.whole - p.rim * HALF, h: p.whole - p.rim * HALF }, pin), pin });
    });
  }
  return out;
}
