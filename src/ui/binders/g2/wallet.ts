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
import type { Binder } from '../../bind';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { fitPills, pillPads } from '../../own-words';
import type { Hold } from '../../own-words';
import type { Family } from '../../window-rule';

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

/** The header of a pill as composed: its plate, its title and the rule under it (the rule's boxes as composed), where the room starts, and the margin at each end of it. */
interface Header { plate: LayoutElement; title: LayoutElement; rule: LayoutElement; ruled: { box: number[]; parts: (number[] | undefined)[] }; from: number; margin: number }
const middle = (box: number[]): number => box[X]! + box[W]! / HALF;

/**
 * The header of the upright phone, where Back, the title and the wallet share the plate's line, laid again for
 * a pill of another width, by the rule every carried file of that header stands on (PICK: read from the carried
 * files of Upgrades, the Store and the Stable at the three Text sizes, where the pills of 0, 461, 1,997 and
 * 6,533 give it; the record names the line, not its sum: RULES.md l.18 and l.31, "the library's header"):
 *   the room is what lies between Back and the pill, less a margin at each end (the file's own: what its rule
 *   leaves of that room, halved);
 *   the title stands on the plate's middle while it lies in the room, else on the room's middle;
 *   the rule under the title is as wide as the room and stands where the title's middle is.
 * A title wider than the room stands on the room's middle and is met: the record's answer for it, the wallet
 * on a line of its own (RULES.md, ruling 62, a PROPOSAL not drawn), is not built here.
 * `headerOf` reads the header as composed, before the gold is laid; `layHeader` lays it for the pill as it is after.
 */
function headerOf(elements: LayoutElement[], pill: LayoutElement): Header | null {
  const list = listOf(elements, pill);
  if (list === null || pill.box === undefined) return null;
  const inSight = list.filter((el) => el.box !== undefined && el.hidden !== true && el !== pill);
  const [start, end] = [pill.box[X]!, pill.box[X]! + pill.box[W]!];
  const plate = inSight.find((el) => el.part === PLATE && el.box![X]! <= start + HAIR && el.box![X]! + el.box![W]! >= end - HAIR);
  if (plate === undefined) return null;
  const title = inSight.find((el) => worded(el) && !isWallet(el) && el.role === undefined && lapsDown(el.box!, pill.box!) && el.box![X]! >= plate.box![X]! - HAIR && el.box![X]! + el.box![W]! <= end + HAIR);
  if (title === undefined) return null;
  const rule = inSight.find((el) => !worded(el) && el.role === undefined && el.part === undefined && (el.children ?? []).length > 0 && lapsDown(el.box!, title.box!) && Math.abs(middle(el.box!) - middle(title.box!)) <= 1 / HALF + HAIR);
  const back = inSight.filter((el) => el.role !== undefined && lapsDown(el.box!, title.box!) && el.box![X]! + el.box![W]! <= title.box![X]! + HAIR).map((el) => el.box![X]! + el.box![W]!).sort((a, b) => b - a)[0];
  if (rule === undefined || back === undefined) return null;
  const margin = (start - back - rule.box![W]!) / HALF;
  if (margin < -HAIR) return null;
  return { plate, title, rule, ruled: { box: [...rule.box!], parts: (rule.children ?? []).map((part) => (part.box === undefined ? undefined : [...part.box])) }, from: back + margin, margin };
}
function layHeader({ plate, title, rule, ruled, from, margin }: Header, pill: LayoutElement): void {
  const to = pill.box![X]! - margin;
  const wide = title.box![W]!;
  const onPlate = middle(plate.box!);
  const at = onPlate - wide / HALF >= from - HAIR && onPlate + wide / HALF <= to + HAIR ? onPlate : (from + to) / HALF;
  title.box = title.box!.map((n, i) => (i === X ? onHalves(at - wide / HALF) : n));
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
 * Called before a binder lays the account's gold: reads each wallet's padding and place as composed, and
 * returns the hand that, called after, gives each pill the width of its gold about its right edge, and on the
 * upright phone lays the header's title and rule for it (`layHeader`). Returns the pills that changed. Before
 * the table of widths has come nothing is measured and the pills stand as composed: the app lays the screen
 * again when it has (src/ui/own-words.ts, `widthsOwed`).
 */
export function walletRoom(elements: LayoutElement[], file: Room): () => LayoutElement[] {
  const pads = pillPads(elements, file, hold);
  const composed = new Map([...pads.keys()].map((el) => [el, { box: [...el.box!], header: file.shape === ONE_LINE ? headerOf(elements, el) : null }]));
  return () => fitPills(elements, file, hold, pads).map(({ el }) => {
    const { box, header } = composed.get(el)!;
    el.box![X] = box[X]! + box[W]! - el.box![W]!;
    if (header !== null) layHeader(header, el);
    return el;
  });
}

/** A binder with the wallet's room about it: what the binder lays, then each wallet's pill as wide as its gold (`walletRoom`). */
export const walleted = (bind: Binder): Binder => (elements, ctx) => {
  const fit = walletRoom(elements, ctx.file);
  bind(elements, ctx);
  fit();
};
