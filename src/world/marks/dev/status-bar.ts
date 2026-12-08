// THE ROW UNDER A BOSS'S BAR, ON THE MARKS' DEV PAGE (MARKS 137; the lead's order of Dec 7, 2026, 9:35 PM
// MT: "the row under a bosss bar on the dev page, red first, a sheet first"; game-plan/GAME-PLAN-systems.md
// l.182: "Icons sit in a short row above the foe and under a boss's bar"; l.556: "Boss bar | Name, big
// health bar, status icons").
//
// A STAND-IN, every part of the bar: the bar of the game is the UI's (src/ui/binders/boss_bar.ts, which
// names no status yet) and nothing of it is drawn or changed here. This page lays plain boxes where the
// UI's own layout of a giant's bar (src/ui/layouts/boss_bar/bar_giant_<family>.json, READ, never written)
// puts the name plate and the health bar in a window that is one of the reference shapes, and under the
// bar the row of the marks of the body whose health the bar shows, at the plan's size of a chip of the HUD.
// The boxes are laid through the field's sink at the place of the field that the window shows at those
// pixels: on this page alone, for a still held still. In the game the row is the UI's to lay.
//
// A dev tool: no file of the game reads it. It types no number of the game: the stand-in's paints are its own.
import type { WorldSink } from '../../../contracts/world';
import computer from '../../../ui/layouts/boss_bar/bar_giant_computer.json';
import ipad from '../../../ui/layouts/boss_bar/bar_giant_ipad.json';
import sideways from '../../../ui/layouts/boss_bar/bar_giant_sideways_phone.json';
import upright from '../../../ui/layouts/boss_bar/bar_giant_upright_phone.json';
import { FAMILIES, referenceSize, type Family } from '../../../ui/window-rule';
import { frameInfo } from '../../index';
import { STATUS_MARK, STATUS_MARK_LOOKS, STATUS_PIP, layStatusRow, statusChipSizeL, statusFrame, statusMarkBox, statusMarkSizeL, statusPictureBox, statusPipCount, statusPipMost, statusPipParts, statusRowFootUnder, statusRowOf, type StatusBox, type StatusMarkLook, type StatusPipLook, type StatusStacks } from '../status';

/** What this page reads of a layout of the UI: an element's name, its box in points (left, top, breadth, height) and, of a bar's fill, its share. */
interface Laid { readonly name?: string; readonly box?: readonly number[]; readonly amount?: number; readonly children?: readonly Laid[] }
const LAYOUTS: Record<Family, { readonly elements: readonly Laid[] }> = {
  computer: computer as unknown as { elements: Laid[] },
  ipad: ipad as unknown as { elements: Laid[] },
  upright_phone: upright as unknown as { elements: Laid[] },
  sideways_phone: sideways as unknown as { elements: Laid[] },
};
/** The names the UI's layout gives the two parts read (src/ui/layouts/boss_bar/bar_giant_*.json). */
const NAMED = { bar: 'boss health bar', plate: 'boss name plate' } as const;
/** The stand-in's own paints, no number of the game: the dark of a track and of the plate with their strengths, the red of a fill, the dark of the offered strip under the row (the track's own), and the strip's second tone (the dark brown of the boss ring's line in the UI's layout of a giant's bar). */
const PAINT = { track: 0x0c0906, trackAlpha: 0.85, plate: 0x0c0906, plateAlpha: 0.62, fill: 0xc8262a, strip: 0x0c0906, stripAlpha: 0.85, ring: 0x3c2814 } as const;

/** A box of the screen in device pixels: its left, its top, its breadth and its height. */
export interface PxBox { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
/** The stand-in bar of a window: the family whose layout it is, its point, and the boxes read from that layout. */
export interface BarStandIn { readonly family: Family; readonly pxPerPt: number; readonly plate: PxBox; readonly bar: PxBox; readonly fill: PxBox }

/**
 * THE STAND-IN'S LOW HEALTH (MARKS 141): a share of the bar's breadth the fill takes where a sheet asks to see
 * the row under a bar that has lost health over it: at it the fill ends to the left of the offered strip of a
 * row of five at every offer of a chip, in every judged window at every view (held by
 * tests/world/marks/status-bar-low.test.ts). The stand-in's own: no number of the game, no health of a body.
 */
export const BAR_LOW = 0.2;

/**
 * The stand-in's bar in a window of these pixels: none (null) where the window is no reference shape. With a
 * `share` handed by hand (a number, held to nought to one) the fill takes that share of the bar's breadth in
 * place of the layout's; not handed, or no number: the layout's.
 */
export function barOfWindow(width: number, height: number, share?: number): BarStandIn | null {
  for (const family of FAMILIES) {
    const ref = referenceSize(family);
    if (!(ref.pxPerPt > 0) || ref.width * ref.pxPerPt !== width || ref.height * ref.pxPerPt !== height) continue;
    const of = (name: string): Laid | undefined => LAYOUTS[family].elements.find((e) => e.name === name);
    const bar = of(NAMED.bar);
    const plate = of(NAMED.plate);
    const named = bar?.children?.find((c) => typeof c.amount === 'number')?.amount;
    if (!bar?.box || bar.box.length < 4 || !plate?.box || plate.box.length < 4 || named === undefined) return null;
    const taken = typeof share === 'number' && Number.isFinite(share) ? share : named;
    const px = (b: readonly number[]): PxBox => ({ x: b[0]! * ref.pxPerPt, y: b[1]! * ref.pxPerPt, w: b[2]! * ref.pxPerPt, h: b[3]! * ref.pxPerPt });
    const whole = px(bar.box);
    return { family, pxPerPt: ref.pxPerPt, plate: px(plate.box), bar: whole, fill: { ...whole, w: whole.w * Math.min(1, Math.max(0, taken)) } };
  }
  return null;
}

/** The screen this page lays on, where the sink says one: its pixels, the length of a pixel in L, and its stand-in bar. */
function screenOf(sink: Pick<WorldSink, 'pointL' | 'pixelL' | 'widthPx' | 'heightPx'>, share?: number): { w: number; h: number; pixelL: number; stand: BarStandIn } | null {
  const w = sink.widthPx ?? 0;
  const h = sink.heightPx ?? 0;
  const pixelL = sink.pixelL ?? 0;
  if (!(w > 0) || !(h > 0) || !(pixelL > 0) || !(sink.pointL && sink.pointL > 0)) return null;
  const stand = barOfWindow(w, h, share);
  return stand === null ? null : { w, h, pixelL, stand };
}

/**
 * THE OFFERS OF A CHIP'S SIZE UNDER THE BAR, for a sheet Brandon chooses from by eye (MARKS 139; the lead's
 * order of Dec 7, 2026, 10:27 PM MT: "the row of five under the stand-in bar in look B with the two stacks of
 * Chill, at 16 px as the plan says, at 24 px and at 32 px (the size of a mark over a foe there)"): `plan`, the
 * plan's chip (`hud_status_chip_pt`); `foe`, the size of a mark over a foe in this picture; `between`, the
 * middle of the two. Each by name: no size is typed here. DEV ALONE: nothing of the game asks an offer.
 */
export const BAR_CHIPS = ['plan', 'between', 'foe'] as const;
export type BarChip = (typeof BAR_CHIPS)[number];

/**
 * A chip's size in L at an offer; none asked, or a word that is none: the plan's. With no point handed: none (0),
 * as the plan's chip. `foe` is the mark over a foe IN THIS PICTURE (status.ts, statusMarkSizeL: of the field,
 * with its floor in points), so on the screen it grows as the view closes, which a chip of the HUD would not:
 * the offers are for a still of one view, and what a chip of the game would be in points is the plan's to name.
 */
export function barChipSizeL(sink: Pick<WorldSink, 'pointL'>, chip?: string): number {
  const plan = statusChipSizeL(sink);
  if (!(plan > 0)) return 0;
  if (chip === 'foe') return statusMarkSizeL(sink);
  if (chip === 'between') return (plan + statusMarkSizeL(sink)) / 2;
  return plan;
}

/** Where the row stands under the stand-in's bar, in L of the field at this picture: its middle, its foot, a mark's size, the bar's lower edge and its left edge. */
export function barRowPlace(sink: Pick<WorldSink, 'pointL' | 'pixelL' | 'widthPx' | 'heightPx'>, view: { readonly x: number; readonly y: number }, chip?: string): { x: number; foot: number; size: number; bottom: number; left: number } | null {
  const on = screenOf(sink);
  if (on === null) return null;
  const size = barChipSizeL(sink, chip);
  if (!(size > 0)) return null;
  // The place of the field the window shows at a pixel: the window looks at `view` with its middle.
  const bottom = view.y + (on.stand.bar.y + on.stand.bar.h - on.h / 2) * on.pixelL;
  return { x: view.x + (on.stand.bar.x + on.stand.bar.w / 2 - on.w / 2) * on.pixelL, foot: statusRowFootUnder(bottom, size), size, bottom, left: view.x + (on.stand.bar.x - on.w / 2) * on.pixelL };
}

/**
 * THE OFFER OF A DARK STRIP UNDER THE ROW (MARKS 140; the lead's word of Dec 7, 2026, 10:27 PM MT: "one offer
 * of a dark strip under the row of the bar, one sheet, dev alone"). Offered for two faults seen by eye: on a
 * pale ground the drop reads as an empty outline and the star and the flake are held by their outlines alone
 * (MARKS 138); with a foe under the bar the row reads as that foe's own (MARKS 139).
 * The strip's box in L of the field at this picture, its middle and its measures: it hangs from the bar's
 * lower edge under the bar's middle and is `STATUS_MARK.gap` of a chip broader than the row on either side
 * and as much longer under its foot. None (null) for a row of none and where no bar stands.
 * A part of the STAND-IN, in the stand-in's own dark: what a strip of the game would be is the UI's.
 */
export function barStripBox(sink: Pick<WorldSink, 'pointL' | 'pixelL' | 'widthPx' | 'heightPx'>, view: { readonly x: number; readonly y: number }, shown: readonly string[], chip?: string): { x: number; y: number; w: number; h: number } | null {
  const place = barRowPlace(sink, view, chip);
  const marks = statusRowOf(shown).length;
  if (place === null || marks === 0) return null;
  const gap = place.size * STATUS_MARK.gap;
  const h = place.foot + gap - place.bottom;
  return { x: place.x, y: place.bottom + h / 2, w: place.size * (1 + STATUS_MARK.gap) * (marks - 1) + place.size + gap * 2, h };
}

/**
 * THE TONES OF THE OFFERED STRIP (MARKS 141; the lead's word of Dec 7, 2026, 11:04 PM MT: "the strip in TWO
 * tones, the tracks dark as now and ONE tone of your choice that is not the tracks (name it and say where it
 * comes from)"). `track`: the dark of the bar's track, the strip as it was. `ring`: the dark brown of the
 * boss ring's line in the UI's own layout of a giant's bar (src/ui/layouts/boss_bar/bar_giant_computer.json,
 * "boss ring (stand-in line; ...)", stroke rgba(60,40,20,.55); held against the file by
 * tests/world/marks/status-bar-strip-tone.test.ts), at the track's strength: a tone that screen already
 * bears beside the bar, lighter and warmer than the track, so that the strip does not run into a bar that
 * has lost health and the marks' dark outlines hold on it. A PICK, the lead's to refuse; stand-in paints.
 */
export const BAR_STRIPS = ['track', 'ring'] as const;
export type BarStrip = (typeof BAR_STRIPS)[number];
/** The paint of the strip in a tone, its colour and its strength; no tone, or a word that is none: the track's. */
export function barStripPaint(tone?: string): { colour: number; alpha: number } {
  return { colour: tone === 'ring' ? PAINT.ring : PAINT.strip, alpha: PAINT.stripAlpha };
}

/**
 * THE WAYS OF THE ROW UNDER THE BAR (MARKS 143; an offer, dev alone, the painter's own row named to the lead
 * Dec 7, 2026, 11:26 PM MT). THE FAULT IT IS OFFERED FOR (MARKS 142, read back from drawn stills): the row
 * is laid about the bar's middle with no place kept for a mark that is off, so when a mark ends every mark
 * that stays jumps half a step sideways and none lands where a mark stood.
 * `close`: the row as it is laid now (src/world/marks/status.ts, layStatusRow), over a foe and under the bar.
 * `kept`: under the bar each of the five has a place of its own, where it stands in the row of five; a mark
 * that is off leaves its place empty and no mark ever moves. The row is then always five places broad.
 * `left` (MARKS 147, a third offer, after the sheet of MARKS 146 showed what kept places cost bare: a hole
 * where a mark never stands, a lone mark off the bar's middle): the row GROWN FROM A KEPT LEFT END: its first
 * mark stands where the first of the row of five stands and the others follow a step apart in the row's
 * order, with no hole. A mark that begins or ends moves only the marks to its right, each by one whole step;
 * the last of the row moves none. The row of five is the row as it is laid now.
 * `edge` (MARKS 148, a fourth offer; the lead's order of Dec 8, 2026, 1:10 AM MT: "the row grown from THE BARS
 * OWN LEFT END (the first marks left edge at the bars left edge), so that I see whether a row flush with the
 * bar reads as meant where (d) reads as not yet filled"): the row of `left` moved as a whole so that the left
 * edge of its first mark's chip (the square a mark is laid in) is the left edge of the stand-in's bar. What
 * moves as a mark begins or ends is what moves with `left`. No strip goes with it (barStripBox hangs under
 * the bar's middle).
 * `flush` (MARKS 149, a fifth offer, the painter's own row; the fault read back on the sheets of MARKS 148: a
 * mark does not fill its chip, so with `edge` the first drawn pixel stood in from the bar's edge, by another
 * breadth for another first mark): the row of `edge` with the left edge of what is DRAWN of its first mark
 * (barMarkBox) at the left edge of the stand-in's bar. A staying mark moves at the very changes it moves
 * with `edge`; where the first mark goes or a new first comes, by the whole step and the difference of the
 * two firsts' bare edges. No strip goes with it.
 * `even` (MARKS 151, a sixth offer; the lead's YES of Dec 8, 2026, 2:35 AM MT; the fault seen on the sheets
 * of MARKS 149: the marks stand a chip's step apart by their middles but are not as broad as each other, so
 * the narrow drop leaves more bare room beside it than the others): the row of `flush` with one length
 * (barEvenGap) between the ROOMS (barMarkRoom) of two neighbours. A staying mark moves at the very changes it
 * moves with `flush`, by the room of the mark that began or ended and the one length.
 * `level` (MARKS 151, a seventh offer; the fault seen there: each mark stands on the middle of its chip, and
 * they are not as high as each other, so their tops stand at different depths under the bar's straight
 * foot): `even`, and each mark lifted (barRowLift) so that the top of what is drawn of it stands at the top
 * of its chip, one line, the row's own gap under the bar. Their feet are then less level than before.
 * No strip goes with either.
 * An offer for the bar alone: the row over a foe is not touched. The game's row under the bar is the UI's.
 */
export const BAR_ROW_WAYS = ['close', 'kept', 'left', 'edge', 'flush', 'even', 'level'] as const;
export type BarRowWay = (typeof BAR_ROW_WAYS)[number];
/**
 * THE WORDS OF `whole` (barRowPlaces, layBarRow), offers both, dev alone:
 * `places` (MARKS 153; a yes is this word): each mark the nearest whole number of pixels from where it stands
 * as a row of one, each by itself: a gap between two neighbours may be a pixel off the way's.
 * `steps` (MARKS 154): the step from each mark to the next the nearest whole number of pixels to the way's
 * own: every gap within half a pixel of the way's, and a mark as far from its place in the way as half a
 * pixel for each mark before it, at the most.
 */
export const BAR_ROW_WHOLES = ['places', 'steps'] as const;
export type BarRowWhole = (typeof BAR_ROW_WHOLES)[number];
/**
 * AN ORDER OF THE ROW DRAWER'S OWN, BY NAME (MARKS 149, an offer on this page alone; the lead's order of Dec
 * 8, 2026, 1:54 AM MT: "a sort in the drawer on the dev page alone"; "it is a thing of the view"): `contract`,
 * the order the row has (STATUS_MARK_LOOKS, the contract's SHOWN_STATUSES: src/sim/contract/types.ts l.696);
 * `calm`: Rot, Burn, Bleed, Chill, Shock. A row grown from a left end moves a staying mark only when a mark to
 * its left begins or ends, so the kinds that stand long and change seldom are set first and the kind that
 * changes most last (the count on main's rides: tests/world/marks/boss-row-rides.test.ts).
 * What is shown is not touched: the same marks, sorted. The contract and the row over a foe are not touched.
 */
export const BAR_ROW_ORDERS: Readonly<Record<'contract' | 'calm', readonly StatusMarkLook[]>> = { contract: STATUS_MARK_LOOKS, calm: ['rot', 'burn', 'bleed', 'chill', 'shock'] };
export type BarRowOrder = keyof typeof BAR_ROW_ORDERS;
/** The marks of `shown` that are of the row, in an order by name (none, or a word that is none: the row's own). */
export function barRowInOrder(shown: readonly string[], order?: string): StatusMarkLook[] {
  const row = statusRowOf(shown);
  const named = order !== undefined && Object.hasOwn(BAR_ROW_ORDERS, order) ? BAR_ROW_ORDERS[order as BarRowOrder] : null;
  return named === null ? row : named.filter((look) => row.includes(look));
}
/**
 * The box a mark is drawn in, in shares of its size about its middle: its picture's fitted box where
 * pictures are asked and the register holds its frame (as layStatusPicture lays it), else the box of the
 * mark by code; with `count` stacks of a mark that carries pips (Chill), the box about that and its pips in
 * the look `pip` (MARKS 150: the fault of `flush` as handed in MARKS 149, the first pip left of the bar).
 */
export function barMarkBox(look: StatusMarkLook, pictured = false, count = 0, pip: StatusPipLook = STATUS_PIP.look): StatusBox {
  const f = pictured ? frameInfo(statusFrame(look)) : undefined;
  const mark = f && f.w > 0 && f.h > 0 ? statusPictureBox(look, f.w, f.h) : statusMarkBox(look);
  // The pips of the way the bar's row lays (a round each: its radius each way) stand in the corners of the
  // mark's box by code, so beside a picture narrower than that box (MARKS 150).
  let { x0, y0, x1, y1 } = mark;
  for (const p of statusPipParts(look, count, STATUS_PIP.way, pip)) {
    const r = Math.max(Math.abs(p.sx), Math.abs(p.sy));
    x0 = Math.min(x0, p.x - r); x1 = Math.max(x1, p.x + r); y0 = Math.min(y0, p.y - r); y1 = Math.max(y1, p.y + r);
  }
  return x0 === mark.x0 && x1 === mark.x1 && y0 === mark.y0 && y1 === mark.y1 ? mark : { x0, y0, x1, y1 };
}
/**
 * THE ROOM OF A MARK IN A ROW OF EVEN GAPS (MARKS 151): the box about what is drawn of it and the most pips
 * it may carry, in the look `pip`: one breadth for a mark whatever stacks it bears, so that no mark of a row
 * moves as Chill's stacks grow.
 */
export function barMarkRoom(look: StatusMarkLook, pictured = false, pip: StatusPipLook = STATUS_PIP.look): StatusBox {
  return barMarkBox(look, pictured, statusPipMost(look), pip);
}
/**
 * THE ONE LENGTH BETWEEN THE ROOMS OF TWO NEIGHBOURS IN A ROW OF EVEN GAPS (MARKS 151), in shares of the
 * chip: the least room the chip's row (a step of a chip and the row's gap from middle to middle) leaves
 * between two different marks of the five. PICK: no two marks stand nearer than the nearest two do in the row
 * as it is laid now; no length is typed.
 */
export function barEvenGap(pictured = false): number {
  let least = Infinity;
  for (const a of STATUS_MARK_LOOKS) for (const b of STATUS_MARK_LOOKS) if (a !== b) least = Math.min(least, 1 + STATUS_MARK.gap - barMarkRoom(a, pictured).x1 + barMarkRoom(b, pictured).x0);
  return least;
}
/**
 * HOW FAR A MARK IS LIFTED IN A ROW WITH THE TOPS LEVEL (MARKS 151), in shares of the chip: so that the top of
 * what is drawn of it stands at the top of its chip (a mark stands on the middle of its chip, and its box
 * reaches as far up from there as it is high). A mark's own: it does not change with the row.
 */
export function barRowLift(look: StatusMarkLook, pictured = false): number {
  return barMarkBox(look, pictured).y0 + 1 / 2;
}
/**
 * The middle, in L of the field, of each mark of `shown` under the bar, in the row's order, in a way (none,
 * or a word that is none: `close`); none where no bar stands. The step from mark to mark is layStatusRow's.
 * `order` (BAR_ROW_ORDERS by name; MARKS 149): the marks in that order, each at the place of its number in
 * it; with `kept` a mark's place is its number among the five in that order.
 * `stacks`, `pip` (MARKS 150): the stacks handed and the pips' look, for what is drawn of the first mark of `flush`.
 * `whole` (a yes, or a word of BAR_ROW_WHOLES; MARKS 153 and 154, offers): each mark a whole number of
 * pixels from where it stands as a row of one.
 */
export function barRowPlaces(sink: Pick<WorldSink, 'pointL' | 'pixelL' | 'widthPx' | 'heightPx'>, view: { readonly x: number; readonly y: number }, shown: readonly string[], chip?: string, way?: string, pictured = false, order?: string, stacks: StatusStacks = {}, pip?: StatusPipLook, whole: boolean | string = false): { look: StatusMarkLook; x: number }[] {
  const laid = barRowPlain(sink, view, shown, chip, way, pictured, order, stacks, pip);
  const pixelL = sink.pixelL ?? 0;
  const how = whole === true ? BAR_ROW_WHOLES[0] : BAR_ROW_WHOLES.find((name) => name === whole);
  if (how === undefined || !(pixelL > 0)) return laid;
  // Each mark a whole number of pixels from where it stands as a row of one, so that what is drawn of it is
  // what is drawn of it alone, set aside. `places` (MARKS 153): the nearest such place, each mark by itself.
  // `steps` (MARKS 154): the nearest such STEP from the mark before it, so that no gap is more than half a
  // pixel off the way's. A row of one is not moved.
  let before = 0;
  let at = 0;
  return laid.map((m, i) => {
    const own = barRowPlain(sink, view, [m.look], chip, way, pictured, order, stacks, pip)[0]!.x;
    const off = (m.x - own) / pixelL;
    at = how === 'steps' && i > 0 ? at + Math.round(off - before) : Math.round(off);
    before = off;
    return { look: m.look, x: own + at * pixelL };
  });
}

/** The places of a row as they are reckoned, on no pixel: barRowPlaces without `whole`. */
function barRowPlain(sink: Pick<WorldSink, 'pointL' | 'pixelL' | 'widthPx' | 'heightPx'>, view: { readonly x: number; readonly y: number }, shown: readonly string[], chip?: string, way?: string, pictured = false, order?: string, stacks: StatusStacks = {}, pip?: StatusPipLook): { look: StatusMarkLook; x: number }[] {
  const place = barRowPlace(sink, view, chip);
  if (place === null) return [];
  const row = barRowInOrder(shown, order);
  const pitch = place.size * (1 + STATUS_MARK.gap);
  const places = way === 'kept' ? barRowInOrder(STATUS_MARK_LOOKS, order) : row;
  // `edge`: the first chip's left edge is the bar's, and a mark's place its number in the row shown.
  if (way === 'edge') return row.map((look, i) => ({ look, x: place.left + place.size / 2 + pitch * i }));
  // `flush`: the left edge of what is drawn of the first mark, its pips with it, is the bar's (`pictured`: from the pictures).
  if (way === 'flush') return row.map((look, i) => ({ look, x: place.left - barMarkBox(row[0]!, pictured, statusPipCount(row[0]!, (stacks ?? {})[row[0]!]), pip).x0 * place.size + pitch * i }));
  // `even`, `level`: the first as with `flush`; each next mark's room begins the one length after the room before it.
  if (way === 'even' || way === 'level') {
    let from = place.left;
    return row.map((look, i) => {
      const room = barMarkRoom(look, pictured, pip);
      const x = from - (i === 0 ? barMarkBox(look, pictured, statusPipCount(look, (stacks ?? {})[look]), pip) : room).x0 * place.size;
      from = x + (room.x1 + barEvenGap(pictured)) * place.size;
      return { look, x };
    });
  }
  // `left`: the left end is that of the row of five, and a mark's place its number in the row shown.
  const first = place.x - (pitch * ((way === 'left' ? STATUS_MARK_LOOKS : places).length - 1)) / 2;
  return row.map((look) => ({ look, x: first + pitch * places.indexOf(look) }));
}

/**
 * Lays the stand-in's bar and, under it, the row of `shown`; with `strip` (a yes, or a tone of BAR_STRIPS by
 * name; a yes is the track's), the dark strip (barStripBox) under the row first, so that every mark lies over
 * it and none is dimmed; with `share`, the fill at that share of
 * the bar's breadth (barOfWindow); with `way` (BAR_ROW_WAYS; none: `close`), `kept`: each mark at its own
 * place of the row of five (barRowPlaces), the strip that of the row of five while any mark is shown; `left`:
 * each mark at its place of the row grown from the left end of the five, the strip as with `kept`; `edge`:
 * each mark at its place of the row grown from the bar's own left end, and no strip; `flush`: the same
 * with what is drawn of the first mark at the bar's left edge (by code, or from the pictures with `pictured`).
 * `even`: that row with one length between two neighbours' rooms; `level`: `even` with each mark lifted so
 * that the tops are one line (MARKS 151).
 * `order` (BAR_ROW_ORDERS by name; MARKS 149, an offer): the row's marks in that order, in every way; none,
 * or `contract`: the row as it is.
 * Gives whether the bar was laid and the marks of the row.
 */
export function layBarRow(sink: Pick<WorldSink, 'add' | 'pointL' | 'pixelL' | 'widthPx' | 'heightPx'> & Partial<Pick<WorldSink, 'picture'>>, view: { readonly x: number; readonly y: number }, shown: readonly string[], stacks: StatusStacks = {}, pictured = false, pip?: StatusPipLook, chip?: string, strip: boolean | string = false, share?: number, way?: string, order?: string, whole: boolean | string = false): { bar: boolean; marks: number } {
  const on = screenOf(sink, share);
  const place = barRowPlace(sink, view, chip);
  if (on === null || place === null) return { bar: false, marks: 0 };
  const box = (b: PxBox, colour: number, alpha: number): void => sink.add('box', view.x + (b.x + b.w / 2 - on.w / 2) * on.pixelL, view.y + (b.y + b.h / 2 - on.h / 2) * on.pixelL, b.w * on.pixelL, b.h * on.pixelL, 0, colour, alpha);
  box(on.stand.plate, PAINT.plate, PAINT.plateAlpha);
  box(on.stand.bar, PAINT.track, PAINT.trackAlpha);
  box(on.stand.fill, PAINT.fill, 1);
  const tone = strip === true ? BAR_STRIPS[0] : BAR_STRIPS.find((name) => name === strip);
  const bare = way === 'edge' || way === 'flush' || way === 'even' || way === 'level';
  const kept = way === 'kept' || way === 'left' || bare;
  const under = tone === undefined || bare ? null : barStripBox(sink, view, kept && statusRowOf(shown).length > 0 ? STATUS_MARK_LOOKS : shown, chip);
  if (under !== null) {
    const paint = barStripPaint(tone);
    sink.add('box', under.x, under.y, under.w, under.h, 0, paint.colour, paint.alpha);
  }
  const sorted = order !== undefined && order !== 'contract' && Object.hasOwn(BAR_ROW_ORDERS, order);
  if (!kept && !sorted) return { bar: true, marks: layStatusRow(sink, shown, place.x, place.foot, place.size, 1, pictured, stacks, STATUS_PIP.way, pip ?? STATUS_PIP.look) };
  // Kept places, the row from a kept left end or from the bar's, and a row in an order of the drawer's own: each mark a row of one about its own place, laid by the game's own rule of a row.
  let marks = 0;
  // A sink that lays no picture lays the marks by code: the row is then set by the code's boxes.
  const drawn = pictured && sink.picture !== undefined;
  for (const m of barRowPlaces(sink, view, shown, chip, way, drawn, order, stacks, pip, whole)) marks += layStatusRow(sink, [m.look], m.x, place.foot - (way === 'level' ? barRowLift(m.look, drawn) * place.size : 0), place.size, 1, pictured, stacks, STATUS_PIP.way, pip ?? STATUS_PIP.look);
  return { bar: true, marks };
}
