// The binder of the chest's summary: what Collect will give (one row for each item that takes ranks, the chosen
// change, the gold paid where no rank can be given), the chest's gold, and Redraw with the line that says why
// it is dim. See src/ui/bind.ts for a binder's shape. Everything is read from the open ChestOverlay and the
// build as it stands: nothing of a chest takes effect before Collect (exact-rules D5).
import { relics, settingNumber } from '../../data/index';
import { isRankTarget } from '../../sim/cards/hand';
import type { ChestOverlay, DataId, State } from '../../sim/contract/index';
import { bindHud, byKey, count, each, find, kids, setText } from '../bind';
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';
import { nameOf } from '../words';

export const screens = ['chest'] as const;

const KEY_RANK = 'run.chest.rank_change';
const KEY_OVERFLOW = 'run.chest.overflow';
const KEY_GOLD = 'run.chest.gold';
const KEY_REDRAW = 'run.chest.redraw';
const KEY_SKIP = 'run.chest.skip';
export const REDRAW_DIM_USED = 'run.chest.redraw_dim_used';
export const REDRAW_DIM_NONE = 'run.chest.redraw_dim_none';
export type RedrawDim = typeof REDRAW_DIM_USED | typeof REDRAW_DIM_NONE;

/** One row of the summary. */
export interface Reward {
  kind: 'evolve' | 'fuse' | 'rank' | 'gold';
  /** The item named: the result of a change, the carried item that takes ranks; null for gold. */
  item: DataId | null;
  /** The rank carried now and the rank after Collect (a rank row only). */
  from: number;
  to: number;
  /** Raw gold paid in the place of ranks (a gold row only). */
  gold: number;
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
 * The rows of the summary, from the overlay's places: a chosen change first, then one row for each item in the
 * order its first place stands, from the rank it carries to the rank its last place gives, then the gold of
 * the places that found no rank to give, as one row.
 * PICK (game-plan/SCREENS-run.md l.461, l.479: the summary shows "Rank {from} to {to}" for an item and does not
 * say what two places on one item show): one row for the item, from its carried rank to its last.
 */
export function rewardsOf(state: State, overlay: ChestOverlay): Reward[] {
  const rows: Reward[] = [];
  const carried = [...state.build.weapons, ...state.build.relics];
  let gold = 0;
  for (const place of overlay.places) {
    if (place.kind === 'gold') { gold += place.gold; continue; }
    if (place.kind !== 'rank') { rows.push({ kind: place.kind, item: place.item, from: 0, to: 0, gold: 0 }); continue; }
    const row = rows.find((r) => r.kind === 'rank' && r.item === place.item);
    if (row) row.to = Math.max(row.to, place.rank);
    else rows.push({ kind: 'rank', item: place.item, from: carried.find((s) => s.item === place.item)?.rank ?? 0, to: place.rank, gold: 0 });
  }
  if (gold > 0) rows.push({ kind: 'gold', item: null, from: 0, to: 0, gold });
  return rows;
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

/** The rows of a layout that show a reward, in the file's order: the element that holds an item's name and its rank words, on every shape. */
export function rewardRows(elements: LayoutElement[]): LayoutElement[] {
  return [...each(elements)].filter((el) => kids(el).some((k) => k.name_id !== undefined) && find(kids(el), (k) => k.text_key === KEY_RANK) !== null);
}

function bindRow(row: LayoutElement, reward: Reward, state: State): void {
  const name = kids(row).find((k) => k.name_id !== undefined)!;
  const words = find(kids(row), (k) => k.text_key === KEY_RANK)!;
  const art = find(kids(row), (k) => k.picture !== undefined);
  // STAND-IN (ui.chest-lines): the lines of a rank (src/ui/card-lines.ts) are not yet put on a chest's row, so the
  // sample's stat lines, and the marks between them, are taken off rather than shown as this chest's.
  for (const el of each(kids(row))) {
    if (el !== words && el.text_key !== undefined) el.hidden = true;
    if (/ tag line$/.test(el.name)) el.hidden = true;
  }
  if (reward.item === null) {
    name.hidden = true;
    for (const k of kids(row)) if (k === art || find(kids(k), (el) => el === art) !== null) k.hidden = true;
    words.text_key = KEY_OVERFLOW;
    words.vars = { amount: count(credited(state, reward.gold)) };
    return;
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
  if (chest && !landing) for (const el of byKey(elements, KEY_GOLD)) el.vars = { amount: count(credited(state, chest.baseGold)) };

  const rewards = overlay.stage === 'summary' ? rewardsOf(state, overlay) : [];
  const rows = rewardRows(elements);
  rows.forEach((row, i) => { const reward = rewards[i]; if (reward === undefined) row.hidden = true; else bindRow(row, reward, state); });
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
