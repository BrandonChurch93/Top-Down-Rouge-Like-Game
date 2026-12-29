// The binder of Victory and Defeat: every line of the results (work/PHASE-1-MAP.md 1.9). See src/ui/bind.ts for a binder's shape.
import type { State } from '../../sim/contract/index';
import { stepHz } from '../../sim/contract/ticks';
import { dataTableIds, lordGateShare, nameInSentence, views } from '../../data/index';
import rules from '../../data/ui/rules.json';
import styles from '../../data/ui/styles.json';
import { firstDefeatWindow, receiptOf } from '../../sim/field/index';
import { NO_VALUE, byKey, clockText, count, each, kids, named, setText, share } from '../bind';
import type { Binder } from '../bind';
import { FADE_OF } from '../compose';
import type { RunUi } from '../flow';
import { ITEM_IDS, composedPicture, showItem, shownItem } from '../item-art';
import type { RunUiFacts } from '../run-moments';
import type { LayoutElement, LayoutFile } from '../layouts';
import { LINE_HEIGHT, growOwnWords, needOf, over, panesOf, widestPiece, wordWidth } from '../own-words';
import { layPlainRule, layPointedRules } from '../pointed-rule';
import { sizeAt } from '../text-size';
import { hasWords as hasKey, nameOf, words } from '../words';
import { phasesOf } from './boss_bar';
import { fightOf } from './boss_warning';
import { LAST_ROW_SHOWS } from './chest';
import { BANNER_FORM, roomOfMoment, roomedMoment } from './g2/banner-room';
import { layLines, topIn } from './g2/row-lines';
import { settledOf } from './g2/settled';
import type { Settled } from './g2/settled';
import { ITEMS, deedTarget, itemOf, kindOf } from './store';
import { LANDS } from './world_map';

export const screens = ['victory', 'defeat'] as const;

/** Victory's main button, by its two words (GAME-PLAN-exact-rules.md l.89, F6): on levels 1 to 9, and on a lord's level. */
export const NEXT = 'run.victory.next';
export const CONTINUE = 'run.victory.continue';
/** The two lines of a first reveal on the results (game-plan/GAME-PLAN-text.md l.313, l.314). */
const REVEALED = 'run.result.weapon_revealed';
const REVEALED_PRICE = 'run.result.weapon_price';

/**
 * The amount of each gold line of the results, by the line's text key: every line apart, as the settlement's
 * receipt holds it (src/sim/field/index.ts, receiptOf: exact-rules G3, F5). Null before the run has ended.
 * "Base pay" is the receipt's defeat_floor; "Gold lost" is what the route did not keep.
 * The gold of the chests left unopened is inside the receipt's `collected` (the field credits it at the Clear,
 * src/sim/field/index.ts l.119 to l.123 and l.625) and has a line of its own, so "Collected" is the rest: the
 * lines add to the total (LEAD-RULINGS.md LR373: 825 and 60 beside the 1,310; the lead's mail of Dec 2, 2026,
 * 11:47 PM MT).
 * PICK (game-plan/GAME-PLAN-exact-rules.md l.97, G3, "take whole gold only once per settlement line; round a
 * partial share down", says nothing of two lines cut from one whole): the chests' line is rounded down and
 * "Collected" takes what is left of the receipt's whole figure, so no gold is shown twice and none is lost.
 */
export function goldLines(state: State): Record<string, number> | null {
  const r = receiptOf(state);
  if (r === null) return null;
  const chests = Math.floor(r.chestGoldAtEnd);
  return {
    'run.result.collected': r.collected - chests,
    'run.result.ground_chests': chests,
    'run.result.survival_bonus': r.quarterGold,
    'run.result.clear_bonus': r.clearBonus,
    'run.result.first_clear_bonus': r.firstClearBonus,
    'run.result.gold_kept': r.kept,
    'run.result.gold_lost': r.notKept,
    'run.result.base_pay': r.defeatFloor,
  };
}

/** A box's left side, its top, its width and its height, by their places in `box`: not numbers of the game. */
const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** The composed boxes stand on halves of a unit of the layout (src/ui/own-words.ts, HALF). */
const HALF = 2;
/** Less than this of a unit is the arithmetic's own (src/ui/own-words.ts, HAIR). */
const HAIR = 1e-3;
const isAmount = (el: LayoutElement | undefined): el is LayoutElement => el !== undefined && / amount$/.test(el.name);

/**
 * Room for the amounts of one list of gold lines (LEAD-RULINGS.md LR363: rows and text never shrink;
 * game-plan/GAME-PLAN-text.md l.34, "never smaller type"; the lead's order of Dec 5, 2026, 3:10 PM MT). A carried
 * file gives a line's amount a box as wide as its sample's words (60: 20 units on the phones), and the painter
 * draws a word wider than its box smaller (src/ui/paint.ts, `fit`): an amount with more digits than its sample
 * stood smaller than its neighbours.
 * PICK (the lead's lean in the same order, "an amount is laid from its right edge in a box as wide as the row
 * allows"; no line of the plan lays the amount's box): each amount's box runs from the end of its line's words'
 * box to its own right edge, which stands where the file has it. Where the amount's own words, with the least
 * room the file leaves between a line's words and its amount, would meet the words' box, that box gives way to
 * the left by what is asked (down to a half unit), and is given back among those that gave way: where its words
 * then ask another line, the binder grows the row by the rule of own words (src/ui/own-words.ts, `growOwnWords`;
 * GAME-PLAN-text.md l.34, "a row or card grows in height"), the lines under it moving down in their list, which
 * scrolls. So the amount's box is wider than its words by that room at the least, whatever the amount. Before
 * the table of widths has come nothing is measured and the list stands as composed: the app lays the screen
 * again when it has (src/ui/own-words.ts, `widthsOwed`).
 */
export function roomForAmounts(list: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>): LayoutElement[] {
  const gave: LayoutElement[] = [];
  const lines = list.flatMap((label, i) => {
    const amount = list[i + 1];
    return isAmount(amount) && label.box !== undefined && amount.box !== undefined ? [{ label, amount }] : [];
  });
  if (lines.length === 0) return gave;
  const room = Math.max(0, Math.min(...lines.map(({ label, amount }) => amount.box![X]! - (label.box![X]! + label.box![W]!))));
  for (const { label, amount } of lines) {
    const need = wordWidth(amount, file);
    if (need === null) continue;
    const [words, sum] = [label.box!, amount.box!];
    const right = sum[X]! + sum[W]!;
    const end = Math.max(words[X]!, Math.min(words[X]! + words[W]!, Math.floor((right - need - room) * HALF) / HALF));
    if (end < words[X]! + words[W]!) gave.push(label);
    label.box = [...words];
    label.box[W] = end - words[X]!;
    amount.box = [...sum];
    amount.box[X] = end;
    amount.box[W] = right - end;
  }
  return gave;
}

const isDamage = (el: LayoutElement): boolean => /^damage (?!art |row |name |rule |per second )/.test(el.name) && el.text !== undefined;
const onOneLine = (a: number[], b: number[]): boolean => a[Y]! < b[Y]! + b[H]! - HAIR && b[Y]! < a[Y]! + a[H]! - HAIR;
/**
 * Room for a weapon's damage in the rows of Damage by weapon (LR363; GAME-PLAN-text.md l.34, "never smaller
 * type"; the lead's rulings of Dec 5, 2026, 4:48 PM and 5:15 PM MT: "by the gold lines' way"). A carried file
 * gives the damage a box as wide as its sample's words (one dash in the moment of a defeat inside a
 * boss's ring) and the painter draws a longer figure smaller (src/ui/paint.ts, `fit`).
 * PICK (no line of the plan lays the box): what the damage's words ask over their box, to a half unit,
 *   where the damage stands after the weapon's name on its line, aligned right: is given at the box's left, its
 *   right edge standing where the file has it, as a gold line's amount is laid (`roomForAmounts`); where the box
 *   then comes nearer the name's box than the file has them, the name's box gives way by the rest and is given
 *   back among those that gave way (its words then stand on their own lines, `growOwnWords` in a list that
 *   scrolls);
 *   where the damage stands under the name, aligned left, the damage a second at the row's right (the upright
 *   phone, and the larger Text sizes of the iPad and the sideways phone): is given at the box's right, to the
 *   start of the damage a second at the most.
 * A damage its box holds stays as the file has it.
 */
export function roomForDamage(rows: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>): LayoutElement[] {
  const gave: LayoutElement[] = [];
  for (const row of rows) {
    const list = kids(row);
    const [label, amount] = [list.find((k) => /^damage name /.test(k.name)), list.find(isDamage)];
    const need = amount === undefined ? null : wordWidth(amount, file);
    if (need === null || amount?.box === undefined || label?.box === undefined) continue;
    const more = Math.ceil((need - amount.box[W]!) * HALF - HAIR) / HALF;
    if (more <= 0) continue;
    const [words, sum] = [label.box, amount.box];
    const ends = words[X]! + words[W]!;
    if (amount.align === 'right' && onOneLine(words, sum) && ends <= sum[X]! + HAIR) {
      const end = Math.max(words[X]!, Math.min(ends, sum[X]! - more - (sum[X]! - ends)));
      const left = Math.max(end, sum[X]! - more);
      amount.box = sum.map((n, i) => (i === X ? left : i === W ? n + (sum[X]! - left) : n));
      if (end < ends - HAIR) { label.box = words.map((n, i) => (i === W ? end - words[X]! : n)); gave.push(label); }
      continue;
    }
    const next = list.find((k) => /^damage per second /.test(k.name) && k.box !== undefined && onOneLine(k.box, sum) && k.box[X]! >= sum[X]!);
    const most = (next?.box?.[X] ?? row.box?.[W] ?? Infinity) - (sum[X]! + sum[W]!);
    amount.box = sum.map((n, i) => (i === W ? n + Math.max(0, Math.min(more, most)) : n));
  }
  return gave;
}
/**
 * Room for the value of a stat's plate (TIME, KILLS, LEVEL; the same ruling and lines as `roomForDamage`): a
 * carried file gives the value a box as wide as its sample's words (one dash in the
 * moment of a defeat inside a boss's ring, where a ride's figures stood at about a quarter of their size).
 * PICK (the carried files: a label and its value on one line stand as a pair about one middle in their plate,
 * the three plates alike; on the upright phone the value stands under its label, the two in one box beside the
 * plate's rule; no line of the plan lays the boxes): what the value's words ask over its box, to a whole unit,
 *   on one line: is given to the value's box, half at each side of the pair, so the pair keeps its middle: the
 *   label moves left by that half. The pair comes no nearer to the plate's rule, nor to the plate's right edge,
 *   than the room the file leaves between the rule and the label, or half the room it leaves between the label
 *   and the value, the smaller (the files that hold a ride's figures leave as little at the rule): what one side
 *   cannot take the other takes;
 *   under its label: is given to both boxes at their right, to the plate's right edge less the room the file
 *   leaves between the rule and the words.
 * Where the plate has not the room, the box takes all there is and the painter draws the figure smaller by the
 * rest: the composer's to cure (tests/ui/binders/results-figures.test.ts, OWED). A value its box holds stays as
 * the file has it.
 */
/** The value of a stat's plate, by the composed files' own name of it. */
const STAT_VALUE = /^stat .* value$/;
function roomForStat(plate: LayoutElement, value: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>): void {
  const list = kids(plate);
  const stem = value.name.replace(/ value$/, '');
  const [label, rule] = [list.find((k) => k.name === `${stem} label`), list.find((k) => k.name === `${stem} rule`)];
  const need = wordWidth(value, file);
  if (need === null || value.box === undefined || label?.box === undefined || plate.box === undefined) return;
  const more = Math.ceil(need - value.box[W]! - HAIR);
  if (more <= 0) return;
  const from = rule?.box === undefined ? 0 : rule.box[X]! + rule.box[W]!;
  const right = plate.box[W]! - (value.box[X]! + value.box[W]!);
  if (onOneLine(label.box, value.box)) {
    if (label.box[X]! + label.box[W]! > value.box[X]! + HAIR) return;
    const least = Math.max(0, Math.min(label.box[X]! - from, (value.box[X]! - (label.box[X]! + label.box[W]!)) / HALF));
    const [roomLeft, roomRight] = [Math.max(0, label.box[X]! - from - least), Math.max(0, right - least)];
    const toRight = Math.min(roomRight, Math.max(more / HALF, more - roomLeft));
    const toLeft = Math.min(roomLeft, more - toRight);
    value.box = value.box.map((n, i) => (i === X ? n - toLeft : i === W ? n + toLeft + toRight : n));
    label.box = label.box.map((n, i) => (i === X ? n - toLeft : n));
    return;
  }
  const least = Math.max(0, Math.min(value.box[X]!, label.box[X]!) - from);
  const wide = value.box[W]! + Math.min(more, Math.max(0, right - least));
  const same = label.box[X] === value.box[X] && label.box[W] === value.box[W];
  value.box = value.box.map((n, i) => (i === W ? wide : n));
  if (same) label.box = label.box.map((n, i) => (i === W ? wide : n));
}

/** The moment whose rows of Damage by weapon are the form of every other (src/ui/flow.ts: a defeat outside a ring). */
export const ROWS_FORM = 'defeat_standard';
/** The window of a list of rows that scrolls, by the composed files' own name of it (defeat_boss_ring_ipad_t150). */
export const ROWS_WINDOW = 'damage rows list';
/** The line of a weapon's damage a second (game-plan/GAME-PLAN-text.md, by its key). */
const RATE = 'run.result.damage_dps';
const isRow = (el: LayoutElement): boolean => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0;
/** The head of the kit's rows of the elements' marks (public/assets/ui/kit/register.json; row O1487). */
const ELEMENT_MARK = 'icon.element.';
/** A row's picture, or the element's mark a mutation line's row shows in its place (`layMark`). */
const isArt = (el: LayoutElement): boolean => /^damage art /.test(el.name) && (el.picture !== undefined || el.icon?.startsWith(ELEMENT_MARK) === true);
const isRate = (el: LayoutElement): boolean => el.text_key === RATE;
const isName = (el: LayoutElement): boolean => /^damage name /.test(el.name);
const isRule = (el: LayoutElement): boolean => /^damage rule /.test(el.name);
const upHalf = (n: number): number => Math.ceil(n * HALF - HAIR) / HALF;
const toHalf = (n: number): number => Math.round(n * HALF) / HALF;
/** The height of one line of an element's words at the file's Text size, as the composed boxes stand (src/ui/own-words.ts, `needOf`). */
const lineOf = (el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>): number => upHalf(sizeAt(el, file) * (el.line_height ?? LINE_HEIGHT));
const holdsIt = (list: LayoutElement[], el: LayoutElement): boolean => list.some((k) => k === el || holdsIt(kids(k), el));

/** What the form's row gives a row of the ring: its picture, its damage a second, and the room it keeps about them. */
interface RowForm {
  art: LayoutElement;
  rate: LayoutElement;
  /** From the damage a second to the row's right end. */
  pad: number;
  /** Between the damage and the damage a second, and between the name's box and the damage; null where the form lays the two under the name. */
  beside: { between: number; before: number } | null;
}
/** A row laid about its own words: one of the ring that took the form's parts, or one that holds its own, with its boxes as the file has them. */
interface RingRow { row: LayoutElement; art: LayoutElement; rate: LayoutElement; name: LayoutElement; damage: LayoutElement; was: Map<LayoutElement, number[]>; lines: number | undefined; align: LayoutElement['align'] }
interface Ring { form: RowForm; rows: RingRow[] }

/** The form's pattern: the lowest row of the form's file that holds a picture and a damage a second (one whose name stands on one line). */
function rowForm(like: Pick<LayoutFile, 'elements'> | null): RowForm | null {
  if (like === null) return null;
  const forms = [...each(like.elements)].filter(isRow).flatMap((row) => {
    const list = kids(row);
    const [art, rate, name, damage] = [list.find(isArt), list.find(isRate), list.find(isName), list.find(isDamage)];
    return row.box !== undefined && art?.box !== undefined && rate?.box !== undefined && name?.box !== undefined && damage?.box !== undefined ? [{ row, art, rate, name, damage }] : [];
  });
  const form = forms.sort((a, b) => a.row.box![H]! - b.row.box![H]!)[0];
  if (form === undefined) return null;
  const [rate, name, damage] = [form.rate.box!, form.name.box!, form.damage.box!];
  const beside = onOneLine(name, damage) ? { between: rate[X]! - (damage[X]! + damage[W]!), before: damage[X]! - (name[X]! + name[W]!) } : null;
  return { art: form.art, rate: form.rate, pad: form.row.box![W]! - (rate[X]! + rate[W]!), beside };
}

/**
 * The rows of Damage by weapon of a defeat inside a ring take the parts of a defeat outside one (the lead's
 * ROW 4 of Dec 5, 2026: the ring's rows take the picture and the damage a second; game-plan/SCREENS-run.md
 * l.868, "Damage by weapon ... with per-weapon total damage and DPS, top weapon highlighted"; l.1357, "listing
 * each weapon carried with icon, final rank, total damage, and DPS"). The carried files of the ring hold a row
 * of a rule, a name and a dash, the picture's place kept empty before the rule; the file of the same family and
 * Text size of `ROWS_FORM` holds the form. Each of the first `shown` rows that holds neither takes a copy of
 * the form's picture and of its damage a second, to be filled as the form's own rows are and laid when its
 * words are known (`layRing`). A row that holds either already, and a file whose form has not come, stay as
 * they are: null.
 */
function ringParts(rows: LayoutElement[], shown: number, like: LayoutFile | null, own: RowForm | null): Ring | null {
  const form = own ?? rowForm(like);
  if (form === null) return null;
  const out: RingRow[] = [];
  for (const row of rows.slice(0, shown)) {
    const list = kids(row);
    const [name, damage, rule, held, heldRate] = [list.find(isName), list.find(isDamage), list.find(isRule), list.find(isArt), list.find(isRate)];
    if (row.box === undefined || name?.box === undefined || damage?.box === undefined) continue;
    const was = new Map<LayoutElement, number[]>([[row, [...row.box]], ...list.flatMap((k): [LayoutElement, number[]][] => (k.box === undefined ? [] : [[k, [...k.box]]]))]);
    // A row that holds its own picture and damage a second is laid with them (a Victory's, a defeat's outside a ring).
    if (held?.box !== undefined && heldRate?.box !== undefined) { out.push({ row, art: held, rate: heldRate, name, damage, was, lines: name.lines, align: damage.align }); continue; }
    // A row that holds one of the two stays as the file has it.
    if (held !== undefined || heldRate !== undefined) continue;
    const tail = row.name.replace(/^damage row /, '');
    const art: LayoutElement = { ...structuredClone(form.art), name: `damage art ${tail}` };
    const rate: LayoutElement = { ...structuredClone(form.rate), name: `damage per second ${tail}` };
    list.splice(rule === undefined ? list.indexOf(name) : list.indexOf(rule), 0, art);
    list.push(rate);
    out.push({ row, art, rate, name, damage, was, lines: name.lines, align: damage.align });
  }
  return out.length === 0 ? null : { form, rows: out };
}

/**
 * The rows of the ring laid about their own words (LR363: rows and text never shrink; GAME-PLAN-text.md l.34,
 * "never smaller type", "a row or card grows in height").
 * PICK (no line of the plan lays the ring's row; the ring's rows are narrower than the form's, on the iPad at
 * Text 125 by a quarter):
 *   BESIDE, where the form lays the damage and the damage a second beside the name and every name shown has the
 *   room of its widest word there: the damage a second stands as far from the row's right end as the form has
 *   it, in a box as wide as its own words, the longest of the rows shown (the form's box is laid for the plan's
 *   longest, four digits; the ring's row is the narrower, and what the figure does not ask the name has); the damage before
 *   it, as far as the form keeps the two apart, its right edge alike in every row, in a box of its own words;
 *   the name's box ends as far before the damage as the form has it. A name that then asks another line makes
 *   its row taller by it.
 *   UNDER, where the form lays them under the name, or a name shown has not that room: the name's box is its
 *   line, to the damage a second's right end; under the name's line stand the damage, at the name's left, and the damage
 *   a second, at its right end, on one line as high as the taller of the two; the row grows by that line. So
 *   stands the form of the upright phone's larger Text sizes, to the half unit.
 *   The picture is the form's, of its side and at its place from the row's left, in the middle of the row's
 *   height; the rule and the row's own grounds (its plate, its lit line) grow with the row.
 *   The rows stand under one another as far apart as the file has them. Where their foot then passes the box
 *   of their list and no window that scrolls holds them, the list becomes one, of the list's own box and by
 *   the composed files' own name of it (`ROWS_WINDOW`), and its rows are narrower than it by twice the family's
 *   bar, as the composer lays the same list at the largest Text size (defeat_boss_ring_ipad_t150: a list of 374
 *   with rows of 358, the bar 8). PICK, with the lead for his word (LR494 (2)(h) says "At 100% nothing
 *   scrolls", MEASURED there on the composed samples, whose names are short; his ruling of Dec 5, 2026,
 *   11:56 PM MT lets a chest's cards scroll at 100 percent where the data brings more lines than the page
 *   holds): the same here, and only where the rows shown ask more than their list.
 *   In a window the last row at rest shows a third of its height or more, or nothing: the rows over it grow
 *   alike till the window's foot is a whole row's foot (LR494 (2)(h)).
 */
function layRing(elements: LayoutElement[], ring: Ring, file: Pick<LayoutFile, 'shape' | 'text_scale'>): void {
  const rows = ring.rows.filter((r) => r.row.hidden !== true);
  const first = rows[0];
  if (first === undefined) return;
  const { form } = ring;
  const side = form.art.box![W]!;
  const rateWide = Math.max(0, ...rows.map((r) => (r.rate.hidden === true ? 0 : upHalf(wordWidth(r.rate, file) ?? form.rate.box![W]!))));
  /**
   * The damage a second on the figures' line under the name: at its place, its right end where the others' is;
   * where a figure past the plan's longest would meet the damage, from where the damage ends (the painter draws
   * it smaller in what is left, src/ui/paint.ts, `fit`).
   */
  const rateUnder = (damage: number[], at: number, top: number, high: number): number[] => {
    const from = Math.min(at + rateWide, Math.max(at, damage[X]! + damage[W]!));
    return [from, top, at + rateWide - from, high];
  };
  /** Lays every row in a width less by `less`, each taller by its `extra`; returns the rows' foot. */
  const lay = (less: number, extra: number[]): number => {
    const wideOf = (r: RingRow): number => r.was.get(r.row)![W]! - less;
    const needs = rows.map((r) => upHalf(wordWidth(r.damage, file) ?? r.was.get(r.damage)![W]!));
    const roomBeside = (r: RingRow, i: number): number => (form.beside === null ? 0 : wideOf(r) - form.pad - rateWide - form.beside.between - needs[i]! - form.beside.before - r.was.get(r.name)![X]!);
    const beside = form.beside !== null && rows.every((r, i) => { const piece = widestPiece(r.name, file); return piece !== null && roomBeside(r, i) > 0 && !over(piece, roomBeside(r, i)); });
    let top = first.was.get(first.row)![Y]!;
    rows.forEach((r, i) => {
      const [rowWas, nameWas, damageWas] = [r.was.get(r.row)!, r.was.get(r.name)!, r.was.get(r.damage)!];
      const wide = wideOf(r);
      const more = extra[i] ?? 0;
      const rateX = wide - form.pad - rateWide;
      let high: number;
      // As the file has them, whatever a laying before this one left.
      if (r.lines === undefined) delete r.name.lines; else r.name.lines = r.lines;
      if (r.align === undefined) delete r.damage.align; else r.damage.align = r.align;
      if (beside) {
        const damageX = rateX - form.beside!.between - needs[i]!;
        r.name.box = [nameWas[X]!, nameWas[Y]!, damageX - form.beside!.before - nameWas[X]!, nameWas[H]!];
        const need = needOf(r.name, file);
        const grow = Math.max(0, (need?.height ?? 0) - nameWas[H]!) + more;
        if (need !== null && need.lines > 1) r.name.lines = need.lines;
        high = rowWas[H]! + grow;
        r.name.box[H] = nameWas[H]! + grow;
        r.damage.box = [damageX, damageWas[Y]!, needs[i]!, damageWas[H]! + grow];
        r.rate.box = [rateX, damageWas[Y]!, rateWide, damageWas[H]! + grow];
      } else if (!onOneLine(nameWas, damageWas)) {
        // The file lays the figures under the name already (a row that holds its own parts): the name keeps
        // its box and takes the height of its own lines; the figures keep their line, under the name.
        const rateWas = r.was.get(r.rate) ?? damageWas;
        r.name.box = [...nameWas];
        const need = needOf(r.name, file);
        const grow = Math.max(0, (need?.height ?? 0) - nameWas[H]!);
        if (need !== null && need.lines > (r.name.lines ?? 1)) r.name.lines = need.lines;
        const lift = toHalf(more / HALF);
        r.name.box = [nameWas[X]!, nameWas[Y]! + lift, nameWas[W]!, nameWas[H]! + grow];
        r.damage.box = [damageWas[X]!, damageWas[Y]! + lift + grow, needs[i]!, damageWas[H]!];
        r.rate.box = rateUnder(r.damage.box, rateX, rateWas[Y]! + lift + grow, rateWas[H]!);
        high = rowWas[H]! + grow + more;
      } else {
        r.name.box = [nameWas[X]!, nameWas[Y]!, rateX + rateWide - nameWas[X]!, nameWas[H]!];
        const need = needOf(r.name, file);
        const line = lineOf(r.name, file);
        const nameHigh = Math.max(line, need?.height ?? 0);
        if (need !== null && need.lines > 1) r.name.lines = need.lines;
        // What the file keeps over and under one line of the name in its box stays over the name and under the figures.
        const slack = Math.max(0, Math.floor(((nameWas[H]! - line) / HALF) * HALF) / HALF);
        const figures = Math.max(lineOf(r.damage, file), lineOf(r.rate, file));
        const lift = toHalf(more / HALF);
        r.name.box = [r.name.box[X]!, nameWas[Y]! + lift + slack, r.name.box[W]!, nameHigh];
        const at = r.name.box[Y]! + nameHigh;
        r.damage.box = [nameWas[X]!, at, needs[i]!, figures];
        r.damage.align = 'left';
        r.rate.box = rateUnder(r.damage.box, rateX, at, figures);
        high = at - lift + figures + slack + (rowWas[H]! - nameWas[Y]! - nameWas[H]!) + more;
      }
      const grew = high - rowWas[H]!;
      r.art.box = [form.art.box![X]!, toHalf((high - Math.min(side, high)) / HALF), Math.min(side, high), Math.min(side, high)];
      // The rule and the row's own grounds keep what they kept to the row's sides. One that spans the row's
      // middle (the rule, the plate, the lit line) keeps what it kept to the row's top and foot, and grows by
      // what the row grew; one the file lays over the row's top (the hairline over it) keeps its height and its
      // place from the top, one under the middle its place from the foot.
      const middle = rowWas[H]! / HALF;
      for (const [el, box] of r.was) {
        if (el === r.row || el === r.name || el === r.damage || el === r.art || el === r.rate) continue;
        const [over, under] = [box[Y]! + box[H]! <= middle, box[Y]! >= middle];
        el.box = [box[X]!, under ? box[Y]! + grew : box[Y]!, !isRule(el) && rowWas[W]! - (box[X]! + box[W]!) <= box[X]! + HAIR ? box[W]! - less : box[W]!, over || under ? box[H]! : box[H]! + grew];
      }
      r.row.box = [rowWas[X]!, top, wide, high];
      const next = rows[i + 1];
      if (next !== undefined) top += high + (next.was.get(next.row)![Y]! - (rowWas[Y]! + rowWas[H]!));
    });
    const last = rows[rows.length - 1]!.row.box!;
    return last[Y]! + last[H]!;
  };
  /** The window's last row at rest: what each row over the one its foot cuts grows by. */
  const rest = (room: number): number[] => {
    const cut = rows.findIndex((r) => r.row.box![Y]! + r.row.box![H]! > room + HAIR);
    if (cut <= 0) return [];
    const at = rows[cut]!.row.box!;
    if (room - at[Y]! >= at[H]! * LAST_ROW_SHOWS - HAIR) return [];
    const above = rows[cut - 1]!.row.box!;
    const more = (room - (above[Y]! + above[H]!)) / cut;
    return more <= HAIR ? [] : rows.slice(0, cut).map(() => more);
  };
  let foot = lay(0, []);
  const holder = [...each(elements)].find((el) => kids(el).includes(first.row));
  if (holder?.box === undefined) return;
  let pane = [...panesOf(elements)].reverse().find((p) => holdsIt(kids(p), first.row));
  if (pane === undefined) {
    if (foot <= holder.box[H]! + HAIR) return;
    const bar = (rules.shapes as unknown as Record<string, { scrollbar_w: number }>)[file.shape]!.scrollbar_w;
    foot = lay(bar + bar, []);
    const list = [elements, ...[...each(elements)].map(kids)].find((l) => l.includes(holder))!;
    pane = { name: ROWS_WINDOW, clip: 'y', box: [...holder.box], children: [holder] };
    list.splice(list.indexOf(holder), 1, pane);
    holder.box = [0, 0, holder.box[W]!, holder.box[H]!];
    foot = lay(bar + bar, rest(pane.box![H]!));
  } else if (kids(pane).includes(holder)) {
    foot = lay(0, rest(pane.box![H]! - holder.box[Y]!));
  }
  // In a window the rows' holder is as high as its rows.
  holder.box = [holder.box[X]!, holder.box[Y]!, holder.box[W]!, foot];
}

/** The box of Damage by weapon, by the composed files' own name of it. */
const DAMAGE_BOX = /^damage box /;

/**
 * The box of Damage by weapon behind its rows in ONE list that scrolls (the room under the save's banner: the
 * composer's one list of the two boxes, pipeline/compose/banner_room.py): what the file keeps between the foot
 * of its rows and the box's foot. The file's rows are a sample of dashes, as many as the list may show; the
 * run's rows are fewer or more and as high as their words ask (`layRing`), and their holder is as high as they.
 * The answer is called when the list is laid (`listsAtRest`), with whether the sum went out of the list and
 * the damage's things stand alone in it, one under another (`sumOutside`, THE SUM BESIDE THE LIST):
 *   there the box ends that far under the last row shown: it holds every row and stands empty under none;
 *   where the list stays as composed, the gold's box beside the damage's, the box is no lower than the file
 *   lays it (the two boxes end on one line) and taller where the rows shown pass it;
 *   where the rows went into a window of their own, the box on the page behind it (THE TWO BOXES), nothing.
 * Met on the built page: the iPad, a defeat inside a ring under the storage's banner, Text 125 and 150, the
 * box's foot across a row and the mount's row under it.
 * PICK (row O3042; no line says how high a box in a list that scrolls stands; game-plan/SCREENS-run.md l.868
 * names the list "Damage by weapon ... with per-weapon total damage and DPS"): the box is as high as its rows
 * where it stands alone in the list's width, since a list that scrolls has no foot of the page for the box to
 * reach, and an empty box under the last row would be scrolled to for nothing. Undo: this function and its
 * calls. A file that lays no box of the damage in one list with its rows (every calm file) is not met: null.
 */
function boxBehindRows(elements: LayoutElement[]): ((alone: boolean) => void) | null {
  for (const pane of panesOf(elements)) {
    const box = kids(pane).find((k) => DAMAGE_BOX.test(k.name));
    const holder = kids(pane).find((k) => kids(k).some(isRow));
    if (box?.box === undefined || holder?.box === undefined) continue;
    const under = footOf(box) - footOf(holder);
    return (alone) => {
      const shown = kids(holder).filter((row) => isRow(row) && row.hidden !== true && row.box !== undefined);
      // The list as it stands now: one that still holds both (THE TWO BOXES takes the list apart).
      const still = panesOf(elements).includes(pane) && kids(pane).includes(box) && kids(pane).includes(holder);
      if (!still || shown.length === 0 || box.box === undefined || holder.box === undefined) return;
      const foot = Math.max(...shown.map(footOf));
      const high = holder.box[Y]! + foot + under - box.box[Y]!;
      if (alone) holder.box = [holder.box[X]!, holder.box[Y]!, holder.box[W]!, foot];
      box.box = [box.box[X]!, box.box[Y]!, box.box[W]!, alone ? high : Math.max(high, box.box[H]!)];
    };
  }
  return null;
}

/** The parts of the two boxes under the stats, by the composed files' own names of them: the gold's box, strip, lines and total; the damage's box and head. */
const BOX_PARTS = [/^gold box /, /^strip GOLD$/, /^gold lines$/, /^total gold: /, /^damage box /, /^head Damage by weapon$/];

/**
 * The two boxes of a defeat inside a ring at the widths of a defeat outside one (the lead's ruling of Dec 6,
 * 2026, 5:37 AM MT: "THE WIDER ROWS BY THE BINDER (the ring's two boxes take their left edge and width from the
 * standard file of the same family and Text size)"; LR494 (2)(h): "At 100% nothing scrolls"). The ring's files
 * were composed on a sample of dashes, their two boxes of one width; the form's file gives the gold box its
 * least and the rows the rest (P2C-105 (a), the file's own proposal). In the ring's narrower rows a name asked
 * a line more than the same weapons ask outside a ring, and the list scrolled at Text 100.
 * Where a file of the ring composes no window about a part of its two boxes (so nothing of them may scroll as
 * composed; above Text 100 the composer's windows are laid for the file's own widths and stay), and the form's
 * file holds the same parts in the same places with no window either: every part takes the left edge and the
 * width of the form's part, down to its last part, and keeps its top and its height; the list of the rows
 * takes the form's left edge and width, and each row grows as wide: its name's box by what the row grew, its
 * damage moved right by it, its grounds that span the row (the lit line, the hairline) as wide; the rule stays.
 * The panel, the stats and the buttons stand as the ring's file has them (the file's proposal: "no loss may
 * move a button"). A file whose parts do not stand as the form's stays as composed.
 * A LORD'S RING (row O1789): the planning's files of it are composed on a sample of six weapons, their two boxes
 * of the boss's ring's one width, and their rows hold a picture and a damage a second of their own. The ruling
 * names "the ring's two boxes" and the fault is the same (six weapons of the data, a name a line more, the list
 * scrolling at Text 100 in the computer's window), so they take the form's widths as the boss's do; a row's
 * damage a second moves right with its damage.
 */
function boxesOfTheForm(elements: LayoutElement[], rows: LayoutElement[], like: LayoutFile): void {
  const [first, formFirst] = [rows[0], [...each(like.elements)].find(isRow)];
  if (first === undefined || formFirst === undefined) return;
  const [holder, formHolder] = [elements.find((el) => kids(el).includes(first)), like.elements.find((el) => kids(el).includes(formFirst))];
  if (holder?.box === undefined || formHolder?.box === undefined || kids(holder).length !== kids(formHolder).length) return;
  const pairs: [LayoutElement, LayoutElement][] = [];
  for (const part of BOX_PARTS) {
    const [mine, forms] = [elements.find((el) => part.test(el.name)), like.elements.find((el) => part.test(el.name))];
    if (mine === undefined || forms === undefined) return;
    pairs.push([mine, forms]);
  }
  const windowed = (all: LayoutElement[], parts: LayoutElement[]): boolean => panesOf(all).some((p) => parts.some((el) => p === el || holdsIt(kids(p), el) || holdsIt(kids(el), p)));
  if (windowed(elements, [holder, ...pairs.map(([mine]) => mine)]) || windowed(like.elements, [formHolder, ...pairs.map(([, forms]) => forms)])) return;
  const alike = (a: LayoutElement, b: LayoutElement): boolean => a.box !== undefined && b.box !== undefined && isAmount(a) === isAmount(b) && kids(a).length === kids(b).length && kids(a).every((k, i) => alike(k, kids(b)[i]!));
  if (!pairs.every(([mine, forms]) => alike(mine, forms))) return;
  const take = (a: LayoutElement, b: LayoutElement): void => {
    a.box = [b.box![X]!, a.box![Y]!, b.box![W]!, a.box![H]!];
    kids(a).forEach((k, i) => take(k, kids(b)[i]!));
  };
  for (const [mine, forms] of pairs) take(mine, forms);
  const more = formHolder.box[W]! - holder.box[W]!;
  holder.box = [formHolder.box[X]!, holder.box[Y]!, formHolder.box[W]!, holder.box[H]!];
  for (const row of kids(holder)) {
    if (row.box === undefined) continue;
    const was = row.box[W]!;
    row.box = [row.box[X]!, row.box[Y]!, was + more, row.box[H]!];
    for (const k of kids(row)) {
      if (k.box === undefined || isRule(k)) continue;
      if (isDamage(k) || isRate(k)) k.box = [k.box[X]! + more, k.box[Y]!, k.box[W]!, k.box[H]!];
      else if (isName(k) || was - (k.box[X]! + k.box[W]!) <= k.box[X]! + HAIR) k.box = [k.box[X]!, k.box[Y]!, k.box[W]! + more, k.box[H]!];
    }
  }
}

/**
 * A weapon's total as the list Damage by weapon writes it (kit/addenda/040-a-weapons-total-written-short.md, the
 * lead's ruling of Dec 6, 2026, 5:45 AM MT): whole with its comma under ten thousand (rule 4); from there three
 * figures and the letter of its key, in thousands to 999,999 and in millions from 1,000,000 (rules 2, 3: "12.3K",
 * "152K", "1.23M", "12.3M", "123M"); cut, never rounded up (rule 5); each total by its own size (rule 7). Only
 * this binder writes it (rule 9): every sum and every ride holds the whole number.
 * The figures here are the addendum's form, none of the game's. The letters are the text file's, by their keys.
 * PICK (rule 5, "A total never reads as more than it is", and rule 6, "Five characters at most", name no
 * fraction of a point of damage): the total is first the whole number the list wrote till now (`count`, the
 * nearest), so that 9,999.6 reads "10.0K" and not "10,000" of six characters; the cut is of that whole number.
 */
const TOTAL_K = 'run.result.damage_total_k';
const TOTAL_M = 'run.result.damage_total_m';
const TOTAL_FIGURES = 3; // "three figures" (rules 2, 3)
const TEN = 10; // the base of the figures
const TOTAL_STEP = TEN ** TOTAL_FIGURES; // a letter stands for three figures: a thousand, a million
const TOTAL_WHOLE_UNDER = TEN * TOTAL_STEP; // "Under ten thousand a total is written whole" (rule 4)
function totalText(total: number): string {
  const whole = Math.round(total);
  if (whole < TOTAL_WHOLE_UNDER) return count(whole);
  const [key, unit] = whole < TOTAL_STEP * TOTAL_STEP ? [TOTAL_K, TOTAL_STEP] : [TOTAL_M, TOTAL_STEP * TOTAL_STEP];
  // The figures after the full stop: what three figures leave after those before it.
  const after = Math.max(0, TOTAL_FIGURES - String(Math.floor(whole / unit)).length);
  // Cut: whole numbers alone are divided and floored; the sign and its place are the number's own form.
  return words(key, { n: (Math.floor(whole / (unit / TEN ** after)) / TEN ** after).toFixed(after) });
}

/**
 * A weapon's damage a second (the lead's row (5) of Dec 6, 2026, 8:51 AM MT: "a weapon whose total is above 0
 * never reads 0: under 1 a second it is written with one decimal place and never less than 0.1"). From one a
 * second up it reads whole, as the list wrote it till now (`count`, the nearest).
 * PICK (the row names no rounding; the total beside it is "CUT, NEVER ROUNDED UP", addendum 040): the tenth is
 * cut, so that no rate under one reads 1.0. A total of nought reads 0, as before.
 */
const RATE_PLACES = 1; // "one decimal place"
function rateText(total: number, heldS: number): string {
  const rate = total / heldS;
  if (!(total > 0) || rate >= 1) return count(rate);
  const tenth = TEN ** RATE_PLACES;
  return (Math.max(1, Math.floor((total * tenth) / heldS)) / tenth).toFixed(RATE_PLACES);
}

/**
 * The mount's row of the list Damage by weapon (the lead's order of Dec 6, 2026, 7:54 AM MT, row (2), and his
 * ruling of 7:25 AM MT, (a): the row's name "should say it is the mount's"): the words of the data builder's key
 * with the word of the line's element in its blank, both by their keys. The rules count a mutation line's damage
 * under an id of its own (src/sim/weapons/frame.ts, mutationId: the line's id after `mutation_`; src/ui/words.ts
 * reads the same id): the lines are the data's, none typed here.
 * THE ELEMENT'S MARK IN THE PICTURE'S PLACE (row O1487; the lead's order of Dec 5, 2026, 6:08 AM MT: "the mark in
 * the picture's place of the line's row"; the kit's half is met: the register's rows icon.element.<line> are
 * held over a land and awaited by the two screens of the results, tests/world/kit/ui_kit.element_marks.test.ts).
 * The row's picture becomes the mark: the kit's own piece, drawn as an icon alone in its box (src/ui/compose.ts),
 * in the picture's own box, so it stands in the pictures' column and moves with its row as a picture does (`isArt`).
 * PICK (rule 24, mine; no plan line gives the mark's size in the place): as high as the place is, and no wider:
 * the place's lesser side, so the mark reads at the weight of the pictures over and under it.
 */
function layMark(art: LayoutElement, line: string): void {
  delete art.picture;
  delete art.fit;
  art.icon = `${ELEMENT_MARK}${line}`;
  if (art.box !== undefined) art.icon_h = Math.min(art.box[W]!, art.box[H]!);
}
const MOUNT_ROW = 'run.result.damage_mount';
const MOUNT_LINES = dataTableIds('mutations');
const mountLineOf = (item: string): string | undefined => (ITEM_IDS.has(item) ? undefined : MOUNT_LINES.find((line) => item === `mutation_${line}`));

/** A window of a list that scrolls up and down (src/ui/layouts/SCHEMA.md, `clip: "y"`: measured by its rows). */
const isWindow = (el: LayoutElement): boolean => el.clip === 'y';
const footOf = (el: LayoutElement): number => el.box![Y]! + el.box![H]!;
const rightOf = (el: LayoutElement): number => el.box![X]! + el.box![W]!;
/** A thing that says words itself, and a thing that says or holds some. */
const saysWords = (el: LayoutElement): boolean => el.text_key !== undefined || el.text !== undefined || el.name_id !== undefined;
const hasWords = (el: LayoutElement): boolean => saysWords(el) || kids(el).some(hasWords);
/** A line of the gold, or a deed's line under them (`layDeedLines`), by the composed files' own names: `line ...`, `detail ...`. */
const isLine = (el: LayoutElement): boolean => /^(line|detail) /.test(el.name) && !isAmount(el);
/** The gold's sum plate with its note, and the hairline over it, by the composed files' own names. */
const SUM_BLOCK = /^total gold: /;
const SUM_RULE = /^rule above /;
/** The window of the gold's lines, by the composed files' own name of it (victory_first_clear_sideways_phone). */
const LINES_WINDOW = 'gold lines list';
/** The hint of the first buy, by its key (game-plan/GAME-PLAN-text.md). */
const HINT = 'run.defeat.first_buy_hint';
/** The sideways phone, by the name of its shape (src/data/ui/rules.json, `shapes`). */
const SIDEWAYS = 'sideways_phone';
/** The shade of a cut edge: the record's one named shadow laid inside a thing, and the same at no strength (src/data/ui/styles.json, `inner_shadow`). */
const SHADE = (styles as unknown as { inner_shadow: string }).inner_shadow;
const NO_SHADE = SHADE.replace(/[^,]+\)$/, `${String(Number(false))})`);
const barOf = (file: Pick<LayoutFile, 'shape'>): number => (rules.shapes as unknown as Record<string, { scrollbar_w: number }>)[file.shape]!.scrollbar_w;

/** A row of a window that scrolls: a row of the damage, a line of the gold, or another thing with words; `top` and `foot` from the window's top. */
interface Thing { el: LayoutElement; holder: LayoutElement | null; top: number; foot: number }
function thingsOf(pane: LayoutElement, apart = false): Thing[] {
  const out: Thing[] = [];
  for (const k of kids(pane)) {
    if (k.hidden === true || k.box === undefined) continue;
    const shown = kids(k).filter((r) => r.hidden !== true && r.box !== undefined);
    const rows = shown.filter((r) => isRow(r) || isLine(r));
    // A plate of several lines of words and no row (the things won): each line is a thing, so the window rests between two.
    // `apart`: so is each part of a block that says or holds words (the gold's sum: its plate, its note).
    const said = rows.length > 0 ? [] : shown.filter(apart ? hasWords : saysWords);
    // Words that stand side by side in their plate (a stat's label and its value, where the stats stand one
    // under another in a list) are no two things: the plate is the thing, whole or not at all.
    const beside = said.some((r, i) => said.slice(i + 1).some((o) => r.box![Y]! < footOf(o) - HAIR && o.box![Y]! < footOf(r) - HAIR));
    const inner = rows.length > 0 ? rows : said.length > 1 && !beside ? said : [];
    for (const r of inner) out.push({ el: r, holder: k, top: k.box[Y]! + r.box![Y]!, foot: k.box[Y]! + footOf(r) });
    if (inner.length === 0 && hasWords(k)) out.push({ el: k, holder: null, top: k.box[Y]!, foot: footOf(k) });
  }
  return out.sort((a, b) => a.top - b.top);
}

/**
 * A row of the damage taller by `more`: as `layRing` grows one. A ground or a rule that spans its middle grows;
 * one under its middle goes down by it, one over it stays. The WORDS, wherever they stand (the name over its
 * figures, or a name of two lines across the middle), go down together by half of it, to the half unit, so the
 * name and its figures stay as near as they stood and the room the row gained is shared over and under them
 * (seen on the iPad at Text 125 with six weapons, Dec 6, 2026: the name at the row's top, the figures at its
 * foot, 23 apart). THE PICTURE KEEPS ITS SIZE and goes down with the words (the lead's yes of Dec 6, 2026,
 * 3:52 PM MT to my question (b): "the picture keeps its size in a grown row").
 */
function tallerRow(row: LayoutElement, more: number): void {
  const was = row.box![H]!;
  const lift = toHalf(more / HALF);
  row.box = [row.box![X]!, row.box![Y]!, row.box![W]!, was + more];
  for (const k of kids(row)) {
    if (k.box === undefined) continue;
    const spans = k.box[Y]! < was / HALF && footOf(k) > was / HALF;
    if (saysWords(k) || isArt(k)) k.box = [k.box[X]!, k.box[Y]! + lift, k.box[W]!, k.box[H]!];
    else if (spans) k.box = [k.box[X]!, k.box[Y]!, k.box[W]!, k.box[H]! + more];
    else if (k.box[Y]! >= was / HALF) k.box = [k.box[X]!, k.box[Y]! + more, k.box[W]!, k.box[H]!];
  }
}

/**
 * A row of the damage lower by `less` (`closer`): `tallerRow` the other way. A ground or a rule that spans its
 * middle is lower by it; one under its middle goes up by it. A box of words or the picture whose foot would
 * stand under the row's foot goes up by what it stands under: THE WORDS KEEP THEIR BOX (the lines of a name ask
 * it whole) and THE PICTURE KEEPS ITS SIZE (the lead's yes of Dec 6, 2026, 3:52 PM MT), so a row whose words or
 * picture have no room over them gives nothing (`givesOf`).
 */
function shorterRow(row: LayoutElement, less: number): void {
  const was = row.box![H]!;
  const now = was - less;
  row.box = [row.box![X]!, row.box![Y]!, row.box![W]!, now];
  for (const k of kids(row)) {
    if (k.box === undefined) continue;
    if (saysWords(k) || isArt(k)) {
      const under = Math.max(0, footOf(k) - now);
      const up = Math.min(under, Math.max(0, k.box[Y]!));
      k.box = [k.box[X]!, k.box[Y]! - up, k.box[W]!, k.box[H]!];
    } else if (k.box[Y]! < was / HALF && footOf(k) > was / HALF) k.box = [k.box[X]!, k.box[Y]!, k.box[W]!, k.box[H]! - less];
    else if (k.box[Y]! >= was / HALF) k.box = [k.box[X]!, k.box[Y]! - less, k.box[W]!, k.box[H]!];
  }
}
/** What a row of the damage can give of its own frame: half a unit, where its words and its picture stay whole inside the lower row. */
function givesOf(row: LayoutElement): number {
  const less = 1 / HALF;
  const fits = kids(row).every((k) => k.box === undefined || !(saysWords(k) || isArt(k)) || footOf(k) - (row.box![H]! - less) <= Math.max(0, k.box[Y]!) + HAIR);
  return fits ? less : 0;
}

/**
 * The things of a window that scrolls grow, each by its share of `grows` (one for every thing, in their order
 * down the window), and everything under a thing that grew goes down by it. A row of the damage is taller by its
 * share (`tallerRow`). A thing that is no row keeps its height and takes its share as room: UNDER it (the window's
 * start: "a line of words grows by the room under it"), or, with `over`, OVER it (the window's end: the room
 * stands over the line, none under the last). What is no thing (a rule, a head's line) goes down as the thing it
 * stands in, or the next under it. `lead`: room over the first thing, every thing that much lower (`sharedRooms`).
 */
function growThings(pane: LayoutElement, things: readonly Thing[], grows: readonly number[], over = false, lead = 0): void {
  const before = things.map((_, i) => grows.slice(0, i).reduce((sum, g) => sum + g, lead));
  const shifts = things.map((t, i) => before[i]! + (over && !isRow(t.el) ? grows[i]! : 0));
  const after = things.map((_, i) => before[i]! + grows[i]!);
  const was = things.map((t) => ({ top: t.top, foot: t.foot }));
  /** What a thing that is no row goes down by: as the row it stands in (the amount of a line, the rule of a head). */
  const shiftAt = (y: number, among: number[]): number => { const i = among.find((j) => y >= was[j]!.top - HAIR && y < was[j]!.foot - HAIR) ?? among.find((j) => y < was[j]!.top) ?? -1; return i < 0 ? after[after.length - 1]! : shifts[i]!; };
  const all = things.map((_, i) => i);
  for (const holder of new Set(things.map((t) => t.holder))) {
    const mine = all.filter((i) => things[i]!.holder === holder);
    if (holder === null) {
      const moved = new Set(things.map((t) => t.el));
      for (const k of kids(pane)) {
        if (k.box === undefined || moved.has(k) || things.some((t) => t.holder === k)) continue;
        const down = shiftAt(k.box[Y]!, all);
        // A ground that stands behind things to its own foot under the last of them (the damage's box in the
        // one list of the two boxes under the save's banner) is taller by what they grew: its foot stays as
        // far under the last row as the file laid it.
        const ground = footOf(k) > was[was.length - 1]!.foot - HAIR && was.some((t) => t.top >= k.box![Y]! - HAIR && t.foot <= footOf(k) + HAIR) && !hasWords(k);
        k.box = [k.box[X]!, k.box[Y]! + down, k.box[W]!, k.box[H]! + (ground ? after[after.length - 1]! - down : 0)];
      }
      for (const i of mine) things[i]!.el.box = [things[i]!.el.box![X]!, things[i]!.el.box![Y]! + shifts[i]!, things[i]!.el.box![W]!, things[i]!.el.box![H]!];
      continue;
    }
    const [first, last] = [mine[0]!, mine[mine.length - 1]!];
    const base = holder.box![Y]!;
    const rows = new Set(mine.map((i) => things[i]!.el));
    for (const k of kids(holder)) if (k.box !== undefined && !rows.has(k)) k.box = [k.box[X]!, k.box[Y]! + shiftAt(base + k.box[Y]!, mine) - shifts[first]!, k.box[W]!, k.box[H]!];
    for (const i of mine) {
      const row = things[i]!.el;
      row.box = [row.box![X]!, row.box![Y]! + shifts[i]! - shifts[first]!, row.box![W]!, row.box![H]!];
      if (isRow(row) && grows[i]! > 0) tallerRow(row, grows[i]!);
      else if (isRow(row) && grows[i]! < 0) shorterRow(row, -grows[i]!);
    }
    holder.box = [holder.box![X]!, base + shifts[first]!, holder.box![W]!, holder.box![H]! + after[last]! - shifts[first]!];
  }
}

/**
 * THE THING THE FOOT CUTS BY A LITTLE STANDS WHOLE, the things over it a little closer (rows O1820 and O1821 of
 * the list of what is owed, mine by the lead's rule 24 of Dec 9, 2026, 1:08 PM MT; my faults of Dec 6 on my own
 * sheets: "upright phone Text 100: the fold now rests under the head Damage by weapon; no row of the damage
 * shows before a scroll"; "iPad Text 150, six weapons: two rows show where three showed; the first row's frame
 * grew to about one and a half its height"). Where the window's foot cuts a thing by no more than the share of
 * it a foot may show (`LAST_ROW_SHOWS`, LR494 (2)(h)), growing the things over it till the foot stands on the
 * one before sends a thing nearly whole out of sight and leaves a head alone or a frame half as high again.
 * PICK (rule 24; LR494 (2)(h) names the growing and no closing): there the rooms between the things over it
 * and the room over it give what it lacks, alike in halves of a unit, each keeping at least half of itself; a
 * row of the damage, whose frames stand foot on top, gives a half unit of its own frame (`shorterRow`, where
 * its picture stays whole: `givesOf`), the cut row too. So the window's foot is that thing's foot: a whole row's foot, as the
 * rule asks, and no type is smaller. Null where the cut is deeper or they cannot give it: the things grow as
 * before. A share is less than nothing: a thing that is no row has that much less room under it, a row is
 * that much lower (`growThings`).
 */
function closer(things: readonly Thing[], cut: number, room: number): number[] | null {
  const lack = things[cut]!.foot - room;
  if (lack > (things[cut]!.foot - things[cut]!.top) * LAST_ROW_SHOWS + HAIR) return null;
  const most = things.slice(0, cut + 1).map((t, i) => (isRow(t.el) ? givesOf(t.el) : i === cut ? 0 : Math.max(0, Math.floor(things[i + 1]!.top - t.foot) / HALF)));
  const takes = most.map(() => 0);
  let left = lack;
  while (left > HAIR) {
    const before = left;
    for (let i = 0; i <= cut && left > HAIR; i++) {
      const step = Math.min(1 / HALF, left, most[i]! - takes[i]!);
      if (step <= HAIR) continue;
      takes[i] = takes[i]! + step;
      left -= step;
    }
    if (before - left <= HAIR) return null;
  }
  return things.map((_, i) => (i <= cut ? -takes[i]! : 0));
}

/**
 * TWO LINES OF GOLD IN SIGHT DO NOT STAND A LINE APART (row O1822 of the list of what is owed, mine by the lead's
 * rule 24 of Dec 9, 2026, 1:08 PM MT; my fault of Dec 6 on my own sheets: "two lines of gold a line apart"; held
 * by floor reader 2's tests/ui/binders/results-gold-apart.test.ts and by tests/ui/binders/results-near-fold.test.ts).
 * Where the foot hides a line that cannot stand whole, the room left goes under the things in sight alike
 * (`grows`, LR494 (2)(h)); with two lines in sight the one room between them takes half of it, and on the iPad
 * at the larger Text sizes that is a line's height: the list reads as a line missing.
 * PICK (rule 24; no line rules how far two lines of words may stand apart, so the lead may turn it): where
 * `grows` would set two lines of gold further apart than HALF THE UPPER LINE, the room left is shared anew,
 * alike among the room over the first thing and the room under each thing in sight; a room between two lines of
 * gold takes of it up to half the upper line and no more (one the file lays wider keeps what it has), and what
 * those leave the others share alike. With lines alone in sight they stand in the middle of their window, the
 * same room over the first and under the last. In halves of a unit, the odd halves from the top down, what is
 * less than a half to the room over the first. Null where `grows` sets no two lines so far apart: it stands.
 */
function sharedRooms(things: readonly Thing[], cut: number, slack: number, grows: readonly number[]): { lead: number; grows: number[] } | null {
  /** The most the room under thing `i` may grow: to half the upper line between two lines of gold, any amount elsewhere. */
  const most = (i: number): number => {
    if (i >= cut - 1 || !isLine(things[i]!.el) || !isLine(things[i + 1]!.el)) return Infinity;
    const half = Math.floor(((things[i]!.foot - things[i]!.top) / HALF) * HALF) / HALF;
    return Math.max(0, half - (things[i + 1]!.top - things[i]!.foot));
  };
  if (!grows.some((g, i) => i < cut && g > most(i) + HAIR)) return null;
  // The rooms: the first over the first thing, then one under each thing in sight.
  const caps = [Infinity, ...things.slice(0, cut).map((_, i) => most(i))];
  const rooms = caps.map(() => 0);
  const full = new Set<number>();
  for (;;) {
    const open = caps.map((_, j) => j).filter((j) => !full.has(j));
    const left = slack - [...full].reduce((sum, j) => sum + rooms[j]!, 0);
    const alike = Math.floor((left / open.length) * HALF) / HALF;
    const over = open.filter((j) => caps[j]! < alike - HAIR);
    if (over.length === 0) {
      const odd = Math.floor((left - alike * open.length) * HALF);
      open.forEach((j, n) => { rooms[j] = alike + (n < odd ? 1 / HALF : 0); });
      rooms[0] = rooms[0]! + left - alike * open.length - odd / HALF;
      break;
    }
    for (const j of over) { rooms[j] = caps[j]!; full.add(j); }
  }
  return { lead: rooms[0]!, grows: things.map((_, i) => (i < cut ? rooms[i + 1]! : 0)) };
}

/**
 * A window that scrolls at rest (the lead's row (2) of Dec 6, 2026, 8:51 AM MT: "NO ROW CUT THROUGH ITS WORDS at
 * rest ... rule: what scrolls rests on whole rows at its start and its end").
 * At its start: where the window's foot cuts a row, the rows over it grow alike till the window's foot is the
 * foot of the last whole one (LR494 (2)(h): "the rows grow by the same amount till the window's foot is a whole
 * row's foot"; a line of words grows by the room under it), in halves of a unit, the odd halves to the first.
 * At its end: where the window's top would cut a row, the list is longer by what brings its top to the next
 * row's top. NO BARE BAND STANDS UNDER THE LAST ROW THERE (the lead's ruling of Dec 9, 2026, 10:08 AM MT, s2l
 * (7): "at the end of a scroll the room under the last row is no more than the room over the first row at
 * rest"): that room goes to the things the window shows at its end that it does not show at its start, alike,
 * as the start's grow (a row taller, a line by the room over it), so both rests stand on whole rows and the
 * list ends on its last row's foot. PICK (his rule 24 of Dec 9, 2026, 1:08 PM MT; no line says where the room
 * goes): the rows, not a pad and not a row cut, for the two rules then both hold; a last row alone in the
 * window grows to the window's height. Only where no thing can take it (every thing the end shows stands in
 * view at the start too, or two of them stand side by side) the list is still made longer by a thing of no colour.
 * A window of two lists side by side is not rested (none is left on the sideways phone but the one not built);
 * with `endToo` a window that holds things side by side (the stats over the upright phone's list) grows no row
 * at its start and still rests at its end.
 */
function restWhole(pane: LayoutElement, apart = false, endToo = false): void {
  const things = thingsOf(pane, apart);
  // Things side by side (two lists; the three stats that head the upright phone's list): no row grows.
  // `endToo`: the window still rests on a whole row at its end.
  const beside = things.some((t, i) => i > 0 && t.top < things[i - 1]!.foot - HAIR);
  if (beside && !endToo) return;
  const room = pane.box![H]!;
  const cut = things.findIndex((t) => t.foot > room + HAIR);
  if (cut < 0) return;
  if (!beside && cut > 0 && things[cut]!.top < room - HAIR) {
    const near = closer(things, cut, room);
    if (near !== null) growThings(pane, things, near);
    else {
      const slack = room - things[cut - 1]!.foot;
      const alike = Math.floor((slack / cut) * HALF) / HALF;
      const odd = Math.round((slack - alike * cut) * HALF);
      const grows = things.map((_, i) => (i < cut ? alike + (i < odd ? 1 / HALF : 0) : 0));
      const shared = sharedRooms(things, cut, slack, grows);
      if (shared === null) growThings(pane, things, grows);
      else growThings(pane, things, shared.grows, false, shared.lead);
    }
  }
  const laid = thingsOf(pane, apart);
  // The list ends on the foot of its last thing, or on the foot of a ground that stands behind it and ends
  // lower (`growThings`): the composer measures a list by what is drawn in it.
  const last = Math.max(...laid.map((t) => t.foot));
  const tail = Math.max(0, ...kids(pane).filter((k) => k.hidden !== true && k.box !== undefined && !hasWords(k) && laid.some((t) => t.top >= k.box![Y]! - HAIR && t.foot <= footOf(k) + HAIR)).map((k) => footOf(k) - last));
  const over = last + tail - room;
  const cutAtEnd = laid.findIndex((t) => t.top < over - HAIR && t.foot > over + HAIR);
  const next = cutAtEnd < 0 ? undefined : laid[cutAtEnd + 1];
  if (next === undefined) return;
  // The room the end asks, to the things the window shows at its end and not at its start, one under another.
  const out = laid.findIndex((t) => t.top >= room - HAIR);
  const from = Math.max(cutAtEnd + 1, out);
  const stacked = out >= 0 && laid.every((t, i) => i <= from || t.top >= laid[i - 1]!.foot - HAIR);
  if (stacked) {
    const [band, n] = [next.top - over, laid.length - from];
    const alike = Math.floor((band / n) * HALF) / HALF;
    const odd = Math.floor((band - alike * n) * HALF);
    // What is less than a half unit goes to the first with the odd halves.
    const rest = band - alike * n - odd / HALF;
    growThings(pane, laid, laid.map((_, i) => (i < from ? 0 : alike + (i - from < odd ? 1 / HALF : 0) + (i === from ? rest : 0))), true);
  }
  // The list ends where its last thing's box ends, or, where no thing could take the room, that much further: a
  // thing of no colour at that foot (the composer measures a list by what is drawn in it, and a row's face ends
  // over its box's foot).
  const unit = 1 / HALF;
  pane.children = [...kids(pane), { name: `${pane.name} foot`, box: [0, next.top + room - unit, unit, unit], fill: NO_SHADE }];
}

/**
 * The soft band at the foot of a window with rows out of sight (the lead's row (2): "where rows lie out of sight
 * the cut edge fades softly so the eye knows more is there"; (3): the upright phone "ACCEPTED as built, with rule
 * (2)'s fade at the lower edge"): a band over the window's foot, beside its bar, that fades from the record's
 * shadow at the foot to nothing (the composer draws such a fill as a fade, src/ui/compose.ts, `edgeBands`).
 * The band is named for its window by the composer's own word (`FADE_OF`), so the composer spends it where no
 * row lies under the window: the band follows the scroll.
 * PICK (no line gives the band's depth): a third of the lowest row the window's foot holds or cuts
 * (`LAST_ROW_SHOWS`, the share of a row LR494 (2)(h) lets a window's foot show).
 * NOT BUILT, the composer's and the app's (how far a list has been moved is theirs, src/ui/compose.ts,
 * `options.scroll`; a binder is not told it): no band stands at the window's top when rows lie out of sight
 * above it.
 */
function fadeAtFoot(home: LayoutElement[], pane: LayoutElement, file: Pick<LayoutFile, 'shape'>): void {
  const room = pane.box![H]!;
  const feet: { top: number; foot: number }[] = [];
  const walk = (el: LayoutElement, dy: number): void => {
    if (el.hidden === true || el.box === undefined) return;
    feet.push({ top: dy + el.box[Y]!, foot: dy + footOf(el) });
    for (const k of kids(el)) walk(k, dy + el.box[Y]!);
  };
  for (const k of kids(pane)) walk(k, 0);
  if (feet.length === 0 || Math.max(...feet.map((f) => f.foot)) <= room + HAIR) return;
  const things = thingsOf(pane).filter((t) => t.top < room - HAIR);
  const lowest = things[things.length - 1];
  if (lowest === undefined) return;
  const deep = upHalf((lowest.foot - lowest.top) * LAST_ROW_SHOWS);
  const [x, y, w] = [pane.box![X]!, pane.box![Y]!, pane.box![W]!];
  home.splice(home.indexOf(pane) + 1, 0, { name: `${pane.name}${FADE_OF}`, box: [x, y + room - deep, w - barOf(file), deep], fill: `linear-gradient(to top, ${SHADE}, ${NO_SHADE} ${deep}px)` });
}

/**
 * The gold's sum plate outside what scrolls (the lead's row (1) of Dec 6, 2026, 8:51 AM MT: "THE SUM ALWAYS IN
 * VIEW ... rule: on every window the sum plate stands outside what scrolls, in view from the first step of the
 * screen"; (3): the upright phone, whose one list holds the sum in its first view, "ACCEPTED as built").
 * The computer's and the iPad's files lay the sum outside their windows. The sideways phone's lay the two boxes
 * in one list that scrolls wherever "the two boxes cannot show two of the gold lines over the total" (the files'
 * own first proposal), and the sum with them. Laid here, of the file's own parts, each at the size the file
 * gives it:
 *   THE TWO BOXES (where two of the gold's lines stand whole over the sum in the room): as the composer lays
 *   them where it has the room (victory_first_clear_sideways_phone): the gold's box, its strip and the sum stand;
 *   the lines scroll in a window as high as its whole lines, over the sum; the head of the damage stands and the
 *   rows scroll in a window under it.
 *   THE SUM BESIDE THE LIST (everywhere else): the sum stands alone in the gold's box, in its middle, the
 *   hairline over it not drawn (no line stands over it); the strip and the gold's lines head the damage's list
 *   at the right, as the upright phone's one list has them, with its one bar where it stood.
 * PICK (the row names the rule, no form; no form of the record holds the sum outside a window of less room than
 * the strip, two lines and the sum ask): the second form.
 * PICK (in it, the room between the last gold line and the head of the damage is ruled nowhere): twice what
 * the file keeps between that head and its first row. The lines are as wide as the list, their amounts at its
 * right side, their words' boxes as they were (no line wraps anew).
 * PICK (the file's sixth proposal: "The first-buy hint alone moves RETRY and UPGRADES, by its own ruling (S10)";
 * the hint is never shown in Phase 1, bindResults): where the hint is not shown the buttons stand on the hint's
 * foot, where the files with no hint have them, and the list has the room. On the sideways phone alone, where
 * the room is asked.
 * The things a file lays across its list over the two boxes (the stats, at the largest Text size) stand over
 * them and do not scroll, as at the smaller sizes. NOT BUILT: a file where they leave no room for the sum (the
 * sideways phone, the largest Text size, a weapon revealed) stays as composed.
 */
function sumOutside(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, shorter: ReadonlySet<LayoutElement> = new Set()): true | undefined {
  const pane = elements.find((el) => isWindow(el) && el.box !== undefined && kids(el).some((k) => SUM_BLOCK.test(k.name)));
  if (pane?.box === undefined) return;
  const list = kids(pane).filter((k) => k.box !== undefined);
  const part = (name: RegExp): LayoutElement | undefined => list.find((k) => name.test(k.name));
  const [box, strip, lines, sum, head] = [part(BOX_PARTS[0]!), part(BOX_PARTS[1]!), part(BOX_PARTS[2]!), part(SUM_BLOCK), part(/^head Damage by weapon$/)];
  const rows = list.find((k) => kids(k).some(isRow));
  if (box === undefined || strip === undefined || lines === undefined || sum === undefined || head === undefined || rows === undefined) return;
  if (rows.box![X]! < rightOf(box) - HAIR) return;
  const left = [box, strip, lines, sum];
  const boxesTop = Math.min(...[...left, head, rows].map((k) => k.box![Y]!));
  const across = list.filter((k) => !left.includes(k) && k !== head && k !== rows && footOf(k) <= boxesTop + HAIR);
  const right = list.filter((k) => !left.includes(k) && !across.includes(k));
  if (right.some((k) => k.box![X]! < rightOf(box) - HAIR)) return;
  // A LORD'S NOTCHES ARE OF HIS BAR'S ROW (row O1789): they stand over the bar, a little higher than it, and are
  // no row of their own. Where the bar heads the list they head it with the bar (`marksWithBar`); the row's top
  // is the highest of them, so the list's window cuts none.
  const bar = across.find((k) => k.name === RING_BAR);
  const marks = bar === undefined ? [] : across.filter((k) => NOTCH.test(k.name));
  const topOf = (k: LayoutElement): number => (k === bar ? Math.min(...[bar, ...marks].map((m) => m.box![Y]!)) : k.box![Y]!);
  const barWas = bar === undefined ? null : [...bar.box!];
  let lead = across.length === 0 ? 0 : boxesTop;
  const hint = elements.find((el) => el.text_key === HINT && el.hidden === true && el.box !== undefined);
  const buttons = elements.filter((el) => el.box !== undefined && (el.role === 'primary' || el.role === 'secondary') && el.box[Y]! >= footOf(pane) - HAIR);
  const lower = hint === undefined || buttons.length === 0 ? 0 : Math.max(0, footOf(hint) - Math.max(...buttons.map(footOf)));
  let room = pane.box[H]! + lower - lead;
  const sumLead = Math.min(...kids(sum).filter((k) => k.box !== undefined && !SUM_RULE.test(k.name)).map((k) => k.box![Y]!));
  const bare = sum.box![H]! - sumLead;
  // A window the hint of the first buy made shorter (lineOfTheForm) where the sum and its two insets no longer
  // have the room: the sum stands in its box with what room is left about it, shared over and under it.
  // PICK (no line rules the inset of the sum in a box lower than the composer laid it): the sum whole beside
  // the list rather than the list as composed, which shows only its heads there.
  const full = footOf(box) - footOf(sum);
  const inset = shorter.has(pane) && room < bare + full + full && room >= bare ? (room - bare) / HALF : full;
  const sumNeeds = bare + inset + inset;
  // Where what stands across the two boxes leaves the sum no room (the largest Text size with a weapon revealed:
  // the three stats and the things won), the first row across stays on the page and what lies under it (the
  // things won) heads the list, at the list's width (the lead's word of Dec 6, 2026, 10:44 AM MT, question 2:
  // "at sideways_phone_t150 those two files drop to the sum beside the list with the things won inside the list").
  // UNDER THE SAVE'S BANNER (row O3042; the files of pipeline/compose/moments/victory.py and defeat.py) the room
  // is lower still and more stands across the boxes (a ring's heading and its bar over the stats; the stats
  // alone in a window little higher than they are). PICK (rule 24 (1); the lead's word above names two rows
  // across and no more): AS MANY ROWS ACROSS STAY ON THE PAGE AS LEAVE THE SUM ITS ROOM, counted from the top;
  // every row under them heads the list, the first row too where nothing else gives the room. Things of one
  // row that head the list (the three stats) stand ONE UNDER ANOTHER there, each as wide as the list, as the
  // upright phone's files lay stats one under another: the picture and the rule at the plate's left, the
  // label and the value about the middle of the room beside them; the file's own room under that row between
  // them. No size changes and no word is laid anew. Where the files above stood built nothing changes: their one row under the first is the first
  // tried. Undo: `rowTops` back to the one top under the first row.
  let heads: LayoutElement[] = [];
  if (room < sumNeeds) {
    const rowTops = [...new Set(across.filter((k) => !marks.includes(k)).map(topOf))].sort((a, b) => b - a);
    const from = rowTops.find((top) => pane.box![H]! + lower - top >= sumNeeds);
    // NOTHING STANDS ACROSS THE TWO BOXES AND THE WINDOW IS LOWER THAN THE SUM WITH ITS TWO INSETS (the keeper's
    // row O3331: under the save's banner the strip of a weapon revealed with a look won stands on the page, three
    // lines high, and the iPad's list at the middle Text size is left a window a little lower than the sum asks;
    // as composed the sum scrolled there, against the lead's row (1) of Dec 6, 2026, 8:51 AM MT, "THE SUM ALWAYS
    // IN VIEW"). PICK (rule 24 (1); no line rules the inset of the sum in a box lower than the composer laid
    // it, the same pick as the window the hint made shorter, above): where the sum's plate and its note still
    // stand whole in the window's height, the sum stands beside the list in that box, the room left shared over
    // and under it. A window lower than the sum itself stays as composed. Undo: this one condition.
    if (from === undefined && !(across.length === 0 && room >= bare - HAIR)) return;
    if (from !== undefined) {
      heads = across.filter((k) => !marks.includes(k) && topOf(k) >= from - HAIR);
      lead = from;
      room = pane.box[H]! + lower - lead;
      for (const k of heads) across.splice(across.indexOf(k), 1);
    }
  }
  const ride = bar !== undefined && heads.includes(bar) ? marks : [];
  for (const k of ride) across.splice(across.indexOf(k), 1);
  const [px, top] = [pane.box[X]!, pane.box[Y]! + lead];
  for (const b of buttons) b.box = [b.box![X]!, b.box![Y]! + lower, b.box![W]!, b.box![H]!];
  for (const k of across) k.box = [px + k.box![X]!, pane.box[Y]! + k.box![Y]!, k.box![W]!, k.box![H]!];
  for (const k of [...left, ...right]) k.box = [k.box![X]!, k.box![Y]! - lead, k.box![W]!, k.box![H]!];
  const onPage = (k: LayoutElement, y = k.box![Y]!): void => { k.box = [px + k.box![X]!, top + y, k.box![W]!, k.box![H]!]; };
  const labels = kids(lines).filter((k) => k.hidden !== true && k.box !== undefined && isLine(k)).sort((a, b) => a.box![Y]! - b.box![Y]!);
  const second = labels[Math.min(1, labels.length - 1)];
  const sumTop = room - inset - sum.box![H]!;
  const home = elements;
  if (heads.length === 0 && second !== undefined && lines.box![Y]! + footOf(second) <= sumTop + HAIR && rows.box![Y]! + Math.min(...kids(rows).filter(isRow).map((r) => r.box![H]!)) <= room + HAIR) {
    // THE TWO BOXES. The lines' window is as high as the whole lines the room holds over the sum.
    const whole = labels.filter((l) => lines.box![Y]! + footOf(l) <= sumTop + HAIR);
    const linesPane: LayoutElement = { name: LINES_WINDOW, clip: 'y', box: [px + lines.box![X]!, top + lines.box![Y]!, Math.min(rightOf(box) - lines.box![X]!, lines.box![W]! + barOf(file) + barOf(file)), footOf(whole[whole.length - 1]!)], children: [lines] };
    const rowsPane: LayoutElement = { name: ROWS_WINDOW, clip: 'y', box: [px + rows.box![X]!, top + rows.box![Y]!, pane.box[W]! - rows.box![X]!, room - rows.box![Y]!], children: [rows] };
    box.box = [box.box![X]!, box.box![Y]!, box.box![W]!, room - box.box![Y]!];
    // The damage's box, where the file lays one behind its rows (the one list under the save's banner, as high
    // as its sample's rows): to the same foot, the two boxes on one line.
    for (const k of right) if (DAMAGE_BOX.test(k.name)) k.box = [k.box![X]!, k.box![Y]!, k.box![W]!, room - k.box![Y]!];
    lines.box = [0, 0, lines.box![W]!, lines.box![H]!];
    rows.box = [0, 0, rows.box![W]!, rows.box![H]!];
    for (const k of [box, strip, ...right.filter((k) => k !== rows)]) onPage(k);
    onPage(sum, sumTop);
    home.splice(home.indexOf(pane), 1, ...across, ...list.filter((k) => !across.includes(k)).map((k) => (k === lines ? linesPane : k === rows ? rowsPane : k)));
    return;
  }
  // THE SUM BESIDE THE LIST.
  const wide = rows.box![W]!;
  const from = rows.box![X]!;
  const lineInset = lines.box![X]! - box.box![X]!;
  const more = wide - lineInset - lineInset - lines.box![W]!;
  const under = rows.box![Y]! - footOf(head);
  box.box = [box.box![X]!, 0, box.box![W]!, room];
  onPage(box);
  for (const k of kids(sum)) if (SUM_RULE.test(k.name)) k.hidden = true;
  onPage(sum, toHalf((room - (sum.box![H]! - sumLead)) / HALF) - sumLead);
  strip.box = [toHalf((wide - strip.box![W]!) / HALF), strip.box![Y]!, strip.box![W]!, strip.box![H]!];
  lines.box = [lineInset, lines.box![Y]!, lines.box![W]! + more, lines.box![H]!];
  for (const k of kids(lines)) if (isAmount(k) && k.box !== undefined) k.box = [k.box[X]! + more, k.box[Y]!, k.box[W]!, k.box[H]!];
  // A list narrower than the lines were: the words of a line give the amounts their way, as far as the list is narrower.
  const gave = more < 0 ? kids(lines).filter((k) => isLine(k) && k.box !== undefined) : [];
  for (const k of gave) k.box = [k.box![X]!, k.box![Y]!, k.box![W]! + more, k.box![H]!];
  // What heads the list is as wide as the list: its words give way as far as it is narrower. Things of one row
  // (the three stats under the save's banner) stand one under another, their words further right by half of
  // what the plate is wider.
  const was = [...heads].sort((x, y) => x.box![Y]! - y.box![Y]! || x.box![X]! - y.box![X]!).map((k) => ({ k, top: k.box![Y]!, foot: footOf(k) }));
  let stacked = 0;
  for (const rowTop of [...new Set(was.map((h) => h.top))]) {
    const row = was.filter((h) => h.top === rowTop);
    // The room the file keeps under that row: to the next thing under it, or to the two boxes.
    const rowFoot = Math.max(...row.map((h) => h.foot));
    const apart = Math.min(boxesTop, ...was.filter((h) => h.top >= rowFoot - HAIR).map((h) => h.top)) - rowFoot;
    row.forEach(({ k }, n) => {
      const less = wide - k.box![W]!;
      const alone = row.length === 1 || less <= 0;
      k.box = [0, rowTop - lead + stacked, wide, k.box![H]!];
      for (const t of kids(k)) {
        if (t.box === undefined) continue;
        if (alone) { t.box = [t.box[X]!, t.box[Y]!, t.box[W]! + less, t.box[H]!]; gave.push(t); } else if (saysWords(t)) t.box = [t.box[X]! + toHalf(less / HALF), t.box[Y]!, t.box[W]!, t.box[H]!];
      }
      // The value has the room of its own words in the wider plate (`roomForStat`: a plate too narrow for it
      // on the page gave it less than it asks).
      if (!alone) for (const t of kids(k)) if (STAT_VALUE.test(t.name)) roomForStat(k, t, file);
      if (n + 1 < row.length) stacked += k.box![H]! + apart;
    });
  }
  if (bar !== undefined && barWas !== null) marksWithBar(ride, barWas, bar.box!);
  if (stacked > 0) for (const k of [strip, lines]) k.box = [k.box![X]!, k.box![Y]! + stacked, k.box![W]!, k.box![H]!];
  closeGold(strip, lines, labels, heads, room);
  const down = footOf(lines) + under + under - Math.min(...right.map((k) => k.box![Y]!));
  for (const k of right) k.box = [k.box![X]! - from, k.box![Y]! + down, k.box![W]!, k.box![H]!];
  pane.box = [px + from, top, pane.box[W]! - from, room];
  pane.children = [...heads.flatMap((k) => (k === bar ? [k, ...ride] : [k])), strip, lines, ...right];
  home.splice(home.indexOf(pane), 0, ...across, box, sum);
  // Words that gave way and now ask another line: the row grows, what stands under it moves down.
  if (gave.length > 0) growOwnWords(elements, file, (el) => gave.includes(el));
  // The sum went out of the list: the damage's things stand alone in it (`boxBehindRows`).
  return true;
}

/**
 * THE GOLD'S LINES CLOSE UP AT THE HEAD OF THE LIST BESIDE THE SUM (row O2520, my own found row of Dec 9, 2026:
 * Victory on the sideways phone at the largest Text size with chests left unopened showed, at rest, the strip
 * and ONE of the gold's lines, with bare room over the strip and between the lines). The strip and the lines
 * head the list with the leads the file gave them in its gold box, and one file lays them loose in a box far
 * higher than the list's window.
 * PICK (rule 24 (1), inside my piece; no line of the plan rules a lead in this form, which is the build's own):
 * WHERE THE FIRST VIEW DOES NOT HOLD TWO OF THE LINES WHOLE AND WOULD, were the strip and the two no farther
 * from what stands over each than the lines' own least gap, the strip and every line stand that near: the
 * strip under what heads the list (or at its top), the lines under the strip, each line under the one before.
 * A lead already that small stays. Every other file stays as composed: the lists that show two lines keep
 * their leads to the half unit, and one that cannot show two however near keeps the file's look. The gap is the
 * file's own, read off its lines; no size changes and no word is laid anew.
 * Easiest to undo: this one call.
 */
function closeGold(strip: LayoutElement, lines: LayoutElement, labels: readonly LayoutElement[], heads: readonly LayoutElement[], room: number): void {
  const [first, second] = labels;
  if (first === undefined || second === undefined) return;
  // A FILE THAT ITSELF LAYS ITS FIRST TWO LINES A LINE LESS A FOOT'S SHARE APART (the keeper's row O3331: the
  // planning's module spreads the lines of a one-list form so, on the computer at the largest Text size, in the
  // strip's forms of a Defeat in a lord's ring and of one with a weapon revealed; no file carried before them
  // held such a room, tests/ui/binders/results-gold-apart.test.ts THE WITNESS) closes up too, though its first
  // view holds two lines: row O1822's rule is of the page, whoever laid the room. PICK (rule 24 (1); the same
  // rule and the same close as above, no new measure). Undo: `apart` out of the condition.
  const apart = second.box![Y]! - footOf(first) >= first.box![H]! * (WHOLE_SHARE - LAST_ROW_SHOWS) - HAIR;
  if (lines.box![Y]! + footOf(second) <= room + HAIR && !apart) return;
  const gaps = labels.slice(1).map((l, i) => l.box![Y]! - footOf(labels[i]!)).filter((g) => g > HAIR);
  if (gaps.length === 0) return;
  const gap = Math.min(...gaps);
  const over = heads.length === 0 ? 0 : Math.max(...heads.map(footOf));
  if (over + gap + strip.box![H]! + gap + first.box![H]! + gap + second.box![H]! > room + HAIR) return;
  strip.box = [strip.box![X]!, Math.min(strip.box![Y]!, over + gap), strip.box![W]!, strip.box![H]!];
  lines.box = [lines.box![X]!, Math.min(lines.box![Y]!, footOf(strip) + gap), lines.box![W]!, lines.box![H]!];
  // Each line goes with what stands in its band (its amount, its picture): from its own top to the next line's.
  const tops = labels.map((l) => l.box![Y]!);
  const all = kids(lines).filter((k) => k.box !== undefined);
  const bands = labels.map((_, i) => all.filter((k) => k.box![Y]! >= tops[i]! - HAIR && (i + 1 === labels.length || k.box![Y]! < tops[i + 1]! - HAIR)));
  let at = 0;
  labels.forEach((label, i) => {
    const up = label.box![Y]! - Math.min(label.box![Y]!, i === 0 ? 0 : at + gap);
    for (const k of bands[i]!) k.box = [k.box![X]!, k.box![Y]! - up, k.box![W]!, k.box![H]!];
    at = footOf(label);
  });
  lines.box = [lines.box![X]!, lines.box![Y]!, lines.box![W]!, Math.max(...all.map(footOf))];
}

/**
 * NO BARE BAND UNDER A LIST THAT HIDES A LINE (the lead's word of Dec 6, 2026, 4:12 PM MT, the second row of
 * reader 6: "on the computer Defeat at 150 keeps Base pay 10 under the fold with about 60 bare rows beneath the
 * list"). The record ends a window of the gold's lines on its last whole line and leaves what is left of the
 * room bare over the sum; the line under the fold never has the room (it would stand there). The window takes
 * that room, down to the block of the sum under it, and its lines stand apart alike in it (`restWhole`, LR494
 * (2)(h): "the rows grow by the same amount till the window's foot is a whole row's foot").
 * PICK (no line gives the room between the lines and the sum where the lines scroll): none over the block of
 * the sum, whose own top keeps its rule's room, as the record's own closest files have it.
 */
function linesToTheSum(home: LayoutElement[], pane: LayoutElement): void {
  if (!kids(pane).some((k) => kids(k).some(isLine))) return;
  const sum = home.find((k) => SUM_BLOCK.test(k.name) && k.box !== undefined && k.hidden !== true);
  if (sum?.box === undefined || !(sum.box[X]! < rightOf(pane) - HAIR && pane.box![X]! < rightOf(sum) - HAIR)) return;
  const bare = sum.box[Y]! - footOf(pane);
  if (bare <= HAIR || !thingsOf(pane).some((t) => t.foot > pane.box![H]! + HAIR)) return;
  pane.box = [pane.box![X]!, pane.box![Y]!, pane.box![W]!, pane.box![H]! + bare];
}

/** The window of the damage's rows that the hint of the first buy made shorter: the composed one, or the one layRing made of a box made shorter. */
const ofTheDamage = (pane: LayoutElement, shorter: ReadonlySet<LayoutElement>): boolean => pane.name === ROWS_WINDOW && (shorter.has(pane) || kids(pane).some((k) => shorter.has(k)));

/**
 * A lord's notches where his bar was moved and made as wide as the list it heads (`sumOutside`): each goes with
 * the bar, as far down and right as the bar went, and further right by ITS GATE'S SHARE of what the bar grew, so
 * it stands where a fill of that share ends as before. (The fill lies in the track's well, which is in from the
 * track's ends by the same room whatever the track's width, src/ui/kit-register.ts `wellOf`: a place at the share
 * s of the well moves by s of what the track grew, and by nothing more.) The shares are the data's, the gates in
 * the plan's order (game-plan/ENEMIES-lords.md l.38), the first the furthest right on a bar that fills from its
 * left; where the file holds another count of notches than the plan has gates, each keeps its own share of the
 * bar's width. A notch keeps its width and its height.
 */
function marksWithBar(marks: readonly LayoutElement[], was: readonly number[], now: readonly number[]): void {
  const shares = views.lordRules.gateShares.order.map(lordGateShare).sort((a, b) => b - a);
  const grew = now[W]! - was[W]!;
  [...marks].sort((a, b) => b.box![X]! - a.box![X]!).forEach((m, n) => {
    const [x, y, w, h] = m.box!;
    const gate = shares.length === marks.length ? shares[n]! : (x! + w! / HALF - was[X]!) / was[W]!;
    m.box = [toHalf(now[X]! + (x! - was[X]!) + grew * gate), now[Y]! + (y! - was[Y]!), w!, h!];
  });
}

/** The lists of the results where they scroll: the sum outside them (`sumOutside`), whole rows at rest in every window (`restWhole`), the fade of a cut edge (`fadeAtFoot`). */
function listsAtRest(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, shorter: ReadonlySet<LayoutElement> = new Set(), holdRows: ((alone: boolean) => void) | null = null): void {
  // The damage's box in one list with its rows holds them (`boxBehindRows`), before the list's rest is laid by it.
  const alone = sumOutside(elements, file, shorter) === true;
  holdRows?.(alone);
  // The two lines of a weapon revealed, together, in the middle of their row: after the words have their lines
  // (the sum beside the list narrows them) and before a window rests on whole things, which reads where they stand.
  for (const row of revealedRows(elements)) layLines(row, kids(row), file, 0, topIn(elements, row) ?? 0);
  const homes = [elements, ...[...each(elements)].map(kids)];
  for (const pane of [...each(elements)].filter((el) => isWindow(el) && el.box !== undefined)) {
    // THE DAMAGE'S OWN WINDOW the hint made shorter (the lead's yes of Dec 6, 2026, 2:41 PM MT: "by my rule of
    // 8:50 AM (what scrolls rests on whole rows): the window of the damage rests on whole rows where the hint made
    // it shorter"): whole rows at its start and its end on every shape, where layRing alone lets its foot show a
    // third of a row (LR494 (2)(h)). It keeps its height: no row of it is given up for a bare band.
    const damage = ofTheDamage(pane, shorter);
    const home = homes.find((l) => l.includes(pane))!;
    linesToTheSum(home, pane);
    if (file.shape === SIDEWAYS || damage) restWhole(pane);
    // EVERY OTHER WINDOW (the lead's word of Dec 6, 2026, 4:12 PM MT, on two rows of reader 6: "by my rule of
    // 8:50 AM (what scrolls rests on whole rows) [...] on the upright phone the fold of the scrolling list cuts
    // the gold total through its figures [...]; at Text 100 a damage row cut"): the computer's, the iPad's and
    // the upright phone's lists rest as the sideways phone's do, the plate of the gold's sum and its note each a thing.
    else if (!shorter.has(pane)) restWhole(pane, true, true);
    // A window the hint of the first buy made shorter than the composer laid it (lineOfTheForm) rests on whole
    // things on every shape (the lead's row (2) of Dec 6, 2026, 8:51 AM MT: "NO ROW CUT THROUGH ITS WORDS at
    // rest"), the plate of the gold's sum and its note each a thing: the plate stands whole where its note is cut.
    else if (shorter.has(pane)) restWhole(pane, true);
    // Where it cannot rest so (two lists side by side: the sideways phone's larger Text sizes, where the sum has
    // no room outside the list), it ends on the top of the highest thing its foot would cut. PICK (no line rules
    // a window of two lists that the hint made shorter): a bare band over the buttons rather than a line cut.
    if (shorter.has(pane) && !damage) {
      const cut = thingsOf(pane, true).filter((t) => t.top < pane.box![H]! - HAIR && t.foot > pane.box![H]! + HAIR);
      if (cut.length > 0) pane.box = [pane.box![X]!, pane.box![Y]!, pane.box![W]!, Math.min(...cut.map((t) => t.top))];
    }
    // A window at rest has given the room under its things to them (restWhole: "a line of words grows by the room
    // under it"): the two lines of a row that stands whole in it are set in the row's middle again. A row the
    // window's foot cuts stays: the window rests on its lines.
    for (const row of revealedRows(kids(pane))) if (row.box !== undefined && row.box[Y]! >= -HAIR && footOf(row) <= pane.box![H]! + HAIR) layLines(row, kids(row), file, 0, topIn(elements, row) ?? 0);
    fadeAtFoot(home, pane, file);
  }
}

/**
 * THE TWO LINES OF A WEAPON REVEALED STAND TOGETHER IN THE MIDDLE OF THEIR ROW (the lead's order of Dec 9, 2026,
 * 6:47 AM MT, (1), on the measures of the words' judge: "taken together they stand LOW", 14 to 19 px on the
 * upright phone at Text 100 and 125): the rows that show the line of the weapon revealed (./g2/row-lines.ts
 * `layLines` sets what such a row carries).
 */
const revealedRows = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter((row) => row.hidden !== true && kids(row).some((k) => k.text_key === REVEALED && k.hidden !== true));

/**
 * What the first defeat's gold can buy (LEAD-RULINGS.md LR58: "The first defeat's results point to what the gold
 * can buy (a rank, or a starter weapon)"). The app's alone, of the save and the data (the apps builder's pure
 * read `walletCovers(save)`; the lead's yes of Dec 6, 2026, 1:23 PM MT to the fact and its name): whether the
 * save held no defeat before this one, and the things the wallet covers as it stands on this screen, in the
 * order Upgrades lists them: a kind of upgrade by its id (the last part of `menu.upgrades.up_<kind>`), a starter
 * gold buys by its weapon's id. Absent on a ride played back or a file bound by hand: the line is not shown.
 */
export interface FirstBuy { firstDefeat: boolean; covers: readonly string[] }
/** The name of a kind of upgrade, by the key's beginning (game-plan/GAME-PLAN-text.md, `menu.upgrades.up_<kind>`), and the blank of the hint. */
const KIND_NAME = 'menu.upgrades.up_';
const HINT_BLANK = 'upgrade';
/**
 * The thing the hint of the first buy names, as it stands in the sentence; null where the hint is not shown.
 * Shown (game-plan/SCREENS-run.md l.1358: "on a player's first defeat on Borderland Keep level 1 at or after the
 * first boss time"; game-plan/GAME-PLAN-text.md l.326: "First defeat only ... the build names a rank or a
 * starter the wallet really covers"): a defeat, the save's first, on the first level of the first land of the
 * data, the wave clock at or after the level's first boss time (the plan's times are the wave clock's, which
 * reaches a boss's time on the tick its warning falls due and stands there through the fight,
 * src/sim/loop/sim.ts), with a wallet that covers a thing.
 * PICK (LR58 and LR318 name no one of several the wallet covers; the lead's word of Dec 6, 2026, 12:56 PM MT:
 * "mine would be the one the shop lists first among those covered, so that the player finds it where the line
 * says"): the first the fact lists.
 * The name stands inside a sentence, in mixed case (game-plan/GAME-PLAN-text.md l.79; the lead's word of 1:02 PM
 * MT): a kind's by the data's `nameInSentence`, a starter's shown name as it stands.
 */
export function firstBuyId(state: State, fact?: FirstBuy | null): string | undefined {
  return state.run.end?.route === 'death' && fact?.firstDefeat && firstDefeatWindow(state) ? fact.covers[0] : undefined;
}

export function firstBuyName(state: State, ui: RunUi): string | null {
  const id = firstBuyId(state, (ui as RunUi & { firstBuy?: FirstBuy }).firstBuy);
  if (id === undefined) return null;
  if (hasKey(KIND_NAME + id)) return nameInSentence(words(KIND_NAME + id));
  return ITEM_IDS.has(id) ? nameOf(id) : null;
}

/** A button of the results' foot: a main or a second action that says its words by a key. */
const isButton = (el: LayoutElement): boolean => el.box !== undefined && el.text_key !== undefined && (el.role === 'primary' || el.role === 'secondary');
/**
 * The hint of the first buy in a file that holds none: a defeat inside a ring (the lead's word of Dec 6, 2026,
 * 1:02 PM MT: "RULED: the hint is carried into defeat_boss_ring too, under the plate of UPGRADES as in
 * defeat_standard (SCREENS-run.md l.1358 names the time of the defeat, not the layout)"; his yes of 1:23 PM MT:
 * "The laying of the three buttons of defeat_boss_ring as defeat_standard lays them, with the list ending that
 * much higher: YES").
 * The ring's files lay their buttons with no room for the line (on the upright phone 8 units stand between
 * UPGRADES and MAIN MENU and the line asks 17; in the rows of the others the plates end 6 units over the
 * group's foot). So the buttons stand as the form of the same family and Text size lays them, in its boxes and
 * at its sizes, with the form's line under the plate of UPGRADES (LR489: the plate is as wide as the line asks,
 * and the two together take the room of a `second2`); the data builder's fit of every fill in the form's box
 * (tests/data/first-buy-hint-fit.test.ts) holds here, the box being the form's.
 * PICK (the form's panel is not the ring's at one Text size of the sideways phone): the foot of the group stands
 * where the foot of the ring's own buttons stood.
 * PICK (what the things over the buttons give is ruled by "the list ending that much higher" alone): everything
 * of the page that ended in the room the buttons now take, or as near over them as the file keeps its lowest,
 * ends higher by what the buttons' top rose: a window that scrolls, a bare ground and the box of the damage's
 * rows are shorter by it (rows that pass their box make it a window, layRing); a block of words (the gold's sum)
 * stands higher by it, and a window over it that it would then meet ends on its top. Returns the windows made
 * shorter: they rest on whole things (listsAtRest).
 * Nothing is done where the form holds no line, or the buttons of the two are not the same.
 */
function lineOfTheForm(elements: LayoutElement[], like: LayoutFile | null, file: Pick<LayoutFile, 'shape' | 'text_scale'>): LayoutElement[] {
  const shorter: LayoutElement[] = [];
  const line = like?.elements.find((el) => el.text_key === HINT && el.box !== undefined);
  if (like === null || line?.box === undefined) return shorter;
  const own = elements.filter(isButton);
  const theirs = own.map((b) => like.elements.find((el) => isButton(el) && el.text_key === b.text_key));
  if (own.length === 0 || theirs.includes(undefined) || like.elements.filter(isButton).length !== own.length) return shorter;
  // The plate the line stands under: the form's button over the line, the nearest to it.
  const overLine = theirs.filter((b) => b!.box![X]! < rightOf(line) - HAIR && line.box![X]! < rightOf(b!) - HAIR && footOf(b!) <= line.box![Y]! + HAIR);
  const plate = own[theirs.indexOf(overLine.sort((a, b) => footOf(b!) - footOf(a!))[0])];
  if (plate === undefined) return shorter;
  const down = Math.max(...own.map(footOf)) - Math.max(footOf(line), ...theirs.map((b) => footOf(b!)));
  const wasTop = Math.min(...own.map((b) => b.box![Y]!));
  // THE SIDEWAYS PHONE AT A LARGER TEXT SIZE KEEPS ITS OWN BUTTONS (the lead's yes of Dec 6, 2026, 2:14 PM MT:
  // "the sideways phone at Text 125 and 150 in a ring keeps its own buttons and the line stands under its own
  // UPGRADES"): the form's line takes two lines of words there, and with the form's buttons the list over them
  // showed only its heads. The ring's file leaves no room under its buttons, so the three rise by the height of
  // the line and no more. PICK (no line rules the width of a line under a plate narrower than its words): the
  // line stands in ONE line of words about the middle of the plate of UPGRADES, as wide as the row of the
  // buttons lets it be on both sides of that middle, its foot where the buttons' foot stood.
  const keeps = file.shape === SIDEWAYS && file.text_scale > Math.min(...rules.text_scales);
  const tall = lineOf(line, file);
  const top = keeps ? wasTop - tall : Math.min(...theirs.map((b) => b!.box![Y]!)) + down;
  const give = wasTop - top;
  if (give > HAIR) {
    const over = elements.filter((el) => el.box !== undefined && !own.includes(el) && footOf(el) <= wasTop + HAIR);
    const room = wasTop - Math.max(...over.map(footOf));
    const band = over.filter((el) => footOf(el) > top - room + HAIR);
    for (const el of band) {
      const shrinks = el.box![H]! > give && (isWindow(el) || kids(el).length === 0 || kids(el).some(isRow));
      // The damage's rows are told too, by their window or by the box that holds them (layRing makes that box a
      // window where the rows pass it): their window rests on whole rows (listsAtRest).
      if (shrinks) { el.box![H] = el.box![H]! - give; if (isWindow(el) || kids(el).some(isRow)) shorter.push(el); continue; }
      const was = el.box![Y]!;
      el.box![Y] = was - give;
      for (const o of over) {
        if (band.includes(o) || !isWindow(o) || footOf(o) > was + HAIR || footOf(o) <= el.box![Y]! + HAIR) continue;
        if (o.box![X]! < rightOf(el) - HAIR && el.box![X]! < rightOf(o) - HAIR) { o.box![H] = el.box![Y]! - o.box![Y]!; shorter.push(o); }
      }
    }
  }
  const laid = structuredClone(line);
  delete laid.hidden;
  if (keeps) {
    const [left, right, foot] = [Math.min(...own.map((b) => b.box![X]!)), Math.max(...own.map(rightOf)), Math.max(...own.map(footOf))];
    const middle = plate.box![X]! + plate.box![W]! / HALF;
    const half = Math.min(middle - left, right - middle);
    for (const b of own) b.box = [b.box![X]!, b.box![Y]! - give, b.box![W]!, b.box![H]!];
    laid.box = [middle - half, foot - tall, half * HALF, tall];
    laid.lines = 1;
  } else {
    own.forEach((b, i) => {
      const form = theirs[i]!;
      b.box = [form.box![X]!, form.box![Y]! + down, form.box![W]!, form.box![H]!];
      if (form.size !== undefined) b.size = form.size;
    });
    laid.box = [line.box[X]!, line.box[Y]! + down, line.box[W]!, line.box[H]!];
  }
  elements.splice(elements.indexOf(plate) + 1, 0, laid);
  return shorter;
}

/**
 * THE DEEDS' LINES AND THE THINGS WON (the keeper's row O1789; game-plan/GAME-PLAN-systems.md l.531: a deed's count
 * shows "as a line on Results when it moves"; game-plan/SCREENS-run.md l.822: "`Mount won: {mount}`, `{land} is
 * open.`, `Weapon revealed: {weapon}` with its price line, and `Look won: {look}` stand in one strip directly
 * under the title and the header's values ... No cap on their number (LR371). `{achievement}: {done} of {count}`
 * lines are detail: all of them, no cap, in `small`, after the gold lines, in the rows that scroll; a look that an
 * achievement pays is a thing won and stands in the strip (LR372)"; l.861, of the Defeat: the strip stands "as on
 * Victory, with any `Look won: {look}` line (LR371)").
 * The moments of a screen that are the form of them, by the screen's id (pipeline/compose/moments/defeat.py,
 * victory.py: the planning's own module with the samples of its moments `victory_achievement_lines` and
 * `victory_lord_unlocks`). `DEEDS_FORM` holds the row of a deed's line. `WON_FORMS` holds, for a moment the road
 * names, the moments that are it with one thing more in its strip, with two, and on: the composer's own answer
 * for the room each count leaves. No road names any of them (src/ui/flow.ts): the binder takes them as it takes
 * the rows of `ROWS_FORM`.
 */
export const DEEDS_FORM: Readonly<Record<string, string>> = { defeat: 'defeat_deed_lines_not_approved', victory: 'victory_deed_lines_not_approved' };
/** The strips' forms, by the moment each is laid over: the first with one thing more, the next with two, and on, as the composer named them. */
export const WON_FORMS: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
  defeat: {
    [ROWS_FORM]: ['defeat_look_won_not_approved'],
    // The road's other moments of a Defeat, each with the look a deed paid in its strip (the keeper's row O3331).
    defeat_boss_ring: ['defeat_boss_ring_won_1_not_approved'],
    defeat_lord_ring: ['defeat_lord_ring_won_1_not_approved'],
    defeat_weapon_revealed: ['defeat_weapon_revealed_won_1_not_approved'],
  },
  victory: {
    victory_first_clear: ['victory_first_clear_won_1_not_approved', 'victory_first_clear_won_2_not_approved', 'victory_first_clear_won_3_not_approved', 'victory_first_clear_won_4_not_approved'],
    victory_unopened_chests: ['victory_unopened_chests_won_1_not_approved', 'victory_unopened_chests_won_2_not_approved', 'victory_unopened_chests_won_3_not_approved', 'victory_unopened_chests_won_4_not_approved'],
    // The two lines of a weapon revealed stand in that strip already: the composer lays one thing fewer beside them.
    victory_weapon_revealed: ['victory_weapon_revealed_won_1_not_approved', 'victory_weapon_revealed_won_2_not_approved', 'victory_weapon_revealed_won_3_not_approved'],
  },
};
/**
 * The moments that are forms alone: carried for the binder and named by no road (src/ui/flow.ts). The row's form
 * is never a tree a player sees (the composer lays its sum in the sideways phone's list, which the page's own
 * form does not), and it has no file under the save's banner; a strip's is, laid over its moment, and each is
 * carried once more for the room under each banner (the keeper's row O3331; ./g2/banner-room.ts `roomedMoment`).
 */
const STRIP_FORMS: readonly string[] = Object.values(WON_FORMS).flatMap((by) => Object.values(by).flat());
export const SETTLED_FORMS: readonly string[] = [
  ...Object.values(DEEDS_FORM),
  ...STRIP_FORMS,
  ...STRIP_FORMS.flatMap((strip) => (Object.keys(BANNER_FORM) as (keyof typeof BANNER_FORM)[]).map((trouble) => roomedMoment(strip, trouble))),
];
/**
 * THE RING A KNIGHT FELL IN, A BOSS'S OR A LORD'S (the keeper's row O1789; game-plan/GAME-PLAN-exact-rules.md l.105,
 * G7: "Defeat shows that name and exact remaining health bar, with phase marks if it was a lord";
 * game-plan/GAME-PLAN-text.md l.324, `run.defeat.ring_heading`, "{boss}", "Boss whose ring the knight fell in";
 * l.325, `run.defeat.ring_heading_lord`, "{boss}, Phase {phase} of {phases}", "Lord, with its phase marks on the
 * bar"; game-plan/SCREENS-run.md l.870: "with both phase notches (`2/3` and `1/3`) and phase reached for a lord").
 * The planning composed a moment of its own for the lord's (research/round7/compose/screens/defeat.py,
 * `defeat_lord_ring`): the heading has the room of the longer words and the bar wears its notches where the
 * composer laid them, at the gates' shares of the track's well. It is no boss's file with two shapes more (in the
 * upright phone its heading has a line more and its bar stands lower), so the road names it (src/ui/flow.ts) and
 * nothing is laid over the boss's file here.
 * A fight is a lord's where it has more than one phase, as the HUD's bar reads it (src/ui/binders/boss_bar.ts,
 * `phasesOf`; contract 3, B1, src/sim/contract/types.ts: "the phase the fight is in, from 1, and how many it has
 * ... Absent = 1 and 1, a boss or a giant. The bar's notches read `phases`").
 * The words follow the fight and the notches the file: a file bound with the other kind of fight (no road does
 * it; a test's walk may) says the fight's own heading, and a lord's file with a boss's fight shows no notch.
 */
export const RING_MOMENTS = { boss: 'defeat_boss_ring', lord: 'defeat_lord_ring' } as const;
export const RING_HEADING = 'run.defeat.ring_heading';
export const RING_HEADING_LORD = 'run.defeat.ring_heading_lord';
/** The bar of the fight a knight fell in and its fill, by the composed files' own names of them. */
export const RING_BAR = 'boss health bar';
export const RING_FILL = 'boss health bar fill';
/** The notches of a lord's bar, by the composed files' own names of them (`phase notch at <the gate's share>`). */
export const NOTCH = /^phase notch /;
/** The phases of a fight that has no phases (the contract's "Absent = 1 and 1"): no number of the game. */
const ONE_PHASE = 1;
/** The moment of a Defeat inside a formed ring, by the fight that stands in the state: the lord's where it has phases, else the boss's. */
export function ringMoment(state: State): string {
  return phasesOf(state.boss, fightOf(state)) > ONE_PHASE ? RING_MOMENTS.lord : RING_MOMENTS.boss;
}
/** The lines of the strip that a settlement writes, by their keys, in the strip's order (game-plan/GAME-PLAN-text.md l.315, l.316, l.317), and the deed's line (l.318). */
export const MOUNT_WON = 'run.result.mount_won';
export const LAND_OPEN = 'run.result.land_open';
export const LOOK_WON = 'run.result.look_won';
export const MOVED = 'run.result.achievement_moved';
const WON_KEYS: readonly string[] = [MOUNT_WON, LAND_OPEN, LOOK_WON];
/** The group of the deeds' lines, by the composed files' own name of it. */
export const DEED_LINES = 'achievement lines';
/** The forms a result is bound with: the rows of the damage, the row of a deed's line, and the strips of the file's own moment, the first with one thing more (`WON_FORMS`; none for a moment that has none). */
export interface ResultForms { rows: LayoutFile | null; deeds: LayoutFile | null; won: readonly (LayoutFile | null)[] }
/** A line under the gold's: its key and its blanks. */
interface Said { key: string; vars: Record<string, string> }
interface Placed { el: LayoutElement; home: LayoutElement[]; holder: LayoutElement | null }
function placeOf(home: LayoutElement[], test: (el: LayoutElement) => boolean, holder: LayoutElement | null = null): Placed | null {
  for (const el of home) {
    if (test(el)) return { el, home, holder };
    const deeper = el.children === undefined ? null : placeOf(el.children, test, el);
    if (deeper !== null) return deeper;
  }
  return null;
}
const abreast = (a: LayoutElement, b: LayoutElement): boolean => a.box![X]! < rightOf(b) - HAIR && b.box![X]! < rightOf(a) - HAIR;

/**
 * THE THINGS WON STAND IN THE STRIP, and what is said under the gold's lines is returned.
 * The things, in the strip's order: the mount a lord's first fall gave, the land it opened, each look a deed made
 * whole paid (game-plan/SCREENS-run.md l.822 names them in that order; the planning's `victory_lord_unlocks` lays
 * the mount over the land).
 * A file whose moment has strips of its own (`forms.won`), bound for a ride that won things: THE TREE IS THE
 * FORM'S of as many things, whole: the composer's own answer for that room (the strip under the header's values;
 * the boxes, the buttons and the lists where its module lays them for it), bound as every other file is. Its
 * strip's lines take the ride's things, each its key and its words.
 * PICK (rule 24 (1); l.822: "No cap on their number", and the composer lays a file for each count): the forms
 * end at a count (pipeline/compose/moments/victory.py `OVER`); a ride that won more takes the last, and the
 * things past its lines HEAD THE DEEDS' LINES, in their row, so the player is told of each on the screen that
 * settled it. So does every thing won where no form of the file's own room has come (`forms.won` empty). Undo:
 * `rest` below empty, and those things are said nowhere on the results. NOT WHAT l.822 ASKS ("They are never in
 * the scrolling rows") for a count past the last form: the cure is a form of that count, not a line of this
 * function.
 * EVERY MOMENT A ROAD NAMES HAS ITS STRIPS, in the calm room and under each banner (the keeper's row O3331;
 * `WON_FORMS`, `bindEnded`): the Defeat inside a ring, a boss's or a lord's, and with a weapon revealed too.
 * A file that holds a line of the kind and a ride that won none: the sample's thing is not shown as this ride's.
 */
function layWon(elements: LayoutElement[], forms: ResultForms, settled: Settled | null, discovery: readonly Said[]): Said[] {
  // The unopened-chest layout owns the gold breakdown but has no dedicated discovery strip.
  // Reserve its first two reward rows for the same name and price as a normal first find.
  const combined = discovery.length > 0 && byKey(elements, 'run.result.ground_chests').length > 0 && byKey(elements, REVEALED).length === 0;
  const things: Said[] = [
    ...(combined ? discovery : []),
    ...(settled?.mounts ?? []).map((mount) => ({ key: MOUNT_WON, vars: { mount: nameOf(mount) } })),
    ...(settled?.lands ?? []).flatMap((code) => LANDS.filter((land) => land.code === code).map((land) => ({ key: LAND_OPEN, vars: { land: land.name } }))),
    ...(settled?.looks ?? []).map((look) => ({ key: LOOK_WON, vars: { look: nameOf(look) } })),
  ];
  const own = (): LayoutElement[] => [...each(elements)].filter((el) => el.text_key !== undefined && WON_KEYS.includes(el.text_key));
  const form = things.length === 0 ? undefined : forms.won[Math.min(things.length, forms.won.length) - Number(true)];
  if (form !== undefined && form !== null && own().length === 0) elements.splice(0, elements.length, ...structuredClone(form.elements));
  const lines = own();
  lines.forEach((el, i) => {
    const thing = things[i];
    if (thing === undefined) { el.hidden = true; return; }
    el.text_key = thing.key;
    el.vars = thing.vars;
    if (thing.key === REVEALED_PRICE) {
      const small = byKey(elements, 'run.result.collected')[0];
      if (small?.size !== undefined && small.style !== undefined) { el.size = small.size; el.style = small.style; }
    }
  });
  return things.slice(lines.length);
}

/**
 * THE DEEDS' LINES, UNDER THE GOLD'S LINES, WHERE THE GOLD'S LINES SCROLL. Every deed whose count the settlement
 * moved has its line, none capped; a deed made whole has it too, beside its look (the planning's own sample,
 * `victory_achievement_lines`: "Unscathed: 1 of 1" under "Look won"). The count is the account's, never over the
 * deed's target.
 * THE ROW is the form's (`forms.deeds`: its style, its size, its lines), as wide as the gold's lines, as high as
 * its own words ask at the file's Text size (src/ui/own-words.ts `needOf`); the room over the first and between
 * two are the form's own (from what stands over its group to the group; from its first row to its second).
 * WHERE THEY STAND. The planning's module lays them after the gold's lines, over the sum, on the computer and the
 * iPad, and under the sum on the two phones. HERE: after the gold's lines, as rows of their group, on the
 * computer, the iPad AND THE SIDEWAYS PHONE; under the sum, as the module has them, on the upright phone.
 * PICK (rule 24 (1); the sideways phone's sum stands OUTSIDE its list here, by the lead's word of Dec 6, 2026,
 * 10:44 AM MT, `sumOutside`, a form the module does not lay; l.822 asks the lines "after the gold lines, in the
 * rows that scroll"): there the lines scroll with the gold's lines over the sum that stays on the page. Undo:
 * the word `SIDEWAYS` in `under`.
 * THE ROOM. In a list that scrolls, what begins under the line they open at goes down by their height and a
 * ground behind them grows by it. On a page (the computer, the iPad at the first Text size) they stand in the
 * room the file keeps between the gold's lines and the sum; where that room is too little the lines and they are
 * ONE WINDOW THAT SCROLLS, to the sum's top, as the module itself lays them there (`LINES_WINDOW`, the name of
 * its own window) and as `sumOutside` lays the gold's lines of the sideways phone; `listsAtRest` rests it on
 * whole lines. Nothing is done where the form or the gold's lines are not found.
 */
function layDeedLines(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, form: LayoutFile | null, said: readonly Said[]): void {
  // A file that holds the sample's lines (the form itself, which no road names): the sample's deeds are not shown as this ride's.
  for (const el of each(elements)) if (el.name === DEED_LINES && kids(el).some((k) => k.text_key === MOVED)) el.hidden = true;
  if (form === null || said.length === 0) return;
  const theirs = placeOf(form.elements, (el) => el.name === DEED_LINES && el.box !== undefined);
  const mine = placeOf(elements, (el) => BOX_PARTS[2]!.test(el.name) && el.box !== undefined && el.hidden !== true);
  const models = theirs === null ? [] : kids(theirs.el).filter((k) => k.text_key === MOVED && k.box !== undefined).sort((a, b) => a.box![Y]! - b.box![Y]!);
  const [model, next] = models;
  if (theirs === null || mine === null || model === undefined) return;
  // The form's own rooms: over its group, and between two of its rows.
  const over = theirs.home.filter((k) => k !== theirs.el && k.box !== undefined && k.hidden !== true && hasWords(k) && abreast(k, theirs.el) && footOf(k) <= theirs.el.box![Y]! + HAIR).sort((a, b) => footOf(b) - footOf(a))[0];
  const lead = over === undefined ? 0 : theirs.el.box![Y]! - footOf(over);
  const gap = next === undefined ? lead : next.box![Y]! - footOf(model);
  const lines = mine.el;
  const wide = lines.box![W]!;
  const rows = said.map(({ key, vars }) => {
    const row = structuredClone(model);
    row.text_key = key;
    row.vars = vars;
    row.name = `detail ${words(key, vars)}`;
    row.box = [0, 0, wide, model.box![H]!];
    const need = needOf(row, file);
    if (need !== null) { row.box = [0, 0, wide, need.height]; if (need.lines > (row.lines ?? 1)) row.lines = need.lines; }
    return row;
  });
  const stack = (from: number): number => {
    let at = from;
    for (const row of rows) { row.box = [0, at, wide, row.box![H]!]; at += row.box[H]! + gap; }
    return at - gap;
  };
  const down = (k: LayoutElement, by: number): void => { k.box = [k.box![X]!, k.box![Y]! + by, k.box![W]!, k.box![H]!]; };
  // UNDER THE SUM, in the one list of the upright phone.
  const sum = placeOf(elements, (el) => SUM_BLOCK.test(el.name) && el.box !== undefined && el.hidden !== true);
  const under = over !== undefined && SUM_BLOCK.test(over.name) && file.shape !== SIDEWAYS;
  if (under && sum !== null && sum.home === mine.home && sum.holder !== null && isWindow(sum.holder)) {
    const tall = stack(0);
    const line = footOf(sum.el);
    for (const k of sum.home) if (k.box !== undefined && k.box[Y]! >= line - HAIR) down(k, lead + tall);
    sum.home.splice(sum.home.indexOf(sum.el) + 1, 0, { name: DEED_LINES, box: [lines.box![X]!, line + lead, wide, tall], children: rows });
    return;
  }
  // AFTER THE GOLD'S LINES, as rows of their group.
  const shown = kids(lines).filter((k) => k.hidden !== true && k.box !== undefined);
  const was = lines.box![H]!;
  const tall = stack((shown.length === 0 ? 0 : Math.max(...shown.map(footOf))) + lead);
  const line = lines.box![Y]! + was;
  lines.children = [...kids(lines), ...rows];
  lines.box = [lines.box![X]!, lines.box![Y]!, wide, tall];
  if (mine.holder !== null && isWindow(mine.holder)) {
    for (const k of mine.home) {
      if (k === lines || k.box === undefined || !abreast(k, lines)) continue;
      if (k.box[Y]! >= line - HAIR) down(k, tall - was);
      else if (footOf(k) >= line - HAIR && k.box[X]! <= lines.box[X]! + HAIR && rightOf(k) >= rightOf(lines) - HAIR) k.box = [k.box[X]!, k.box[Y]!, k.box[W]!, k.box[H]! + tall - was];
    }
    return;
  }
  const below = mine.home.find((k) => SUM_BLOCK.test(k.name) && k.box !== undefined && k.hidden !== true && abreast(k, lines) && k.box[Y]! >= line - HAIR);
  if (below === undefined || footOf(lines) + lead <= below.box![Y]! + HAIR) return;
  const box = mine.home.find((k) => BOX_PARTS[0]!.test(k.name) && k.box !== undefined);
  const right = box === undefined ? rightOf(lines) : rightOf(box);
  const pane: LayoutElement = { name: LINES_WINDOW, clip: 'y', box: [lines.box[X]!, lines.box[Y]!, Math.min(right - lines.box[X]!, wide + barOf(file) + barOf(file)), below.box![Y]! - lines.box[Y]!], children: [lines] };
  lines.box = [0, 0, wide, tall];
  mine.home.splice(mine.home.indexOf(lines), 1, pane);
}

function bindResults(elements: LayoutElement[], state: State, ui: RunUi, file: Pick<LayoutFile, 'shape' | 'text_scale'>, forms: ResultForms): void {
  const end = state.run.end;
  if (end === null) return;
  const like = forms.rows;
  // What the settlement of this ride moved (./g2/settled.ts): the things it won stand in the strip, before a line of the file is read.
  const settled = settledOf(ui);
  const found = ui.revealedNow;
  const price = found === undefined ? null : ITEMS.find((i) => i.id === found)?.price ?? null;
  const discovery: Said[] = [];
  if (found !== undefined) discovery.push({ key: REVEALED, vars: { weapon: nameOf(found) } });
  if (price !== null) discovery.push({ key: REVEALED_PRICE, vars: { price: count(price) } });
  const told = layWon(elements, forms, settled, discovery);
  // The hint of the first buy: what it names, and its place in a file that holds none (a defeat inside a ring).
  const buy = firstBuyName(state, ui);
  const shorter = new Set(buy !== null && !elements.some((el) => el.text_key === HINT) ? lineOfTheForm(elements, like, file) : []);
  // TIME is the ride's own length, on Victory and Defeat alike (the lead's ruling of Dec 6, 2026, 7:25 AM MT, (b);
  // game-plan/SCREENS-run.md l.806: "`16:59` total run time ... with a `119 s` lord fight"; LR68): the tick of
  // the ride's end, not the wave clock, which stands still through a boss's warning and fight
  // (src/sim/contract/types.ts, Clock). A tick under a hand, a chest or Pause is none, by the rules' own count.
  setText(named(elements, 'stat TIME value'), clockText(end.tick));
  setText(named(elements, 'stat KILLS value'), count(end.kills));
  setText(named(elements, 'stat LEVEL value'), count(end.runLevel));
  // Each stat's value has the room of its own words (roomForStat).
  for (const plate of each(elements)) for (const value of kids(plate)) if (STAT_VALUE.test(value.name)) roomForStat(plate, value, file);
  // Damage by weapon: the sample's rows are the places, the run's weapons fill them, the most damage first.
  // A place is the row itself, which holds its parts: its plate (`damage row plate <name>`) is named alike and is
  // no place of its own (counted as one, every second weapon was handed to a plate and never shown).
  const rows = [...each(elements)].filter((el) => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0);
  // The damage's box behind them in one list that scrolls: what the file keeps under its rows (`boxBehindRows`).
  const holdRows = boxBehindRows(elements);
  // The form of a file whose rows hold a picture and a damage a second is its own, as the file has it.
  const own = rowForm({ elements });
  // A defeat inside a ring stands at the widths of its form (boxesOfTheForm): a file whose rows hold no picture and no
  // damage a second (a boss's ring), and a file that holds the fight's bar with rows that hold both (a lord's ring).
  if (like !== null && rowForm(like) !== null && (named(elements, RING_BAR) !== null || rows.every((row) => !kids(row).some(isArt) && !kids(row).some(isRate)))) boxesOfTheForm(elements, rows, like);
  const receipt = receiptOf(state);
  const lines = goldLines(state) ?? {};
  const gave = new Set<LayoutElement>();
  for (const strip of each(elements)) {
    const list = kids(strip);
    list.forEach((el, i) => {
      if (el.text_key === undefined || !(el.text_key in lines) || !el.name.startsWith('line ')) return;
      if (el.text_key === 'run.result.survival_bonus') el.vars = { n: receipt?.quarters ?? state.gold.quarters };
      const amount = lines[el.text_key];
      const value = list[i + 1];
      if (isAmount(value)) setText(value, amount === undefined ? NO_VALUE : count(amount));
      // "`First clear bonus` (when earned)" (game-plan/SCREENS-run.md l.818; exact rules F6, l.89: "A completed
      // clear pays replay rewards without another first-clear bonus"; row O3250): where the settlement owes none,
      // the line and its amount are not drawn. PICK (the plan names no place for the lines when it leaves): it is
      // the list's last line; its holder ends as much higher as the two stood under its other lines (`fadeAtFoot`
      // reads the holder's foot: no band under a list for a line not drawn); nothing else is moved. UNDO: this block.
      if (el.text_key === 'run.result.first_clear_bonus' && !(amount !== undefined && amount > 0)) {
        const foot = (): number => Math.max(0, ...list.filter((k) => k.hidden !== true && k.box !== undefined).map(footOf));
        const was = foot();
        for (const gone of [el, value]) if (gone === el || isAmount(gone)) gone.hidden = true;
        if (strip.box !== undefined) strip.box = [strip.box[X]!, strip.box[Y]!, strip.box[W]!, strip.box[H]! - (was - foot())];
      }
    });
    // Every amount of the list has the room of its own words (roomForAmounts).
    if (list.some((el, i) => el.text_key !== undefined && el.text_key in lines && el.name.startsWith('line ') && isAmount(list[i + 1]))) for (const label of roomForAmounts(list, file)) gave.add(label);
  }
  // On narrow results the purse note can be below the fold. Identify
  // the temporary payout on its existing strip, beside the reward rows.
  if (byKey(elements, 'menu.save.cannot_save').length) {
    for (const strip of byKey(elements, 'run.result.gold')) setText(strip, 'UNSAVED GOLD');
  }
  const total = named(elements, 'total gold amount');
  if (total) { delete total.text; total.text_key = 'run.chest.gold'; total.vars = { amount: count(receipt?.total ?? end.bankedGold) }; }
  // Upgrades can spend the award while the result remains open, even across a reload.
  const purse = (ui as RunUiFacts).resultPurse;
  if (purse !== undefined) for (const note of byKey(elements, 'run.result.banked')) {
    note.text_key = 'run.result.purse';
    note.vars = { amount: count(purse) };
  }
  // The run's weapons fill the rows, the most damage first.
  const dealt = Object.entries(state.stats.damageByWeapon).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  // The six sample rows cover weapon slots, not the whole damage ledger.
  // Repeat the last unhighlighted row before layRing measures the scroll area.
  if (dealt.length > rows.length) {
    const last = rows[rows.length - 1], previous = rows[rows.length - 2];
    if (last?.box && previous?.box) {
      const holder = [...each(elements)].find(el => kids(el).includes(last));
      const pitch = last.box[Y]! - previous.box[Y]!;
      const count = rows.length;
      for (let i = count; holder && i < dealt.length; i++) {
        const extra = structuredClone(last);
        extra.box![Y] = last.box[Y]! + (i - count + 1) * pitch;
        for (const part of each([extra])) part.name += ' ' + i;
        kids(holder).push(extra);
        rows.push(extra);
      }
    }
  }
  // A file whose rows hold no picture and no damage a second (a defeat inside a ring) takes them of the form;
  // one whose rows hold them is laid by the same rule, about its own form.
  const ring = ringParts(rows, dealt.length, like, own);
  rows.forEach((row, i) => {
    const got = dealt[i];
    if (got === undefined) { row.hidden = true; return; }
    const [item, damage] = got;
    const slot = state.build.weapons.find((s) => s.item === item);
    const heldS = slot === undefined ? 0 : (end.tick - slot.since) / stepHz();
    const shown = shownItem(slot ?? { item });
    const line = mountLineOf(item);
    for (const k of kids(row)) {
      if (/^damage name /.test(k.name)) setText(k, line === undefined ? nameOf(shown) : words(MOUNT_ROW, { element: words(`card.element.${line}`) }));
      else if (k.text_key === 'run.result.damage_dps') { if (heldS > 0) k.vars = { dps: rateText(damage, heldS) }; else k.hidden = true; }
      else if (/^damage (?!art |row )/.test(k.name) && k.text !== undefined) setText(k, totalText(damage));
      // PICK (K5, the lead's ruling of Dec 5, 2026, 5:35 AM MT: "On a results row with no picture of its own
      // (a mutation's line) the picture's place is left EMPTY: no dark box, no plate, no ring; the row's rule,
      // name and total stand where the others' do"; game-plan/SCREENS-run.md, Screens 12 and 13, name no
      // picture for a line): a thing the list counts that is no item with a picture (src/ui/item-art.ts,
      // ITEM_IDS: the rules count a mutation line's damage under an id of its own, src/sim/weapons/frame.ts,
      // mutationId) shows none, as the composing's own row with no picture stands (the rows "–" of the
      // carried files of Defeat). A mutation line's row shows the mark of its element there (row O1487, `layMark`):
      // the kit's piece alone, no dark box, no plate and no ring under it.
      else if (k.picture !== undefined && !ITEM_IDS.has(shown)) { if (line === undefined) k.hidden = true; else layMark(k, line); }
      // The row's picture is its weapon's own, in the form it was held in (the place's is its sample's).
      else showItem(k, shown);
    }
  });
  // Every weapon's damage has the room of its own words (roomForDamage).
  // The ring's rows are laid about their own words (layRing); every other weapon's damage has the room of its own words (roomForDamage).
  if (ring !== null) layRing(elements, ring, file);
  for (const name of roomForDamage(rows.filter((row) => row.hidden !== true && ring?.rows.some((r) => r.row === row) !== true), file)) gave.add(name);
  // Words that gave way and now ask another line: the row grows, what stands under it moves down.
  if (gave.size > 0) growOwnWords(elements, file, (el) => gave.has(el));
  // The ring heading of a defeat inside a boss's ring: the boss's shown name and what was left of its health (exact-rules G7).
  const fight = receipt?.fight ?? null;
  if (fight !== null) {
    // A lord's ring (`ringMoment`): his name with the phase he stood in, and his bar's notches; a boss's: its name alone and none.
    const boss = state.boss !== null && state.boss.fight === fight.fight ? state.boss : null;
    const phases = phasesOf(boss, boss === null ? null : fightOf(state));
    const lord = phases > ONE_PHASE;
    for (const el of [...byKey(elements, RING_HEADING), ...byKey(elements, RING_HEADING_LORD)]) {
      el.text_key = lord ? RING_HEADING_LORD : RING_HEADING;
      el.vars = lord ? { boss: nameOf(fight.card), phase: boss?.phase ?? ONE_PHASE, phases } : { boss: nameOf(fight.card) };
    }
    if (!lord) for (const el of each(elements)) if (NOTCH.test(el.name)) el.hidden = true;
    const bar = named(elements, RING_FILL);
    if (bar) bar.amount = share(fight.hp, fight.maxHp);
  }
  // The weapon this run was the first to reveal, and the price the Store sells it at (exact-rules l.71, E3;
  // game-plan/GAME-PLAN-text.md l.313, l.314: the catalogue's own price row, as src/ui/binders/store.ts reads it).
  // A file that holds the two lines and a run that revealed nothing: the sample's weapon is not shown as this run's.
  for (const key of [REVEALED, REVEALED_PRICE]) {
    const line = discovery.find(row => row.key === key);
    for (const el of byKey(elements, key)) { if (line === undefined) el.hidden = true; else el.vars = line.vars; }
  }
  // The hint of the first buy: shown on the first defeat alone, naming a thing the wallet covers (firstBuyName).
  for (const el of byKey(elements, HINT)) { if (buy === null) el.hidden = true; else { delete el.hidden; el.vars = { [HINT_BLANK]: buy }; } }
  // NEXT LEVEL and UPGRADES are live, as composed (game-plan/SCREENS-run.md l.823, l.1358): the app opens the
  // next level's Loadout and the Upgrades (src/app/core.ts; game-plan/GAME-PLAN-exact-rules.md l.89, F6; l.174).
  // A lord's level (contract 3, B4: the state holds the lord whose victory locked, stats.lordKilled): the main
  // button reads CONTINUE and never opens a level (game-plan/GAME-PLAN-exact-rules.md l.89, F6; LR374).
  // What it opens is the app's (src/app/core.ts): the mount's reveal on a first win, then the World Map.
  if (state.stats.lordKilled !== undefined) for (const el of byKey(elements, NEXT)) el.text_key = CONTINUE;
  // The deeds whose count the settlement moved, each with its line under the gold's lines (`layDeedLines`), before the lists are laid at rest.
  const moved = (settled?.deeds ?? []).flatMap(({ deed, done }): Said[] => {
    const target = deedTarget(deed);
    return target === null ? [] : [{ key: MOVED, vars: { achievement: nameOf(deed), done: count(Math.min(done, target)), count: count(target) } }];
  });
  layDeedLines(elements, file, forms.deeds, [...told, ...moved]);
  // A loan is discovered even when the player passes on the card. Its
  // picture then has no damage row. Keep the name and price together,
  // using only spare space on the name line for the Loadout artwork.
  const reveal = found && end.route === 'clear' ? placeOf(elements, k => k.text_key === REVEALED && !k.hidden) : null;
  if (found && reveal && reveal.el.box) {
    const box = reveal.el.box;
    const side = box[H]!;
    const gap = side / 5;
    const wide = wordWidth(reveal.el, file) ?? Math.max(8 * side, box[W]! - side - gap * 2);
    if (side > 0 && wide + side + gap * 2 <= box[W]!) {
      const left = box[X]! + (box[W]! - wide - side - gap * 2) / 2;
      reveal.home.push({ name: 'revealed weapon picture', picture: composedPicture(found), fit: 'contain',
        box: [left, box[Y]!, side, side] });
      box[X] = left + side + gap;
      box[W] = wide + gap;
    }
  }
  // The lists where they scroll: the sum outside them, the damage's box about its rows, whole rows at rest, the fade of a cut edge.
  listsAtRest(elements, file, shorter, holdRows);
}
/** A ground of the layout whose painting is owed: the record's own plain floor and the placeholders laid on it. */
const OWED_GROUND = /^(backdrop$|PLACEHOLDER )/;
/** The word a layout puts before the name of a thing whose painting is owed. */
const OWED_WORD = /^PLACEHOLDER /;
/**
 * The placeholders that stand for a part of the kit, by the name the layout gives each: the kit's own list
 * (pipeline/art/ui_kit.mjs, STOOD_FOR, by which the register and the hold are built; the pipeline is no source of
 * the page, so the two names are said again here and tests/app/defeat-art.test.ts holds the two lists equal).
 * The tall box takes the knight with his sword, the upright phone's lying band the knight (KIT 15).
 */
export const ART_OF: Readonly<Record<string, string>> = {
  'PLACEHOLDER Defeat art': 'art.defeat.knight.sword',
  'PLACEHOLDER Defeat background: the knight here': 'art.defeat.knight',
};
/** The piece of the tall box, which lies to the window's left edge. */
const EDGE_ART = ART_OF['PLACEHOLDER Defeat art']!;
/**
 * The dim Defeat lays over its ended field: the styles' `dim_layer` (`"dim": true`, src/data/ui/styles.json), a
 * step stronger than the one Victory's layout lays (`dim_layer_victory`, P2-14), which Defeat wore until the
 * lead's ruling of Dec 6, 2026, 2:58 PM MT on the kit's sheet of KIT 84: "black of 0.60 over the field for
 * DEFEAT ALONE, all four windows, a working value; Victory keeps 0.50"; and of 3:25 PM MT: "Defeat takes dim_layer
 * of the styles (black 60 percent), no new key ...: if dim_layer is tuned later, Defeat follows it". Written by
 * the kit's builder by the lead's leave by name; held by tests/world/kit/ui_kit.defeat_look.test.ts.
 */
const FIELD_DIM = true;
const bindEnded: Binder = (elements, { screen, state, ui, file, sibling }) => {
  if (state === null) return;
  const form = (moment: string | undefined): LayoutFile | null => (moment === undefined ? null : sibling?.(moment) ?? null);
  // The strips of the file's own moment, by the file's own word of it (`<the screen's name>, <the moment>`).
  const momentOf = (of: Pick<LayoutFile, 'screen'> | Partial<LayoutFile>): string => (of.screen ?? '').split(', ').pop() ?? '';
  const moment = momentOf(file as Partial<LayoutFile>);
  // A file composed for the room under a save's banner (./g2/banner-room.ts) has the strips of the road's moment it
  // is of, each composed for that same room (the keeper's row O3331): `sibling` answers the form of the file's own
  // room where one is carried, and a form of another room is not laid (`sameRoom`: its tree would stand where the
  // banner does, or leave a calm page the lower room).
  const room = roomOfMoment(moment);
  const sameRoom = (held: LayoutFile | null): LayoutFile | null => (held !== null && (roomOfMoment(momentOf(held))?.trouble ?? null) === (room?.trouble ?? null) ? held : null);
  bindResults(elements, state, ui, file, { rows: form(ROWS_FORM), deeds: form(DEEDS_FORM[screen]), won: (WON_FORMS[screen]?.[room?.calm ?? moment] ?? []).map((strip) => sameRoom(form(strip))) });
  // The run has ended and still stands under the screen (Victory's layout lays its panel over the field, dimmed).
  // STAND-IN (art owed: LR75's Defeat background, "PLACEHOLDER backdrop owed: Defeat background (LR75)", and the
  // left column's Defeat art, "PLACEHOLDER Defeat art", on the upright phone "PLACEHOLDER Defeat background: the
  // knight here"): Defeat's layout lays a plain floor and these placeholders in the place of a painting no pack
  // holds. The lead's ruling of Dec 3, 2026, 5:46 PM MT (E): on Victory and Defeat no row named PLACEHOLDER is
  // drawn over the ended run; the stilled field shows dimmed under the panel.
  // PICK (game-plan/SCREENS-run.md l.850, "Dimmed moody Borderland Keep field", gives the dim no strength): the
  // dim is Victory's own, the one layer of the record laid over an ended field; the first owed ground is its place.
  // The Defeat art is no longer owed (the lead's order of Dec 3, 2026, 8:14 PM MT; KIT 15, WORLD 16): its
  // placeholder is the kit's piece, in the placeholder's box (a piece is laid whole, contained and centred,
  // src/ui/kit-register.ts), over the dimmed field. The layout's bytes are the composed files' and keep the
  // placeholder, which the kit reads as the asking; the part is laid here.
  let dimmed = false;
  for (const el of elements) {
    if (Object.hasOwn(ART_OF, el.name)) {
      el.part = ART_OF[el.name]!;
      el.name = el.name.replace(OWED_WORD, '');
      delete el.fill; delete el.stroke; delete el.stroke_w; delete el.children;
      // The knight with his sword lies to the window's edge (the lead's row of Dec 6, 2026, 9:59 AM MT: "measure
      // on stills whether the piece's cut side stands inside the window there (the iPad's box 10 units in, the
      // sideways phone's 59); if it does, the binder lays it to the window's edge in those two"; measured:
      // tests/ui/binders/results-knight-edge.test.ts, the picture began at pixel 20 and at pixel 177). The piece
      // is a box cut of the picked picture, painted to its four sides: a side inside the window shows as a cut.
      // PICK (the row gives the edge and no width): the box begins at the window's edge and ends where the file
      // ends it, so the picture grows by what the box gains and stands no farther from the panel than composed.
      // The computer's box begins at the edge as composed ("the computer as it is"); the upright phone's lying
      // band is another piece, laid over the panel's width, and is the file's own.
      if (el.part === EDGE_ART && el.bleed === true && el.box !== undefined && el.box[X]! > 0) el.box = [0, el.box[Y]!, el.box[X]! + el.box[W]!, el.box[H]!];
      // The lying knight of the upright phone stands with his foot on the panel's frame (the lead's ruling of
      // Dec 6, 2026, 2:58 PM MT on the kit's sheets of KIT 79 and KIT 84: "the upright phone takes the knight cut
      // free at 91.0 as the working look too, so the four windows wear one look"; of 3:25 PM MT: "the box of the
      // knight on the upright phone moved down until its foot stands on the frame of the panel; no number
      // typed"). In the file's box he lay across whatever the ride left above the panel (in a ring its outer
      // wall); lower, he lies on the ground before the panel, and the crest, laid after him, stands over his hem.
      // The box keeps its breadth and its height; a panel that begins above his foot moves nothing. Written by
      // the kit's builder by the lead's leave by name; held by tests/world/kit/ui_kit.defeat_look.test.ts.
      if (el.part !== EDGE_ART && el.box !== undefined) {
        const panel = elements.find((other) => other.part === PANEL)?.box;
        if (panel !== undefined && panel[Y]! > el.box[Y]! + el.box[H]!) el.box = [el.box[X]!, panel[Y]! - el.box[H]!, el.box[W]!, el.box[H]!];
      }
      continue;
    }
    if (el.bleed !== true || !OWED_GROUND.test(el.name)) continue;
    if (dimmed || el.name === 'backdrop') { el.hidden = true; continue; }
    delete el.fill; delete el.stroke; delete el.children;
    el.dim = FIELD_DIM;
    dimmed = true;
  }
  rise(elements, resultsRiseOf(ui));
};
/**
 * THE POINTED RULE (the look sample's lines chest 281 and defeat 98; src/ui/pointed-rule.ts): after the tree is
 * laid, every rule of it that stands in for the kit's pointed divider is the kit's three parts, in its own box.
 * PICK (rule 24; the list names the line on the chest and on Defeat, and names none for the heads of Pause, its
 * prompts and Settings, which hold the same rule by code): every screen G2 binds lays it alike, so that a head's
 * rule is one look from the Pause to the Defeat of one ride.
 */
export const bind: Binder = (elements, ctx) => {
  bindEnded(elements, ctx);
  layPointedRules(elements);
  layPlainRules(elements);
  if (ctx.screen === 'victory' || ctx.screen === 'defeat') {
    hangStandard(elements, (ctx.ui as RunUiFacts).look, ctx.screen === 'victory' ? 'Victory' : 'Defeat');
  }
  if (ctx.screen === 'defeat') dressFallen(elements, (ctx.ui as RunUiFacts).look);
};

function dressFallen(elements: LayoutElement[], look: RunUiFacts['look']): void {
  const armour = look?.Armour, dye = look?.Dyes;
  const knight = elements.find(el => el.part === EDGE_ART || el.part === 'art.defeat.knight');
  if (!knight?.box) return;
  // Both fallen cuts share the same shoulder and visor, but the sword cut has
  // extra ground below them. Register the hood after the edge and panel moves.
  const [x, y, width, height] = knight.box;
  const h = knight.part === EDGE_ART ? 194 : 153;
  const scale = Math.min(width! / 410, height! / h);
  const left = x! + width! / 2 - 205 * scale;
  const top = y! + height! / 2 - h / 2 * scale;
  let layer = elements.indexOf(knight) + 1;
  if (dye && dye !== 'dye_default' && itemOf(dye)?.tab === 'dyes') {
    // Angle the 240 × 380 cut's cuff down to the fallen gauntlet.
    const unit = 1.34 * scale;
    elements.splice(layer++, 0, {
      name: 'Fallen arm', picture: composedPicture(dye), fit: 'contain', rotate: 8,
      box: [left + 300 * scale - 120 * unit, top + 88 * scale - 190 * unit, 240 * unit, 380 * unit],
    });
  }
  if (!armour || armour === 'armour_default' || itemOf(armour)?.tab !== 'armour') return;
  // The mounted cut is 240 × 380. Turn its visor toward the ground and
  // trim the upright cape and arm where they meet the fallen shoulder.
  elements.splice(layer, 0, {
    name: 'Fallen visor', clip: true, box: [left + 323 * scale, top + 4 * scale, 87 * scale, 109 * scale],
    children: [{
      name: 'worn rider ' + armour, picture: composedPicture(armour + '-helm'), fit: 'contain', rotate: 70,
      box: [-112 * scale, -83 * scale, 192 * scale, 304 * scale],
    }],
  });
}

// Keep the pole on the frame, left of both the crest and title, above the first stat.
const bannerKind = kindOf('banners');
function hangStandard(elements: LayoutElement[], look: RunUiFacts['look'], result: 'Victory' | 'Defeat'): void {
  if (!bannerKind || !look) return;
  const worn = itemOf(look[bannerKind] ?? '');
  if (!worn || worn.tab !== 'banners' || worn.id === 'banner_default') return;
  const frame = elements.find(el => el.part === PANEL);
  const panel = frame?.box;
  const crest = named(elements, result + ' panel head crest')?.box;
  const title = named(elements, result + ' panel head word')?.box;
  const stats = elements.find(el => el.part === 'plate.stat')?.box;
  if (!panel || !crest || !title || !stats) return;
  const inset = stats[X]! - panel[X]!;
  const space = Math.min(crest[X]!, title[X]!) - inset * 2;
  // A boss defeat can put its health row between the heading and stats.
  const room = stats[Y]! - panel[Y]! - inset / 2;
  const height = result === 'Defeat' ? Math.min(room, title[Y]! + title[H]!) : room;
  if (space <= 0 || height <= 0) return;
  const width = Math.min(space, height * 0.85);
  elements.push({
    name: result + ' player standard', picture: composedPicture(worn.id), fit: 'contain',
    ...(frame?.opacity === undefined ? {} : { opacity: frame.opacity }),
    box: [stats[X]!, panel[Y]!, width, Math.min(height, width / 0.85)],
  });
}
/**
 * THE PLAIN RULE OVER THE GOLD BLOCK (the look sample's lines defeat 98 and victory 103; src/ui/pointed-rule.ts
 * `layPlainRule`): the hairline by code over the gold's sum is the kit's plain rule with no star, in the band
 * its file gives it. The hairlines over the rows of the damage and under its head are not of those lines and
 * stay by code.
 */
function layPlainRules(elements: LayoutElement[]): void {
  for (const holder of each(elements)) {
    if (!SUM_BLOCK.test(holder.name)) continue;
    for (const rule of kids(holder)) if (SUM_RULE.test(rule.name)) layPlainRule(holder, rule);
  }
}

/**
 * A RESULTS SCREEN RISES (the lead's ruling of Dec 6, 2026, 9:32 AM MT: "a results screen rises: by the plan's
 * own line for a screen's coming if SCREENS-run.md has one (name it to me); if it has none, the dim eases in over
 * 0.25 s and the panel settles over 0.3 s, and under Reduce Motion both are a plain fade of 0.15 s. The same for
 * Victory if it is laid the same way"). game-plan/SCREENS-run.md has no line for the coming of Screen 12 or 13
 * (said to the lead); Victory is laid the same way (a dim over the ended field, the panel and its parts over it)
 * and bound here, so the two rise alike.
 * A binder has no clock and an ended ride counts no tick: how far the coming is, the app tells as shares, none to
 * the whole and not eased; the three lengths and the reading of Reduce Motion are the app's (under it `moves` is
 * false: a plain fade). PICK (the field is the app's to give; `RunUi` is the apps builder's file): it is read as
 * `resultsRise`, by its name, where it is there (asked of the apps builder on Dec 6, 2026, 10:46 AM MT). No word,
 * a word of none, or every share whole: the screen at rest, not a field of it touched.
 */
export interface ResultsRise { dim: number; panel: number; moves: boolean }
export const resultsRiseOf = (ui: RunUi): ResultsRise | null => (ui as RunUi & { resultsRise?: ResultsRise | null }).resultsRise ?? null;
/** A share's two ends. */
const [NO_SHARE, WHOLE_SHARE] = [Number(false), Number(true)];
/**
 * PICK (the ruling says "the panel settles" and gives the way no measure; game-plan/SCREENS-run.md has none):
 * the panel comes from under its rest by this share of its own height.
 */
const SETTLES_FROM = 1 / 24;
/** PICK (the ruling: "eases in", "settles"; no curve is named): fast, then slowing to rest, the bend of a cube. */
const BEND = 3;
const settling = (share: number): number => WHOLE_SHARE - (WHOLE_SHARE - Math.min(WHOLE_SHARE, Math.max(NO_SHARE, share))) ** BEND;
/** The panel's own frame, by the kit's name of it (the composed files' `panel.frame`). */
const PANEL = 'panel.frame';
/**
 * The elements of a bound results screen at the shares of its coming:
 * - the dim over the ended field at so much of its strength as its share, eased;
 * - the panel and every thing laid over the dim (its buttons, plates, lists and their bands): so much fainter as
 *   the panel's share, eased, and, where a place moves, so far under its rest as is left of the way;
 * - PICK: a painting laid to the window's edge (the kit's knight) gains the panel's light and keeps its place: a
 *   piece that lies to an edge would show its cut side if it moved;
 * - the ended field itself, untouched.
 */
export function rise(elements: LayoutElement[], shares: ResultsRise | null): void {
  if (shares === null) return;
  const [dim, light] = [settling(shares.dim), settling(shares.panel)];
  if (dim >= WHOLE_SHARE && light >= WHOLE_SHARE) return;
  const panel = elements.find((el) => el.part === PANEL && el.hidden !== true && el.box !== undefined);
  const under = shares.moves && panel?.box !== undefined ? panel.box[H]! * SETTLES_FROM * (WHOLE_SHARE - light) : NO_SHARE;
  for (const el of elements) {
    if (el.hidden === true) continue;
    if (el.dim !== undefined && el.dim !== false) { if (dim < WHOLE_SHARE) el.opacity = (el.opacity ?? WHOLE_SHARE) * dim; continue; }
    if (el.bleed === true && el.part === undefined) continue;
    if (light < WHOLE_SHARE) el.opacity = (el.opacity ?? WHOLE_SHARE) * light;
    if (el.bleed !== true && under > NO_SHARE && el.box !== undefined) el.box = [el.box[X]!, el.box[Y]! + under, el.box[W]!, el.box[H]!];
  }
}
