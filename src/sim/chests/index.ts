// S8 of work/PHASE-1-MAP.md: the chests (game-plan/GAME-PLAN-exact-rules.md, section D; GAME-PLAN-systems.md,
// section 6). A chest's count and base gold are rolled and kept at its drop (draw chestDrop by the chest's id);
// its rank places are drawn at opening (rankAssign by the chest's id and the place); a Redraw draws again
// (redraw by the chest's id and the redraw's number). Nothing takes effect before Collect.
//
// The chests never read the cards' folder: legality is ctx.modules.cards.legalRanks, a rank is
// ctx.modules.cards.grant, a recipe is ctx.modules.weapons.readyRecipes and applyRecipe.
import { gamblersBonesChestShift, settingNumber, settingNumbers, settings } from '../../data/index';
import type { SettingName } from '../../data/index';
import type { Stream } from '../../core/rng';
import { takeId } from '../contract/index';
import type { ChestOverlay, ChestPlace, ChestsModule, Ctx, DataId, GroundChest, InputEvent, Recipe, State } from '../contract/index';

/** The relic that moves the chest odds (BALANCE-build.md l.60; a relic's id is its setting name). */
const BONES: SettingName = 'relic_gamblers_bones';
/** The odds of a middle boss's chest from a level on; the level is the number its own name ends with. */
const BOSS_ODDS: SettingName = 'boss_chest_odds_from_level5';
/** The gold lines the field is told (their names are the settings' names). */
const LINE_CHEST = 'chest_gold';
const LINE_OVERFLOW = 'chest_overflow_gold';
/** The source named on the cards' gainXp call of the Clear: it adds nothing, and the cards drop the hands still pending. */
const CLEAR_SOURCE = 'clear';
/**
 * How often a Redraw may draw before a different allocation must have come up. A guard of the code against an
 * endless loop, no number of the game: a Redraw is only drawn when another allocation exists.
 */
const REDRAW_TRIES = 4096;

/** What the drop stores: the baseline count of places and its place in the odds (the same place in chest_gold). */
type DropRoll = { count: number; index: number };

/** A table of odds as the data holds it: the count of places to its percentage points, counts rising. */
function oddsOf(name: SettingName): { count: number; points: number }[] {
  const value = settings[name].value;
  if (value === null || typeof value !== 'object') throw new Error(`The setting ${name} is no table of odds`);
  return Object.entries(value as Record<string, number>).map(([count, points]) => ({ count: Number(count), points })).sort((a, b) => a.count - b.count);
}

/**
 * The odds of a chest at its drop (exact-rules D1): chest_odds for an elite and an early middle boss,
 * boss_chest_odds_from_level5 for a later middle boss; Gambler's Bones moves points from the one-place chest
 * to the three-place and the five-place, so many points for each rank, under luck_chest_shift_cap (BALANCE-build.md l.60).
 * PICK (BALANCE.md l.1002): the level from which a middle boss uses its own odds is no setting of its own; it is
 * read from the end of the setting's name.
 */
export function dropOdds(state: State, source: GroundChest['source']): { count: number; points: number }[] {
  const from = /from_level(\d+)$/.exec(BOSS_ODDS);
  if (!from) throw new Error(`The setting ${BOSS_ODDS} names no level`);
  const odds = oddsOf(source === 'boss' && state.meta.level.level >= Number(from[1]) ? BOSS_ODDS : 'chest_odds');
  const bones = state.build.relics.find((slot) => slot.item === BONES);
  if (!bones) return odds;
  // The points each rank moves, by the data's view of gamblers_bones_chest_shift: from the chest of fromItems places to that of toItems.
  const moves = gamblersBonesChestShift.perRank.map((move) => {
    const from = odds.findIndex((o) => o.count === move.fromItems);
    const to = odds.findIndex((o) => o.count === move.toItems);
    if (from < 0 || to < 0) throw new Error(`The setting ${gamblersBonesChestShift.setting} names a chest of ${move.fromItems} or ${move.toItems} places, which the odds do not hold`);
    return { from, to, points: move.points * bones.rank };
  });
  // Transfer never below zero and at most the cap; if only part fits, in the moves' own proportion (BALANCE-build.md l.60).
  const out = odds.map((o) => ({ ...o }));
  const want = moves.reduce((sum, m) => sum + m.points, 0);
  const least = Math.min(...moves.map((m) => odds[m.from]!.points));
  const share = want > 0 ? Math.min(want, settingNumber('luck_chest_shift_cap'), least) / want : 0;
  for (const m of moves) {
    out[m.from]!.points -= m.points * share;
    out[m.to]!.points += m.points * share;
  }
  return out;
}

function rollDrop(state: State, stream: Stream, source: GroundChest['source']): DropRoll {
  const odds = dropOdds(state, source);
  let x = stream.next() * odds.reduce((sum, o) => sum + o.points, 0);
  for (let index = 0; index < odds.length; index++) {
    x -= odds[index]!.points;
    if (x < 0) return { count: odds[index]!.count, index };
  }
  return { count: odds[odds.length - 1]!.count, index: odds.length - 1 };
}

function chestOf(state: State): ChestOverlay | null {
  const overlay = state.run.overlay;
  return overlay !== null && overlay.kind === 'chest' ? overlay : null;
}

/** Fresh presses arm only after card_input_delay_s on opening or advancing a chest decision (exact-rules D7). */
function guard(state: State, ctx: Ctx): number {
  return state.run.gateTick + ctx.ticks(ctx.data.number('card_input_delay_s'));
}

/** A copy of the state whose build may be changed: the preview never touches the run (exact-rules D5). */
function previewCopy(state: State): State {
  return { ...state, build: structuredClone(state.build) };
}

/**
 * The legal rank targets on a copy, in stable item ID order (exact-rules D5).
 * PICK (exact-rules D5 says "stable item ID order" and names no order): the plain text order of the ids.
 */
function targets(copy: State, ctx: Ctx): DataId[] {
  return [...ctx.modules.cards.legalRanks(copy, ctx)].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

/** One provisional rank on the copy; gives the rank the item then has. */
function raise(copy: State, item: DataId): number {
  const slot = [...copy.build.weapons, ...copy.build.relics].find((s) => s.item === item);
  if (!slot) throw new Error(`A chest's rank place names "${item}", which the build does not carry`);
  slot.rank += 1;
  return slot.rank;
}

function rankPlace(copy: State, item: DataId | null): ChestPlace {
  if (item === null) return { kind: 'gold', item: null, rank: 0, gold: settingNumber('chest_overflow_gold') };
  return { kind: 'rank', item, rank: raise(copy, item), gold: 0 };
}

/**
 * Exact-rules D4, D5: the places of a chest. A chosen change takes the first place; each other place, in
 * order, is one draw with equal weight among the legal carried targets, one provisional rank, and legality
 * read again; a place with no legal target pays chest_overflow_gold.
 *
 * The copy is the build as it stands: a chosen evolution or fusion changes no rank target, because every item
 * it takes or closes is at rank_cap already (exact-rules D3) and the evolution's relic keeps its slot and rank (D4).
 */
function preview(state: State, ctx: Ctx, chestId: number, count: number, change: Recipe | null): ChestPlace[] {
  const places: ChestPlace[] = [];
  if (change) places.push({ kind: change.kind, item: change.into, rank: 0, gold: 0 });
  const copy = previewCopy(state);
  for (let place = places.length; place < count; place++) {
    const legal = targets(copy, ctx);
    const item = ctx.draw<DataId | null>('rankAssign', chestId, place, (stream) => (legal.length > 0 ? legal[stream.int(legal.length)]! : null));
    places.push(rankPlace(copy, item));
  }
  return places;
}

/** The rank totals by item of a list of places: what a Redraw must change (exact-rules D6). */
function totals(items: (DataId | null)[]): string {
  const by: Record<string, number> = {};
  for (const item of items) if (item !== null) by[item] = (by[item] ?? 0) + 1;
  return Object.keys(by).sort().map((item) => `${item}:${by[item]}`).join(',');
}

/** One whole allocation of n rank places, drawn in order against a fresh copy. */
function allocate(state: State, ctx: Ctx, stream: Stream, n: number): (DataId | null)[] {
  const copy = previewCopy(state);
  const out: (DataId | null)[] = [];
  for (let i = 0; i < n; i++) {
    const legal = targets(copy, ctx);
    const item = legal.length > 0 ? legal[stream.int(legal.length)]! : null;
    if (item !== null) raise(copy, item);
    out.push(item);
  }
  return out;
}

/**
 * Exact-rules D6: true when the rank places can be given another way: more than one legal target, and more
 * room under rank_cap than places. A transformation-only or overflow-only chest has no alternative.
 */
function hasAlternative(state: State, ctx: Ctx, n: number): boolean {
  const copy = previewCopy(state);
  const legal = targets(copy, ctx);
  if (n < 1 || legal.length < 2) return false;
  const cap = settingNumber('rank_cap');
  const room = [...copy.build.weapons, ...copy.build.relics].filter((s) => legal.includes(s.item)).reduce((sum, s) => sum + (cap - s.rank), 0);
  return room > n;
}

function drop(state: State, ctx: Ctx, pos: { x: number; y: number }, source: GroundChest['source']): GroundChest {
  const id = takeId(state, 'chest');
  // Exact-rules D1: at drop, roll and keep the baseline count and the gold basis.
  const roll = ctx.draw<DropRoll>('chestDrop', id, 0, (stream) => rollDrop(state, stream, source));
  const chest: GroundChest = { id, pos: { ...pos }, source, baseGold: settingNumbers('chest_gold')[roll.index]!, opened: false, touched: false };
  state.field.chests.push(chest);
  ctx.emit({ type: 'chestDropped', id, source, pos: { ...pos } });
  return chest;
}

function open(state: State, ctx: Ctx, chestId: number): void {
  state.field.touchedChests = state.field.touchedChests.filter((id) => id !== chestId);
  const chest = state.field.chests.find((c) => c.id === chestId);
  if (!chest || chest.opened) return;
  chest.opened = true;
  chest.touched = false;
  const baseline = ctx.draw<DropRoll>('chestDrop', chestId, 0, (stream) => rollDrop(state, stream, chest.source));
  // Exact-rules D2 (l.49): the first chest opened in the first run holds first_chest_rank_count, counted at opening.
  // PICK (D2 names the count only): its gold stays the base stored at the drop.
  const first = state.meta.start.firstRun && state.stats.chests === 0;
  const count = first ? settingNumber('first_chest_rank_count') : baseline.count;
  state.stats.chests += 1;
  if (state.stats.firstChestTick < 0) state.stats.firstChestTick = state.clock.tick;
  // Exact-rules D3: every ready recipe is read once, on touch; each is a choice, with Not now, even when only one is ready.
  const recipes = ctx.modules.weapons.readyRecipes(state, ctx);
  state.run.overlay = {
    kind: 'chest', chestId, stage: recipes.length > 0 ? 'choice' : 'summary', count,
    choices: recipes.map((r) => r.into),
    places: recipes.length > 0 ? [] : preview(state, ctx, chestId, count, null),
    redraws: 0, inputFrom: guard(state, ctx),
  };
  ctx.emit({ type: 'chestOpened', id: chestId, count });
}

function choose(state: State, ctx: Ctx, overlay: ChestOverlay, choice: DataId | null): void {
  if (choice !== null && !overlay.choices.includes(choice)) return;
  // The build cannot change while the chest is open, so the recipe read again is the one frozen at opening.
  const recipe = choice === null ? null : ctx.modules.weapons.readyRecipes(state, ctx).find((r) => r.into === choice) ?? null;
  if (choice !== null && recipe === null) throw new Error(`The recipe "${choice}" was ready when the chest opened and is not ready now`);
  overlay.places = preview(state, ctx, overlay.chestId, overlay.count, recipe);
  overlay.stage = 'summary';
  overlay.inputFrom = guard(state, ctx);
  ctx.emit({ type: 'chestChoice', id: overlay.chestId, choice });
  ctx.checkpoint('afterRecipe');
}

function redraw(state: State, ctx: Ctx, overlay: ChestOverlay): void {
  const kept = overlay.places.filter((p) => p.kind === 'evolve' || p.kind === 'fuse');
  const n = overlay.count - kept.length;
  // Exact-rules D6: dim with no charge left, or when no other allocation exists; a dim Redraw spends nothing.
  if (state.charges.redraw <= 0 || !hasAlternative(state, ctx, n)) return;
  const shown = totals(overlay.places.filter((p) => p.kind === 'rank' || p.kind === 'gold').map((p) => p.item));
  const items = ctx.draw<(DataId | null)[]>('redraw', overlay.chestId, overlay.redraws, (stream) => {
    for (let i = 0; i < REDRAW_TRIES; i++) {
      const drawn = allocate(state, ctx, stream, n);
      if (totals(drawn) !== shown) return drawn;
    }
    throw new Error(`A Redraw of chest ${overlay.chestId} found no other allocation in ${REDRAW_TRIES} draws`);
  });
  const copy = previewCopy(state);
  overlay.places = [...kept, ...items.map((item) => rankPlace(copy, item))];
  overlay.redraws += 1;
  state.charges.redraw -= 1;
  overlay.inputFrom = guard(state, ctx);
  ctx.emit({ type: 'chestRedrawn', id: overlay.chestId, redraw: overlay.redraws });
  ctx.checkpoint('afterTool');
}

/** Exact-rules D8: Collect alone commits the preview as one operation. */
function collect(state: State, ctx: Ctx, overlay: ChestOverlay): void {
  const chest = state.field.chests.find((c) => c.id === overlay.chestId);
  if (!chest) throw new Error(`The open chest ${overlay.chestId} is not on the field`);
  let overflow = 0;
  for (const place of overlay.places) {
    if (place.kind === 'evolve' || place.kind === 'fuse') {
      const recipe = ctx.modules.weapons.readyRecipes(state, ctx).find((r) => r.into === place.item);
      if (!recipe) throw new Error(`The recipe "${place.item}" chosen in chest ${overlay.chestId} is not ready at Collect`);
      ctx.modules.weapons.applyRecipe(state, ctx, recipe);
    } else if (place.kind === 'rank') {
      ctx.modules.cards.grant(state, ctx, place.item!);
    } else {
      overflow += place.gold;
    }
  }
  // The field credits it as collected gold, with the land's factor and the Gold gain (exact-rules D5, G3).
  ctx.modules.field.addGold(state, ctx, chest.baseGold, LINE_CHEST);
  if (overflow > 0) ctx.modules.field.addGold(state, ctx, overflow, LINE_OVERFLOW);
  state.run.overlay = null;
  ctx.emit({ type: 'chestCollected', id: overlay.chestId, places: structuredClone(overlay.places), gold: chest.baseGold + overflow });
  ctx.checkpoint('afterCollect');
}

function overlayInput(state: State, ctx: Ctx, input: InputEvent): void {
  const overlay = chestOf(state);
  if (!overlay) return;
  if (input.type === 'skip') {
    // Exact-rules D7, LR358: Skip never picks a change, redraws or collects, and the press that skips is used up.
    // PICK (the contract's ChestOverlay holds no reveal stage): the reveal is the screen's; in the rules a Skip
    // only starts the guard anew, as "advancing a chest decision" does.
    overlay.inputFrom = guard(state, ctx);
    return;
  }
  if (input.type !== 'prompt') return;
  const early = state.run.gateTick < overlay.inputFrom;
  if (overlay.stage === 'choice') {
    if (input.prompt !== 'chestChoice') return;
    // LR359: on the evolve or fuse choice only, a press inside the delay is ignored and starts the delay again.
    if (early) overlay.inputFrom = guard(state, ctx);
    else choose(state, ctx, overlay, input.choice);
    return;
  }
  // The summary keeps the plain delay.
  if (early) return;
  if (input.prompt === 'chestRedraw') redraw(state, ctx, overlay);
  else if (input.prompt === 'chestCollect') collect(state, ctx, overlay);
}

/**
 * Exact-rules D9: at the final clear a chest never opened pays its stored base gold, once.
 * PICK (the contract says "Gives the gold paid" and the gold is the field's part of the state): this gives the
 * sum and marks each chest so that it is never paid twice; the field, which calls it, credits what it gives.
 */
function payUnopened(state: State, ctx: Ctx): number {
  // The field calls this at every Clear, with or without a gem to settle. The cards own xp.handQueue and drop
  // what is pending in it at their first call from Clear on (exact-rules F4): a gain of no experience is that
  // call, so that no hand stays owed in the state when the settlement credits nothing.
  ctx.modules.cards.gainXp(state, ctx, 0, CLEAR_SOURCE);
  let paid = 0;
  for (const chest of state.field.chests) {
    if (chest.opened) continue;
    paid += chest.baseGold;
    chest.opened = true;
    chest.touched = false;
  }
  state.field.touchedChests = [];
  return paid;
}

export const chests: ChestsModule = { init() {}, open, overlayInput, drop, payUnopened };
