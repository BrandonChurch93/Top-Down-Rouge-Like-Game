// The binder of the chest's summary: what Collect will give (one row for each position that gives a rank, the
// chosen change; the gold paid where no rank can be given on the note under the rows, never as a row), the
// chest's gold, and Redraw with the line that says why it is dim. What a file of the chest borrows from another
// (Redraw on a chest of five, the note) is laid before the binder runs, by src/ui/chest-extras.ts. See src/ui/bind.ts for a binder's shape. Everything is read from the open ChestOverlay and the
// build as it stands: nothing of a chest takes effect before Collect (exact-rules D5).
import { relics, settingNumber, settings } from '../../data/index';
import { isRankTarget } from '../../sim/cards/hand';
import type { ChestOverlay, DataId, State } from '../../sim/contract/index';
import { bindHud, byKey, count, each, find, kids, setText } from '../bind';
import type { Binder } from '../bind';
import { bodyLines, relicTags } from '../card-lines';
import type { Line } from '../card-lines';
import type { LayoutElement, LayoutFile } from '../layouts';
import { lineCount, wordWidth } from '../own-words';
import { sizeAt } from '../text-size';
import { nameOf, words as said } from '../words';

export const screens = ['chest'] as const;

export const KEY_RANK = 'run.chest.rank_change';
export const KEY_OVERFLOW = 'run.chest.overflow';
export const KEY_GOLD = 'run.chest.gold';
const KEY_WAR = 'run.chest.war_gold';
export const KEY_REDRAW = 'run.chest.redraw';
export const KEY_COLLECT = 'run.chest.collect';
const KEY_SKIP = 'run.chest.skip';
export const REDRAW_DIM_USED = 'run.chest.redraw_dim_used';
export const REDRAW_DIM_NONE = 'run.chest.redraw_dim_none';
export type RedrawDim = typeof REDRAW_DIM_USED | typeof REDRAW_DIM_NONE;

/** One row of the summary. */
export interface Reward {
  kind: 'evolve' | 'fuse' | 'rank';
  /** The item named: the result of a change, the carried item that takes ranks. */
  item: DataId;
  /** The rank carried now and the rank after Collect (a rank row only). */
  from: number;
  to: number;
}

/**
 * The shown name of an item of the build: a relic by the data's view of the relics (the catalogue holds no
 * group of relics, so nameOf finds only those a weapon's row happens to name), anything else by the catalogue.
 */
export function itemName(item: DataId): string {
  return (relics.items as Record<string, { name: string } | undefined>)[item]?.name ?? nameOf(item);
}

export function chestOf(state: State): ChestOverlay | null {
  const overlay = state.run.overlay;
  return overlay !== null && overlay.kind === 'chest' ? overlay : null;
}

/**
 * The rows of the summary, from the overlay's places: a chosen change first, then one row for each position that
 * gives a rank, in position order (game-plan/LEAD-RULINGS.md l.653, LR494 (2)(e): "A summary shows one card for
 * each position that gives a rank"; (g): "one line for each position"). A position that found no rank to give
 * draws no row (game-plan/SCREENS-run.md l.590: "such a position draws no card"): its gold is told on the note
 * (spareGold).
 * A place's rank is the rank its item has after it; the build does not change before Collect, so the row's
 * "from" is the place before it on the same item, else the rank carried (the chests' agent's mail, Dec 2).
 */
export function rewardsOf(state: State, overlay: ChestOverlay): Reward[] {
  const rows: Reward[] = [];
  const carried = [...state.build.weapons, ...state.build.relics];
  for (const place of overlay.places) {
    if (place.kind === 'gold' || place.item === null) continue;
    if (place.kind !== 'rank') { rows.push({ kind: place.kind, item: place.item, from: 0, to: 0 }); continue; }
    const before = rows.filter((r) => r.kind === 'rank' && r.item === place.item).at(-1);
    rows.push({ kind: 'rank', item: place.item, from: before ? before.to : (carried.find((s) => s.item === place.item)?.rank ?? 0), to: place.rank });
  }
  return rows;
}

/** The raw gold of the positions that found no rank to give, their sum (the note's amount before it is credited). */
export function spareGold(overlay: ChestOverlay): number {
  return overlay.places.reduce((sum, p) => sum + (p.kind === 'gold' ? p.gold : 0), 0);
}

/**
 * What a raw sum of gold is worth when the field credits it: the land's factor, 1 + land_gold_step x (land - 1)
 * (game-plan/BALANCE.md l.412), and the Gold gain of the build (game-plan/BALANCE-build.md l.43), as
 * src/sim/field/index.ts credits it at Collect.
 * PICK (game-plan/GAME-PLAN-text.md, run.chest.gold "+{amount}", does not say raw or credited): the amount shown
 * is what Collect adds to the gold of the HUD.
 */
export function credited(state: State, raw: number): number {
  const landsOn = state.meta.level.land - 1;
  return raw * (1 + settingNumber('land_gold_step') * landsOn) * state.build.derived.goldMult;
}

/**
 * Why Redraw is dim, as a text key; null when it can be pressed (exact-rules D6, LR355): with no charge left it
 * was used this run; with a charge, it is dim when the rank places can be given no other way (fewer than two
 * legal targets, or no more room under rank_cap than places). A dim Redraw spends nothing.
 */
export function redrawDim(state: State, overlay: ChestOverlay): RedrawDim | null {
  if (state.charges.redraw <= 0) return REDRAW_DIM_USED;
  const places = overlay.places.filter((p) => p.kind === 'rank' || p.kind === 'gold').length;
  const targets = [...state.build.weapons, ...state.build.relics].filter((slot) => isRankTarget(state, slot));
  const room = targets.reduce((sum, slot) => sum + (settingNumber('rank_cap') - slot.rank), 0);
  return places >= 1 && targets.length > 1 && room > places ? null : REDRAW_DIM_NONE;
}

/** The most places a chest holds: the largest count of chest_odds (game-plan/BALANCE-build.md, the chest's odds). */
export function mostPlaces(): number {
  return Math.max(...Object.keys(settings.chest_odds.value as Record<string, number>).map(Number));
}

/**
 * The form of the summary a chest takes, by the composed layouts (research/round7/compose/look/chest/RULES.md
 * l.31, l.52; LEAD-RULINGS.md l.653 LR494 (2)(g): "A chest of five positions on a phone is one list in one
 * frame, one line for each position"):
 * - `five`: a chest of the most places (chest_war_chest: five cards in a row, the list on a phone); rows that
 *   fall on one item leave four;
 * - `overflow`: a smaller chest that pays gold where no rank can be given and offers no Redraw that could be
 *   pressed (chest_overflow: the cards and the note under them);
 * - `plain`: every other chest, on the summaries with and without Redraw.
 * Redraw shows on every form where it is owned (exact-rules l.57, D6; SCREENS-run.md l.82): a file composed
 * without it takes the pair from the same shape's summary with Redraw (src/ui/chest-extras.ts).
 */
export function summaryForm(state: State, overlay: ChestOverlay): 'five' | 'overflow' | 'plain' {
  if (overlay.count >= mostPlaces()) return 'five';
  // A chest that gives no rank at all keeps the plain summary: the note stands alone in the cards' place.
  const pays = overlay.places.some((p) => p.kind === 'gold') && overlay.places.some((p) => p.kind !== 'gold');
  if (pays && (!state.meta.start.purchases.chestRedraw || redrawDim(state, overlay) !== null)) return 'overflow';
  return 'plain';
}

/** The rows of a layout that show a reward, in the file's order: the element that holds an item's name and its rank words, on every shape. */
export function rewardRows(elements: LayoutElement[]): LayoutElement[] {
  return [...each(elements)].filter((el) => kids(el).some((k) => k.name_id !== undefined) && find(kids(el), (k) => k.text_key === KEY_RANK) !== null);
}

/**
 * The lines a row's reward brings, as a level-up card of that rank tells them (src/ui/card-lines.ts): a weapon's
 * rank card, a relic's stat tags of the rank. A chosen change (Evolution, Fusion) names its kind on the row and
 * brings no rank's lines.
 * PICK (game-plan/SCREENS-run.md l.472, DR-10: "Rank change ... and exact stat-tag lines on each item tile";
 * the composed sample's relic, Gilded Spurs, holds its rank change and its one tag): a relic's row shows its
 * stat tags and not its description, which a level-up card holds over them.
 */
export function rewardLines(reward: Reward, land: number): Line[] {
  if (reward.kind !== 'rank') return [];
  if ((relics.items as Record<string, unknown>)[reward.item] !== undefined) return relicTags(reward.item, reward.to);
  const desc = `card.weapon.${reward.item}.desc`;
  return bodyLines('weapon', reward.item, reward.to, land).filter((line) => line.key !== desc);
}

const [X, Y, W, H] = [0, 1, 2, 3] as const;
/** Less than this of a unit is the same place (the files write three decimals at the most). */
const HAIR = 1e-3;
/** The composed boxes stand on halves of a unit of the layout. */
const HALF = 2;
/**
 * What a summary's picture field keeps where its card's lines ask more room than the file gave them
 * (research/round7/compose/look/chest/RULES.md l.111, rule 22: "the picture's field down to two thirds of its
 * painted share and no further"). The composer's rule, no number of the game.
 * PICK (the painted share is not carried into the build, only the file's field is): two thirds of the field as
 * the file has it.
 */
const FIELD_KEEPS = 2 / 3; // eslint-disable-line @typescript-eslint/no-magic-numbers
/** How often a card's lines are set anew while they are fitted: a count of this module's own. */
const FIT_PASSES = 4;
/** The upright hairline between two tags of a list's line, by the files' own name of it. */
const TAG_MARK = / tag line$/;
const boxOf = (el: LayoutElement): number[] => el.box ?? [0, 0, 0, 0];
const bottom = (el: LayoutElement): number => boxOf(el)[Y]! + boxOf(el)[H]!;
const right = (el: LayoutElement): number => boxOf(el)[X]! + boxOf(el)[W]!;
const isPane = (el: LayoutElement | undefined): boolean => el !== undefined && el.clip !== undefined && el.clip !== false;
const holds = (el: LayoutElement, d: LayoutElement): boolean => find([el], (k) => k === d) !== null;

/** The rank words of a row. */
const rankWords = (row: LayoutElement): LayoutElement | null => find(kids(row), (k) => k.text_key === KEY_RANK);
/** The stat lines a row holds as composed: its words by a key, the rank change's aside. */
const statsOf = (row: LayoutElement): LayoutElement[] => [...each(kids(row))].filter((el) => el.text_key !== undefined && el.text_key !== KEY_RANK);
/** The faces of a card that reach under its rank words: the parchment its lines stand on. */
const facesOf = (row: LayoutElement, words: LayoutElement): LayoutElement[] => kids(row).filter((k) => k.text_key === undefined && k.name_id === undefined && bottom(k) > bottom(words) + HAIR);

/**
 * How the rows of a file hold their stat lines, read from the file as composed (no form is drawn here):
 * - a card (the rank words stand on the card itself): the lines one under the other from the rank words' foot,
 *   each as high as the file's line; `pad` is the least the file keeps between a card's last line and the end
 *   of its parchment;
 * - a line of the list (the rank words stand on a pill): the tags side by side from `left` at `top`, an upright
 *   hairline between two as the file has it (`mark`), a second row under the first where two do not hold
 *   (RULES.md l.128, rule 39); a file that composed no two tags side by side stands each on a row of its own.
 */
interface RowForm {
  list: boolean;
  pattern: LayoutElement;
  pad: number;
  left: number;
  top: number;
  least: number;
  mark: { el: LayoutElement; before: number; after: number; down: number } | null;
}
function formOf(rows: LayoutElement[]): RowForm | null {
  const stats = rows.flatMap(statsOf);
  if (stats.length === 0) return null;
  const pattern = stats.find((el) => (el.lines ?? 1) <= 1) ?? stats[0]!;
  const list = rows.some((row) => { const words = rankWords(row); return words !== null && !kids(row).includes(words); });
  let pad = Infinity;
  for (const row of rows) {
    const words = rankWords(row);
    if (words === null) continue;
    const faces = facesOf(row, words);
    if (faces.length > 0) pad = Math.min(pad, Math.max(...faces.map(bottom)) - Math.max(bottom(words), ...statsOf(row).map(bottom)));
  }
  let mark: RowForm['mark'] = null;
  for (const row of rows) {
    const el = kids(row).find((k) => TAG_MARK.test(k.name));
    if (el === undefined || mark !== null) continue;
    const before = statsOf(row).filter((k) => right(k) <= boxOf(el)[X]! + HAIR && boxOf(k)[Y]! <= boxOf(el)[Y]! && bottom(k) >= bottom(el)).sort((a, b) => right(b) - right(a))[0];
    const after = statsOf(row).filter((k) => boxOf(k)[X]! >= right(el) - HAIR && boxOf(k)[Y]! <= boxOf(el)[Y]! && bottom(k) >= bottom(el)).sort((a, b) => boxOf(a)[X]! - boxOf(b)[X]!)[0];
    if (before !== undefined && after !== undefined) mark = { el, before: boxOf(el)[X]! - right(before), after: boxOf(after)[X]! - right(el), down: boxOf(el)[Y]! - boxOf(before)[Y]! };
  }
  return {
    list, pattern, mark,
    pad: Number.isFinite(pad) ? Math.max(0, pad) : 0,
    left: Math.min(...stats.map((el) => boxOf(el)[X]!)),
    top: Math.min(...stats.map((el) => boxOf(el)[Y]!)),
    least: Math.min(...rows.map((row) => boxOf(row)[H]!)),
  };
}

/** A line of the rank as an element set as the file sets a stat line. */
function lineAs(pattern: LayoutElement, line: Line, name: string, share = 1): LayoutElement {
  const copy = structuredClone(pattern);
  copy.name = name;
  copy.text_key = line.key;
  copy.vars = line.vars;
  delete copy.text;
  delete copy.lines;
  delete copy.hidden;
  if (copy.size !== undefined) copy.size *= share;
  return copy;
}

/**
 * The lines of a card: one under the other from the foot of its rank words, each as wide as the rank words and
 * as high as the lines its own words take at the file's pitch. Where they end under the card's parchment the
 * card gives way in the composer's order for a summary (RULES.md l.111, rule 22), as far as a binder can go
 * with one file: a card of a window that scrolls grows (the window scrolls by its rows' new end); else the
 * picture's field gives room, down to two thirds of itself; and for what is still missing
 * PICK (rule 22 goes on with the chest's own size and then scrolls, which is the composer's laying of the whole
 * page and is not carried into the build; research/round7/compose/look/level_up/RULES.md l.70, as
 * src/ui/binders/level_up.ts builds it for a hand's card): the card's stat lines are set smaller together until
 * they hold, so nothing leaves the card. A card with no room at all under its rank words (cut for the
 * overflow's note, src/ui/chest-extras.ts `lower`) shows none.
 * Returns what the card grew by.
 */
function layCard(row: LayoutElement, words: LayoutElement, lines: Line[], form: RowForm, file: LayoutFile, grows: boolean): number {
  const sample = kids(row).filter((k) => k !== words && k.text_key !== undefined);
  const rest = kids(row).filter((k) => !sample.includes(k));
  const faces = facesOf(row, words);
  const [x, , width] = boxOf(words) as [number, number, number, number];
  const pitch = boxOf(form.pattern)[H]! / Math.max(1, form.pattern.lines ?? 1);
  const stem = words.name.replace(/\d+$/, '');
  const first = Number(/\d+$/.exec(words.name)?.[0] ?? 1) + 1;
  const lay = (share: number): { made: LayoutElement[]; end: number } => {
    let y = bottom(words);
    const made = lines.map((line, i) => {
      const copy = lineAs(form.pattern, line, `${stem}${first + i}`, share);
      const takes = lineCount(said(line.key, line.vars), copy.style, sizeAt(copy, file), width) ?? 1;
      copy.box = [x, y, width, pitch * share * takes];
      if (takes > 1) copy.lines = takes;
      y += pitch * share * takes;
      return copy;
    });
    return { made, end: y };
  };
  let { made, end } = lay(1);
  const foot = (): number => (faces.length === 0 ? boxOf(row)[H]! : Math.max(...faces.map(bottom)));
  let grew = 0;
  if (lines.length > 0 && end + form.pad > foot() + HAIR) {
    if (grows) {
      grew = end + form.pad - foot();
      for (const k of faces) k.box = [boxOf(k)[X]!, boxOf(k)[Y]!, boxOf(k)[W]!, boxOf(k)[H]! + grew];
      row.box = [boxOf(row)[X]!, boxOf(row)[Y]!, boxOf(row)[W]!, boxOf(row)[H]! + grew];
    } else {
      const tile = rest.find((k) => k.text_key === undefined && find([k], (d) => d.picture !== undefined) !== null && bottom(k) <= boxOf(words)[Y]! + HAIR);
      if (tile !== undefined) {
        const give = Math.min(end + form.pad - foot(), boxOf(tile)[H]! * (1 - FIELD_KEEPS));
        const line = bottom(tile);
        for (const k of rest) {
          if (k === tile || boxOf(k)[Y]! < line - HAIR) continue;
          k.box = [boxOf(k)[X]!, boxOf(k)[Y]! - give, boxOf(k)[W]!, boxOf(k)[H]! + (faces.includes(k) ? give : 0)];
        }
        tile.box = [boxOf(tile)[X]!, boxOf(tile)[Y]!, boxOf(tile)[W]!, boxOf(tile)[H]! - give];
        for (const d of kids(tile)) if (d.box !== undefined) d.box = [d.box[X]!, d.box[Y]!, d.box[W]!, d.box[H]! - give];
        ({ made, end } = lay(1));
      }
      let share = 1;
      for (let pass = 0; pass < FIT_PASSES && end + form.pad > foot() + HAIR; pass++) {
        const from = bottom(words);
        const room = foot() - form.pad - from;
        if (room <= HAIR) { made = []; break; }
        share *= room / (end - from);
        ({ made, end } = lay(share));
      }
    }
  }
  row.children = [...rest, ...made];
  return grew;
}

/**
 * The tags of a list's line: side by side from the file's place, the file's hairline between two, a new row
 * where the next does not hold in the line's width (the tags stand under the pill of the rank change, so the
 * whole line is their room; beside the pill, the room left of it). The line is as high as its rows of tags ask,
 * never lower than the file's lowest line, and its picture stands at its middle. Returns what the line grew by
 * (less than nothing where it closed).
 */
function layLine(row: LayoutElement, words: LayoutElement, lines: Line[], form: RowForm, file: LayoutFile): number {
  const rest = kids(row).filter((k) => k.text_key === undefined && !TAG_MARK.test(k.name));
  const pill = rest.find((k) => holds(k, words));
  const tall = boxOf(form.pattern)[H]!;
  // The tags begin where this line's own sample began (a line whose name takes two lines sets them lower).
  const own = kids(row).filter((k) => k.text_key !== undefined);
  const top = own.length === 0 ? form.top : Math.min(...own.map((k) => boxOf(k)[Y]!));
  const room = (pill === undefined || top >= bottom(pill) - HAIR ? boxOf(row)[W]! : boxOf(pill)[X]!) - form.left;
  const made: LayoutElement[] = [];
  let [x, y] = [form.left, top];
  lines.forEach((line, i) => {
    const copy = lineAs(form.pattern, line, `${row.name} ${line.key}`);
    const wide = Math.min(room, Math.ceil((wordWidth(copy, file) ?? boxOf(form.pattern)[W]!) * HALF - HAIR) / HALF);
    if (i > 0) {
      const lead = form.mark === null ? Infinity : form.mark.before + boxOf(form.mark.el)[W]! + form.mark.after;
      if (x + lead + wide > form.left + room + HAIR) { x = form.left; y += tall; }
      else {
        const mark = form.mark!;
        made.push({ ...structuredClone(mark.el), name: `${row.name} tag line`, box: [x + mark.before, y + mark.down, boxOf(mark.el)[W]!, boxOf(mark.el)[H]!] });
        x += lead;
      }
    }
    copy.box = [x, y, wide, tall];
    x += wide;
    made.push(copy);
  });
  const high = Math.max(form.least, lines.length === 0 ? 0 : y + tall);
  const grew = high - boxOf(row)[H]!;
  if (Math.abs(grew) >= HAIR) {
    row.box = [boxOf(row)[X]!, boxOf(row)[Y]!, boxOf(row)[W]!, high];
    const tile = rest.find((k) => k !== pill && find([k], (d) => d.picture !== undefined) !== null);
    if (tile !== undefined) tile.box = [boxOf(tile)[X]!, Math.floor((high - boxOf(tile)[H]!) / HALF * HALF) / HALF, boxOf(tile)[W]!, boxOf(tile)[H]!];
  }
  row.children = [...rest, ...made];
  return grew;
}

/**
 * The rows that grew or closed, taken up by what holds them: what stands under a row in its frame moves by what
 * the row changed, from the frame's foot up, and a frame that is no window ends with its rows as it did. A
 * frame that grew may reach down to what stands under it with words of its own (the foot's buttons, the gold,
 * the note), less the room its rows keep to its own edge; a picture it reaches is not drawn (RULES.md l.111:
 * "then the chest is not drawn ... what the player won comes first"). Returns what a frame still asks beyond
 * that (a list of the phone's largest Text sizes and a chest of five).
 */
function restack(elements: LayoutElement[], grew: Map<LayoutElement, number>, stood: Map<LayoutElement, number>): number {
  let asks = 0;
  const holders = new Set<LayoutElement | undefined>([...grew.keys()].map((row) => [...each(elements)].find((el) => kids(el).includes(row))));
  for (const holder of holders) {
    if (holder === undefined) continue;
    const was = bottom(holder);
    let all = 0;
    for (const row of [...grew.keys()].filter((r) => kids(holder).includes(r)).sort((a, b) => stood.get(b)! - stood.get(a)!)) {
      const by = grew.get(row)!;
      const at = stood.get(row)!;
      for (const k of kids(holder)) if (k !== row && boxOf(k)[Y]! >= at - HAIR) k.box = [boxOf(k)[X]!, boxOf(k)[Y]! + by, boxOf(k)[W]!, boxOf(k)[H]!];
      all += by;
    }
    if (isPane(holder) || Math.abs(all) < HAIR || !elements.includes(holder)) continue;
    holder.box = [boxOf(holder)[X]!, boxOf(holder)[Y]!, boxOf(holder)[W]!, boxOf(holder)[H]! + all];
    const under = elements.filter((el) => el !== holder && el.hidden !== true && boxOf(el)[Y]! >= was - HAIR && boxOf(el)[X]! < right(holder) && right(el) > boxOf(holder)[X]!);
    // The overflow's note stands under the last row (RULES.md, P2C-60 (e): "the overflow note stands S.gap under
    // the last row"): it goes with the frame's foot, up or down, and keeps under it what it kept over it.
    const notes = under.filter((el) => find([el], (d) => d.text_key === KEY_OVERFLOW) !== null);
    const worded = under.filter((el) => !notes.includes(el) && find([el], (d) => d.text_key !== undefined || d.name_id !== undefined || d.text !== undefined) !== null);
    const inset = Math.min(...kids(holder).map((k) => boxOf(k)[X]!));
    const noteRoom = notes.reduce((sum, n) => sum + boxOf(n)[H]! + (boxOf(n)[Y]! - was), 0);
    const page = Math.max(was, ...elements.filter((el) => el.hidden !== true && !(boxOf(el)[Y]! <= boxOf(holder)[Y]! && bottom(el) >= was && boxOf(el)[X]! <= boxOf(holder)[X]! && right(el) >= right(holder))).map(bottom));
    const limit = Math.max(Math.min(was, bottom(holder)), (worded.length > 0 ? Math.min(...worded.map((el) => boxOf(el)[Y]!)) - inset : page) - noteRoom);
    const over = bottom(holder) - limit;
    if (over > HAIR) {
      // The list asks more than the page has under it: it is a window that scrolls, as the composer lays the
      // same list at the largest Text size (chest_war_chest_upright_phone_t150: the frame, and over it a window
      // cut at its top and foot that holds the lines). PICK (the composed window keeps the bar's width free of
      // its lines; the lines here keep the width the file gave them): the window is as wide as the frame, so the
      // bar stands on the frame's own edge, beside the lines and on none.
      const top = Math.min(...kids(holder).map((k) => boxOf(k)[Y]!));
      const pane: LayoutElement = { name: holder.name, clip: 'y', box: [boxOf(holder)[X]!, boxOf(holder)[Y]! + top, boxOf(holder)[W]!, limit - boxOf(holder)[Y]! - top - inset], children: kids(holder) };
      for (const k of kids(pane)) k.box = [boxOf(k)[X]!, boxOf(k)[Y]! - top, boxOf(k)[W]!, boxOf(k)[H]!];
      holder.children = [];
      holder.box = [boxOf(holder)[X]!, boxOf(holder)[Y]!, boxOf(holder)[W]!, limit - boxOf(holder)[Y]!];
      elements.splice(elements.indexOf(holder) + 1, 0, pane);
    }
    for (const n of notes) n.box = [boxOf(n)[X]!, boxOf(n)[Y]! + bottom(holder) - was, boxOf(n)[W]!, boxOf(n)[H]!];
    for (const el of under) if (!worded.includes(el) && !notes.includes(el) && boxOf(el)[Y]! < bottom(holder) - HAIR) el.hidden = true;
    asks = Math.max(asks, over);
  }
  return asks;
}

/** A row with its reward: the name, the picture, the rank change (or the kind of a chosen change), and the lines of the rank. Returns what the row grew by. */
function bindRow(row: LayoutElement, reward: Reward, lines: Line[], form: RowForm | null, file: LayoutFile, grows: boolean): number {
  const name = kids(row).find((k) => k.name_id !== undefined)!;
  const words = rankWords(row)!;
  const art = find(kids(row), (k) => k.picture !== undefined);
  setText(name, itemName(reward.item));
  // The picture of the item, by the file's own way of naming it.
  if (art?.picture !== undefined) art.picture = art.picture.replace(/[^/]+(?=\.\w+$)/, reward.item);
  if (reward.kind === 'rank') words.vars = { from: reward.from, to: reward.to };
  else { words.text_key = `run.chest.choice_badge_${reward.kind}`; delete words.vars; }
  // A file whose rows hold no stat line (a peak's small card: "the foot one line, the rank change", RULES.md l.113) shows none.
  if (form === null) return 0;
  return form.list ? layLine(row, words, lines, form, file) : layCard(row, words, lines, form, file, grows);
}

export const bind: Binder = (elements, { state, file }) => {
  if (state === null) return;
  bindHud(elements, state);
  const overlay = chestOf(state);
  if (overlay === null) return;
  const chest = state.field.chests.find((c) => c.id === overlay.chestId);
  // The reveal (the file with Skip) counts the gold up itself: its plate is left as the file has it.
  const landing = byKey(elements, KEY_SKIP).length > 0;
  // The gold block: the chest's own gold and the gold of the places with no rank to give, each as Collect credits
  // its line (the composed chest_overflow: 175 beside a note of 25 on a chest of 150).
  const spare = spareGold(overlay);
  if (chest && !landing) for (const el of byKey(elements, KEY_GOLD)) el.vars = { amount: count(credited(state, chest.baseGold) + (spare > 0 ? credited(state, spare) : 0)) };

  // The war chest's own gold (exact-rules D1: war_chest_gold is added to its base gold), on the files that hold its pill.
  for (const pill of [...each(elements)].filter((el) => find(kids(el), (k) => k.text_key === KEY_WAR) !== null && !kids(el).some((k) => find([k], (d) => d.text_key === KEY_GOLD) !== null))) {
    if (chest?.source !== 'war') pill.hidden = true;
  }
  for (const el of byKey(elements, KEY_WAR)) el.vars = { amount: count(credited(state, settingNumber('war_chest_gold'))) };

  const rewards = overlay.stage === 'summary' ? rewardsOf(state, overlay) : [];
  const rows = rewardRows(elements);
  // The overflow's note, told once (SCREENS-run.md l.590): the sum of the gold of the positions with no rank to
  // give, as Collect credits it; with no such position the note and its plate are not shown.
  const notes = byKey(elements, KEY_OVERFLOW).filter((el) => !rows.some((row) => find([row], (d) => d === el) !== null));
  for (const note of notes) {
    if (spare <= 0) { note.hidden = true; for (const el of each(elements)) if (kids(el).includes(note)) el.hidden = true; } else note.vars = { amount: count(credited(state, spare)) };
  }
  // The rows, each with the lines of the rank it brings; then the rows that changed their height are taken up.
  const form = formOf(rows);
  const land = state.meta.level.land;
  const stood = new Map(rows.map((row) => [row, bottom(row)] as const));
  const grew = new Map<LayoutElement, number>();
  rows.forEach((row, i) => {
    const reward = rewards[i];
    if (reward === undefined) { row.hidden = true; return; }
    const holder = [...each(elements)].find((el) => kids(el).includes(row));
    const by = bindRow(row, reward, rewardLines(reward, land), form, file, isPane(holder));
    if (Math.abs(by) >= HAIR) grew.set(row, by);
  });
  restack(elements, grew, stood);
  // The hairline under a row that is not shown goes with it.
  for (const el of each(elements)) {
    const m = /^hairline (\d+)$/.exec(el.name);
    if (m && Number(m[1]) >= Math.min(rows.length, rewards.length)) el.hidden = true;
  }

  // Redraw: absent when not bought (LR21); its count is the charges left; dim with the reason's line (exact-rules D6).
  const owned = state.meta.start.purchases.chestRedraw;
  const dim = owned ? redrawDim(state, overlay) : null;
  for (const el of byKey(elements, KEY_REDRAW)) {
    if (!owned) { el.hidden = true; continue; }
    el.vars = { n: state.charges.redraw };
    if (dim !== null) el.off = true;
  }
  for (const el of [...byKey(elements, REDRAW_DIM_USED), ...byKey(elements, REDRAW_DIM_NONE)]) {
    if (dim === null) el.hidden = true; else el.text_key = dim;
  }
};

// THE SHOW (kit/addenda/030-the-chests-show.md): the names its test reads, before the binder is built (the red rev).
export type ShowPart = 'lands' | 'lid' | 'rise' | 'lock' | 'peak' | 'calm';
export interface ShowAt { locked: number; gold: number | null }
export function showMoment(part: ShowPart, overlay: ChestOverlay): string { throw new Error(`The show's moment ${part} of a chest of ${overlay.count} is not built`); }
