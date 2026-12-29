// The binder of the chest's summary: what Collect will give (one row for each position that gives a rank, the
// chosen change; the gold paid where no rank can be given on the note under the rows, never as a row), the
// chest's gold, and Redraw with the line that says why it is dim. What a file of the chest borrows from another
// (Redraw on a chest of five, the note) is laid before the binder runs, by src/ui/chest-extras.ts. See src/ui/bind.ts for a binder's shape. Everything is read from the open ChestOverlay and the
// build as it stands: nothing of a chest takes effect before Collect (exact-rules D5).
import { pickNumber, relics, settingNumber, settings } from '../../data/index';
import rules from '../../data/ui/rules.json';
import { isRankTarget } from '../../sim/cards/hand';
import { chestGains } from '../../sim/chests/told';
import type { ChestOverlay, DataId, State } from '../../sim/contract/index';
import { bindHud, byKey, coins, each, find, kids, setText } from '../bind';
import type { BindContext, Binder } from '../bind';
import { bodyLines, relicTags } from '../card-lines';
import type { Line } from '../card-lines';
import { CHEST_SHOW_DEPTHS, LOOK } from '../chest-show-look';
import type { ChestShowShares } from '../chest-show-look';
import type { RunUi } from '../flow';
import { standInPart } from '../compose';
import { composedPicture, ITEM_IDS, itemOf as pictureItem, showItem, supplyOf } from '../item-art';
import { chestFile as summaryFile, pctOf } from '../chest-extras';
import { inkAslantOf, sizeOf, tallnessOf } from '../item-shapes';
import { COMMITTED } from '../kit-register';
import { heldLayout, layoutPath } from '../layouts';
import type { LayoutElement, LayoutFile } from '../layouts';
import { linesTold } from '../line-break';
import { lineCount, needOf, wordWidth } from '../own-words';
import { layPointedRules } from '../pointed-rule';
import { sizeAt } from '../text-size';
import { designBox, ownMargin } from '../window-rule';
import type { Family } from '../window-rule';
import { nameOf, words as said } from '../words';
import { firstChestCollectLesson, firstChestLesson, firstChestLessonBox, layFirstChestCollectLesson, layFirstChestLesson, roomForFirstChestCollectLesson } from './g2/first-chest-lesson';
import { CHEST_COLLECT, holdsLesson } from './teach_captions';

export const screens = ['chest'] as const;

export const KEY_RANK = 'run.chest.rank_change';
export const KEY_OVERFLOW = 'run.chest.overflow';
const KEY_GOLD_ONLY = 'run.chest.gold_only';
export const KEY_GOLD = 'run.chest.gold';
const KEY_WAR = 'run.chest.war_gold';
export const KEY_REDRAW = 'run.chest.redraw';
export const KEY_COLLECT = 'run.chest.collect';
export const KEY_SKIP = 'run.chest.skip';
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
 *   fall on one item leave four; AND EVERY WAR CHEST, of whatever count (the cards and chests builder's row CP1
 *   of Dec 9, 2026: a war chest of three places, 85 in 100 of them, showed no "War chest: +{amount}", which the
 *   plan asks of every war chest: game-plan/GAME-PLAN-text.md l.207, "only for a war chest"; LEAD-RULINGS.md
 *   l.479, LR356 with LR489: the line "stands on a dark pill centred just over the gold block").
 *   PICK (rule 24 (1); no file composes a war chest of fewer places): the war chest's own file, the one file
 *   that lays the line and keeps its room in every window at every Text size, with as many of its rows as the
 *   chest has (the binder shows a file's rows by the rewards, as it does for four of five). Not built: the
 *   pill laid over the gold of a plain summary, which finds no room over the plate on the upright phone at the
 *   larger Text sizes (the cards' window), on the sideways phone there (the head's word) and beside COLLECT on
 *   the iPad at the largest (MEASURED by a probe on the bound pages, Dec 9, 2026; removed).
 * - `overflow`: a smaller chest that pays gold where no rank can be given and offers no Redraw that could be
 *   pressed (chest_overflow: the cards and the note under them);
 * - `plain`: every other chest, on the summaries with and without Redraw.
 * Redraw shows on every form where it is owned (exact-rules l.57, D6; SCREENS-run.md l.82): a file composed
 * without it takes the pair from the same shape's summary with Redraw (src/ui/chest-extras.ts).
 */
export function summaryForm(state: State, overlay: ChestOverlay): 'five' | 'overflow' | 'plain' {
  if (overlay.count >= mostPlaces()) return 'five';
  if (state.field.chests.find((c) => c.id === overlay.chestId)?.source === 'war') return 'five';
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
/**
 * The least a window's last row shows at rest, of its height (game-plan/LEAD-RULINGS.md l.653, LR494 (2)(h):
 * "the last row in the window at rest shows a third of its height or more, or nothing"). The plan's rule of a
 * page, no number of the game.
 */
export const LAST_ROW_SHOWS = 1 / 3; // eslint-disable-line @typescript-eslint/no-magic-numbers
/** The window of a page's cards, by the composed files' own name of it (chest_summary_no_redraw_upright_phone_t150). */
const CARDS_WINDOW = 'the cards';
/** The upright hairline between two tags of a list's line, by the files' own name of it. */
const TAG_MARK = / tag line$/;
const boxOf = (el: LayoutElement): number[] => el.box ?? [0, 0, 0, 0];
const bottom = (el: LayoutElement): number => boxOf(el)[Y]! + boxOf(el)[H]!;
const right = (el: LayoutElement): number => boxOf(el)[X]! + boxOf(el)[W]!;
const isPane = (el: LayoutElement | undefined): boolean => el !== undefined && el.clip !== undefined && el.clip !== false;
const holds = (el: LayoutElement, d: LayoutElement): boolean => find([el], (k) => k === d) !== null;

/** The rank words of a row. */
// A change replaces the rank label before a phone row centres its words.
// Keep its pill with the title when the mount gain wraps below them.
const rankWords = (row: LayoutElement): LayoutElement | null => find(kids(row), (k) =>
  k.text_key === KEY_RANK || k.text_key === 'run.chest.choice_badge_fuse' || k.text_key === 'run.chest.choice_badge_evolve');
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
  /** A list's line by the lines its name takes, as the file lays one: the name's room, the pill's top, the tags' top. */
  names: Map<number, NameRoom>;
}
interface NameRoom { top: number; high: number; pill: number | null; tags: number | null }
/** The name of a row, and the plate its rank change stands on in a list's line. */
const nameIn = (row: LayoutElement): LayoutElement | undefined => kids(row).find((k) => k.name_id !== undefined);
const pillOf = (row: LayoutElement): LayoutElement | undefined => { const words = rankWords(row); return words === null ? undefined : kids(row).find((k) => k !== words && holds(k, words)); };
const tagTop = (row: LayoutElement): number | null => { const own = kids(row).filter((k) => k.text_key !== undefined); return own.length === 0 ? null : Math.min(...own.map((k) => boxOf(k)[Y]!)); };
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
  const names = new Map<number, NameRoom>();
  for (const row of rows) {
    const name = nameIn(row);
    const pill = pillOf(row);
    if (name !== undefined && !names.has(name.lines ?? 1)) names.set(name.lines ?? 1, { top: boxOf(name)[Y]!, high: boxOf(name)[H]!, pill: pill === undefined ? null : boxOf(pill)[Y]!, tags: tagTop(row) });
  }
  return {
    list, pattern, mark, names,
    pad: Number.isFinite(pad) ? Math.max(0, pad) : 0,
    left: Math.min(...stats.map((el) => boxOf(el)[X]!)),
    top: Math.min(...stats.map((el) => boxOf(el)[Y]!)),
    least: Math.min(...rows.map((row) => boxOf(row)[H]!)),
  };
}

/** A card made higher by `by`: its frame, and the faces that reach under its rank words (the parchment its lines stand on). */
function taller(row: LayoutElement, by: number): void {
  const words = rankWords(row);
  if (words !== null) for (const k of facesOf(row, words)) k.box = [boxOf(k)[X]!, boxOf(k)[Y]!, boxOf(k)[W]!, boxOf(k)[H]! + by];
  row.box = [boxOf(row)[X]!, boxOf(row)[Y]!, boxOf(row)[W]!, boxOf(row)[H]! + by];
}

/** The picture's field of a card: what holds its picture over its rank words. */
const fieldOf = (row: LayoutElement, words: LayoutElement): LayoutElement | undefined =>
  kids(row).find((k) => k.text_key === undefined && find([k], (d) => d.picture !== undefined) !== null && bottom(k) <= boxOf(words)[Y]! + HAIR);

/** A card's picture field lower by `give`: what stands under the field in the card goes up by it, and the faces under the rank words reach as far down as they did. */
function fieldGives(row: LayoutElement, words: LayoutElement, tile: LayoutElement, give: number): void {
  const faces = facesOf(row, words);
  const line = bottom(tile);
  for (const k of kids(row)) {
    if (k === tile || boxOf(k)[Y]! < line - HAIR) continue;
    k.box = [boxOf(k)[X]!, boxOf(k)[Y]! - give, boxOf(k)[W]!, boxOf(k)[H]! + (faces.includes(k) ? give : 0)];
  }
  tile.box = [boxOf(tile)[X]!, boxOf(tile)[Y]!, boxOf(tile)[W]!, boxOf(tile)[H]! - give];
  for (const d of kids(tile)) if (d.box !== undefined) d.box = [d.box[X]!, d.box[Y]!, d.box[W]!, d.box[H]! - give];
}

/**
 * The cards of a file keep their picture fields alike, as the composed files have them (READ: in each of the
 * 70 files of src/ui/layouts/chest with more than one card of stat lines, every card's picture tile is as high
 * as the others'; research/round7/compose/look/chest/RULES.md l.111, rule 22, gives the field's step for the
 * page, not for a card: "the picture's field down to two thirds of its painted share and no further"): where a
 * card's field gave room for its lines, every card's gives as much, no further than its own two thirds, so the
 * names of a row stand on one line. Returns what each card's field gave for the others' sake: room its own
 * lines did not ask, which stands bare under them till `stackCards` takes it.
 */
function evenFields(cards: LayoutElement[], gave: Map<LayoutElement, number>): Map<LayoutElement, number> {
  const evened = new Map<LayoutElement, number>();
  const most = Math.max(0, ...cards.map((card) => gave.get(card) ?? 0));
  if (most <= HAIR) return evened;
  for (const card of cards) {
    const words = rankWords(card);
    const tile = words === null ? undefined : fieldOf(card, words);
    if (words === null || tile === undefined) continue;
    const own = gave.get(card) ?? 0;
    const more = Math.min(most, (boxOf(tile)[H]! + own) * (1 - FIELD_KEEPS)) - own;
    if (more > HAIR) { fieldGives(card, words, tile, more); evened.set(card, more); }
  }
  return evened;
}

/**
 * The lines the page draws of a line's words in a box `width` wide, a line of it `pitch` high. At a Text size
 * over the first the composer asks the record's breaker for the lines of every word that grows, whatever lines
 * its element has, and the painter draws the lines it is told (src/ui/line-break.ts `linesTold`; compose.ts
 * `told`): the breaker pairs the last two words, and can so tell two lines of words whose one line measures
 * less than the box (`lineCount` says one: the fault of Dec 9, 2026, a tag of the list on two lines in a row of
 * one). So the count is the breaker's wherever it tells one, asked again with the lines it told until it tells
 * no more than it is given; the measure's own count where the breaker tells nothing.
 */
function linesDrawn(el: LayoutElement, file: LayoutFile, text: string, width: number, pitch: number): number {
  let takes = lineCount(text, el.style, sizeAt(el, file), width) ?? 1;
  for (;;) {
    const asked: LayoutElement = { ...el, box: [0, 0, width, pitch * takes] };
    if (takes > 1) asked.lines = takes; else delete asked.lines;
    const told = linesTold(asked, file, text);
    if (told === null || told.length <= takes) return takes;
    takes = told.length;
  }
}

/** A line of the rank as an element set as the file sets a stat line. */
function lineAs(pattern: LayoutElement, line: Line, name: string): LayoutElement {
  const copy = structuredClone(pattern);
  copy.name = name;
  copy.text_key = line.key;
  copy.vars = line.vars;
  delete copy.text;
  delete copy.lines;
  delete copy.hidden;
  return copy;
}

/**
 * The lines of a card: one under the other from the foot of its rank words, each as wide as the rank words and
 * as high as the lines its own words take at the file's pitch. Where they end under the card's parchment the
 * card gives way in the composer's order for a summary (RULES.md l.111, rule 22), as far as a binder can go
 * with one file: a card of a window that scrolls grows (the window scrolls by its rows' new end); a card of
 * the page first takes room from its picture's field, down to two thirds of it, and grows for what is still
 * missing (game-plan/GAME-PLAN-text.md l.34: "A screen answers in this order: a row or card grows in height
 * ... never smaller type"). No line is set smaller than the file sets it. What a card that grew asks of its
 * page is `stackCards`'.
 * Returns what the card grew by; under nought, what its lines ask LESS than its parchment holds, which is not
 * taken here (the lead's row of Dec 7, 2026, 8:06 PM MT: "the parchment as tall as its words want"; RULES.md
 * l.113, rule 24: "with no empty parchment"; l.100, rule 11: "cards of one set are one size", so the row
 * decides, in `stackCards`).
 */
type RewardLine = Line & { cues?: string[] };
const cueWidth = (line: RewardLine, pitch: number) => (line.cues?.length ?? 0) * pitch * 1.6;
function layCard(row: LayoutElement, words: LayoutElement, lines: RewardLine[], form: RowForm, file: LayoutFile, grows: boolean, gave: Map<LayoutElement, number>): number {
  const sample = kids(row).filter((k) => k !== words && k.text_key !== undefined);
  const rest = kids(row).filter((k) => !sample.includes(k));
  const faces = facesOf(row, words);
  const [x, , width] = boxOf(words) as [number, number, number, number];
  const pitch = boxOf(form.pattern)[H]! / Math.max(1, form.pattern.lines ?? 1);
  const lay = (): { made: LayoutElement[]; end: number } => {
    let y = bottom(words);
    const made = lines.map((line) => {
      // Named as a line of the list is (`layLine`): by its row and its key, no figure read off a name (O2546).
      const copy = lineAs(form.pattern, line, `${row.name} ${line.key}`);
      const room = width - cueWidth(line, pitch);
      const takes = linesDrawn(copy, file, said(line.key, line.vars), room, pitch);
      copy.box = [x, y, width, pitch * takes];
      if (takes > 1) copy.lines = takes;
      y += pitch * takes;
      return copy;
    });
    return { made, end: y };
  };
  let { made, end } = lay();
  const foot = (): number => (faces.length === 0 ? boxOf(row)[H]! : Math.max(...faces.map(bottom)));
  let grew = 0;
  if (lines.length > 0 && end + form.pad > foot() + HAIR) {
    if (!grows) {
      const tile = fieldOf(row, words);
      if (tile !== undefined) {
        const give = Math.min(end + form.pad - foot(), boxOf(tile)[H]! * (1 - FIELD_KEEPS));
        fieldGives(row, words, tile, give);
        gave.set(row, give);
        ({ made, end } = lay());
      }
    }
    if (end + form.pad > foot() + HAIR) {
      grew = end + form.pad - foot();
      taller(row, grew);
    }
  } else if (faces.length > 0 && end + form.pad < foot() - HAIR) {
    // The lines ask less than the file's parchment holds: said, and not taken here, since the cards of a row
    // stay one size and the row is as high as its fullest card asks (`stackCards`).
    grew = end + form.pad - foot();
  }
  row.children = [...rest, ...made];
  return grew;
}

/**
 * THE NAME OF A LIST'S LINE TAKES THE LINES ITS WORDS ASK (research/round7/compose/look/chest/RULES.md l.100,
 * rule 11: the name "is never shrunk to its cell; it takes two lines first"; the lead's row of Dec 6, 2026,
 * 3:56 PM MT: "the figures of the Reliquary a bare line"). A file's line is composed for its sample's name: a
 * line whose sample took two lines kept two lines' room for a name of one, the tags a bare line under it, and
 * a line whose sample took one squeezed a name of two. The room is of the lines the name in hand asks in the
 * cell's width: as the file lays a line of that many (the name's room, the pill's top, the tags' top), and
 * the tags of this line's sample go with it.
 * PICK (a file that composed no line of that many): the name keeps its top and is as high as its lines ask
 * (`needOf`, the composer's own height of a box of words); the tags go down, or up, by what it changed; the
 * pill stays.
 */
function nameRoom(row: LayoutElement, name: LayoutElement, form: RowForm, file: LayoutFile): void {
  const need = needOf(name, file);
  if (need === null || need.lines === (name.lines ?? 1)) return;
  const as = form.names.get(need.lines);
  const tags = kids(row).filter((k) => k.text_key !== undefined || TAG_MARK.test(k.name));
  const stood = tagTop(row);
  const down = as !== undefined && as.tags !== null && stood !== null ? as.tags - stood : as !== undefined ? as.top + as.high - bottom(name) : need.height - boxOf(name)[H]!;
  name.box = [boxOf(name)[X]!, as?.top ?? boxOf(name)[Y]!, boxOf(name)[W]!, as?.high ?? need.height];
  if (need.lines > 1) name.lines = need.lines; else delete name.lines;
  const pill = pillOf(row);
  if (pill !== undefined && as !== undefined && as.pill !== null) pill.box = [boxOf(pill)[X]!, as.pill, boxOf(pill)[W]!, boxOf(pill)[H]!];
  for (const tag of tags) lowered(tag, down);
}

/**
 * The tags of a list's line: side by side from the file's place, the file's hairline between two, a new row
 * where the next does not hold in the line's width (the tags stand under the pill of the rank change, so the
 * whole line is their room; beside the pill, the room left of it). The line is as high as its words ask (from
 * the highest of its name, its pill and its tags to the lowest foot of them), never lower than the file's lowest
 * line, and its words and its picture stand at its middle (`wordsMid`, `lineHigh`). Returns what the line grew
 * by (less than nothing where it closed).
 */
function layLine(row: LayoutElement, words: LayoutElement, lines: RewardLine[], form: RowForm, file: LayoutFile): number {
  const rest = kids(row).filter((k) => k.text_key === undefined && !TAG_MARK.test(k.name));
  const pill = rest.find((k) => holds(k, words));
  const tall = boxOf(form.pattern)[H]!;
  // The tags begin where this line's own sample began (a line whose name takes two lines sets them lower).
  const own = kids(row).filter((k) => k.text_key !== undefined);
  const top = own.length === 0 ? form.top : Math.min(...own.map((k) => boxOf(k)[Y]!));
  const room = (pill === undefined || top >= bottom(pill) - HAIR ? boxOf(row)[W]! : boxOf(pill)[X]!) - form.left;
  const made: LayoutElement[] = [];
  let [x, y] = [form.left, top];
  // The height of the tags' row being laid: its highest tag's.
  let rowTall = 0;
  lines.forEach((line, i) => {
    const copy = lineAs(form.pattern, line, `${row.name} ${line.key}`);
    const text = said(line.key, line.vars);
    // As wide as its words on one line, and wider by the layout's half unit until the page draws them on one
    // (`linesDrawn`); a tag whose words do not hold one line in the whole room takes the lines they take there.
    let wide = Math.min(room, Math.ceil((wordWidth(copy, file) ?? boxOf(form.pattern)[W]!) * HALF - HAIR) / HALF);
    while (wide < room - HAIR && linesDrawn(copy, file, text, wide, tall) > 1) wide = Math.min(room, wide + 1 / HALF);
    const inset = cueWidth(line, tall);
    wide = Math.min(room, wide + inset);
    const takes = linesDrawn(copy, file, text, wide - inset, tall);
    if (takes > 1) copy.lines = takes;
    if (i > 0) {
      const lead = form.mark === null ? Infinity : form.mark.before + boxOf(form.mark.el)[W]! + form.mark.after;
      if (x + lead + wide > form.left + room + HAIR) { x = form.left; y += rowTall; rowTall = 0; }
      else {
        const mark = form.mark!;
        made.push({ ...structuredClone(mark.el), name: `${row.name} tag line`, box: [x + mark.before, y + mark.down, boxOf(mark.el)[W]!, boxOf(mark.el)[H]!] });
        x += lead;
      }
    }
    copy.box = [x, y, wide, tall * takes];
    rowTall = Math.max(rowTall, tall * takes);
    x += wide;
    made.push(copy);
  });
  row.children = [...rest, ...made];
  const spoken = saidIn(row);
  const high = Math.max(form.least, spoken.length === 0 ? 0 : Math.max(...spoken.map(bottom)) - Math.min(...spoken.map((k) => boxOf(k)[Y]!)));
  const grew = high - boxOf(row)[H]!;
  if (Math.abs(grew) >= HAIR) lineHigh(row, high); else wordsMid(row);
  return grew;
}

/** What a list's line says: its name, the pill of its rank change, its tags. */
function saidIn(row: LayoutElement): LayoutElement[] {
  const words = rankWords(row);
  return kids(row).filter((k) => k.hidden !== true && (k.text_key !== undefined || k.name_id !== undefined || k.text !== undefined || (words !== null && k !== words && holds(k, words))));
}

/**
 * THE WORDS OF A LIST'S LINE STAND AT THE LINE'S MIDDLE (the lead's row of Dec 6, 2026, 6:12 PM MT: on the
 * sideways phone "the second line of the list some 4 units higher than the others"). A file's line is composed
 * for its sample's rows of tags: every composed line of the carried lists holds the block of its words (name,
 * pill, tags) at its middle, to the half of a unit, and a line whose words fill it holds them from its top. A
 * line bound to other rows of tags, or to a name of other lines, kept its sample's places in a line of another
 * height. The block goes, whole, to the line's middle, as `lineHigh` sets the picture; a block that stands
 * there already (less than a half off) stays where the file has it.
 */
function wordsMid(row: LayoutElement): void {
  const said = saidIn(row);
  if (said.length === 0) return;
  const top = Math.min(...said.map((k) => boxOf(k)[Y]!));
  const spare = boxOf(row)[H]! - (Math.max(...said.map(bottom)) - top);
  if (Math.abs(spare / HALF - top) < 1 / HALF) return;
  const by = Math.floor(spare) / HALF - top;
  for (const k of kids(row)) if (said.includes(k) || TAG_MARK.test(k.name)) lowered(k, by);
}

/** A list's line as high as `high`, its picture and its words at its middle. */
function lineHigh(row: LayoutElement, high: number): void {
  const words = rankWords(row);
  const rest = kids(row).filter((k) => k.text_key === undefined && !TAG_MARK.test(k.name));
  const pill = words === null ? undefined : rest.find((k) => holds(k, words));
  row.box = [boxOf(row)[X]!, boxOf(row)[Y]!, boxOf(row)[W]!, high];
  const tile = rest.find((k) => k !== pill && find([k], (d) => d.picture !== undefined) !== null);
  if (tile !== undefined) tile.box = [boxOf(tile)[X]!, Math.floor((high - boxOf(tile)[H]!) / HALF * HALF) / HALF, boxOf(tile)[W]!, boxOf(tile)[H]!];
  wordsMid(row);
}

const lowered = (el: LayoutElement, by: number): void => { el.box = [boxOf(el)[X]!, boxOf(el)[Y]! + by, boxOf(el)[W]!, boxOf(el)[H]!]; };

/**
 * A list's window at rest (game-plan/LEAD-RULINGS.md l.653, LR494 (2)(h): "the last row in the window at rest
 * shows a third of its height or more, or nothing, with no bare band under the last whole row: the rows grow
 * by the same amount till the window's foot is a whole row's foot"): the lines over the one the window's foot
 * cuts grow alike, and what stands under each in the window (its hairline, the lines after it) goes down with
 * it. A window lower than its first line cuts that line, which shows more than a third of itself.
 */
function restList(pane: LayoutElement, rows: LayoutElement[]): void {
  const lines = rows.filter((row) => row.hidden !== true && kids(pane).includes(row)).sort((a, b) => boxOf(a)[Y]! - boxOf(b)[Y]!);
  const room = boxOf(pane)[H]!;
  const cut = lines.findIndex((row) => bottom(row) > room + HAIR);
  if (cut <= 0) return;
  if (room - boxOf(lines[cut]!)[Y]! >= boxOf(lines[cut]!)[H]! * LAST_ROW_SHOWS - HAIR) return;
  const more = (room - bottom(lines[cut - 1]!)) / cut;
  if (more <= HAIR) return;
  // From the lowest up, so that each line's foot is still where it stood.
  for (const line of lines.slice(0, cut).reverse()) {
    const at = bottom(line);
    for (const k of kids(pane)) if (k !== line && boxOf(k)[Y]! >= at - HAIR) lowered(k, more);
    lineHigh(line, boxOf(line)[H]! + more);
  }
}

/** The highest thing shown of an element, on its holder's page: itself where it is drawn, else the highest of what it holds that is shown. */
function shownTop(el: LayoutElement): number {
  const under = kids(el).filter((k) => k.hidden !== true);
  return under.length === 0 || el.part !== undefined || el.fill !== undefined || el.picture !== undefined ? boxOf(el)[Y]! : boxOf(el)[Y]! + Math.min(...under.map(shownTop));
}

/**
 * THE LIST'S FRAME STANDS CENTRED IN ITS ROOM, on a file that holds no chest (research/round7/compose/look/
 * chest/RULES.md l.105, rule 16: "The panel is as high as its lines ask and stands centred in its room. The
 * opened chest is not drawn"; the lead's row of Dec 6, 2026, 3:56 PM MT, on the upright phone at Text 125 and
 * 150, where the ranks of the game ask fewer lines than the composed sample and the frame kept its top: all the
 * bare room lay under it, where the chest stands at Text 100).
 * The room is between what stands over the frame as composed and what is SHOWN under it, across it, at the
 * file's top (the gold block without the war chest's pill begins at its plate). The frame, with the note that
 * stands under its last line (`notes`, `noteRoom`), has as much over it as under it, to the half of a unit;
 * it never rises nearer to what stands over it than it keeps of its own lines (`inset`), and never ends lower
 * than `lowest`, the foot the caller lets it have. Where its lines ask more than that it begins as high as it
 * may, and the caller makes it a window that scrolls.
 * PICK (the sideways phone: the rail stands beside the frame and nothing over it, and the file does not name
 * its room): the frame's middle stays where the file has it, and the frame does not rise over the file's top.
 * `stood` is the frame's top and foot as composed; `rides` goes with the frame (its window).
 */
function centred(elements: LayoutElement[], frame: LayoutElement, stood: readonly [number, number], inset: number, lowest: number, notes: LayoutElement[] = [], noteRoom = 0, rides: LayoutElement[] = []): void {
  const across = elements.filter((el) => el !== frame && !rides.includes(el) && !notes.includes(el) && el.hidden !== true && el.pin === undefined && el.box !== undefined && boxOf(el)[X]! < right(frame) - HAIR && boxOf(frame)[X]! < right(el) - HAIR);
  const over = across.filter((el) => bottom(el) <= stood[0] + HAIR).map(bottom);
  const under = across.filter((el) => boxOf(el)[Y]! >= stood[1] - HAIR).map(shownTop);
  const roof = over.length > 0 ? Math.max(...over) : null;
  const floor = under.length > 0 ? Math.min(...under) : null;
  const highest = roof === null ? stood[0] : roof + inset;
  const high = boxOf(frame)[H]!;
  const middle = roof !== null && floor !== null ? (roof + floor) / HALF : (stood[0] + stood[1] + noteRoom) / HALF;
  const top = Math.max(highest, Math.min(Math.round((middle - (high + noteRoom) / HALF) * HALF) / HALF, lowest - high));
  const by = top - boxOf(frame)[Y]!;
  for (const el of [frame, ...rides]) lowered(el, by);
}

/**
 * A list in the file's own window (the upright phone's chest of five at the largest Text size: the frame, and
 * over it a window that holds the lines). Where the ranks of the game ask fewer lines than the window is high,
 * every line stands whole and a bare band lay under the last (RULES.md l.126, rule 37: "never a bare band
 * under the last whole row"; the lead's row of Dec 6, 2026, 3:56 PM MT: "the bare band under the last row"):
 * the window ends on the foot of the last thing it shows and its frame is lower by as much, centred where the
 * file holds no chest. A window whose lines ask more than it has stays as the file lays it.
 */
function ownWindow(elements: LayoutElement[], pane: LayoutElement, centre: boolean): void {
  const frame = elements[elements.indexOf(pane) - 1];
  const seen = kids(pane).filter((k) => k.hidden !== true);
  if (seen.length === 0 || frame === undefined || frame.box === undefined || boxOf(frame)[Y]! > boxOf(pane)[Y]! + HAIR || bottom(frame) < bottom(pane) - HAIR) return;
  const bare = boxOf(pane)[H]! - Math.max(...seen.map(bottom));
  if (bare <= HAIR) return;
  const stood: [number, number] = [boxOf(frame)[Y]!, bottom(frame)];
  const inset = boxOf(pane)[Y]! - boxOf(frame)[Y]!;
  pane.box = [boxOf(pane)[X]!, boxOf(pane)[Y]!, boxOf(pane)[W]!, boxOf(pane)[H]! - bare];
  frame.box = [boxOf(frame)[X]!, boxOf(frame)[Y]!, boxOf(frame)[W]!, boxOf(frame)[H]! - bare];
  if (centre) centred(elements, frame, stood, inset, stood[1], [], 0, [pane]);
}

/**
 * The rows that grew or closed, taken up by what holds them: what stands under a row in its frame moves by what
 * the row changed, from the frame's foot up, and a frame that is no window ends with its rows as it did. A
 * frame that grew may reach down to what stands under it with words of its own (the foot's buttons, the gold,
 * the note), less the room its rows keep to its own edge; a picture it reaches is not drawn (RULES.md l.111:
 * "then the chest is not drawn ... what the player won comes first"). Returns what a frame still asks beyond
 * that (a list of the phone's largest Text sizes and a chest of five).
 */
function restack(elements: LayoutElement[], rows: LayoutElement[], grew: Map<LayoutElement, number>, stood: Map<LayoutElement, number>, list: { centred: boolean } | null = null): number {
  let asks = 0;
  const holders = new Set<LayoutElement | undefined>((list === null ? [...grew.keys()] : rows).map((row) => [...each(elements)].find((el) => kids(el).includes(row))));
  for (const holder of holders) {
    if (holder === undefined) continue;
    const was = bottom(holder);
    const stoodAt = boxOf(holder)[Y]!;
    let all = 0;
    for (const row of [...grew.keys()].filter((r) => kids(holder).includes(r)).sort((a, b) => stood.get(b)! - stood.get(a)!)) {
      const by = grew.get(row)!;
      const at = stood.get(row)!;
      for (const k of kids(holder)) if (k !== row && boxOf(k)[Y]! >= at - HAIR) k.box = [boxOf(k)[X]!, boxOf(k)[Y]! + by, boxOf(k)[W]!, boxOf(k)[H]!];
      all += by;
    }
    if (isPane(holder)) {
      restList(holder, rows);
      if (list !== null) ownWindow(elements, holder, list.centred);
      continue;
    }
    // A frame that is centred is centred though its lines ask what the file gave them: what is shown under it may be less than composed.
    if ((Math.abs(all) < HAIR && list?.centred !== true) || !elements.includes(holder)) continue;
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
    if (list?.centred === true) centred(elements, holder, [stoodAt, was], inset, limit, notes, noteRoom);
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
      restList(pane, rows);
    }
    for (const n of notes) n.box = [boxOf(n)[X]!, boxOf(n)[Y]! + bottom(holder) - was, boxOf(n)[W]!, boxOf(n)[H]!];
    for (const el of under) if (!worded.includes(el) && !notes.includes(el) && boxOf(el)[Y]! < bottom(holder) - HAIR) el.hidden = true;
    asks = Math.max(asks, over);
  }
  return asks;
}

/**
 * THE CARDS SHOWN OF A ROW THAT HOLDS MORE stand in the middle of the row as composed (research/round7/compose/
 * look/chest/RULES.md l.102, rule 13: "The three wide shapes: one row; on the iPad and the computer two rows,
 * the lower centred"). The binder shows a file's rows by the rewards, the first of them, and the others are not
 * drawn where they stand: three cards of a war chest's five stood at the row's left with the room of two bare
 * at its right (seen by me on the stills of row CP1, Dec 9, 2026; tests/ui/binders/chest-fewer-rows.test.ts).
 * `noted`: a place of the chest pays the overflow's gold. The cards of the page of such a chest come centred
 * already, with the note under them (src/ui/chest-extras.ts `withNote`); its cards in a window do not, and no
 * chest without such a place does. The step is kept on the half of a unit, as the layouts are laid.
 */
function centreCards(elements: LayoutElement[], rows: LayoutElement[], shown: number, noted: boolean): void {
  if (shown <= 0 || shown >= rows.length || (noted && elements.includes(rows[0]!))) return;
  for (const top of new Set(rows.map((row) => boxOf(row)[Y]!))) {
    const all = rows.filter((row) => boxOf(row)[Y] === top);
    const some = all.filter((row) => rows.indexOf(row) < shown);
    if (some.length === 0 || some.length === all.length) continue;
    // Half of the room the cards not shown leave, on the half of a unit.
    const by = Math.round(Math.max(...all.map(right)) - Math.max(...some.map(right))) / HALF;
    for (const row of some) row.box = [boxOf(row)[X]! + by, boxOf(row)[Y]!, boxOf(row)[W]!, boxOf(row)[H]!];
  }
}

/**
 * THE LINES OF A LIST THAT ARE NOT SHOWN GIVE THEIR ROOM BACK (RULES.md l.105, rule 16: "One line for each
 * position that ranks [...] The panel is as high as its lines ask and stands centred in its room"; l.126, rule
 * 37: "never a bare band under the last whole row"). Three lines of a war chest's five stood in a frame as high
 * as five, the room of two bare under the last (the same stills; the same test). Each line not shown closes by
 * what it took of the frame as composed, its own foot less the foot of the line over it, and `restack` takes
 * that up as it takes up a line that asks less: the frame ends as it did under its last line, and stands
 * centred where the file holds no chest. Not here: a list in the file's own window, which ends on the last
 * thing it shows (`ownWindow`), and the chest that pays the overflow's gold, whose frame comes ended under its
 * last line with the note under it (src/ui/chest-extras.ts `withNote`).
 */
function closeLines(elements: LayoutElement[], rows: LayoutElement[], grew: Map<LayoutElement, number>, stood: Map<LayoutElement, number>): void {
  rows.forEach((row, i) => {
    const over = rows[i - 1];
    if (row.hidden !== true || over === undefined) return;
    const holder = [...each(elements)].find((el) => kids(el).includes(row));
    if (holder === undefined || isPane(holder) || !kids(holder).includes(over)) return;
    grew.set(row, stood.get(over)! - stood.get(row)!);
  });
}

/** The rows of cards as they stand: from the top, each from the left. */
function cardRows(cards: LayoutElement[]): LayoutElement[][] {
  const groups: LayoutElement[][] = [];
  for (const card of [...cards].sort((a, b) => boxOf(a)[Y]! - boxOf(b)[Y]! || boxOf(a)[X]! - boxOf(b)[X]!)) {
    const last = groups.at(-1);
    if (last !== undefined && Math.abs(boxOf(last[0]!)[Y]! - boxOf(card)[Y]!) < HAIR) last.push(card); else groups.push([card]);
  }
  return groups;
}
/**
 * A window's last row at rest (game-plan/LEAD-RULINGS.md l.653, LR494 (2)(h): "the last row in the window at
 * rest shows a third of its height or more, or nothing, with no bare band under the last whole row: the rows
 * grow by the same amount till the window's foot is a whole row's foot"). `room`, the window's height; `after`,
 * what stands under the cards in the window and goes down with them. A window lower than its first row cuts
 * that row, which shows more than a third of itself.
 */
function restRows(groups: LayoutElement[][], room: number, after: LayoutElement[]): void {
  const cut = groups.findIndex((group) => Math.max(...group.map(bottom)) > room + HAIR);
  if (cut <= 0) return;
  const row = groups[cut]!;
  const shows = room - boxOf(row[0]!)[Y]!;
  if (shows >= Math.max(...row.map((c) => boxOf(c)[H]!)) * LAST_ROW_SHOWS - HAIR) return;
  const more = (room - Math.max(...groups[cut - 1]!.map(bottom))) / cut;
  if (more <= HAIR) return;
  let lower = 0;
  groups.forEach((group, i) => {
    for (const card of group) {
      if (lower > 0) lowered(card, lower);
      if (i < cut) taller(card, more);
    }
    if (i < cut) lower += more;
  });
  for (const el of after) lowered(el, lower);
}

// A portrait summary can stop just after the third name. Share the shortfall
// across the picture margins only if the entire rank will then fit at rest.
function fitThirdRank(cards: LayoutElement[], room: number): number {
  const last = cards[2]!;
  const rank = rankWords(last);
  if (rank?.text_key !== KEY_RANK) return 0;
  const shortfall = bottom(last) - room;
  if (shortfall <= 0) return 0;
  // Leave the rank clear of the shaded scroll edge. Keep at least half
  // the original space between adjacent frames.
  const gap = Math.min(...cards.slice(1).map((card, i) => boxOf(card)[Y]! - bottom(cards[i]!))) / HALF;
  const saved = gap * (cards.length - 1);
  if (gap < 0) return 0;
  const fields = cards.map(card => {
    const words = rankWords(card);
    if (!words) return null; // The first card can be an evolution or fusion.
    const tile = fieldOf(card, words);
    const art = tile && kids(tile).find(k => k.picture !== undefined);
    if (!tile || !art) return null;
    return { card, words, tile, art };
  });
  if (fields.some(field => !field)) return 0;
  // Prefer fitting the whole final bonus (no scroll fade). Otherwise keep
  // the rank clear of the fade, as on longer three-weapon summaries.
  const margin = Math.min(...fields.map(field => boxOf(field!.tile)[H]! - boxOf(field!.art)[H]!));
  const full = Math.ceil((shortfall - saved) / cards.length);
  const rankEnd = boxOf(last)[Y]! + bottom(rank);
  const by = full <= margin ? Math.max(0, full) : Math.ceil((rankEnd + boxOf(rank)[H]! - room - saved) / cards.length);
  if (by < 0 || by > margin) return 0;
  fields.forEach((field, i) => {
    const { card, words, tile, art } = field!;
    const [x, y, w, h] = boxOf(art) as [number, number, number, number];
    fieldGives(card, words, tile, by);
    art.box = [x, y - by / HALF, w, h];
    taller(card, -by);
    lowered(card, -i * (by + gap));
  });
  return by * cards.length + saved;
}

/**
 * The cards of a file, where a card grew for the lines of its rank (game-plan/GAME-PLAN-text.md l.34: "A
 * screen answers in this order: a row or card grows in height ... never smaller type"), or where the cards of
 * a row all ask less than the file's parchment holds (the sample's card of most lines made the file's row; the
 * lead's row of Dec 7, 2026, 8:06 PM MT). The cards of a row are as high as its highest asks, as the files lay
 * them, and the rows under it go by what it changed, once.
 *
 * In a window the composer laid (the phones' and the largest Text sizes' `the cards`) that is all, with the
 * rule of the window's last row at rest (`restRows`).
 *
 * On the page itself: what stands under the cards with words of its own (the gold, `COLLECT`, `Redraw`, its
 * reason, `Skip`) does not move (game-plan/LEAD-RULINGS.md l.653, LR494 (2)(h): "`COLLECT`, `Redraw` and
 * `Skip` never scroll"); the overflow's note goes with the cards' foot (RULES.md, P2C-60 (e): "the overflow
 * note stands S.gap under the last row"); a picture the cards reach is not drawn
 * (research/round7/compose/look/chest/RULES.md l.111, rule 22: "then the chest is not drawn ... what the
 * player won comes first"). Where the cards then ask more than the page has over its foot, they stand in a
 * window that scrolls between the head and the foot (rule 22: "the cards scroll between the head and the foot
 * row, which do not move"; the composed chest_summary_no_redraw_upright_phone_t150 lays that window).
 * PICK (LR494 (2)(h) says "At 100% nothing scrolls", MEASURED there on the composed samples; a rank of the
 * data brings more lines than a sample's; the lead's working pick of Dec 5, 2026, 11:56 PM MT: "a chest's
 * cards may scroll at 100 percent where a rank of the data brings more lines than the page holds; COLLECT,
 * Redraw, Skip and the gold never scroll; no type goes smaller"): the window stands at every Text size where
 * the cards ask it.
 * PICK (the room between the window's foot and what stands under it is ruled nowhere for a page the binder
 * lays): the least room the file keeps about its cards: between two of them, over them to the head, and under
 * them to the foot.
 * PICK (the composed window keeps the bar's width free of its cards, which are composed narrower for it, about
 * twice the bar; a card of the page keeps the width the file gave it): the window reaches right of the cards
 * by twice the family's bar (src/data/ui/rules.json `scrollbar_w`), as far as the family's design box and its
 * own margin beside it go (LR515 (c): the margin is the family's own on every window), so the bar stands beside
 * the cards; where the page has no such room it stands on the last card's edge, as the list's does on its
 * frame's (`restack`).
 * The cards of a file keep their picture fields alike (`evenFields`).
 */
function stackCards(elements: LayoutElement[], rows: LayoutElement[], grew: Map<LayoutElement, number>, gave: Map<LayoutElement, number>, stood: Map<LayoutElement, number>, file: LayoutFile, lesson: LayoutElement | null): void {
  const cards = rows.filter((row) => row.hidden !== true);
  const evened = evenFields(cards, gave);
  // What a card asks of its height: what `layCard` said, less the room its field gave for the others' sake.
  const asks = (card: LayoutElement): number => (grew.get(card) ?? 0) - (evened.get(card) ?? 0);
  if (cards.length === 0 || (lesson === null && !cards.some((row) => Math.abs(asks(row)) > HAIR))) return;
  const holder = [...each(elements)].find((el) => kids(el).includes(cards[0]!));
  const beside = holder === undefined ? elements : kids(holder);
  const was = Math.max(...cards.map((row) => stood.get(row)!));
  const groups = cardRows(cards);
  // The least gap the file keeps between two cards, across or down.
  const gaps: number[] = [];
  groups.forEach((group, i) => {
    group.forEach((card, j) => { if (j > 0) gaps.push(boxOf(card)[X]! - right(group[j - 1]!)); });
    if (i > 0) gaps.push(boxOf(group[0]!)[Y]! - Math.max(...groups[i - 1]!.map((c) => stood.get(c)!)));
  });
  // Each row as high as its highest card asks; the rows under it go by what it changed. A row whose cards all
  // ask less than the file's parchment holds is lower by the least of them, so its fullest card ends the
  // file's own room under its last line and no card keeps a parchment half bare (`layCard` takes what a card
  // grew by itself and only says what it asks less).
  let moved = 0;
  for (const group of groups) {
    const by = Math.max(...group.map(asks));
    for (const card of group) {
      const own = Math.max(0, grew.get(card) ?? 0);
      if (Math.abs(by - own) > HAIR) taller(card, by - own);
      if (Math.abs(moved) > HAIR) lowered(card, moved);
    }
    moved += by;
  }
  if (holder !== undefined) {
    if (file.shape === 'upright_phone' && isPane(holder) && cards.length === 3 && groups.length === 3) {
      moved -= fitThirdRank(cards, boxOf(holder)[H]!);
    }
    // In a window: what stands under the cards in it goes down with them.
    const after = beside.filter((el) => !rows.includes(el) && boxOf(el)[Y]! >= was - HAIR);
    for (const el of after) lowered(el, moved);
    if (isPane(holder)) restRows(groups, boxOf(holder)[H]!, after);
    return;
  }
  const left = Math.min(...cards.map((c) => boxOf(c)[X]!));
  const wide = Math.max(...cards.map(right)) - left;
  const top = Math.min(...cards.map((c) => boxOf(c)[Y]!));
  const across = (el: LayoutElement): boolean => boxOf(el)[X]! < left + wide && right(el) > left;
  const under = elements.filter((el) => !rows.includes(el) && el.hidden !== true && el.pin === undefined && boxOf(el)[Y]! >= was - HAIR && across(el));
  const notes = under.filter((el) => find([el], (d) => d.text_key === KEY_OVERFLOW) !== null);
  const worded = under.filter((el) => !notes.includes(el) && find([el], (d) => d.text_key !== undefined || d.name_id !== undefined || d.text !== undefined) !== null);
  for (const n of notes) lowered(n, moved);
  const end = Math.max(...cards.map(bottom), ...notes.map(bottom));
  // A picture the cards reach is not drawn.
  for (const el of under) if (!worded.includes(el) && !notes.includes(el) && boxOf(el)[Y]! < end - HAIR) el.hidden = true;
  // The page's foot for the cards: the first worded thing under them, less the room the file keeps about its
  // cards; the foot of the family's design box where nothing stands under them.
  const design = designBox(file.shape);
  const first = worded.length > 0 ? Math.min(...worded.map((el) => boxOf(el)[Y]!)) : design.y + design.height;
  const stoodEnd = Math.max(was, ...notes.map((n) => bottom(n) - moved));
  const over = elements.filter((el) => !rows.includes(el) && el.hidden !== true && el.pin === undefined && across(el) && bottom(el) <= top + HAIR).map((el) => top - bottom(el));
  const keep = worded.length > 0 ? Math.max(0, Math.min(first - stoodEnd, ...gaps, ...over)) : 0;
  // A pane made here (unlike a pane carried in the file) must also stop above the Collect lesson.
  // Keep the cards' usual gap and let the last reward scroll clear of the instruction.
  const foot = (lesson !== null && across(lesson) && boxOf(lesson)[Y]! > top + keep
    ? Math.min(first, boxOf(lesson)[Y]!) : first) - keep;
  if (end <= foot + HAIR) return;
  // The cards ask more than the page has over its foot: a window that scrolls, from the cards' top to that foot.
  const inside = elements.filter((el) => cards.includes(el) || notes.includes(el));
  const bar = (rules.shapes as unknown as Record<string, { scrollbar_w: number }>)[file.shape]!.scrollbar_w;
  const reach = Math.max(0, Math.min(bar + bar, design.x + design.width + (file.shape === 'computer' ? 0 : ownMargin(file.shape).right) - (left + wide)));
  const pane: LayoutElement = { name: CARDS_WINDOW, clip: 'y', box: [left, top, wide + reach, foot - top], children: inside };
  elements.splice(elements.indexOf(inside[0]!), 0, pane);
  for (const k of inside) {
    k.box = [boxOf(k)[X]! - left, boxOf(k)[Y]! - top, boxOf(k)[W]!, boxOf(k)[H]!];
    elements.splice(elements.indexOf(k), 1);
  }
  restRows(cardRows(cards), foot - top, notes);
}

/** A row with its reward: the name, the picture, the rank change (or the kind of a chosen change), and the lines of the rank. Returns what the row grew by; `gave` takes what a card's picture field gave. */
function bindRow(row: LayoutElement, reward: Reward, lines: RewardLine[], form: RowForm | null, file: LayoutFile, grows: boolean, gave: Map<LayoutElement, number>): number {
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
  if (form.list) nameRoom(row, name, form, file);
  const growth = form.list ? layLine(row, words, lines, form, file) : layCard(row, words, lines, form, file, grows, gave);
  // Fit the dedicated mutation cut-outs after the row has centred its text.
  const gain = lines.at(-1);
  if (gain?.cues) {
    const label = kids(row).find(k => k.text_key === gain.key);
    if (label?.box) {
      const [x, y, w, h] = label.box as [number, number, number, number];
      const inset = cueWidth(gain, h / (label.lines ?? 1));
      const slot = inset / gain.cues.length;
      const side = Math.min(h, slot);
      label.box = [x + inset, y, w - inset, h];
      gain.cues.forEach((id, i) => kids(row).push({
        name: row.name + ' mount cue ' + id, picture: composedPicture(id), fit: 'contain',
        crop: [0, 0, side, side], box: [x + i * slot, y + (h - side) / 2, side, side],
      }));
    }
  }
  return growth;
}

// ---------------------------------------------------------------------------------------------------------------
// THE SHOW (kit/addenda/030-the-chests-show.md): the moving moments before the summary, each a composed file of
// its own. The app counts the show (rule 1: "The show is the app's") and says which part stands; the binder
// draws that part's file from the open chest: its items as risers (chest_burst), as tiles (chest_lock_in), as
// cards (the peaks), and the gold figure.

/** The parts of the show by the schedule's own words (src/app/chest-show `MomentName`; src/ui does not import src/app). */
export type ShowPart = 'lands' | 'lid' | 'rise' | 'lock' | 'peak' | 'calm';

/**
 * What the binder cannot read from the rules' state: where the app's count of the show stands.
 * Absent, a file shows its moment at its end: every place locked; the figure whole on the locks and the peaks.
 */
export interface ShowAt {
  /** How many of the chest's places have begun to lock, in the places' order (addendum 030, rule 2). */
  locked: number;
  /**
   * The share of the chest's whole gold the figure shows, 0 to 1 (rule 3: "The figure counts from 0 through
   * moment 4 and stands at the chest's whole gold ... at the last lock's end"); null before the count begins.
   * PICK (game-plan/SCREENS-run.md l.447 to l.449, moments 1 to 3: "coin counter reads `+0`", and the composed
   * files of those moments hold the plate with that figure): before the count the plate stands with the figure
   * of nothing counted, so null and 0 draw the same.
   */
  gold: number | null;
}

/** The app's count with the shares the show's look reads beside it (src/ui/chest-show-look.ts `ChestShowShares`), where the app gives them. */
export type ShowCount = ShowAt & Partial<Omit<ChestShowShares, 'part'>> & { part?: ShowPart };

/**
 * Where the app's count stands, as the app gives it on the run's own words.
 * PICK (the field is the app's to give, src/ui/flow.ts `RunUi`, the apps builder's file): it is read as
 * `chestShow`, by its type here, until `RunUi` names it.
 */
export const showAt = (ui: RunUi): ShowCount | null => (ui as RunUi & { chestShow?: ShowCount }).chestShow ?? null;

/** The counts of places a chest may hold, rising (the counts of `chest_odds`). */
export function chestCounts(): number[] {
  return Object.keys(settings.chest_odds.value as Record<string, number>).map(Number).sort((a, b) => a - b);
}

/** The peaks' files, in the order of the counts (game-plan/SCREENS-run.md, Screens 6, 7 and 8: one item, three, five). */
const PEAKS = ['chest_peak_one', 'chest_peak_three', 'chest_peak_five'] as const;
const PARTS: Record<Exclude<ShowPart, 'peak'>, string> = { lands: 'chest_lands', lid: 'chest_open', calm: 'chest_open', rise: 'chest_burst', lock: 'chest_lock_in' };

/** The peak composed for a chest of the overlay's count of places; none for a count the data does not name. */
function peakOf(overlay: ChestOverlay): string | undefined {
  const counts = chestCounts();
  return counts.length === PEAKS.length ? PEAKS[counts.indexOf(overlay.count)] : undefined;
}

/**
 * The composed moment of a part of the show (SCREENS-run.md l.447 to l.450: the chest lands, `Open`, the light
 * bursts, each item locks in; addendum 030, rule 10: "The chest stands as the calm open-chest frame"). A peak
 * is its count's, by the count's place among the data's counts, so no count is typed.
 */
export function showMoment(part: ShowPart, overlay: ChestOverlay): string {
  if (part !== 'peak') return PARTS[part];
  const counts = chestCounts();
  const peak = peakOf(overlay);
  if (peak === undefined) throw new Error(`No peak is composed for a chest of ${overlay.count} places: the data names ${counts.join(', ')}`);
  return peak;
}

/** The item a picture shows, or null. */
const itemAt = (el: LayoutElement): string | null => {
  const id = el.picture === undefined ? null : pictureItem(el.picture);
  return id !== null && ITEM_IDS.has(id) ? id : null;
};

/** A place of the show's items in a file: the element that stands there and the picture it holds. */
interface ShowPlace { el: LayoutElement; art: LayoutElement }
/**
 * The places a file of the show holds for the chest's items, in the file's order: an item's picture standing
 * by itself on the page (a riser of chest_burst), or a frame that holds nothing but one (a tile of
 * chest_lock_in). A card has a name and is a row (rewardRows); a slot of the HUD is pinned to the window.
 */
function showPlaces(elements: LayoutElement[]): ShowPlace[] {
  const out: ShowPlace[] = [];
  for (const el of elements) {
    if (el.pin !== undefined) continue;
    if (itemAt(el) !== null) { out.push({ el, art: el }); continue; }
    const inside = kids(el);
    if (inside.length === 1 && itemAt(inside[0]!) !== null) out.push({ el, art: inside[0]! });
  }
  return out;
}

const midX = (el: LayoutElement): number => boxOf(el)[X]! + boxOf(el)[W]! / HALF;
const midY = (el: LayoutElement): number => boxOf(el)[Y]! + boxOf(el)[H]! / HALF;
const onHalf = (n: number): number => Math.round(n * HALF) / HALF;
/** A value on the file's own line through its places: between two of them, and past the outer ones by the outer step. */
function along(at: number, values: number[]): number {
  if (values.length === 1) return values[0]!;
  const last = values.length - 1;
  const from = Math.max(0, Math.min(last - 1, Math.floor(at)));
  return values[from]! + (at - from) * (values[from + 1]! - values[from]!);
}
function scaleBoxes(list: LayoutElement[], by: number): void {
  for (const el of list) {
    if (el.box !== undefined) el.box = el.box.map((n) => n * by);
    scaleBoxes(kids(el), by);
  }
}

/**
 * The file's places made the places of `n` items. The files compose three (RULES.md l.29: "`burst`: three
 * items in a fan, the outer two turned 8 degrees. `lock_in`: three tiles ... the middle one 10 higher"), and a
 * chest holds one, three or five places, of which some may pay gold and show no item.
 * PICK (no file composes the fan or the tiles of another count; RULES.md l.119, rule 30: "the fan of `burst`
 * with `rotate` at the painted spread", the tiles "as high as the piece's own proportion gives"): `n` items
 * stand about the middle of the file's row on the file's own steps (its step across, its drop and its turn from one
 * place to the next, each side its own), one in the middle and five reaching two steps out, no place on its
 * neighbour (below); where they would pass the page's side margin (`Skip`'s left edge, and the same room at the
 * window's other side) they are made smaller together about the middle, places and pictures alike, until they hold.
 * Returns the places, in order; a file's place that is not needed is not shown.
 */
function spread(elements: LayoutElement[], places: ShowPlace[], n: number): ShowPlace[] {
  const file = places.length;
  if (file === 0) return [];
  for (const p of places.slice(n)) p.el.hidden = true;
  if (n === 0) return [];
  const xs = places.map((p) => midX(p.el));
  const ys = places.map((p) => midY(p.el));
  const turns = places.map((p) => p.el.rotate ?? 0);
  const [, , w, h] = boxOf(places[0]!.el) as [number, number, number, number];
  const mid = (file - 1) / HALF;
  // The place of the i-th of n on the file's line: the file's middle is the middle of the n.
  const at = (i: number): number => mid + i - (n - 1) / HALF;
  const cy = along(mid, ys);
  // NO PLACE ON ITS NEIGHBOUR (the lead's ruling of Dec 6, 2026, 10:49 PM MT, F11: "the three items of the burst
  // do not lie over one another, spread them along the layouts own places so each picture is told apart at the
  // bursts end"): the places keep the file's line, its order, its drops and its turns, and where two of its
  // places stand nearer than a place is wide the step between them is the place's width. The row keeps the
  // middle of the file's own row.
  const line = Array.from({ length: n }, (_, i) => along(at(i), xs));
  const across = [0];
  for (let i = 1; i < n; i++) across.push(across[i - 1]! + Math.max(line[i]! - line[i - 1]!, w));
  const cx = (line[0]! + line[n - 1]!) / HALF;
  const half = across[n - 1]! / HALF;
  // The page's side margin is Skip's left edge, and the same room at the window's other side (the dim layer is the window).
  const skip = byKey(elements, KEY_SKIP)[0];
  const margin = skip === undefined ? null : boxOf(skip)[X]!;
  const pane = elements.find((el) => el.dim !== undefined && el.dim !== false);
  let by = 1;
  if (margin !== null && cx > margin) {
    const room = pane === undefined ? cx - margin : Math.min(cx - margin, right(pane) - margin - cx);
    const reach = half + w / HALF;
    if (room > 0 && reach > room + HAIR) by = room / reach;
  }
  const last = places[file - 1]!;
  const out: ShowPlace[] = [];
  const made: LayoutElement[] = [];
  for (let i = 0; i < n; i++) {
    let place = places[i];
    if (place === undefined) {
      // One more than the file composed: a copy of its last place, named by its number among the places.
      const el = structuredClone(last.el);
      const number = i + 1;
      el.name = `${last.el.name} ${number}`;
      for (const k of each(kids(el))) k.name = `${k.name} ${number}`;
      place = { el, art: last.art === last.el ? el : kids(el)[0]! };
      made.push(el);
    }
    const { el } = place;
    if (Math.abs(by - 1) > HAIR) scaleBoxes(kids(el), by);
    const x = cx + (across[i]! - half) * by;
    const y = cy + (along(at(i), ys) - cy) * by;
    // On the half pixel, and never over the place before it by the rounding.
    const before = out[i - 1]?.el;
    el.box = [Math.max(onHalf(x - (w * by) / HALF), before === undefined ? -Infinity : right(before)), onHalf(y - (h * by) / HALF), w * by, h * by];
    const turn = along(at(i), turns);
    if (Math.abs(turn) > HAIR) el.rotate = turn; else delete el.rotate;
    delete el.hidden;
    out.push(place);
  }
  if (made.length > 0) elements.splice(elements.indexOf(last.el) + 1, 0, ...made);
  return out;
}

/** The place of the chest each row stands for: a place that pays gold locks as any does and shows no item. */
const placesOf = (overlay: ChestOverlay): number[] => overlay.places.map((p, i) => (p.kind === 'gold' || p.item === null ? -1 : i)).filter((i) => i >= 0);

/**
 * The show's items on a file that holds places for them: each rank the chest brings, in the places' order, as
 * its item's picture. A place that has not begun to lock stands unframed where its tile will stand
 * (SCREENS-run.md l.449 and l.450: "three unframed item icons ... rising", then "Three framed item tiles");
 * PICK (no line says what a place shows between the stream and its own lock): its picture, without the frame. A chest with a change ready has no place before the choice and shows no item (addendum 030,
 * rule 6: "the items are not drawn until the choice is made").
 */
function bindShowItems(elements: LayoutElement[], overlay: ChestOverlay, rewards: Reward[], at: ShowAt | null): { framed: boolean; stand: LayoutElement[] } {
  const places = showPlaces(elements);
  if (places.length === 0) return { framed: false, stand: [] };
  const framed = places.some((p) => p.art !== p.el);
  const of = placesOf(overlay);
  const locked = at?.locked ?? overlay.places.length;
  const stand = spread(elements, places, rewards.length);
  stand.forEach((place, i) => {
    showItem(place.art, rewards[i]!.item);
    if (place.art === place.el) return;
    if ((of[i] ?? i) >= locked) delete place.el.part;
    else layLockWell(place.el, isCut);
  });
  return { framed, stand: stand.map((place) => place.el) };
}

/** The well the lock's tiles are composed with: the picture the kit holds for the menus. */
const CHOSEN_WELL = 'well.art.chosen';
/**
 * THE LOCK'S OWN CUT OF THE WELL (the lead's row of Dec 7, 2026, 6:25 PM MT, the kit builder's line for
 * kit/REQUESTS.md: "where the show draws chest_lock_in, a tile whose part is well.art.chosen is given the name
 * well.art.chosen.lock where the register holds that row, the name exported"): the twelve files of the lock lay
 * the menus' large picture of the well inside a ride, and the kit holds a small cut for that place.
 * The name is written WHOLE (the kit builder's pick, the lead's word of Dec 7, 2026, 9:13 PM MT: "the name of
 * the lock written whole in chest.ts"): the kit's watches read the code for whole names and see none that is
 * built from pieces (pipeline/art/ui_kit.mjs, "NOT SEEN BY ANY OF THIS").
 */
export const LOCK_WELL = 'well.art.chosen.lock';

/**
 * A framed tile of the lock's file is given the small cut's NAME and nothing else, where the kit has cut it: its
 * box, its band and its picture stand, and where the register holds no such row the tile wears the well its file
 * names, as before. A tile with no frame yet, and a piece of any other name, are left as they are.
 */
export function layLockWell(tile: LayoutElement, cut: (part: string) => boolean): void {
  if (tile.part === CHOSEN_WELL && cut(LOCK_WELL)) tile.part = LOCK_WELL;
}

/**
 * THE NAME'S RIBBON OF A VIEW OF FIVE (the look sample's line chest 282, research/round7/compose/STAND-INS.md
 * Part 2: "The name's ribbon with no rivets on a view of five ... a ribbon drawn by code, plain cut ends | a take
 * of `section.strip` with no rivets"; the kit's row of KIT 120, a WORKING PICTURE, NOT APPROVED; the lead's yes
 * of Dec 9, 2026, 4:26 PM MT; the kit builder's word of 3:36 PM MT: "the binder lays the row by name on the
 * five-view ribbons; the tall table stays").
 * The name is written WHOLE, as the lock's is: the kit's watches read the code for whole names.
 */
export const BARE_RIBBON = 'section.strip.iron.tall.bare';
/** The composer's own mark on the ribbon it drew by code in place of the kit's strip (the carried files' `note`). */
const RIBBON_BY_CODE = 'STAND-IN: section.strip.';
type Noted = LayoutElement & { note?: string };
/** A face by code with nothing in it and no words: the hairline the composer laid inside its ribbon. */
const isHairline = (el: LayoutElement): boolean => el.fill !== undefined && el.part === undefined && kids(el).length === 0 && el.text === undefined && el.text_key === undefined;

/**
 * Every ribbon the composer drew by code in place of the kit's strip is given the kit's bare tall ribbon, where
 * the kit has cut it: a plate laid in the ribbon's OWN box, which is not moved; its ground, its line and its
 * hairline by code go with the stand-in's note, and nothing else of the tree is read or changed (the name over
 * it is a sibling and stands where its file lays it). Where the register holds no such row the ribbon stays as
 * the file lays it. Tells how many it laid.
 * PICK (rule 24; the list names the two files `chest_peak_five` and `chest_war_chest`, and the mark is on no
 * other element of the carried files): the ribbon is found by the composer's mark, not by a file's name, so a
 * file composed later with the same stand-in is laid alike.
 */
export function layBareRibbons(elements: readonly LayoutElement[], cut: (part: string) => boolean): number {
  if (!cut(BARE_RIBBON)) return 0;
  let laid = 0;
  for (const el of each(elements as LayoutElement[])) {
    const ribbon = el as Noted;
    if (ribbon.part !== undefined || ribbon.fill === undefined || ribbon.box === undefined || !(ribbon.note ?? '').startsWith(RIBBON_BY_CODE)) continue;
    ribbon.part = BARE_RIBBON;
    delete ribbon.fill;
    delete ribbon.stroke;
    delete ribbon.stroke_w;
    delete ribbon.note;
    const rest = kids(ribbon).filter((k) => !isHairline(k));
    if (rest.length > 0) ribbon.children = rest;
    else delete ribbon.children;
    laid++;
  }
  return laid;
}

/**
 * THE WAR CHEST LINE'S PILL (the look sample's line chest 283, research/round7/compose/STAND-INS.md Part 2: "The
 * war chest line's pill | `chest_war_chest`, all shapes | a dark pill drawn by code in the library's
 * `w.gold_block` | the library lays the redrawn `pill.dark` there (1.10 landed)"; the kit's row, a plate asked
 * by the chest and held through a run, NOT JUDGED).
 */
export const WAR_PILL = 'pill.dark';
/** The composer's own mark on the pill it drew by code in place of the kit's (the carried files' `note`). */
const PILL_BY_CODE = 'STAND-IN: pill.dark.';

/**
 * Every pill the composer drew by code in place of the kit's dark pill is given the kit's, where the kit has
 * cut it: a plate laid in the pill's OWN box, which is not moved; its ground, its line and its corner by code
 * go with the stand-in's note, and nothing else of the tree is read or changed (its words stand inside it where
 * the file lays them; whether it is shown is the war chest's, as before). Where the register holds no such row
 * the pill stays as the file lays it. Tells how many it laid.
 * PICK (rule 24; found by the composer's mark, not by a file's name, as the name's ribbon is).
 */
export function layWarPills(elements: readonly LayoutElement[], cut: (part: string) => boolean): number {
  if (!cut(WAR_PILL)) return 0;
  let laid = 0;
  for (const el of each(elements as LayoutElement[])) {
    const pill = el as Noted;
    if (pill.part !== undefined || pill.fill === undefined || pill.box === undefined || !(pill.note ?? '').startsWith(PILL_BY_CODE)) continue;
    pill.part = WAR_PILL;
    delete pill.fill;
    delete pill.stroke;
    delete pill.stroke_w;
    delete pill.radius;
    delete pill.note;
    laid++;
  }
  return laid;
}

// ---------------------------------------------------------------------------------------------------------------
// ONE CHEST, ONE SIZE (the lead's ruling of Dec 6, 2026, 2:52 AM MT, on the sixth reader's O1496: "ONE CHEST,
// ONE SIZE: the open chest's body is drawn at the closed chest's width in every window, its base where the
// closed one's stood, the lid rising above it; the buttons stand clear under its foot by the kit's own gap;
// ... nothing is laid over it"; as he ruled it on the sheet of the three ways, 4:31 AM MT: way B, the landing's
// size kept, the cards over the open top, the buttons clear by the pair's gap, and no chest on a file that
// holds none).
//
// READ: the composed files give the chest a box of its own in every moment (the computer's: 430 wide as it
// lands, 301 under a peak of one, 344 under a summary of one), and the painter lays the kit's piece whole in
// that box, as large as the box holds (src/ui/compose.ts `standInPart`; src/ui/kit-register.ts `lay`). The
// kit's two pieces are painted on one canvas width, the body at one scale and one place of it, the foot on the
// foot (tests/world/kit/ui_kit.offered.test.ts: "the two chests are of one width ..."), and each is made
// smaller once, whole, to its own widest draw (the register's `trimmed`). Two boxes of ONE WIDTH, each of its
// piece's own shape, on one foot line, are therefore one chest: the body as wide, the lid rising over it.

/** The summaries' files (src/ui/flow.ts `runScreen` names the one that stands). */
const [SUMMARY_ONE, SUMMARY_PLAIN, SUMMARY_DIM, SUMMARY_PAYS, SUMMARY_MOST] = ['chest_summary_one', 'chest_summary_no_redraw', 'chest_summary_redraw_0', 'chest_overflow', 'chest_war_chest'] as const;
/** The composed file whose foot holds two buttons side by side: its gap is the gap under the chest's foot. */
const PAIR_FILE = 'chest_summary_redraw_1';
const SUMMARIES = [SUMMARY_ONE, SUMMARY_PLAIN, SUMMARY_DIM, PAIR_FILE, SUMMARY_PAYS, SUMMARY_MOST] as const;
/** Every composed moment a chest may stand on, from its landing to COLLECT. */
const CHEST_MOMENTS: readonly string[] = [...new Set([...Object.values(PARTS), ...PEAKS, ...SUMMARIES])];
const LANDING = PARTS.lands;

/** The chest on a file: the element at its top whose picture stands in for a piece the kit has cut, with that piece's size as cut. */
interface ChestStand { el: LayoutElement; wide: number; high: number }
const isCut = (part: string): boolean => COMMITTED.parts[part] !== undefined;
function chestOn(elements: LayoutElement[]): ChestStand | null {
  for (const el of elements) {
    if (el.pin !== undefined || el.box === undefined || el.part !== undefined) continue;
    const part = standInPart(el.picture, isCut);
    if (part === undefined) continue;
    const [wide, high] = COMMITTED.parts[part]!.size;
    return { el, wide, high };
  }
  return null;
}

const besideX = (a: number[], b: number[]): boolean => a[X]! < b[X]! + b[W]! - HAIR && b[X]! < a[X]! + a[W]! - HAIR;
const hasTableWords = (el: LayoutElement): boolean => find([el], (d) => d.text_key !== undefined || d.name_id !== undefined) !== null;

/**
 * The gap under the chest's foot.
 * PICK (the ruling says "by the kit's own gap"; src/data names no gap, and the composer's `gap` is not carried
 * into the build): the room the same family's composed pair of `Redraw` and `COLLECT` keeps between its two
 * buttons: across where they stand side by side, down where one stands over the other. None where no such
 * pair is to hand.
 */
function footGap(elements: LayoutElement[] | undefined): number {
  const pair = (elements ?? []).filter((el) => el.text_key === KEY_COLLECT || el.text_key === KEY_REDRAW);
  if (pair.length <= 1) return 0;
  const [left, next] = [...pair].sort((a, b) => boxOf(a)[X]! - boxOf(b)[X]!) as [LayoutElement, LayoutElement];
  if (boxOf(next)[X]! >= right(left) - HAIR) return boxOf(next)[X]! - right(left);
  const [upper, lower] = [...pair].sort((a, b) => boxOf(a)[Y]! - boxOf(b)[Y]!) as [LayoutElement, LayoutElement];
  return boxOf(lower)[Y]! >= bottom(upper) - HAIR ? boxOf(lower)[Y]! - bottom(upper) : 0;
}

/** The gap under the chest's foot in a file's window and Text size, as the page reads it (`footGap`), for the tests. */
export const chestFootGap = (file: LayoutFile, sibling?: (moment: string) => LayoutFile | null): number => footGap(sibling?.(PAIR_FILE)?.elements ?? file.elements);

/**
 * Where a file lets the chest end: the foot of the chest's own box in it, lifted until every button of the
 * file that stands under the chest's top, across the landing's span, is `gap` clear of it, and the place of the
 * first chest's lesson with them.
 */
function footOn(elements: LayoutElement[], chest: LayoutElement, span: number[], gap: number, file: Pick<LayoutFile, 'shape' | 'text_scale'>): number {
  const buttons = elements.filter((el) => el.pin === undefined && (el.text_key === KEY_COLLECT || el.text_key === KEY_REDRAW || el.text_key === KEY_SKIP));
  const under = buttons.map(boxOf);
  // THE FIRST CHEST'S LESSON (the mapper's O1869: on the upright phone at Text 125 the lesson's plate touched
  // the chest's foot): the plate stands over Skip on the moving parts of the run's first chest (addendum 030,
  // rule 13), under the chest on the upright phone. Its place counts as a button's does on every file that holds
  // Skip, the lesson standing or not, so the chest of a window keeps its one line on every chest of every ride.
  const lesson = firstChestLessonBox(file, elements.find((el) => el.pin === undefined && el.text_key === KEY_SKIP));
  if (lesson !== null) under.push(lesson);
  return Math.min(bottom(chest), ...under.filter((b) => besideX(b, span) && b[Y]! > boxOf(chest)[Y]!).map((b) => b[Y]! - gap));
}

/**
 * A peak: a file of the show (it holds Skip) on which the rewards stand as cards (game-plan/SCREENS-run.md,
 * Screens 6, 7 and 8). The lock's file holds tiles and no card; a summary holds no Skip. It is read from the
 * file as carried, not from the page as bound: a binder may change what a row holds.
 */
const isPeak = (file: Pick<LayoutFile, 'elements'>): boolean => byKey(file.elements, KEY_SKIP).length > 0 && rewardRows(file.elements).length > 0;

/**
 * The chest of this file as wide as the landing's and where the landing's stands across, of its piece's own
 * shape, on the one foot line of its window and Text size: the lowest line every file that holds a chest
 * lets it end on (`footOn`). So the closed chest and the open one are one chest from the landing to COLLECT,
 * whatever the chest holds.
 * PICK (the ruling: "its base where the closed one's stood"; the files stand the chest on unlike lines, the
 * upright phone's summary higher than its show, and a button of the computer's and the iPad's summaries lies
 * over the composed foot): one line for all the files of a window at one Text size, the highest of theirs.
 * A file that holds no chest is given none. With no file but its own to hand (a test that binds by hand; the
 * page asks for the others and lays the screen when they have come) the chest keeps its own file's width.
 */
function oneChest(elements: LayoutElement[], file: LayoutFile, sibling: ((moment: string) => LayoutFile | null) | undefined, peak: boolean): LayoutElement | null {
  const own = chestOn(elements);
  if (own === null) return null;
  // THE PEAK (the lead's ruling of Dec 9, 2026, 10:08 AM MT, which turns his of Dec 6, 2:52 AM, for the peak:
  // "Landing and opening keep the landing size. At the peak the chest stands by the files own box, and none
  // where the file holds none"): the box the file gives it is kept, whole.
  if (peak) return own.el;
  own.el.box = oneBox(own, file, sibling);
  return own.el;
}

/** The box of a file's chest at its one size on its one foot line (`oneChest`): the landing's width and place across, the piece's own shape. */
function oneBox(own: ChestStand, file: LayoutFile, sibling: ((moment: string) => LayoutFile | null) | undefined): number[] {
  const lists = sibling === undefined ? [] : CHEST_MOMENTS.map((moment) => sibling(moment)?.elements).filter((list): list is LayoutElement[] => list !== undefined);
  const landing = chestOn(sibling?.(LANDING)?.elements ?? []);
  const span = boxOf((landing ?? own).el);
  const gap = footGap(sibling?.(PAIR_FILE)?.elements ?? file.elements);
  let foot = footOn(file.elements, chestOn(file.elements)?.el ?? own.el, span, gap, file);
  for (const list of lists) {
    const stand = chestOn(list);
    if (stand !== null) foot = Math.min(foot, footOn(list, stand.el, span, gap, file));
  }
  const high = span[W]! * (own.high / own.wide);
  return [span[X]!, foot - high, span[W]!, high];
}

/**
 * WHERE THE PEAK'S CHEST IS DRAWN FROM (the lead's ruling of Dec 9, 2026, 10:08 AM MT: "The change from the
 * landing size to the files box is a drawn move within the cards rise, never in one step"): on a peak the app
 * counts, whose chest is drawn, a mark of no paint is laid straight under the chest with the box the chest had
 * on the parts before (`oneBox`: the landing's width on the one foot line, the open piece's own shape). The
 * composer tells its place (src/ui/compose.ts `Depth`) and the look's drawer moves the chest from it
 * (src/ui/chest-show-look.ts, the peak). With no landing to hand (a test that binds by hand) none is laid.
 */
function layDrawnFrom(elements: LayoutElement[], stand: LayoutElement | null, from: number[] | null, { ui }: BindContext): void {
  if (from === null || stand === null || stand.hidden === true || !elements.includes(stand) || showAt(ui) === null) return;
  elements.splice(elements.indexOf(stand), 0, { name: CHEST_SHOW_DEPTHS.from, depth: CHEST_SHOW_DEPTHS.from, box: from });
}
/** The box `layDrawnFrom` lays, read from the file BEFORE the binder writes on it (`bind`): null off a peak, and with no landing to hand. */
function boxBefore({ file, sibling }: BindContext, peak: boolean): number[] | null {
  if (!peak) return null;
  const own = chestOn(file.elements);
  if (own === null || sibling === undefined || chestOn(sibling(LANDING)?.elements ?? []) === null) return null;
  return oneBox(own, file, sibling);
}

// The cards stand at full size from the first peak frame. If the landing would put the
// lid behind them, cover that part of the path during the final lock instead. Use the
// same composed peak on both sides of the cut, before either page binds its rewards.
function lockEnd(ctx: BindContext, peak: boolean, from: number[] | null): number[] | null {
  const show = showAt(ctx.ui);
  if (!show || show.steady || !ctx.sibling || !ctx.state) return null;
  const overlay = chestOf(ctx.state);
  if (!overlay || (!peak && (show.part !== 'lock' || show.place !== overlay.count - 1))) return null;
  const name = peakOf(overlay);
  const file = peak ? ctx.file : name && ctx.sibling(name);
  if (!file) return null;
  const stand = chestOn(file.elements);
  if (!stand) return null;
  const start = from ?? oneBox(stand, file, ctx.sibling);
  const box = boxOf(stand.el);
  const fit = Math.min(box[W]! / start[W]!, box[H]! / start[H]!);
  const w = start[W]! * fit, h = start[H]! * fit;
  const x = box[X]! + (box[W]! - w) / 2, y = box[Y]! + (box[H]! - h) / 2;
  // Each edge moves linearly in the eased fraction. One separating edge per card
  // suffices (outer cards can flank the chest). Leave half the composed gap on entry.
  const entry = (before: number, after: number): number => {
    if (after < 0) return 1;
    if (before >= 0) return 0;
    return (after / 2 - before) / (after - before);
  };
  let share = 0;
  for (const card of rewardRows(file.elements)) {
    const b = boxOf(card);
    share = Math.max(share, Math.min(
      entry(start[Y]! - bottom(card), y - bottom(card)),
      entry(start[X]! - right(card), x - right(card)),
      entry(b[X]! - start[X]! - start[W]!, b[X]! - x - w),
      entry(b[Y]! - start[Y]! - start[H]!, b[Y]! - y - h),
    ));
  }
  return share > 0 ? [x, y, w, h].map((v, i) => start[i]! + share * (v - start[i]!)) : null;
}

/**
 * The opened chest is drawn whole and clear, or not at all (research/round7/compose/look/chest/RULES.md l.125,
 * rule 21: "it is never drawn half hidden"). The cards may lie over the open top (the ruling's way B).
 * The chest is half hidden where more than the half of its box lies under what is drawn after it with words of
 * the text table (a card, the cards' window, the note, the gold, a button): the lead's rule of Dec 6, 2026,
 * 8:25 AM MT, "a chest of which the cards cover more than half". A stand-in for a painting the build does not hold says words of its own and none
 * of the table: it hides no chest.
 */
function halfHidden(elements: LayoutElement[], chest: LayoutElement): boolean {
  const [left, top, wide, high] = boxOf(chest) as [number, number, number, number];
  if (!(wide > 0 && high > 0)) return true;
  const over = elements.slice(elements.indexOf(chest) + 1).filter((el) => el.hidden !== true && el.pin === undefined && hasTableWords(el))
    .map((el) => [Math.max(left, boxOf(el)[X]!), Math.max(top, boxOf(el)[Y]!), Math.min(left + wide, right(el)), Math.min(top + high, bottom(el))] as const).filter(([x0, y0, x1, y1]) => x1 > x0 && y1 > y0);
  // What they cover together: strip by strip across, the lengths down that any of them covers.
  const cuts = [...new Set(over.flatMap(([x0, , x1]) => [x0, x1]))].sort((a, b) => a - b);
  let under = 0;
  cuts.slice(1).forEach((to, i) => {
    const from = cuts[i]!;
    let at = top;
    for (const [, y0, , y1] of over.filter(([x0, , x1]) => x0 <= from && x1 >= to).sort((a, b) => a[1] - b[1])) {
      if (y1 > at) { under += (y1 - Math.max(y0, at)) * (to - from); at = y1; }
    }
  });
  return under * HALF > wide * high + HAIR;
}

// ---------------------------------------------------------------------------------------------------------------
// THE SHOW'S PAINT (the lead's ruling of Dec 6, 2026, 10:49 PM MT: "YES, WIRE IT, as a working look"; the seam
// agreed with the apps builder the same night). The light, the coins and the motion of the show are the look's
// (src/ui/chest-show-look.ts, a pure drawer) and are drawn by the app; the binder names where they lie on the
// page as laid, and nothing more: a name on an element the file has, or a mark beside one.

/** The kit's name of the open chest, which the files' stand-in is read as (src/ui/compose.ts `standInPart`). */
const OPEN_CHEST = 'chest.front.open';
/**
 * The kit's name of the same chest with its lid half open (the kit builder's KIT 101, his mail of Dec 7, 2026,
 * 12:27 AM MT: a row of the register, laid by code, screens `chest`, status not approved; shipped in "the open
 * piece's own box (same width, feet under half a px apart)"). STATED by that mail; no row of this tree holds it
 * yet, and until one does the lid opens as it did (`layHalfLid`).
 */
export const HALF_OPEN_CHEST = 'chest.front.half.not_approved';
const anyCut = (): boolean => true;

/**
 * THE HALF-OPEN LID (the ruling's F10: "take the half-open lid when the kit builder has one, else as it is"; the
 * lead's order of Dec 6, 2026, 11:15 PM MT: "wire the look so that it draws with them when they are bound and as
 * today when they are not; no file of the kit is yours to bind"): on the lid's first share (the look's
 * `LOOK.lid.half`) the open chest is the kit's half-open piece, where the register holds one. The element is
 * given the piece's NAME and nothing else, after the chest has its one size (`oneChest`): it keeps the open
 * chest's own box, so the chest has one breadth and one foot through the lid (the lead's ruling D40 of 11:37 PM
 * MT: "hold the half-open piece to the open pieces box"), and it keeps the picture the chest is known by. The
 * painter lays a piece whole and centred in its box. The name is laid as a part and not as a stand-in's file
 * name: a name of the kit may hold an underscore, which a file name read with dots for underscores cannot say.
 */
export function layHalfLid(chest: LayoutElement | null, at: ShowCount | null, cut: (part: string) => boolean): void {
  if (chest === null || chest.part !== undefined || at === null || at.part !== LID_PART) return;
  if (at.step === undefined || at.steps === undefined || !(at.steps > 0) || !(at.step / at.steps < LOOK.lid.half)) return;
  if (standInPart(chest.picture, anyCut) !== OPEN_CHEST || !cut(HALF_OPEN_CHEST)) return;
  chest.part = HALF_OPEN_CHEST;
}

const mark = (depth: string): LayoutElement => ({ name: depth, depth });
/** The kit's coin, as the counter's file names it. */
const COIN = 'icon.coin';
/** The part the lid opens in, by the schedule's word. */
const LID_PART: ShowPart = 'lid';

/**
 * WHERE THE SHOW'S PAINT LIES (src/ui/chest-show-look.ts `CHEST_SHOW_DEPTHS`; the composer tells each depth's
 * place and box, src/ui/compose.ts `Depth`): the chest's own piece; a mark straight over it, under the heading
 * and the items (where the file holds no chest: where a chest would lie, under the heading); each item by the chest's place it
 * stands for, with all it holds; the gold counter, and its coin; a mark straight over the counter, under Skip
 * and the lesson's plate, so no light lies on a button's words. `stand` and `cards` are in the rewards' order.
 */
function layShowDepths(elements: LayoutElement[], chest: LayoutElement | null, stand: LayoutElement[], overlay: ChestOverlay): void {
  const D = CHEST_SHOW_DEPTHS;
  const of = placesOf(overlay);
  const items = stand.filter((el) => el.hidden !== true);
  stand.forEach((el, i) => { if (el.hidden !== true) el.depth = D.place(of[i] ?? i); });
  const top = (el: LayoutElement): number => elements.findIndex((t) => find([t], (d) => d === el) !== null);
  const counter = elements.find((el) => el.pin === undefined && el.hidden !== true && find([el], (d) => d.text_key === KEY_GOLD) !== null);
  if (counter !== undefined) {
    counter.depth = D.mid;
    const coin = find(kids(counter), (d) => d.icon === COIN || d.part === COIN);
    if (coin !== null) coin.depth = D.coin;
    elements.splice(elements.indexOf(counter) + 1, 0, mark(D.over));
  } else elements.push(mark(D.mid), mark(D.over));
  if (chest !== null && chest.hidden !== true && elements.includes(chest)) {
    chest.depth = D.chest;
    elements.splice(elements.indexOf(chest) + 1, 0, mark(D.under));
  } else {
    // NO CHEST IS DRAWN FROM THIS FILE (the lead's ruling of Dec 9, 2026, 7:28 AM MT: "where a peak holds no
    // chest, the light of the chest does not lie over the head; the banner, its seal and its word read as at
    // Text 100"). PICK (his: "whether no light is drawn there or a light is kept under the head behind the
    // cards is yours to pick"): THE LIGHT IS KEPT, and its mark stands where every file that holds a chest lays
    // its chest: under the whole of the chest's own page, which is what the file lays over the layer that dims
    // the run and is not pinned (the head first, then the items). A file with no such layer keeps the mark
    // under its first item.
    const dim = elements.findIndex((el) => el.dim !== undefined && el.dim !== false);
    const page = dim < 0 ? -1 : elements.findIndex((el, i) => i > dim && el.pin === undefined && el.hidden !== true);
    const first = items.map(top).filter((i) => i >= 0).sort((a, b) => a - b)[0];
    const under = [page, first ?? -1].filter((i) => i >= 0).sort((a, b) => a - b)[0];
    elements.splice(under ?? Math.max(0, elements.findIndex((el) => el.depth === D.mid)), 0, mark(D.under));
  }
}

// ---------------------------------------------------------------------------------------------------------------
// THE PICTURE'S FIELD (the lead's row of Dec 6, 2026, 1:04 PM MT): "the tile (the element item picture tile of
// src/ui/layouts/chest/*.json, a flat fill today [...]) is drawn as the part well.art.field of the kit (nine
// slices [...]); [...] in the binder chest.ts [...], where the item is known: a WEAPON whose picture is more than
// a named measure as high as wide is laid on its side in the broad tile; NO relic is ever turned (the Reliquary
// and the Hourglass stand). [...] no size of the card changes, no chest moves".

/** The kit's name of the picture's field as nine slices (public/assets/ui/kit/register.json, KIT 24). */
export const FIELD_PART = 'well.art.field';
/**
 * How thick the field's band is drawn, to the line the file gives its field (the kit's register, the row of
 * `well.art.field`: "`slice_pt` 6 is a PICK: the top slice [...] drawn 6 units high draws the rim [...] about 2
 * units thick, the line by code of the wide window's tile at the plain size of the words"; "the rim as thick as
 * the layout's line", the lead's word of Dec 4, 2026, 7:47 AM MT, there). The kit's measure of its own picture,
 * no number of the game; tests/ui/binders/chest-tile.test.ts holds it to the register's row and that tile.
 */
const BAND_OF_A_LINE = 3; // eslint-disable-line @typescript-eslint/no-magic-numbers
/** The data's pick: a weapon whose picture is MORE than this as high as wide is laid on its side. */
const ON_SIDE = 'chest_reward_weapon_laid_on_side_ratio_min';
/** A quarter of a whole turn, in the layouts' degrees clockwise (src/ui/layouts.ts `rotate`), and the half turn in radians' terms: geometry, no number of the game. */
const QUARTER_TURN = 90; // eslint-disable-line @typescript-eslint/no-magic-numbers
const HALF_TURN = QUARTER_TURN + QUARTER_TURN;

/** The way from a list down to an element: every element that holds it, the outermost first, and itself last. */
function wayTo(list: readonly LayoutElement[], to: LayoutElement): LayoutElement[] | null {
  for (const el of list) {
    if (el === to) return [el];
    const under = wayTo(kids(el), to);
    if (under !== null) return [el, ...under];
  }
  return null;
}

/**
 * The fields of the shown cards, after the cards are laid: each drawn as the kit's part, and the picture of a
 * tall weapon laid on its side in a broad one.
 *   THE PART. A field is the element that holds a row's picture and is drawn by code in the file (a fill and a
 * line of its own, the files' STAND-IN of well.art): it names the part, its band as thick as its own line asks,
 * and gives up its fill and its line. Its box is not touched. A tree whose kit holds no such part keeps the
 * file's field.
 *   THE TURN. A reward that is no relic, whose picture's file is more than the data's measure as high as wide,
 * in a room broader than high: the picture is given the box of its own shape lying (as long as the room lets it,
 * in the room's middle), turned back upright, and a quarter turn clockwise, so that the painter, who turns a
 * picture about the middle of its box, draws it lying in the room.
 * PICK (the row says "laid on its side" and names no way): clockwise, the top of the picture to the right (the
 * Longbow's string then lies under its stave, as a bow rests on a table; looked at both ways on the picture).
 * PICK (the row says "a WEAPON" and "NO relic"; an evolved form and a fusion are weapons' pictures): every
 * reward that is no relic.
 * PICK (the row says "the broad tile"): a room broader than high.
 *   ASLANT (the lead's ruling of Dec 6, 2026, 3:56 PM MT, on my sheet of three stills of the phones: "THE THIRD,
 * aslant and 1.2 times as long [...] no number typed"; of 4:12 PM MT: the ink's shape from the pack's record or
 * the table made from it). In a room NOT broader than high (the phones' square tiles) the same picture is turned
 * clockwise till its file's diagonal from the lower left to the upper right stands at the half of a quarter
 * turn (the half of a quarter turn less the lean of that diagonal: the way the Greatsword's picture points), and
 * is as large as its ink then fills the room, the ink's middle on the room's (src/ui/item-shapes.ts
 * `inkAslantOf`, the table src/ui/item-ink.json). The Longbow is then about 1.2 times as long as it stood
 * (432 of its pixels high, its ink aslant 355: the table's row; no number of it is typed here). Where the table
 * tells no ink of a picture it stands as the file lays it.
 *   A CARD OF THE FAN (the peak's cards are turned about their own middles, and the composer tells an item one
 * turn, the innermost: src/ui/compose.ts `tellTurn`): the picture takes the card's turn onto its own, and its
 * box is moved to where the card's turn carries its middle, so it lies in its field as the field is drawn.
 *   NOT BUILT, each said in the hand-in: in a window that cuts (a page's cards that scroll) the picture stands,
 * since the composer cuts a turned item by its upright box (src/ui/compose.ts `sight`), which is not the room it
 * is drawn in; under more than one turned holder (no carried file has one) it stands too.
 */
function layFields(elements: readonly LayoutElement[], rows: readonly LayoutElement[], rewards: readonly Reward[]): void {
  const kit = COMMITTED.parts[FIELD_PART] !== undefined;
  rows.forEach((row, i) => {
    const reward = rewards[i];
    if (reward === undefined || row.hidden === true) return;
    const art = find(kids(row), (k) => k.picture !== undefined);
    const way = art === null ? null : wayTo(elements, art);
    if (art === null || way === null) return;
    const field = way[way.length - 1 - 1];
    if (field === undefined || field === row || !way.includes(row) || field.part !== undefined || field.fill === undefined || field.stroke_w === undefined) return;
    if (kit) {
      field.part = FIELD_PART;
      field.slice_pt = field.stroke_w * BAND_OF_A_LINE;
      delete field.fill;
      delete field.stroke;
      delete field.stroke_w;
      delete (field as { note?: string }).note;
    }
    const tall = tallnessOf(reward.item);
    if (tall === null || !(tall > pickNumber(ON_SIDE)) || (relics.items as Record<string, unknown>)[reward.item] !== undefined) return;
    const [x, y, w, h] = boxOf(art) as [number, number, number, number];
    const above = way.slice(0, -1);
    const turned = above.filter((el) => el.rotate !== undefined && Math.abs(el.rotate) > HAIR);
    if (above.some(isPane) || turned.length > 1) return;
    let turn = QUARTER_TURN;
    if (w > h + HAIR) {
      // Lying, the picture is as long as the room lets it and as high as its shape then asks; its box is that shape upright, about the room's middle.
      const long = Math.min(w, h * tall);
      const high = long / tall;
      art.box = [x + (w - high) / HALF, y + (h - long) / HALF, high, long];
    } else {
      // Aslant, the picture is as large as its ink fills the room; its box is its own shape upright, where the ink's middle is the room's.
      const [ink, size] = [inkAslantOf(reward.item), sizeOf(reward.item)];
      if (ink === null || size === null) return;
      const [left, top, right, foot] = ink;
      const per = Math.min(w / (left + right), h / (top + foot));
      const [wide, high] = [size[X] * per, size[Y] * per];
      art.box = [x + (w - wide) / HALF - ((right - left) / HALF) * per, y + (h - high) / HALF - ((foot - top) / HALF) * per, wide, high];
      turn = QUARTER_TURN / HALF - (Math.atan(1 / tall) * HALF_TURN) / Math.PI;
    }
    art.rotate = turn;
    const holder = turned[0];
    if (holder === undefined) return;
    // From the holder's middle to the picture's, in the holder's own units: the boxes between them are each laid from the corner of the one above.
    const between = above.slice(above.indexOf(holder) + 1);
    const from = [art.box[X]! + art.box[W]! / HALF - boxOf(holder)[W]! / HALF, art.box[Y]! + art.box[H]! / HALF - boxOf(holder)[H]! / HALF] as [number, number];
    for (const el of between) { from[X] += boxOf(el)[X]!; from[Y] += boxOf(el)[Y]!; }
    const by = (holder.rotate! * Math.PI) / HALF_TURN;
    const carried = [from[X] * Math.cos(by) - from[Y] * Math.sin(by), from[X] * Math.sin(by) + from[Y] * Math.cos(by)];
    art.box = [art.box[X]! + carried[X]! - from[X], art.box[Y]! + carried[Y]! - from[Y], art.box[W]!, art.box[H]!];
    art.rotate = turn + holder.rotate!;
  });
}

/**
 * THE PEAK'S CARDS STAND AS THE FILE LAYS THEM (the lead's ruling of Dec 9, 2026, 10:08 AM MT, s2l (5), which
 * turns his row (3) of Dec 6, 8:38 and 8:45 AM MT, "the peak's cards lifted together clear of the chest", for
 * the peak): the composer lays the peak's cards clear of the chest it draws there (research/round7/compose/look/
 * chest/RULES.md l.67: "Every chest that is drawn stands clear of the cards and the note"), and the chest now
 * stands by that file's own box (`oneChest`), so no card is lifted and no row drawn closer by this binder.
 */

/**
 * THE PEAK'S RULE (the lead's ruling of Dec 9, 2026, 10:08 AM MT, which turns his of Dec 6, 8:38 AM, for the
 * peak: "at every peak the chest is drawn whole and clear of every card and of the note, or it is not drawn";
 * research/round7/compose/look/chest/RULES.md, rule 21: "No card and no note lies over its lid"): the chest of
 * a peak is covered where anything that is drawn after it with words of the text table meets its box at all.
 */
function covered(elements: LayoutElement[], chest: LayoutElement): boolean {
  const at = boxOf(chest);
  if (!(at[W]! > 0 && at[H]! > 0)) return true;
  return elements.slice(elements.indexOf(chest) + 1).some((el) => el.hidden !== true && el.pin === undefined && el.box !== undefined && hasTableWords(el)
    && besideX(boxOf(el), at) && boxOf(el)[Y]! < bottom(chest) - HAIR && at[Y]! < bottom(el) - HAIR);
}
/** Whether a file's chest is not to be drawn as the file stands bound: by the peak's rule on a peak, by the half on every other file. */
const hides = (elements: LayoutElement[], chest: LayoutElement, peak: boolean): boolean => (peak ? covered(elements, chest) : halfHidden(elements, chest));

/**
 * The summary a chest's showing ends on, by the words the flow names it with (src/ui/flow.ts `runScreen`, which
 * is not this builder's file: tests/ui/binders/chest-one-size.test.ts holds the two equal).
 */
export function summaryMoment(state: State, overlay: ChestOverlay): string {
  const form = summaryForm(state, overlay);
  if (form === 'five') return SUMMARY_MOST;
  if (form === 'overflow') return SUMMARY_PAYS;
  const one = overlay.places.length <= 1;
  if (!state.meta.start.purchases.chestRedraw) return one ? SUMMARY_ONE : SUMMARY_PLAIN;
  if (redrawDim(state, overlay) !== null) return SUMMARY_DIM;
  return one ? SUMMARY_ONE : PAIR_FILE;
}

/** The parts of a showing in the order they come; the summary the flow names ends it. */
const SHOW_ORDER: readonly ShowPart[] = ['lands', 'lid', 'rise', 'lock', 'calm', 'peak'];
/** The frame of Reduce Motion (addendum 030, rule 10). */
const CALM_PART: ShowPart = 'calm';

/**
 * THE CHEST LEAVES ONCE (the lead's ruling of Dec 6, 2026, 8:38 AM MT, which changes his of 7:23 and 8:25 AM:
 * "(1) THE LANDING AND THE OPENING ALWAYS DRAW THE CHEST; no rule takes it off a file on which no card covers
 * it. (2) THE RULE READS FORWARD ONLY: from the first file of a showing on which the cards cover MORE than half
 * of the chest, it is drawn no more in that showing; it leaves once and does not come back").
 * A showing is the files from the landing to the summary the flow names (`showMoment`, `summaryMoment`), in
 * the order the show plays them (addendum 030, rule 5), each bound as this state binds it. The chest has one
 * box through them (`oneChest`). It is not drawn where more than the half of that box lies under what is drawn
 * over it on this file, or on a file before it; nor on a file that comes after one that holds no chest. A file
 * that has not come yet on the page says nothing (the page lays the screen again when it has).
 * IN ONE STEP ("If the binder holds the moment the cards arrive, the chest leaves with them by a fade no longer
 * than their own move; if it does not, in one step"): what the app gives of the show is the count of the locks
 * and the gold's share (`ShowAt`), not the cards' move, so the chest is drawn on a file or it is not.
 * PICK (the ruling names the show's order; a file of the screen that is not of this state's showing, as a test
 * may bind one, has no place in it): it is judged as the last, after every file of the showing.
 */
function goneThisShowing(elements: LayoutElement[], stand: LayoutElement, ctx: BindContext, peak: boolean): boolean {
  if (hides(elements, stand, peak)) return true;
  const overlay = ctx.state === null ? null : chestOf(ctx.state);
  if (overlay === null || ctx.sibling === undefined) return false;
  // A chest of a count the data does not name has no peak composed: its showing holds none.
  const parts = SHOW_ORDER.filter((part) => part !== 'peak' || peakOf(overlay) !== undefined);
  const moments = [...new Set([...parts.map((part) => showMoment(part, overlay)), summaryMoment(ctx.state!, overlay)])];
  for (const moment of moments) {
    const other = ctx.sibling(moment);
    if (other === null) continue;
    if (other.screen === ctx.file.screen) return false;
    const rest = structuredClone(other.elements);
    const chest = lay(rest, { ...ctx, file: other });
    if (chest === null || hides(rest, chest, isPeak(other))) return true;
  }
  return false;
}

const bindChest: Binder = (elements, ctx) => {
  // READ BEFORE ANYTHING IS WRITTEN: the page hands the binder the copy it writes on as the file
  // (src/ui/bound.ts), so what is asked of the file as carried is asked here, first
  // (tests/ui/binders/chest-as-the-page-binds.test.ts).
  const peak = isPeak(ctx.file);
  const from = boxBefore(ctx, peak);
  const meet = lockEnd(ctx, peak, from);
  const stand = lay(elements, ctx);
  // Said last, when everything over the chest stands.
  if (stand !== null) stand.hidden = goneThisShowing(elements, stand, ctx, peak);
  // Gold has no rank tile. Keep one painting above the lid from burst through
  // Collect, clear of the conversion note and outside the item lock animation.
  const overlay = ctx.state && chestOf(ctx.state);
  if (overlay?.places.length && overlay.places.every(p => p.kind === 'gold') &&
      (peak || showPlaces(elements).length || byKey(elements, KEY_COLLECT).length)) {
    const note = elements.find(el => !el.hidden && find([el], d => d.text_key === KEY_GOLD_ONLY));
    const title = byKey(elements, 'run.chest.title')[0];
    const floor = [note, stand, byKey(elements, KEY_COLLECT)[0], byKey(elements, KEY_SKIP)[0]]
      .filter((el): el is LayoutElement => !!el && !el.hidden && !!el.box);
    if (title && floor.length) {
      const top = Math.max(bottom(title), ...elements.filter(el => el.part === 'header.plate').map(bottom));
      const room = Math.min(...floor.map(el => boxOf(el)[Y]!)) - top;
      const side = Math.min(room * 0.85, boxOf(title)[W]! * 0.32);
      if (side > 0) elements.push({
        name: 'Overflow gold', picture: composedPicture(supplyOf('gold')), fit: 'contain',
        box: [midX(title) - side / 2, top + side / 12, side, side],
      });
    }
  }
  layDrawnFrom(elements, stand, from, ctx);
  if (meet && stand && !stand.hidden && elements.includes(stand)) {
    elements.splice(elements.indexOf(stand), 0, { ...mark(CHEST_SHOW_DEPTHS.meet), box: meet });
  }
};
/**
 * THE POINTED RULE (the look sample's lines chest 281 and defeat 98; src/ui/pointed-rule.ts): after the tree is
 * laid, every rule of it that stands in for the kit's pointed divider is the kit's three parts, in its own box.
 * PICK (rule 24; the list names the line on the chest and on Defeat, and names none for the heads of Pause, its
 * prompts and Settings, which hold the same rule by code): every screen G2 binds lays it alike, so that a head's
 * rule is one look from the Pause to the Defeat of one ride.
 */
export const bind: Binder = (elements, ctx) => {
  bindChest(elements, ctx);
  layPointedRules(elements);
  layBareRibbons(elements, isCut);
  layWarPills(elements, isCut);
};

/**
 * PICK C1 (src/ui/binders/g2/first-chest-lesson.ts; as src/ui/binders/first-hand-lesson.ts, H2): the chest's
 * files are on hand under Node and in the dev page; in the built page they are read where the page holds them
 * (src/ui/layouts.ts `heldLayout`; src/app/forms.ts holds every moment of the ride's screens).
 */
const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;
const chestFiles: Record<string, LayoutFile> = WHOLE ? import.meta.glob<LayoutFile>('../layouts/chest/*.json', { import: 'default', eager: true }) : {};
/** A file of the chest by its path of `layoutPath` (it begins at src/ui; from this folder the same file is one step further up), or null where it is not on hand. */
const chestFile = (path: string): LayoutFile | null => chestFiles[`.${path}`] ?? heldLayout(path);

/**
 * THE APP'S QUESTION (src/app/core.ts, chestLessonStep; LR497: a lesson drawn without its plate is not marked
 * as shown): whether the page of the screen that stands lays the plate of Collect's lesson. The answer is the
 * binder's own: the screen's file of the family and Text size is bound as the page binds it and read. Null
 * where it cannot be said: the lesson is not due, another screen stands over the chest (Pause), or the file
 * is not on hand.
 */
export function firstChestCollectLaid(state: State, ui: RunUi, screen: { id: string; moment: string | null }, family: Family, textPct: number): boolean | null {
  if (firstChestCollectLesson(state, ui) === null || screen.moment === null || !(screens as readonly string[]).includes(screen.id)) return null;
  const raw = chestFile(layoutPath(screen.id, screen.moment, family, textPct));
  if (raw === null) return null;
  // Match the player's footer and overflow note before testing room for the plate. The one-reward
  // file carries Redraw even when the player sees Collect alone.
  const file = summaryFile(raw, state, (moment, scale) => chestFile(layoutPath(screen.id, moment, family, pctOf(scale))));
  if (file === null) return null;
  const elements = structuredClone(file.elements);
  bind(elements, { screen: screen.id, state, ui, file, sibling: (moment) => chestFile(layoutPath(screen.id, moment, family, textPct)) });
  return holdsLesson(elements, CHEST_COLLECT);
}

/** The file bound, all but whether its chest is drawn; the chest it holds, or null. */
function lay(elements: LayoutElement[], { state, file, ui, sibling }: BindContext): LayoutElement | null {
  if (state === null) return null;
  // Read before anything is written (`bind`): the file may be the list being bound.
  const peak = isPeak(file);
  bindHud(elements, state);
  const overlay = chestOf(state);
  if (overlay === null) return null;
  // The first chest's lesson of Collect, on its summary (addendum 030, rule 13: "`run.teach.first_chest_collect`
  // stays on the summary as built"; GAME-PLAN-text.md l.119; row O1054, the chest's half: the cards and chests'
  // builder's lines under the second screens helper's yes of Dec 10, 2026, 6:49 PM MT). Its room in a pane of
  // cards is made here, before a row is laid: the rows rest in the pane as it stands under the lesson.
  const collectDue = byKey(elements, KEY_SKIP).length === 0 && firstChestCollectLesson(state, ui) !== null;
  if (collectDue) roomForFirstChestCollectLesson(elements, file, byKey(elements, KEY_COLLECT)[0]);
  // The chest at its one size and on its one foot line, before the cards are laid over it.
  const stand = oneChest(elements, file, sibling, peak);
  const chest = state.field.chests.find((c) => c.id === overlay.chestId);
  // The gold block: the chest's own gold and the gold of the places with no rank to give, each as Collect credits
  // its line (the composed chest_overflow: 175 beside a note of 25 on a chest of 150).
  const spare = spareGold(overlay);
  // Collect credits the base first, then overflow. The HUD floors the running balance, not each
  // reward: a fraction from an earlier coin can cross a whole gold during either credit.
  const before = state.gold.collected;
  const afterBase = before + credited(state, chest?.baseGold ?? 0);
  const afterCollect = afterBase + credited(state, spare);
  const shownGold = Math.floor(afterCollect) - Math.floor(before);
  const shownOverflow = Math.floor(afterCollect) - Math.floor(afterBase);
  // The ranks the chest brings: the summary's cards, and the show's risers, tiles and cards. A chest with a change
  // ready has no place before the choice, so it brings none yet (addendum 030, rule 6).
  const rewards = rewardsOf(state, overlay);
  const rows = rewardRows(elements);
  // The show's items, on a file that holds places for them (chest_burst, chest_lock_in).
  const show = showAt(ui);
  const { framed: tiles, stand: risers } = bindShowItems(elements, overlay, rewards, show);
  // The figure. On the summary it is the chest's whole gold. On a file of the show (a file with Skip) it is the
  // share the app's count gives (addendum 030, rule 3); with no word of the app the file shows its moment at its
  // end: the whole where the items stand locked or as cards (chest_lock_in, the peaks), nothing counted before.
  const moving = byKey(elements, KEY_SKIP).length > 0;
  const part = !moving ? 1 : show !== null ? (show.gold ?? 0) : tiles || rows.length > 0 ? 1 : 0;
  if (chest) for (const el of byKey(elements, KEY_GOLD)) el.vars = { amount: coins(shownGold * part) };

  // The war chest's own gold (exact-rules D1: war_chest_gold is added to its base gold), on the files that hold its pill.
  for (const pill of [...each(elements)].filter((el) => find(kids(el), (k) => k.text_key === KEY_WAR) !== null && !kids(el).some((k) => find([k], (d) => d.text_key === KEY_GOLD) !== null))) {
    if (chest?.source !== 'war') pill.hidden = true;
  }
  for (const el of byKey(elements, KEY_WAR)) el.vars = { amount: coins(credited(state, settingNumber('war_chest_gold'))) };

  // The overflow's note, told once (SCREENS-run.md l.590): the sum of the gold of the positions with no rank to
  // give, as Collect credits it; with no such position the note and its plate are not shown.
  const notes = byKey(elements, KEY_OVERFLOW).filter((el) => !rows.some((row) => find([row], (d) => d === el) !== null));
  for (const note of notes) {
    if (spare > 0 && overlay.places.every(p => p.kind === 'gold')) note.text_key = KEY_GOLD_ONLY;
    if (spare <= 0) { note.hidden = true; for (const el of each(elements)) if (kids(el).includes(note)) el.hidden = true; } else note.vars = { amount: coins(shownOverflow) };
  }
  // The rows, each with the lines of the rank it brings; then the rows that changed their height are taken up.
  const form = formOf(rows);
  const land = state.meta.level.land;
  const stood = new Map(rows.map((row) => [row, bottom(row)] as const));
  const grew = new Map<LayoutElement, number>();
  const gave = new Map<LayoutElement, number>();
  // A file that holds more rows than the chest gives ranks: its cards shown stand in the middle of their row.
  const noted = overlay.places.some((p) => p.kind === 'gold');
  if (form !== null && !form.list) centreCards(elements, rows, rewards.length, noted);
  // chestGains follows every position, including gold; rewardsOf skips those.
  const gains = overlay.stage === 'summary' && form && rows.length
    ? chestGains(state, overlay).filter((_, i) => {
      const place = overlay.places[i]!;
      return place.kind !== 'gold' && place.item !== null;
    }) : [];
  rows.forEach((row, i) => {
    const reward = rewards[i];
    if (reward === undefined) { row.hidden = true; return; }
    const holder = [...each(elements)].find((el) => kids(el).includes(row));
    const lines: RewardLine[] = rewardLines(reward, land);
    if (gains[i]?.ready) lines.push({ key: 'run.chest.next_evolution', vars: {} });
    const [a, b] = gains[i]?.stages ?? [];
    if (a) lines.push(b
      ? { key: 'run.chest.choice_mount_two', vars: { stage: nameOf(a.id), stage_b: nameOf(b.id) }, cues: [a.id, b.id] }
      : { key: 'run.chest.choice_mount_one', vars: { stage: nameOf(a.id) }, cues: [a.id] });
    const by = bindRow(row, reward, lines, form, file, isPane(holder), gave);
    if (Math.abs(by) >= HAIR) grew.set(row, by);
  });
  // A list's lines are taken up in their frame; a file's cards by their rows.
  // The hairline under a row that is not shown goes with it.
  for (const el of each(elements)) {
    const m = /^hairline (\d+)$/.exec(el.name);
    if (m && Number(m[1]) >= Math.min(rows.length, rewards.length)) el.hidden = true;
  }
  // The lines of a list that are not shown give their room back to the frame.
  if (form?.list === true && !noted) closeLines(elements, rows, grew, stood);
  // A list's own window ends on the last thing it shows; on a file that holds no chest its frame stands centred in its room.
  const reserved = collectDue && file.shape === 'upright_phone' && summaryMoment(state, overlay) === SUMMARY_PLAIN
    ? layFirstChestCollectLesson(elements, file, byKey(elements, KEY_COLLECT)[0]) : null;
  if (form !== null && !form.list) stackCards(elements, rows, grew, gave, stood, file, reserved); else restack(elements, rows, grew, stood, form?.list === true ? { centred: chestOn(file.elements) === null } : null);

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
  // The first chest's lesson, over Skip on every moving part of its show (addendum 030, rule 13).
  // PICK L3 (rule 13 names the place, "where Skip is", and no rule lays a plate on a reward): on a part whose
  // cards stand where the plate would (the peak on the phones at the larger Text sizes) the cards stand whole
  // and the plate is not laid; it stood through the parts before.
  if (moving && firstChestLesson(state, ui) !== null) {
    const plate = layFirstChestLesson(elements, file, byKey(elements, KEY_SKIP)[0]);
    const cards = elements.filter((el) => el !== plate && el.hidden !== true && rows.some((row) => row.hidden !== true && find([el], (d) => d === row) !== null));
    // PICK (the ruling of Dec 9, 2026, 10:08 AM MT: "at every peak the chest is drawn whole and clear"; rule 20
    // of the composed look gives the plate its room under the chest on the beats "that name the lesson", and the
    // text table names it "on the reveal", not the peak): on a peak the plate gives way to the chest in its
    // file's own box as it does to a card (the upright phone, whose plate stands under the landing's chest).
    const meets = (other: LayoutElement): boolean => boxOf(plate!)[X]! < right(other) - HAIR && boxOf(other)[X]! < right(plate!) - HAIR && boxOf(plate!)[Y]! < bottom(other) - HAIR && boxOf(other)[Y]! < bottom(plate!) - HAIR;
    if (plate !== null && (cards.some(meets) || (stand !== null && peak && meets(stand)))) elements.splice(elements.indexOf(plate), 1);
  }
  // The plate of Collect's lesson, when the summary's rows stand where they stay: as far from Collect as the
  // lessons' file of the family and Text size lays it.
  if (collectDue) {
    const collect = byKey(elements, KEY_COLLECT)[0];
    const plate = reserved ?? layFirstChestCollectLesson(elements, file, collect);
    // Keep focus and layout in place, but light the first Collect instruction
    // and its button together only when the summary accepts a press.
    if (state.run.gateTick < overlay.inputFrom) {
      if (collect) collect.opacity = .48;
      if (plate) plate.opacity = .48;
    }
    if (plate !== null) {
      /** What of the chest stands on the page beside the plate: shown, not pinned, with words of the text table. */
      const others = elements.filter((el) => el !== plate && el.hidden !== true && el.pin === undefined && el.box !== undefined && hasTableWords(el));
      const meets = (other: LayoutElement): boolean => besideX(boxOf(plate), boxOf(other)) && boxOf(plate)[Y]! < bottom(other) - HAIR && boxOf(other)[Y]! < bottom(plate) - HAIR;
      // PICK C3 (the lessons' file of the upright phone lays the plate 0.5 of its units over the foot of the
      // summary's cards as this binder stacks them: the file composed other cards; no rule says which gives
      // way by so little): cards that end under the plate's top push the plate down, as far as the next thing
      // under it leaves it room and no further. THE UNDO: take these four lines out; the plate then gives way
      // by C4 on that phone.
      const over = Math.max(0, ...others.filter((el) => meets(el) && boxOf(el)[Y]! < boxOf(plate)[Y]!).map((el) => bottom(el) - boxOf(plate)[Y]!));
      const room = Math.min(...others.filter((el) => besideX(boxOf(plate), boxOf(el)) && boxOf(el)[Y]! >= bottom(plate) - HAIR).map((el) => boxOf(el)[Y]! - bottom(plate)));
      if (over > HAIR && over <= room + HAIR) plate.box = [boxOf(plate)[X]!, boxOf(plate)[Y]! + over, boxOf(plate)[W]!, boxOf(plate)[H]!];
      // PICK C4 (as L3 above: no rule lays a plate on a reward or on a button): where the plate still meets a
      // thing of the chest (Redraw, where it is bought, stands in the plate's place beside Collect; the gold
      // of a chest of the most places), or does not stand whole in the family's design box (a summary whose
      // Collect stands elsewhere than the lessons' file has it), the plate is not laid, and the app does not
      // mark the lesson (`firstChestCollectLaid`; LR497: "drawn without it, the lesson is not marked as
      // shown"). THE UNDO: take the line out; the plate then lies where the lessons' file has it, on what
      // stands there.
      const design = designBox(file.shape);
      const whole = boxOf(plate)[X]! >= design.x - HAIR && right(plate) <= design.x + design.width + HAIR && boxOf(plate)[Y]! >= design.y - HAIR && bottom(plate) <= design.y + design.height + HAIR;
      if (!whole || others.some(meets)) elements.splice(elements.indexOf(plate), 1);
    }
  }
  // The calm frame of Reduce Motion holds no Skip (addendum 030, rule 10: "No moment moves. The chest stands as
  // the calm open-chest frame, which fades ... into the next decision"; rule 8 gives Skip to "every moving
  // moment"): the file is the lid's (chest_open), and its Skip is not shown where the app names the calm part.
  // The part is the app's word beside its count (`chestShow.part`, as src/ui/flow.ts names it on the cards and chests' wiring).
  if ((show as (ShowAt & { part?: ShowPart }) | null)?.part === CALM_PART) for (const el of byKey(elements, KEY_SKIP)) el.hidden = true;
  // The pictures' fields, last: the cards stand where they stay.
  layFields(elements, rows, rewards);
  // The show's paint, while the app counts a show: the half-open lid in the open chest's box, and the depths of
  // the light, the coins and the pieces that move. The items are the file's risers or tiles, else its cards.
  if (show !== null && moving) {
    layHalfLid(stand, show, isCut);
    layShowDepths(elements, stand, risers.length > 0 ? risers : rows.filter((_, i) => rewards[i] !== undefined), overlay);
  }
  return stand;
}
