// The wallet's pill is as wide as the gold it shows (the lead's ruling of Dec 5, 2026, 3:38 PM MT; LEAD-RULINGS.md
// LR363: rows and text never shrink; game-plan/GAME-PLAN-text.md l.34, "never smaller type").
// THE FAULT: every carried file gives the wallet a pill as wide as its sample's gold (the pad, the coin, the gap
// and the words: the pill of the sample 0 holds one digit), the binders laid the account's gold in it and moved
// no box, and the painter draws words wider than their room smaller (src/ui/paint.ts, `fit`): a wallet of more
// digits than its file's sample stood smaller than the coin beside it, on Main with no ride saved from the
// first gold kept.
// THE CURE, by the seat's own tool (src/ui/own-words.ts, `pillPads` and `fitPills`): the pill takes the width of
// the gold it now shows and the padding it was composed with, as every carried file composes it (the pills of
// 0, of 461, of 1,997 and of 13,885 differ by their words alone).
// PICK (the carried files of every screen with a wallet: the pill's right edge is one place whatever its sample,
// beside the gear on Main and at the header's end elsewhere): the pill keeps its right edge and grows to the left.
import rules from '../../../data/ui/rules.json';
import type { Binder } from '../../bind';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { fitPills, pillPads } from '../../own-words';
import type { Hold } from '../../own-words';
import type { Family } from '../../window-rule';
import { underTrouble } from './banner-room';

type Room = Pick<LayoutFile, 'shape' | 'text_scale'>;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** The composed boxes stand on halves of a unit of the layout (src/ui/own-words.ts, HALF). */
const HALF = 2;
/** Less than this of a unit is the arithmetic's own. */
const HAIR = 1e-6;
/** The shape whose header holds Back, the title and the wallet on one line (research/round7/compose/look/upgrades/RULES.md l.18, "Back at the left, the wallet at the right"). */
const ONE_LINE: Family = 'upright_phone';
/** The header's plate (the kit's part). */
const PLATE = 'header.bar';
/** The header's title by its name in the carried files (./row-ink.ts reads the same). */
const TITLE = 'screen title';

/** The wallet of a file, and its twin above a prompt's dim. */
export const isWallet = (el: LayoutElement): boolean => el.name === 'wallet' || el.name.startsWith('wallet ');
const hold = (el: LayoutElement): Hold | null => (isWallet(el) ? 'left' : null);
const worded = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined;
/** A length onto the layout's halves as the compose tool rounds it: to the nearer half, a tie to the even count of halves. */
function onHalves(n: number): number {
  const [halves, down] = [n * HALF, Math.floor(n * HALF)];
  const tie = Math.abs(halves - down - 1 / HALF) < HAIR;
  return (tie ? down + (down % HALF) : Math.round(halves)) / HALF;
}
/** The list of siblings that holds an element. */
function listOf(elements: LayoutElement[], el: LayoutElement): LayoutElement[] | null {
  if (elements.includes(el)) return elements;
  for (const holder of elements) { const found = listOf(holder.children ?? [], el); if (found !== null) return found; }
  return null;
}
const lapsDown = (a: number[], b: number[]): boolean => a[Y]! < b[Y]! + b[H]! - HAIR && b[Y]! < a[Y]! + a[H]! - HAIR;

/**
 * The header of a pill as composed: its plate (none on a view whose header stands on the ground: the Loadout),
 * its title, the rule under it (the rule's boxes as composed; none where the header has no plate), the list
 * that holds them, where the room starts, the margin at each end of it, the header's two ends and its foot.
 */
interface Header { list: LayoutElement[]; plate: LayoutElement | null; title: LayoutElement; rule: LayoutElement | null; ruled: { box: number[]; parts: (number[] | undefined)[] } | null; from: number; margin: number; ends: [number, number]; foot: number }
const middle = (box: number[]): number => box[X]! + box[W]! / HALF;
const footOf = (box: number[]): number => box[Y]! + box[H]!;
const meets = (a: number[], b: number[]): boolean => a[X]! < b[X]! + b[W]! - HAIR && b[X]! < a[X]! + a[W]! - HAIR && lapsDown(a, b);
const holds = (outer: number[], inner: number[]): boolean => inner[X]! >= outer[X]! - HAIR && inner[Y]! >= outer[Y]! - HAIR && inner[X]! + inner[W]! <= outer[X]! + outer[W]! + HAIR && footOf(inner) <= footOf(outer) + HAIR;
/** A prompt's dim: what is laid after it stands over the view and gives nothing. */
const isDim = (el: LayoutElement): boolean => el.dim !== undefined && el.dim !== false;
/** A list that travels up and down: it can be shorter and lose nothing (src/ui/save-banner.ts, `givesRoom`). */
const givesRoom = (el: LayoutElement): boolean => el.clip === 'y';

/** What of a view begins at a line or under it: no wallet, nothing of a prompt over the view; its pieces, or the ground among them (the pieces marked `bleed`). */
function under(list: LayoutElement[], line: number, ground = false): LayoutElement[] {
  const dim = list.findIndex(isDim);
  return (dim < 0 ? list : list.slice(0, dim)).filter((el) => el.box !== undefined && (el.bleed === true) === ground && !isWallet(el) && el.box[Y]! >= line - HAIR);
}
/** The space a view keeps between its header's foot and what stands under it. */
function gapUnder(list: LayoutElement[], line: number): number {
  const tops = under(list, line).filter((el) => el.hidden !== true).map((el) => el.box![Y]!);
  return tops.length === 0 ? 0 : Math.min(...tops) - line;
}

/**
 * The header of the upright phone, where Back, the title and the wallet share one line, laid again for a pill
 * of another width, by the rule every carried file of that header stands on (PICK: read from the carried files
 * of Upgrades, the Store and the Stable at the three Text sizes, where the pills of 0, 461, 1,997 and 6,533
 * give it; the record names the line, not its sum: RULES.md l.18 and l.31, "the library's header"):
 *   the room is what lies between Back and the pill, less a margin at each end (the file's own: what its rule
 *   leaves of that room, halved);
 *   the title stands on the plate's middle while it lies in the room, else on the room's middle;
 *   the rule under the title is as wide as the room and stands where the title's middle is.
 * A header with no plate (the Loadout's, on the ground: Back, the title and the pill, no rule) stands on the
 * same sum, read from its carried files at the three Text sizes: the title on the room's middle. PICK (no file
 * gives its margin, for it holds no rule): the space the view keeps under its header.
 * A TITLE WIDER THAN THE ROOM does not hold the line with the pill (the keeper's row O3360; the lead's kp90 of
 * Dec 12, 2026: ruling 62, research/round7/compose/look/upgrades/RULES.md l.103, "where a head and what stands
 * beside it do not hold one line, what stands beside it takes a line of its own", drawn for the upright phone
 * alone): the pill takes a line of its own under the header (`giveLine`), and the title stands on the header's
 * middle with the rule as wide as the room the pill left. Where the view gives no line the header stands as it
 * did before the ruling was drawn: the title on the room's middle, met.
 * `headerOf` reads the header as composed, before the gold is laid; `layHeader` lays it for the pill as it is after.
 */
function headerOf(elements: LayoutElement[], pill: LayoutElement): Header | null {
  const list = listOf(elements, pill);
  if (list === null || pill.box === undefined) return null;
  const inSight = list.filter((el) => el.box !== undefined && el.hidden !== true && el !== pill);
  const [start, end] = [pill.box[X]!, pill.box[X]! + pill.box[W]!];
  const plate = inSight.find((el) => el.part === PLATE && el.box![X]! <= start + HAIR && el.box![X]! + el.box![W]! >= end - HAIR) ?? null;
  // A plate that does not hold the pill is another header (the World Map's, the pill beside its plate): not laid here.
  if (plate === null && inSight.some((el) => el.part === PLATE)) return null;
  const title = inSight.find((el) => worded(el) && !isWallet(el) && el.role === undefined && lapsDown(el.box!, pill.box!) && el.box![X]! + el.box![W]! <= end + HAIR && (plate === null ? el.name === TITLE : el.box![X]! >= plate.box![X]! - HAIR));
  if (title === undefined) return null;
  const rule = plate === null ? null : inSight.find((el) => !worded(el) && el.role === undefined && el.part === undefined && (el.children ?? []).length > 0 && lapsDown(el.box!, title.box!) && Math.abs(middle(el.box!) - middle(title.box!)) <= 1 / HALF + HAIR) ?? null;
  const back = inSight.filter((el) => el.role !== undefined && lapsDown(el.box!, title.box!) && el.box![X]! + el.box![W]! <= title.box![X]! + HAIR).sort((a, b) => b.box![X]! + b.box![W]! - a.box![X]! - a.box![W]!)[0];
  if (back === undefined || (plate !== null && rule === null)) return null;
  const till = back.box![X]! + back.box![W]!;
  const foot = plate === null ? Math.max(footOf(back.box!), footOf(title.box!), footOf(pill.box)) : footOf(plate.box!);
  const margin = rule === null ? gapUnder(list, foot) : (start - till - rule.box![W]!) / HALF;
  if (margin < -HAIR) return null;
  const ends: [number, number] = plate === null ? [back.box![X]!, end] : [plate.box![X]!, plate.box![X]! + plate.box![W]!];
  return { list, plate, title, rule, ruled: rule === null ? null : { box: [...rule.box!], parts: (rule.children ?? []).map((part) => (part.box === undefined ? undefined : [...part.box])) }, from: till + margin, margin, ends, foot };
}
/** The title and its rule for a room that ends at `to`. */
function layTitle({ plate, title, rule, ruled, from }: Header, to: number): void {
  const wide = title.box![W]!;
  const onPlate = plate === null ? null : middle(plate.box!);
  const at = onPlate !== null && onPlate - wide / HALF >= from - HAIR && onPlate + wide / HALF <= to + HAIR ? onPlate : (from + to) / HALF;
  title.box = title.box!.map((n, i) => (i === X ? onHalves(at - wide / HALF) : n));
  if (rule === null || ruled === null) return;
  // The rule: as wide as the room, where the title's middle is; its two lines give or take the change, its mark stays in its middle.
  const room = Math.max(0, to - from);
  const less = (ruled.box[W]! - room) / HALF;
  const centre = ruled.box[W]! / HALF;
  rule.children = (rule.children ?? []).map((part, i) => {
    const was = ruled.parts[i];
    if (was === undefined) return part;
    const [left, right] = [was[X]!, was[X]! + was[W]!];
    const box = [...was];
    if (right <= centre) box[W] = Math.max(0, was[W]! - less);
    else if (left >= centre) { box[X] = left - less; box[W] = Math.max(0, was[W]! - less); }
    else box[X] = left - less;
    return { ...part, box };
  });
  rule.box = ruled.box.map((n, i) => (i === X ? onHalves(at - room / HALF) : i === W ? room : n));
}
/**
 * A line of a pill's height under a header's foot, given by the view under it: by the sum of the save's banner
 * under a header (src/ui/save-banner.ts, `underHeader`, way 2; that file is the scaffold builder's and lays a
 * banner, so the sum stands here again for a pill): what begins under the header moves down by the pill's
 * height and the space the view keeps under its header; a list that travels, and a frame that holds one, is
 * shorter by as much (the frame keeps every piece laid in it); what begins at the foot of the first list or
 * lower (the dock) stays. Nothing of a prompt over the view moves. Returns where the pill's line begins, or
 * null with nothing moved: no list stands under the header, one has not the height to give, or a piece would
 * end lower than the view did or meet one it did not meet.
 * THE GROUND GOES WITH THE VIEW (a piece marked `bleed` that begins under the header: the stall's backdrop of the
 * Stable, the turned preview's of the Loadout, the Outfitter and the Store; SEEN Dec 12, 2026 on the stills of
 * the Stable at Text 125 and 150, where the stall moved down and its backdrop stayed, a band behind the pill
 * and over it): it moves by the same sum, as the banner's sum moves it, and ends no lower than the piece it
 * stood in. PICK: a ground refuses nothing (it is ground: the pieces of the view say whether the line can be
 * given, as before, so no pill that took its line loses it). Undo: `under(list, line, true)` below.
 * TWO PICKS NOT AS THE BANNER'S SUM (O3360):
 *   the banner's list keeps its TALLEST row whole and the banner stays away where it cannot; the pill has no
 *   other place than on the title, so its list keeps its SMALLEST row whole: on the upright phone at the
 *   largest Text the forge's list (217 of the layout's units as composed) is shorter than its tallest row (a
 *   single purchase of long words) by a few units after it gave the line, and that row is read by the list's
 *   travel, as every row of a list longer than its window is. Undo: `Math.max` in `needs`.
 *   the banner's dock begins at the foot of the LOWEST list, so of two lists one over the other (the Codex:
 *   the entries over the detail) each gives the step and the view loses it twice; here the dock begins at the
 *   foot of the FIRST list: the list nearest the header gives the line once and what stands under it stays.
 *   Undo: `Math.max` in `dockFrom`.
 */
function giveLine(list: LayoutElement[], line: number, tall: number): number | null {
  const all = under(list, line);
  const body = all.filter((el) => el.hidden !== true);
  const lists = body.filter(givesRoom);
  if (lists.length === 0) return null;
  const gap = gapUnder(list, line);
  const step = tall + gap;
  const dockFrom = Math.min(...lists.map((el) => footOf(el.box!)));
  const docked = (el: LayoutElement): boolean => el.box![Y]! >= dockFrom - HAIR;
  const shorter = (el: LayoutElement): boolean => givesRoom(el) || lists.some((held) => holds(el.box!, held.box!));
  const lowest = Math.max(...body.filter((el) => !docked(el)).map((el) => footOf(el.box!)));
  const moved = new Map<LayoutElement, number[]>();
  for (const el of all) {
    const [x, y, w, h] = el.box as [number, number, number, number];
    if (docked(el)) { moved.set(el, [...el.box!]); continue; }
    if (!shorter(el)) { moved.set(el, [x, y + step, w, h]); continue; }
    const kids = (el.children ?? []).flatMap((kid) => (kid.box === undefined || kid.hidden === true ? [] : [kid.box]));
    const needs = kids.length === 0 ? 0 : givesRoom(el) ? Math.min(...kids.map((box) => box[H]!)) : Math.max(...kids.map(footOf));
    if (h - step < needs - HAIR || h - step <= 0) { if (el.hidden === true) { moved.set(el, [...el.box!]); continue; } return null; }
    moved.set(el, [x, y + step, w, h - step]);
  }
  for (const [i, el] of body.entries()) {
    const now = moved.get(el)!;
    if (!docked(el) && footOf(now) > lowest + HAIR) return null;
    for (const other of body.slice(0, i)) if (!meets(el.box!, other.box!) && meets(now, moved.get(other)!)) return null;
  }
  // The ground: by the same sum; where it stood in a piece of the view it ends no lower than that piece now does.
  for (const el of under(list, line, true)) {
    const [x, y, w, h] = el.box as [number, number, number, number];
    if (docked(el)) continue;
    const holder = body.find((piece) => holds(piece.box!, el.box!));
    const most = holder === undefined ? Infinity : footOf(moved.get(holder)!) - (y + step);
    const high = Math.min(shorter(el) ? h - step : h, most);
    if (high <= 0) continue;
    moved.set(el, [x, y + step, w, high]);
  }
  for (const [el, box] of moved) el.box = box;
  return line + gap;
}
/**
 * The header for the pill as it now is. `lined` holds, by its title, the line a header's pill has taken: a
 * wallet's twin above a prompt's dim stands where the wallet does, and the view gives its line once.
 */
function layHeader(header: Header, pill: LayoutElement, lined: Map<LayoutElement, number>, line: boolean): void {
  const { list, title, from, margin, ends, foot } = header;
  const taken = lined.get(title);
  if (taken !== undefined) { pill.box![Y] = taken; return; }
  const to = pill.box![X]! - margin;
  if (line && title.box![W]! > to - from + HAIR) {
    const line = giveLine(list, foot, pill.box![H]!);
    if (line !== null) {
      pill.box![Y] = line;
      lined.set(title, line);
      const [left, right] = ends;
      // The room the pill left: as far from the header's other end as it begins from Back's.
      layTitle(header, left + right - from);
      return;
    }
  }
  layTitle(header, to);
}

/**
 * Called before a binder lays the account's gold: reads each wallet's padding and place as composed, and
 * returns the hand that, called after, gives each pill the width of its gold about its right edge, and on the
 * upright phone lays the header's title and rule for it, or the pill on a line of its own under the header
 * where the title does not hold the line with it (`layHeader`). Returns the pills that changed. Before
 * the table of widths has come nothing is measured and the pills stand as composed: the app lays the screen
 * again when it has (src/ui/own-words.ts, `widthsOwed`).
 * `line`: whether the pill may take a line of its own. `walleted` gives it, but under a trouble of the save
 * (./banner-room.ts `underTrouble`): the banner of rule BN is laid under the header after the binder and the
 * list under the header gives IT the room (src/ui/save-banner.ts, way 2); a list that gave the pill its line
 * has in 110 of 253 measured no room left for the banner, which is then not laid. PICK: the banner outranks
 * the pill's line; while a trouble stands the header is as it was before ruling 62 was drawn (the title on
 * the room's middle, met by a pill wider than the room leaves it). A caller that names none takes none: the
 * Codex's head (src/ui/codex-head.ts, the third helper's) lays its tabs about the pill by its own hand and
 * is left as it was, the line its owner's to ask for.
 */
export function walletRoom(elements: LayoutElement[], file: Room, line = false): () => LayoutElement[] {
  const pads = pillPads(elements, file, hold);
  const composed = new Map([...pads.keys()].map((el) => [el, { box: [...el.box!], header: file.shape === ONE_LINE ? headerOf(elements, el) : null }]));
  const lined = new Map<LayoutElement, number>();
  return () => fitPills(elements, file, hold, pads).map(({ el }) => {
    const { box, header } = composed.get(el)!;
    el.box![X] = box[X]! + box[W]! - el.box![W]!;
    if (header !== null) layHeader(header, el, lined, line);
    return el;
  });
}

/** LR500 (3): on Main, including the view behind Resume and Abandon, the wordmark gives
 * way before the wallet. Keep its left edge and centre height; only its box scales. */
function fitLettering(elements: LayoutElement[], wallet: number[]): void {
  const word = elements.find((el) => el.text_key === 'menu.title.logo' && el.hidden !== true);
  if (word?.box === undefined || !lapsDown(word.box, wallet)) return;
  const [x, y, width, height] = word.box as [number, number, number, number];
  const room = wallet[X]! - rules.label_inset_pt - x;
  if (room <= 0 || room >= width) return;
  const tall = height * room / width;
  word.box = [x, y + (height - tall) / HALF, room, tall];
}

/** A binder with the wallet's room about it: what the binder lays, then each wallet's pill as wide as its gold (`walletRoom`); under a trouble of the save the pill takes no line of its own. */
export const walleted = (bind: Binder): Binder => (elements, ctx) => {
  const fit = walletRoom(elements, ctx.file, !underTrouble(ctx.sibling));
  const main = ctx.screen === 'main_menu' || ctx.screen === 'resume_panel' || ctx.screen === 'abandon_confirm';
  const pill = main && ctx.file.shape === 'sideways_phone' ? elements.find((el) => el.name === 'wallet') : undefined;
  const left = pill?.box?.[X];
  bind(elements, ctx);
  const changed = fit();
  if (left !== undefined && pill?.box !== undefined && changed.includes(pill) && pill.box[X]! < left) {
    fitLettering(elements, pill.box);
  }
};
