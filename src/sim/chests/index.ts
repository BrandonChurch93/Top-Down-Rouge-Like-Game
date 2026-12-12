// S8 of work/PHASE-1-MAP.md: the chests (game-plan/GAME-PLAN-exact-rules.md, section D; GAME-PLAN-systems.md,
// section 6). A chest's count and base gold are rolled and kept at its drop (draw chestDrop by the chest's id);
// its rank places are drawn at opening (rankAssign by the chest's id and the place); a Redraw draws again
// (redraw by the chest's id and the redraw's number). Nothing takes effect before Collect. A chest opens at its
// reveal (D7), which a press ends; the war chest of a caught Runner has its own odds and gold (D1).
//
// The chests never read the cards' folder: legality is ctx.modules.cards.legalRanks, a rank is
// ctx.modules.cards.grant, a recipe is ctx.modules.weapons.readyRecipes and applyRecipe.
import { bossChestOddsFromLevel, gamblersBonesChestShift, levels, settingNumber, settingNumbers, settings, warChestOdds } from '../../data/index';
import type { SettingName } from '../../data/index';
import type { Stream } from '../../core/rng';
import { optionNumber, optionOn, takeId } from '../contract/index';
import type { ChestOverlay, ChestPlace, ChestsModule, Ctx, DataId, GroundChest, InputEvent, Recipe, State } from '../contract/index';

/** The relic that moves the chest odds (BALANCE-build.md l.60; a relic's id is its setting name). */
const BONES: SettingName = 'relic_gamblers_bones';
/** The odds of a middle boss's chest from a level on; the level is the number its own name ends with. */
const BOSS_ODDS: SettingName = 'boss_chest_odds_from_level5';
/** The gold lines the field is told (their names are the settings' names). */
const LINE_CHEST = 'chest_gold';
const LINE_OVERFLOW = 'chest_overflow_gold';
/**
 * How often a Redraw may draw before a different allocation must have come up. A guard of the code against an
 * endless loop, no number of the game: a Redraw is only drawn when another allocation exists.
 */
const REDRAW_TRIES = 4096;

/** The source of a caught Runner's chest, and the role of the fight that drops it, as the levels of the data name it. */
const WAR = 'war';
const RUNNER_ROLE = 'Runner';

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
 * The level from which a middle boss uses its own odds is the data's view bossChestOddsFromLevel()
 * (ENEMIES-bosses.md l.184; the lead's ruling of Dec 2, 2026, 7:31 PM MT).
 */
export function dropOdds(state: State, source: GroundChest['source']): { count: number; points: number }[] {
  const odds = oddsOf(source === 'boss' && state.meta.level.level >= bossChestOddsFromLevel() ? BOSS_ODDS : 'chest_odds');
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

/**
 * The chest luck of a build, as the Pause's Stats tab reads it (game-plan/SCREENS-run.md l.765: "Chest luck bonus
 * (percentage-point shift from eligible one-item rolls, not a generic Luck number)"): the percentage points the
 * build moves away from a chest's smaller counts at its drop, by `dropOdds` itself: each count's points with no
 * such relic carried, less its points as the build stands, where that is more than nothing. Nothing with no
 * relic that moves a chest.
 * PICK (game-plan/SCREENS-run.md l.765 says "eligible one-item rolls" and not which table of odds, where the
 * rules hold more than one): the table of an elite's chest, `chest_odds`, the one every level rolls from; a
 * later middle boss's own table and the Runner's are not read. To undo: the source named here.
 */
export function chestLuckShift(state: State): number {
  const source: GroundChest['source'] = 'elite';
  const bare = dropOdds({ ...state, build: { ...state.build, relics: state.build.relics.filter((slot) => slot.item !== BONES) } }, source);
  const held = dropOdds(state, source);
  return bare.reduce((sum, o, at) => sum + Math.max(0, o.points - held[at]!.points), 0);
}

/**
 * True on a level whose Runner is the stronger one (exact-rules D1: "The stronger Runner always uses
 * runner.dread_chest").
 * PICK (the contract's ChestSource says `war` and not which Runner was caught): read from the level ridden, by
 * the data's levels: a level whose Runner fight is in its stronger form. A level holds one Runner at most.
 */
export function dreadRunner(state: State): boolean {
  const land = levels.find((l) => l.number === state.meta.level.land);
  const level = land?.levels.find((l) => l.level === state.meta.level.level);
  return level?.fights.some((fight) => fight.role === RUNNER_ROLE && fight.strongerForm) ?? false;
}

/**
 * The odds of a war chest (exact-rules D1; BALANCE.md l.406): war_chest_odds, three places or five and never
 * one; the stronger Runner's always runner.dread_chest. Gambler's Bones cannot move this roll.
 */
export function warOdds(state: State): { count: number; points: number }[] {
  if (dreadRunner(state)) return [{ count: settingNumber('runner.dread_chest'), points: 1 }];
  return warChestOdds().map((o) => ({ count: o.items, points: o.share }));
}

/** The place of a count of places in chest_odds, which is its place in chest_gold. */
function goldIndex(count: number): number {
  const index = oddsOf('chest_odds').findIndex((o) => o.count === count);
  if (index < 0) throw new Error(`chest_odds holds no chest of ${count} places, so chest_gold names no gold for it`);
  return index;
}

function rollDrop(state: State, stream: Stream, source: GroundChest['source']): DropRoll {
  const war = source === WAR;
  const odds = war ? warOdds(state) : dropOdds(state, source);
  let x = stream.next() * odds.reduce((sum, o) => sum + o.points, 0);
  let at = odds.length - 1;
  for (let index = 0; index < odds.length; index++) {
    x -= odds[index]!.points;
    if (x < 0) { at = index; break; }
  }
  // A war chest's count is one of chest_odds' own counts: its gold basis is that count's place in chest_gold.
  return { count: odds[at]!.count, index: war ? goldIndex(odds[at]!.count) : at };
}

/**
 * The gold a chest stores at its drop (exact-rules D1): chest_gold by its count; a war chest adds war_chest_gold
 * to it ("add war_chest_gold to the base gold of any war chest").
 */
function baseGoldOf(roll: DropRoll, source: GroundChest['source']): number {
  return settingNumbers('chest_gold')[roll.index]! + (source === WAR ? settingNumber('war_chest_gold') : 0);
}

function chestOf(state: State): ChestOverlay | null {
  const overlay = state.run.overlay;
  return overlay !== null && overlay.kind === 'chest' ? overlay : null;
}

/**
 * Fresh presses arm only after the Card input delay on opening or advancing a chest decision (exact-rules
 * D7). Its length is THE PLAYER'S: the Settings' row Card input delay (game-plan/GAME-PLAN-settings.md l.58),
 * read through the contract's one reader, which gives the data's `card_input_delay_s` where he gave none
 * (fault 46, row O3146: this line read the data's number, so the row moved nothing).
 * PICK (game-plan/GAME-PLAN-settings.md l.18, "Every setting takes effect immediately without restarting a
 * run", names no step): the number is read as it stands when a guard opens, as Quick Chests is read at the
 * touch; a guard that already stands keeps the tick it was given.
 */
function guard(state: State, ctx: Ctx): number {
  return state.run.gateTick + ctx.ticks(optionNumber(state, ctx.data, 'cardInputDelayS'));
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

/**
 * The radius a chest is placed with (the contract's FieldModule.freePlace: "the thing's own for a chest").
 * PICK (game-plan/BALANCE-feel.md l.193 names chests among the direct floor pickups, touched at
 * pickup_collect_radius_L, and no line of the plan gives a chest a body): a chest is placed as a point, as the
 * field places its own floor pickups, so it stands clear of every solid by the field's pad alone.
 */
export const CHEST_PLACE_RADIUS = 0;

function drop(state: State, ctx: Ctx, pos: { x: number; y: number }, source: GroundChest['source']): GroundChest {
  const id = takeId(state, 'chest');
  // Exact-rules D1: at drop, roll and keep the baseline count and the gold basis.
  const roll = ctx.draw<DropRoll>('chestDrop', id, 0, (stream) => rollDrop(state, stream, source));
  // Contract 2 (the solids of the Open Field, BALANCE-feel.md l.310 to l.332): whoever puts a thing on the
  // ground asks the field for the nearest place clear of every solid, so that no chest lies in a solid where
  // the knight cannot touch it. A field with no solids, or with none near, gives the place back as it is.
  const at = ctx.modules.field.freePlace?.(state, ctx, { ...pos }, CHEST_PLACE_RADIUS) ?? pos;
  const chest: GroundChest = { id, pos: { x: at.x, y: at.y }, source, baseGold: baseGoldOf(roll, source), opened: false, touched: false };
  state.field.chests.push(chest);
  ctx.emit({ type: 'chestDropped', id, source, pos: { ...chest.pos } });
  return chest;
}

/** The stage of a chest's first decision: the choice when a recipe is ready, else the summary (exact-rules D3, D7). */
function decisionOf(choices: number): 'choice' | 'summary' {
  return choices > 0 ? 'choice' : 'summary';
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
  // Exact-rules D7: the reveal plays first, from the first chest too; Quick Chests opens at the decision.
  // Quick Chests is the player's option as it stands at this touch (GAME-PLAN-settings.md l.18: every setting
  // takes effect without restarting a run): what the start gave (RunStart.options) or the last input `options`,
  // and the data's default quick_chests only when the run gave none.
  // PICK (GAME-PLAN-settings.md l.18 says "immediately" and exact-rules D7 l.59 names no chest already open): the
  // option is read once, here, so a chest already open keeps the stage it opened on and a change holds from the
  // next chest on (the lead's order of Dec 2, 2026, 8:51 PM MT, point 13).
  const reveal = !optionOn(state, ctx.data, 'quickChests');
  state.run.overlay = {
    kind: 'chest', chestId, stage: reveal ? 'reveal' : decisionOf(recipes.length), count,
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
  const early = state.run.gateTick < overlay.inputFrom;
  if (overlay.stage === 'reveal') {
    // Exact-rules D7, LR358: the reveal ends at a press, which goes on to the choice when a recipe is ready and
    // else to the summary. It never picks a change, redraws or collects, and the press is used up: the decision
    // it comes to arms only after card_input_delay_s. "Continue from the reveal is visual only."
    // PICK (D7: "a tap anywhere on the reveal also skips, as do Space, Enter, a click and controller A"; no
    // input of the contract is named for it): the press is the input `skip` or `confirm`, or any answer of a
    // chest's prompt, which here does nothing but skip. No setting names a length of the reveal, so in the rules
    // it ends at the press alone. A press inside card_input_delay_s is dropped: it is not kept for later and it
    // does not start the delay again. So the screen sends its `skip` when the guard is over, or again until it
    // is taken (the screen's ruling; the lead's mail of Dec 2, 2026, 8:51 PM MT, point 12).
    if (input.type !== 'skip' && input.type !== 'confirm' && input.type !== 'prompt') return;
    if (input.type === 'prompt' && input.prompt !== 'chestChoice' && input.prompt !== 'chestRedraw' && input.prompt !== 'chestCollect') return;
    if (early) return;
    overlay.stage = decisionOf(overlay.choices.length);
    overlay.inputFrom = guard(state, ctx);
    return;
  }
  // On a choice and on the summary only the buttons act (D7): a Skip there does nothing.
  if (input.type !== 'prompt') return;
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
 * The contract's revision 1 (16): this gives the RAW sum and credits nothing itself; it marks each chest so that
 * it is never paid twice. The field, which calls it, credits the sum as gold earned at the clear, with the
 * land's factor and the Gold gain once, as an opened chest's gold is.
 */
function payUnopened(state: State): number {
  // The hands owed are not this module's: the field's beginClear calls cards.atClear before it settles
  // anything (CONTRACT 3, C1; exact-rules F4), and the cards drop them there.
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
