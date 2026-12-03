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
import type { LayoutElement } from '../layouts';
import { nameOf } from '../words';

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

function bindRow(row: LayoutElement, reward: Reward): void {
  const name = kids(row).find((k) => k.name_id !== undefined)!;
  const words = find(kids(row), (k) => k.text_key === KEY_RANK)!;
  const art = find(kids(row), (k) => k.picture !== undefined);
  // STAND-IN (ui.chest-lines): the lines of a rank (src/ui/card-lines.ts) are not yet put on a chest's row, so the
  // sample's stat lines, and the marks between them, are taken off rather than shown as this chest's.
  for (const el of each(kids(row))) {
    if (el !== words && el.text_key !== undefined) el.hidden = true;
    if (/ tag line$/.test(el.name)) el.hidden = true;
  }
  setText(name, itemName(reward.item));
  // The picture of the item, by the file's own way of naming it.
  if (art?.picture !== undefined) art.picture = art.picture.replace(/[^/]+(?=\.\w+$)/, reward.item);
  if (reward.kind === 'rank') words.vars = { from: reward.from, to: reward.to };
  else { words.text_key = `run.chest.choice_badge_${reward.kind}`; delete words.vars; }
}

export const bind: Binder = (elements, { state }) => {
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
  rows.forEach((row, i) => { const reward = rewards[i]; if (reward === undefined) row.hidden = true; else bindRow(row, reward); });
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
