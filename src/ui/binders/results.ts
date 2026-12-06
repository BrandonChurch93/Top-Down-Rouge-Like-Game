// The binder of Victory and Defeat: every line of the results (work/PHASE-1-MAP.md 1.9). See src/ui/bind.ts for a binder's shape.
import type { State } from '../../sim/contract/index';
import { stepHz } from '../../sim/contract/ticks';
import { receiptOf } from '../../sim/field/index';
import { NO_VALUE, byKey, clockText, count, each, kids, named, setText, setVars, share } from '../bind';
import type { Binder } from '../bind';
import type { RunUi } from '../flow';
import { ITEM_IDS, showItem, shownItem } from '../item-art';
import type { LayoutElement, LayoutFile } from '../layouts';
import { growOwnWords, wordWidth } from '../own-words';
import { nameOf } from '../words';
import { ITEMS } from './store';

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

function bindResults(elements: LayoutElement[], state: State, ui: RunUi, file: Pick<LayoutFile, 'shape' | 'text_scale'>): void {
  const end = state.run.end;
  if (end === null) return;
  setText(named(elements, 'stat TIME value'), clockText(state.clock.wave));
  setText(named(elements, 'stat KILLS value'), count(end.kills));
  setText(named(elements, 'stat LEVEL value'), count(end.runLevel));
  // Each stat's value has the room of its own words (roomForStat).
  for (const plate of each(elements)) for (const value of kids(plate)) if (/^stat .* value$/.test(value.name)) roomForStat(plate, value, file);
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
    });
    // Every amount of the list has the room of its own words (roomForAmounts).
    if (list.some((el, i) => el.text_key !== undefined && el.text_key in lines && el.name.startsWith('line ') && isAmount(list[i + 1]))) for (const label of roomForAmounts(list, file)) gave.add(label);
  }
  const total = named(elements, 'total gold amount');
  if (total) { delete total.text; total.text_key = 'run.chest.gold'; total.vars = { amount: count(receipt?.total ?? end.bankedGold) }; }
  // Damage by weapon: the sample's rows are the places, the run's weapons fill them, the most damage first.
  // A place is the row itself, which holds its parts: its plate (`damage row plate <name>`) is named alike and is
  // no place of its own (counted as one, every second weapon was handed to a plate and never shown).
  const rows = [...each(elements)].filter((el) => /^damage row [^,]*$/.test(el.name) && kids(el).length > 0);
  const dealt = Object.entries(state.stats.damageByWeapon).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  rows.forEach((row, i) => {
    const got = dealt[i];
    if (got === undefined) { row.hidden = true; return; }
    const [item, damage] = got;
    const slot = state.build.weapons.find((s) => s.item === item);
    const heldS = slot === undefined ? 0 : (end.tick - slot.since) / stepHz();
    const shown = shownItem(slot ?? { item });
    for (const k of kids(row)) {
      if (/^damage name /.test(k.name)) setText(k, nameOf(item));
      else if (k.text_key === 'run.result.damage_dps') { if (heldS > 0) k.vars = { dps: count(damage / heldS) }; else k.hidden = true; }
      else if (/^damage (?!art |row )/.test(k.name) && k.text !== undefined) setText(k, count(damage));
      // PICK (K5, the lead's ruling of Dec 5, 2026, 5:35 AM MT: "On a results row with no picture of its own
      // (a mutation's line) the picture's place is left EMPTY: no dark box, no plate, no ring; the row's rule,
      // name and total stand where the others' do"; game-plan/SCREENS-run.md, Screens 12 and 13, name no
      // picture for a line): a thing the list counts that is no item with a picture (src/ui/item-art.ts,
      // ITEM_IDS: the rules count a mutation line's damage under an id of its own, src/sim/weapons/frame.ts,
      // mutationId) shows none, as the composing's own row with no picture stands (the rows "–" of the
      // carried files of Defeat). The kit's mark of the element is not held at the results' time (the register's
      // rows icon.element.<line> are of hold "menus"): named to the lead, not built.
      else if (k.picture !== undefined && !ITEM_IDS.has(shown)) k.hidden = true;
      // The row's picture is its weapon's own, in the form it was held in (the place's is its sample's).
      else showItem(k, shown);
    }
  });
  // Every weapon's damage has the room of its own words (roomForDamage).
  for (const name of roomForDamage(rows.filter((row) => row.hidden !== true), file)) gave.add(name);
  // Words that gave way and now ask another line: the row grows, what stands under it moves down.
  if (gave.size > 0) growOwnWords(elements, file, (el) => gave.has(el));
  // The ring heading of a defeat inside a boss's ring: the boss's shown name and what was left of its health (exact-rules G7).
  const fight = receipt?.fight ?? null;
  if (fight !== null) {
    setVars(elements, 'run.defeat.ring_heading', { boss: nameOf(fight.card) });
    const bar = named(elements, 'boss health bar fill');
    if (bar) bar.amount = share(fight.hp, fight.maxHp);
  }
  // The weapon this run was the first to reveal, and the price the Store sells it at (exact-rules l.71, E3;
  // game-plan/GAME-PLAN-text.md l.313, l.314: the catalogue's own price row, as src/ui/binders/store.ts reads it).
  // A file that holds the two lines and a run that revealed nothing: the sample's weapon is not shown as this run's.
  const found = ui.revealedNow;
  const price = found === undefined ? null : ITEMS.find((i) => i.id === found)?.price ?? null;
  for (const el of byKey(elements, REVEALED)) { if (found === undefined) el.hidden = true; else el.vars = { weapon: nameOf(found) }; }
  for (const el of byKey(elements, REVEALED_PRICE)) { if (found === undefined || price === null) el.hidden = true; else el.vars = { price: count(price) }; }
  // The hint of the first buy names an upgrade of the shop: no shop in Phase 1, no hint.
  for (const el of byKey(elements, 'run.defeat.first_buy_hint')) el.hidden = true;
  // NEXT LEVEL and UPGRADES are live, as composed (game-plan/SCREENS-run.md l.823, l.1358): the app opens the
  // next level's Loadout and the Upgrades (src/app/core.ts; game-plan/GAME-PLAN-exact-rules.md l.89, F6; l.174).
  // A lord's level (contract 3, B4: the state holds the lord whose victory locked, stats.lordKilled): the main
  // button reads CONTINUE and never opens a level (game-plan/GAME-PLAN-exact-rules.md l.89, F6; LR374).
  // What it opens is the app's (src/app/core.ts): the mount's reveal on a first win, then the World Map.
  if (state.stats.lordKilled !== undefined) for (const el of byKey(elements, NEXT)) el.text_key = CONTINUE;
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
/** The dim Victory's layout lays over the field (src/data/ui/styles.json, `dim_layer_victory`, P2-14). */
const FIELD_DIM = 'victory';
export const bind: Binder = (elements, { state, ui, file }) => {
  if (state === null) return;
  bindResults(elements, state, ui, file);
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
      continue;
    }
    if (el.bleed !== true || !OWED_GROUND.test(el.name)) continue;
    if (dimmed || el.name === 'backdrop') { el.hidden = true; continue; }
    delete el.fill; delete el.stroke; delete el.children;
    el.dim = FIELD_DIM;
    dimmed = true;
  }
};
