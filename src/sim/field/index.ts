// S9 of work/PHASE-1-MAP.md: the field. The things on the ground (gems, coins, the pouch, food, the other
// pickups, breakable props), what a body leaves, collection in reach and the pull, XP through cards.gainXp,
// the gem merge, gold credit by the plan's gold lines, the quarter marks, Clear and its fly-in, the other
// ends of a run, the settlement and the results receipt.
//
// Plain rules: no drawing, no browser call, no clock of the machine. Every number is a setting read from the
// data. Another module is reached only through ctx.modules.
import { NO_TICK, PICKUP_KINDS, enemyById, stepSeconds, takeId, ticksOf } from '../contract/index';
import type { BossStage, Bounds, Ctx, EndRoute, Enemy, FieldModule, Gem, GroundThing, JsonObject, PickupKind, RunPhase, State, Vec } from '../contract/index';
import { cos, hypot, sin } from '../../core/math';
import { bossTimesS, levels, proseNumber, tacticalCarrierShares, tacticalItemChances } from '../../data/index';
import type { SettingName } from '../../data/index';
import { barriersStepTold, lowerBarrierTold, raiseBarrier } from './barriers';
import { bossChestWaitTicks } from './chest-wait';
import { clearSolids, freePlace, freePlaceAlong, gatesNear, solidsNear, solidsWindow } from './solids';
import { borderInside, boundsOf, gatesOf, nearestOnBorder, wallGap, wallsOf } from './maps';
import type { Gate, Walls } from './maps';

// ---------------------------------------------------------------------------------------------------
// Names. Code words and the plan's own gold lines; none is a number of the game.

/** The kind words of the pickups (GAME-PLAN-systems.md l.118 to l.129). The shown names are text keys. */
export const PICKUP = { food: 'food', horn: 'horn', keg: 'keg', phial: 'phial' } as const;
/**
 * The role word of the gold runner (BALANCE.md l.197): the body that is never a carrier (BALANCE-build.md
 * l.130) and that, caught, leaves its purse (BALANCE.md l.398; `drop` below).
 */
const PLUNDERER = 'Plunderer';
/** The kind words of the breakable props: a standard one (gold) and a food one (BALANCE-build.md l.122, l.130). */
export const PROP = { standard: 'standard', food: 'food' } as const;
/**
 * The gold lines (BALANCE.md l.393 to l.410, by the setting's name where the plan has one). `breakable` and
 * `chest_gold_at_end` are this module's names for the prop's gold and for exact-rules D9 ("record it
 * separately from coins flying in").
 */
export const LINE = {
  coin: 'coin', pouch: 'pouch', purse: 'purse', breakable: 'breakable', bossPile: 'boss_gold_pile',
  chestAtEnd: 'chest_gold_at_end', quarter: 'quarter_bonus', clear: 'clear_bonus', firstClear: 'first_clear_bonus',
  defeatFloor: 'defeat_floor',
} as const;

/** The results receipt: every line of the settlement apart (exact-rules G3, F5; GAME-PLAN-systems.md l.563). */
export interface Receipt {
  route: EndRoute;
  /** The world tick and the wave clock's tick at the end. */
  tick: number;
  waveTick: number;
  runLevel: number;
  kills: number;
  /** Gold credited in the run, as whole gold (rounded down once, G3). */
  collected: number;
  /** Of it, what is banked, and what is lost by the route. */
  kept: number;
  notKept: number;
  /** Quarter marks paid, and their gold. */
  quarters: number;
  quarterGold: number;
  clearBonus: number;
  firstClearBonus: number;
  defeatFloor: number;
  /** Chest base gold paid at the final clear (D9); it is inside `collected`. */
  chestGoldAtEnd: number;
  /** The whole of it: what goes to the bank. */
  total: number;
  /** Every gold line of the run by its name, as credited (fractional, before the one rounding). */
  lines: Record<string, number>;
  damageByWeapon: Record<string, number>;
  /**
   * Exact-rules G7: on a loss inside a formed boss or lord ring, the fight's identity and the boss's
   * remaining and maximum health from the last live state; null on Clear and outside a ring. Nothing is paid for it.
   */
  fight: { fight: number; card: string; hp: number; maxHp: number } | null;
}

/**
 * The field module's own part of the state (field.own). Plain data.
 *  - flyGems, flyCoins: ids of the gems and coins already pulled, in id order: they fly on until they arrive.
 *  - foodNext, propNext: the number (from 1) of the next food opportunity and the next standard prop.
 *  - foodMarkUntil: the wave tick at which a pending mark of a regular falls back to a food prop; -1 when none waits.
 *  - foodCarriers: the ids of the regulars marked to carry food, in the order they were marked.
 *  - propLoot: the gold rolled for a standard prop at its spawn, by the prop's id ('pouch' or 'coin').
 *  - propItem: the tactical item rolled and reserved for a standard prop at its spawn, by the prop's id.
 *  - carriers: the tactical item reserved on a marked regular at its spawn, by the body's id.
 *  - seenEnemy: the next id of a body the tactical mark has not yet looked at.
 *  - flyGemAge, flyCoinAge: the ticks each pulled gem and coin has flown, in the order of flyGems and flyCoins.
 *  - receipt: the results receipt; null until the run ends.
 */
interface FieldOwn {
  flyGems: number[];
  flyCoins: number[];
  foodNext: number;
  propNext: number;
  foodMarkUntil: number;
  foodCarriers: number[];
  propLoot: Record<string, string>;
  propItem: Record<string, string>;
  carriers: Record<string, string>;
  seenEnemy: number;
  flyGemAge: number[];
  flyCoinAge: number[];
  receipt: Receipt | null;
  /**
   * The solids a lord's ring cleared in this level, by id: the tick of the clearing (./solids.ts,
   * clearSolids). Absent until the first clearing, so a level with none carries the state it carried before.
   */
  cleared?: Record<string, number>;
  /**
   * The breakables due that had no legal place off the screen inside the walls, by kind, oldest first
   * (placeProp). Absent until one waits.
   */
  propOwed?: string[];
  /**
   * Row O3546: the world tick each food breakable that lies far behind was first found so, by the prop's id
   * (farBarrels). An entry stands only while its breakable is far; absent while none is, so a ride on which
   * no food breakable is left far behind carries the state it carried before.
   */
  propFar?: Record<string, number>;
  /**
   * Contract 3 (R7): the tick the Phial's freeze is over and `freezeEnded` is sent (usePickup, collect).
   * Absent while no freeze of a Phial runs, so a run with no Phial carries the state it carried before.
   */
  thawAt?: number;
}

function ownOf(state: State): FieldOwn {
  return state.field.own as unknown as FieldOwn;
}

/**
 * The stages in which a loss is a loss inside the fight (exact-rules G7, GAME-PLAN-exact-rules.md l.105: "On a
 * terminal loss while inside a formed boss or lord ring, store the fight identity, remaining health and
 * maximum health"): the fight itself, a lord's phase break and his death, which stand inside his ring
 * (ENEMIES-lords.md l.38, l.43; the contract's BossStage). The three the contract's README names for the
 * readers of a fight's stage; the lead's order of Dec 4, 2026, 8:04 PM MT, his and not a pick: the receipt
 * "reads a stage of break or dying as it reads fight". Not the warning before the ring locks, not `dead`.
 * The lords write the two stages behind their own switch (src/sim/boss/lords/seam.ts,
 * LORD_WRITES_BREAK_AND_DYING_STAGES), which is on: were it off, no state would hold them and this would read
 * as it read before them.
 */
const IN_THE_FIGHT: readonly BossStage[] = ['fight', 'break', 'dying'];

/** The results receipt of a run that has ended; null before. For the screens and the riders. */
export function receiptOf(state: State): Receipt | null {
  return ownOf(state).receipt ?? null;
}

// ---------------------------------------------------------------------------------------------------
// Gold

/** The land's gold factor: 1 + land_gold_step x (land - 1) (BALANCE.md l.412). */
export function landGoldFactor(state: State, ctx: Ctx): number {
  return 1 + ctx.data.number('land_gold_step') * (state.meta.level.land - 1);
}

/**
 * Credit raw gold at earning: gold = raw x the land's factor x the Gold gain multiplier
 * (BALANCE-build.md l.43; exact-rules G3: "Apply the land and Gold gain multipliers at earning").
 * PICK (src/sim/contract/modules.ts, addGold and GroundThing: neither says raw or final): an amount handed
 * to the field is raw land-1 gold, and the field alone multiplies.
 */
function credit(state: State, ctx: Ctx, raw: number, line: string): number {
  const amount = raw * landGoldFactor(state, ctx) * state.build.derived.goldMult;
  state.gold.collected += amount;
  state.gold.lines[line] = (state.gold.lines[line] ?? 0) + amount;
  return amount;
}

// ---------------------------------------------------------------------------------------------------
// Gems and coins on the ground

/** The tier of a gem by gem_tier_breaks: 0 the small one, the count of breaks the large one. */
export function gemTier(ctx: Ctx, xp: number): number {
  const breaks = ctx.data.numbers('gem_tier_breaks');
  let tier = 0;
  while (tier < breaks.length && xp > breaks[tier]!) tier++;
  return tier;
}

function distSq(a: Vec, b: Vec): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

/** The nearest of a list to a place; ties by the older, which is the lower id (BALANCE-build.md l.47). */
function nearest<T extends { id: number; pos: Vec }>(list: readonly T[], from: Vec, only?: (t: T) => boolean): T | null {
  let best: T | null = null;
  let bestD = 0;
  for (const t of list) {
    if (only && !only(t)) continue;
    const d = distSq(t.pos, from);
    if (best === null || d < bestD || (d === bestD && t.id < best.id)) {
      best = t;
      bestD = d;
    }
  }
  return best;
}

/**
 * Put a gem on the ground. At the cap of gem_merge_over the new raw XP joins the nearest large gem (tie:
 * older, then id), or promotes the nearest gem if none is large; the source's place is the origin of the
 * distance and nothing moves (BALANCE-build.md l.134; BALANCE.md l.353). No XP is lost.
 * Given back: the id of the gem laid or joined; null where the XP is not above nothing and no gem is laid.
 */
function placeGem(state: State, ctx: Ctx, pos: Vec, xp: number): number | null {
  if (!(xp > 0)) return null;
  const gems = state.field.gems;
  if (gems.length >= ctx.data.number('gem_merge_over')) {
    const large = ctx.data.numbers('gem_tier_breaks').length;
    const into = nearest(gems, pos, (g) => g.tier === large) ?? nearest(gems, pos);
    if (into) {
      into.xp += xp;
      into.tier = large;
      return into.id;
    }
  }
  const id = takeId(state, 'gem');
  gems.push({ id, pos: freePlace(state, ctx, pos, 0), xp, tier: gemTier(ctx, xp) });
  return id;
}

/**
 * A gem laid with the contract's word `flies` (GroundThing, src/sim/contract/modules.ts; R235 of
 * kit/REQUESTS.md, the lead's rf64 of Dec 11, 2026, 12:27 AM MT; BALANCE.md l.369, a middle boss pays "one
 * shower of gems that all fly to him"): it is pulled to the rider from the tick it is laid, wherever it lies,
 * in view or out of it, and is credited on arrival as any gem (exact-rules B1, "Apply XP when collected").
 * The pull is the Horn's own lines (usePickup): the id stands in flyGems, the ids sorted and the ages read
 * anew; an id that flies already keeps its age. So it flies as every pulled gem flies, at pullSpeed
 * (BALANCE-feel.md l.194, l.486), and step 9 is its one reader: nothing flies while the knight is down or the
 * run is not live, a gem in flight at the Clear is settled with every dropped gem (beginClear, F4), and one
 * in flight at any other end is not credited (settleRun, G3). These lines were first written by the bosses'
 * builder (his mail of Dec 11, 2026, 12:31 AM MT) and are taken as mine.
 * PICK (BALANCE-build.md l.134, "merge new raw XP into the nearest large gem ... No XP is lost", says nothing
 * of a share that flies and joins a gem at the cap of gem_merge_over): THE GEM JOINED FLIES, with all the XP
 * it held before, from wherever it lies (BALANCE.md l.369: "gems that all fly to him"). A player sees it: a
 * large gem far off comes to him with the shower. To undo: `place` pulls the id only where the gem is new.
 * PICK (BALANCE.md l.369 and the contract's word give the flight no end of its own): a flying gem follows
 * him until it lands, the Clear settles it or the run ends; no time and no reach ends it (BALANCE-feel.md
 * l.194: the pull "always overtakes" the knight, "so magnetized gems never orbit behind him"). To undo: an
 * age or a reach past which step 9 takes the id out of flyGems, and the gem lies.
 * PICK (no number of the plan names a speed for it; the contract's words are "as the Rallying Horn pulls a
 * gem in view"): its speed is the pull's own (pullSpeed, the pull's two numbers of BALANCE-feel.md l.194),
 * none of its own. To undo: another speed for an id of this door, where step 9 moves it.
 */
function pullGem(state: State, id: number): void {
  const own = ownOf(state);
  const fly = agesOf(own.flyGems, own.flyGemAge);
  if (fly.has(id)) return;
  fly.set(id, 0);
  own.flyGems = [...fly.keys()].sort((a, b) => a - b);
  own.flyGemAge = own.flyGems.map((flying) => fly.get(flying)!);
}

/**
 * Put loose gold on the ground. At gold_pickup_field_cap the new raw value joins the nearest loose gold
 * object with the same tie rule; no reward is deleted (BALANCE-build.md l.127, l.134).
 * PICK (BALANCE-build.md l.134 does not say which gold line a joined value is counted on): the line of the
 * object it joins.
 */
function placeCoin(state: State, ctx: Ctx, pos: Vec, gold: number, line: string): void {
  if (!(gold > 0)) return;
  const coins = state.field.coins;
  if (coins.length >= ctx.data.number('gold_pickup_field_cap')) {
    const into = nearest(coins, pos);
    if (into) {
      into.gold += gold;
      return;
    }
  }
  coins.push({ id: takeId(state, 'coin'), pos: freePlace(state, ctx, pos, 0), gold, line });
}

/**
 * A pickup kind of the plan (the contract's PICKUP_KINDS, Contract 3, S4) from a word kept in the state or
 * given by another module: the state keeps a word, and a word that is no kind of the plan is an error said
 * aloud, never a pickup that does nothing.
 */
function pickupKind(word: string): PickupKind {
  if (!(PICKUP_KINDS as readonly string[]).includes(word)) throw new Error(`"${word}" is no pickup kind of the plan (${PICKUP_KINDS.join(', ')})`);
  return word as PickupKind;
}

/** The cap of a pickup kind on the field, if the data holds one (food_field_cap, horn_field_cap ...). */
function pickupCap(ctx: Ctx, kind: PickupKind): number | null {
  const name = `${kind}_field_cap`;
  return name in ctx.data.tables.settings ? ctx.data.number(name as SettingName) : null;
}

/** Food on the field, reserved and loose: the pickups, the food props, a marked carrier, a mark that waits. */
function foodCount(state: State): number {
  const own = ownOf(state);
  let n = 0;
  for (const p of state.field.pickups) if (p.kind === PICKUP.food) n++;
  for (const p of state.field.props) if (p.kind === PROP.food) n++;
  n += own.foodCarriers.length;
  if (own.foodMarkUntil >= 0) n++;
  return n;
}

/**
 * The tactical items of a kind on the field, reserved and loose (BALANCE-build.md l.123 to l.125, "reserved+loose"):
 * the loose pickups, the props that hold one and the marked carriers.
 */
export function tacticalCount(state: State, kind: PickupKind): number {
  const own = ownOf(state);
  let n = 0;
  for (const p of state.field.pickups) if (p.kind === kind) n++;
  for (const id in own.propItem) if (own.propItem[id] === kind) n++;
  for (const id in own.carriers) if (own.carriers[id] === kind) n++;
  return n;
}

/**
 * Put a pickup on the ground. A drop at its kind's cap is not made (BALANCE-build.md l.132). `reserved` is
 * the pickup of a reservation made at a spawn: its place under the cap was taken then and it always falls
 * ("transfer the same reservation to the loose pickup", l.132).
 */
function placePickup(state: State, ctx: Ctx, pos: Vec, kind: PickupKind, amount: number, reserved = false): boolean {
  const cap = pickupCap(ctx, kind);
  if (cap !== null && !reserved && (kind === PICKUP.food ? loosePickups(state, kind) : tacticalCount(state, kind)) >= cap) return false;
  const at = freePlace(state, ctx, pos, 0);
  state.field.pickups.push({ id: takeId(state, 'pickup'), pos: at, kind, amount });
  // Contract 3 (R7; SOUND.md, P014: "A tactical item or food drops to the ground"): where it came to lie.
  // PICK (src/sim/contract/events.ts, itemDropped, gives the event a `pos` and does not say which place it
  // is): the place the pickup came to lie (freePlace), not the place it was asked at. The sweep's survivor
  // K06. To undo: `pos` for `at` in the line below.
  ctx.emit({ type: 'itemDropped', kind, pos: { x: at.x, y: at.y } });
  return true;
}

function loosePickups(state: State, kind: PickupKind): number {
  let n = 0;
  for (const p of state.field.pickups) if (p.kind === kind) n++;
  return n;
}

// ---------------------------------------------------------------------------------------------------
// The tactical items: the Rallying Horn, the Powder Keg, the Stillwater Phial

/** The kind word of a tactical item of the plan's drop_chances: its short word ("Horn", "Keg", "Phial"). */
function tacticalKind(word: string): PickupKind {
  const kind = word.toLowerCase();
  if (kind !== PICKUP.horn && kind !== PICKUP.keg && kind !== PICKUP.phial) throw new Error(`The plan's drop_chances name "${word}", which is no tactical item of the field`);
  return kind;
}

/**
 * Reserve a tactical item of a kind at a spawn. A roll that lands on a kind at its field limit loses only
 * the new reservation: nothing loose is removed and nothing is rolled again (BALANCE-build.md l.132).
 */
function reserveTactical(state: State, ctx: Ctx, kind: PickupKind, into: Record<string, string>, id: number): void {
  const cap = pickupCap(ctx, kind);
  if (cap !== null && tacticalCount(state, kind) >= cap) return;
  into[String(id)] = kind;
}

/**
 * The one tactical roll of a standard prop at its spawn (BALANCE-build.md l.130: "one categorical tactical
 * roll: Horn 8%, Keg 6%, Phial 4%, no tactical 82%"), by the plan's drop_chances in the plan's order.
 * PICK (src/sim/contract/streams.ts names no stream of the tactical rolls, and the contract is frozen): the
 * roll is drawn on prop.drop, the field's own stream, after the prop's place and its gold.
 */
function rollPropItem(state: State, ctx: Ctx, propId: number): void {
  const u = ctx.stream('prop.drop').next();
  let upTo = 0;
  for (const item of tacticalItemChances()) {
    upTo += item.share;
    if (u >= upTo) continue;
    if (item.pickup !== null) reserveTactical(state, ctx, tacticalKind(item.word), ownOf(state).propItem, propId);
    return;
  }
}

/**
 * Eligible to carry: a natural, payout-eligible ordinary regular; no helper, elite, boss or Plunderer
 * (BALANCE-build.md l.130: "Eligible carrier means a natural, payout-eligible ordinary regular, not a
 * scripted helper, summoned no-loot body, elite, boss or Plunderer").
 * A BODY BORN OF ANOTHER BODY IS NOT NATURAL (the lead's order rf11 of Dec 9, 2026, 6:18 AM MT: "mayCarry
 * reads Enemy.parent ...: a body with a parent is not natural and carries no mark"): a Summoner's summon, an
 * elite's summon and a Small Child are of form regular, each carries the id of the body it came of
 * (Enemy.parent, src/sim/contract/types.ts, E2; written by the enemies' birth of a child), and a summon and
 * a Small Child die paying nothing (l.127, "no helper or no-loot child drops"), so a mark on one was an item
 * lost. Such a body takes no food mark, which waits for the next natural regular (l.122), and no draw of
 * prop.drop is made for it. The word is read, not the parent: a child whose parent is dead and gone is a
 * child still.
 */
function mayCarry(e: Enemy): boolean {
  return !e.gone && e.owner === 'enemies' && e.form === 'regular' && e.role !== PLUNDERER && e.parent === undefined;
}

/**
 * The tactical mark of the carriers (BALANCE-build.md l.130): tactical_carrier_share of the eligible
 * non-food carriers is marked at spawn, the item drawn among the tactics by the plan's carrier shares (one
 * third each); the body's coin flag stands apart. Every body is looked at once, in id order, on the tick it
 * came (step 15, after the spawns of the tick).
 * PICK (the contract tells the field of no spawn and names no stream for this): the field reads the new ids
 * of state.enemies itself, and draws on prop.drop: one draw for the mark of each eligible body, and one
 * more for the kind of a marked one.
 * PICK (BALANCE-build.md l.132, "No tactical or food source is created by time spent in a fight with the
 * wave clock stopped"): a body that comes while the wave clock is held is not rolled, then or later, and
 * takes no food mark.
 * The food mark (BALANCE-build.md l.122, "mark the next eligible regular in stable order"; the manager's
 * ruling of Dec 2, 2026, 8:44 PM MT): the mark is given at spawn, to the next eligible regular that comes,
 * in id order, before that body's tactical draw. PICK (l.122 "the next"): a body that came on the tick
 * the opportunity fell due, or before it, is not the next; the first that comes on a later tick is.
 */
function markCarriers(state: State, ctx: Ctx): void {
  const own = ownOf(state);
  const next = state.nextId.enemy;
  if (own.seenEnemy >= next) return;
  const from = own.seenEnemy;
  own.seenEnemy = next;
  if (state.clock.held !== 'none') return;
  const share = ctx.data.number('tactical_carrier_share');
  const stream = ctx.stream('prop.drop');
  for (const e of state.enemies) {
    if (e.id < from || !mayCarry(e)) continue;
    // A food mark that waits is given here, at the body's spawn, before its tactical draw: a food carrier
    // is no "eligible non-food carrier" (l.130) and is not drawn for a tactic, so a body holds one
    // reservation (the manager's ruling of Dec 2, 2026, 8:44 PM MT on BALANCE-build.md l.122).
    if (own.foodMarkUntil >= 0) {
      own.foodCarriers.push(e.id);
      own.foodMarkUntil = -1;
      continue;
    }
    if (stream.next() >= share) continue;
    const u = stream.next();
    const kinds = tacticalCarrierShares();
    let upTo = 0;
    let kind = kinds[kinds.length - 1]!;
    for (const k of kinds) {
      upTo += k.share;
      if (u < upTo) { kind = k; break; }
    }
    reserveTactical(state, ctx, tacticalKind(kind.word), own.carriers, e.id);
  }
}

/** True when a point lies in the logical camera rectangle. */
function inView(state: State, p: Vec, radius = 0): boolean {
  const v = state.view;
  return Math.abs(p.x - v.x) <= v.w / 2 + radius && Math.abs(p.y - v.y) <= v.h / 2 + radius;
}

// ---------------------------------------------------------------------------------------------------
// Props and food

/**
 * Put a breakable prop on the field.
 * The place (the manager's ruling of Dec 2, 2026, 8:44 PM MT; BALANCE-build.md l.132, "placements and
 * fallback use the feel sheet"; BALANCE-feel.md l.398, l.404; BALANCE.md l.340; GAME-PLAN-systems.md l.473):
 * a breakable is laid logically off screen, so that none appears in sight from nothing: past the edge of
 * the rectangle shown, on a bearing from its middle drawn on the stream prop.drop, by the spawn band's rule
 * with the prop's radius (prop_small_radius_L) in the sprite's half width's place; then at the first legal
 * place of playable floor from there (BALANCE-build.md l.122, "the first legal location").
 * PICK (l.398, "max(spawn_ring_margin_L, sprite_half_width_L + 0.15 L) past the screen edge": the 0.15 L
 * has no name in the data): the prop's centre lies spawn_ring_margin_L and its radius past the edge, as the
 * director lays a body (src/sim/director/index.ts, spawnPlace). That is never less than the plan's
 * distance, so the whole prop is out of the rectangle on the tick it is laid (l.404).
 * On a walled map (./maps.ts) the place drawn stands where the whole prop lies inside the walls. Where it
 * does not, the prop goes to the nearest place of the same edge, the rectangle grown by the margin, that
 * does lie inside them, by the straight line; and where that edge has no part inside the walls, or a solid
 * has the place, the prop waits and is tried again on the next tick of the wave clock (BALANCE-feel.md
 * l.398, of an enemy's spawn: "strictly inside the map walls at legally off-camera locations ...; if a
 * spawn arc has no legally off-camera spot inside the walls on a given tick, that spawn shifts to another
 * open off-camera arc or defers"; BALANCE-build.md l.122, "the first legal location").
 * PICK (BALANCE-build.md l.132, "Breakables exist only while legal on playable floor; placements and
 * fallback use the feel sheet": the feel sheet gives the shift and the wait for an enemy's spawn, l.398,
 * and none for a breakable; it does not say which other arc): a breakable takes the enemy's rule, and the
 * other arc is the nearest legal place to the one drawn. Gives false when the prop waits.
 * prop_start_clear_L (BALANCE-feel.md l.548) is the solid-prop-free radius about the player's spawn: it is
 * not read here, and is owed with the solid props.
 * A standard prop's gold is rolled at its spawn (BALANCE-build.md l.130: a pouch by
 * breakable_gold_pouch_chance, else a single coin), and with it the prop's one tactical roll (rollPropItem).
 * A food prop gives food only and has no roll (l.130).
 */
function placeProp(state: State, ctx: Ctx, kind: string): boolean {
  const radius = ctx.data.number('prop_small_radius_L');
  const out = ctx.data.number('spawn_ring_margin_L') + radius;
  const v = state.view;
  const walls = wallsOf(state, ctx);
  // The parts of the grown rectangle's edge that lie inside the walls; with none there is no place to
  // draw, and no stream is read.
  const open = walls === null ? null : borderInside(walls, v.x, v.y, v.w / 2 + out, v.h / 2 + out, radius);
  if (open !== null && open.length === 0) return false;
  const stream = ctx.stream('prop.drop');
  const angle = stream.next() * 2 * Math.PI;
  // Where the bearing from the rectangle's middle crosses the rectangle grown by `out` on every side.
  const cx = cos(angle);
  const cy = sin(angle);
  const t = Math.min(cx === 0 ? Infinity : (v.w / 2 + out) / Math.abs(cx), cy === 0 ? Infinity : (v.h / 2 + out) / Math.abs(cy));
  const drawn = { x: v.x + cx * t, y: v.y + cy * t };
  // Free of the solids by the knight's way (./solids.ts). PICK (the plan does not say where a breakable
  // goes whose place a solid has: BALANCE-feel.md l.326, l.404): a place inside a solid, or too near one
  // for him to ride round the prop, goes on along its bearing to the solid's far side, never back, so the
  // whole prop is still out of the rectangle by the margin or more on the tick it is laid.
  let pos: Vec;
  if (open === null) {
    pos = freePlaceAlong(state, ctx, drawn, radius, cx, cy);
  } else {
    const at = wallGap(walls, drawn.x, drawn.y, radius) >= 0 ? drawn : nearestOnBorder(open, drawn.x, drawn.y)!;
    pos = freePlace(state, ctx, at, radius);
    // A solid or a wall moved it into the rectangle: no legal place off the screen on this tick (l.404).
    if (inView(state, pos, radius)) return false;
  }
  const id = takeId(state, 'prop');
  // PICK (the plan names no health of a breakable): hp is not used; a prop breaks at the rider's touch.
  state.field.props.push({ id, pos, kind, hp: 0, radius });
  if (kind === PROP.standard) {
    ownOf(state).propLoot[String(id)] = stream.next() < ctx.data.number('breakable_gold_pouch_chance') ? LINE.pouch : LINE.coin;
    rollPropItem(state, ctx, id);
  }
  return true;
}

/** A breakable that is due: laid now, or kept to be tried again where the walls leave it no place off the screen. */
function dueProp(state: State, ctx: Ctx, kind: string): void {
  const own = ownOf(state);
  // One that waits already is the older: the new one waits behind it.
  if (own.propOwed !== undefined || !placeProp(state, ctx, kind)) (own.propOwed ??= []).push(kind);
}

/** The breakables that wait are tried again, oldest first, until one has no place. */
function owedProps(state: State, ctx: Ctx): void {
  const own = ownOf(state);
  while (own.propOwed !== undefined) {
    if (!placeProp(state, ctx, own.propOwed[0]!)) return;
    own.propOwed.shift();
    if (own.propOwed.length === 0) delete own.propOwed;
  }
}

/**
 * A FOOD BREAKABLE LEFT FAR BEHIND FOR A TIME GIVES ITS PLACE BACK (row O3546). The lead's rulings of Dec 13,
 * 2026, by Brandon's yes of 12:09 AM MT that day, his and not a pick. rf124 (1), 1:27 AM MT: "a food barrel
 * left far behind for a time gives its place back, so that what a knight leaves behind on level 1 does not
 * fill the three food places for good ... a standard breakable keeps BALANCE-build.md l.132". rf125, 1:38 AM
 * MT: "(1) NO NEW SETTING ... The barrel takes the plans one far pair BY REFERENCE: the rule reads
 * despawn_far_margin_L and despawn_far_delay_s ... (2) MEASURED FROM the visible screen edge, as l.400 says
 * ... A food breakable that lies more than the margin beyond the visible screen edge, unbroken, continuously
 * for the delay, is silently removed with no rewards. That is a scripted removal in the sense of l.132: its
 * place is released at that step. (3) NOTHING is placed in its stead at once. The next food opportunity
 * places by the plans own schedule (l.122)."
 * The plan's lines: game-plan/BALANCE-feel.md l.400 (the pair, "the single far-recycle rule across the
 * plan"), l.404 (off screen is the full bounding box outside the camera rectangle); BALANCE-build.md l.122,
 * l.132 ("Reserve the slot from spawn to break, death or scripted removal ... or release it on removal").
 * Silent: no event is sent, nothing is laid. A standard breakable, a loose food, a carrier and a mark that
 * waits are not read here.
 * PICK (the ruling and l.400 say "more than the margin" and "continuously for" the delay, and not on which
 * tick the count is full): as the enemies' far removal reads the same pair (src/sim/enemies/index.ts,
 * cleanUp): the breakable's box, its centre and its radius, lies MORE than the margin past the edge of the
 * view; the world tick it is first found so is kept; it leaves on the first tick found so that is the delay
 * or more past that one; a tick that finds it nearer drops the count. To undo: the two comparisons below.
 * PICK (rf125 (2), "its place is released at that step", names no order within the step): it is run before
 * the schedule of the same step (cleanUp), so an opportunity that falls due on the very tick a breakable
 * leaves finds the place free; that is the schedule's own placing and none "in its stead". It is run with
 * the wave clock held too, as the enemies' far removal is: no source is made by it (BALANCE-build.md l.132).
 * To undo: call it after `schedule`.
 */
function farBarrels(state: State, ctx: Ctx): void {
  const own = ownOf(state);
  const props = state.field.props;
  const was = own.propFar;
  if (was === undefined && !props.some((p) => p.kind === PROP.food)) return;
  const margin = ctx.data.number('despawn_far_margin_L');
  const delay = ctx.ticks(ctx.data.number('despawn_far_delay_s'));
  const tick = state.clock.tick;
  const v = state.view;
  let far: Record<string, number> | undefined;
  for (let i = 0; i < props.length; i++) {
    const p = props[i]!;
    if (p.kind !== PROP.food) continue;
    const past = Math.max(Math.abs(p.pos.x - v.x) - v.w / 2 - p.radius, Math.abs(p.pos.y - v.y) - v.h / 2 - p.radius);
    if (past <= margin) continue;
    const key = String(p.id);
    const since = was?.[key] ?? tick;
    if (tick - since < delay) {
      (far ??= {})[key] = since;
      continue;
    }
    props.splice(i, 1);
    i -= 1;
  }
  // The counts are written anew each tick: one that broke or came nearer has none.
  if (far === undefined) delete own.propFar;
  else own.propFar = far;
}

/** The schedules of the wave clock: one food opportunity every food_every_s, one standard prop every breakable_every_s. */
function schedule(state: State, ctx: Ctx): void {
  const own = ownOf(state);
  const wave = state.clock.wave;
  markCarriers(state, ctx);
  // No food or prop source is made by time spent in a fight with the wave clock stopped (BALANCE-build.md l.132).
  if (state.clock.held !== 'none') return;
  owedProps(state, ctx);
  while (wave >= own.propNext * ctx.ticks(ctx.data.number('breakable_every_s'))) {
    own.propNext += 1;
    dueProp(state, ctx, PROP.standard);
  }
  while (wave >= own.foodNext * ctx.ticks(ctx.data.number('food_every_s'))) {
    const n = own.foodNext;
    own.foodNext += 1;
    // Food due while its limit is full skips that opportunity (BALANCE-build.md l.132).
    if (foodCount(state) >= ctx.data.number('food_field_cap')) continue;
    // Odd opportunities place a food breakable; even ones mark the next eligible regular (BALANCE-build.md l.122).
    if (n % 2 === 1) dueProp(state, ctx, PROP.food);
    else own.foodMarkUntil = wave + ctx.ticks(ctx.data.number('food_carrier_fallback_s'));
  }
  // The wait for an eligible regular to come (markCarriers gives the mark at its spawn) is
  // food_carrier_fallback_s of the wave clock; past it a food breakable is placed instead (l.122).
  if (own.foodMarkUntil >= 0 && wave >= own.foodMarkUntil) {
    own.foodMarkUntil = -1;
    dueProp(state, ctx, PROP.food);
  }
  // A carrier that left without a kill lifts its reservation.
  own.foodCarriers = own.foodCarriers.filter((id) => {
    const e = enemyById(state, id);
    return e !== undefined && !e.gone;
  });
  for (const id in own.carriers) {
    const e = enemyById(state, Number(id));
    if (!e || e.gone) delete own.carriers[id];
  }
}

/**
 * A prop breaks: its stored loot falls where it stood, or at `at` where the caller names another place (the
 * band of a ring, clearBand). The break itself is always said at the prop's own place.
 */
function breakProp(state: State, ctx: Ctx, index: number, at?: Vec): void {
  const prop = state.field.props[index]!;
  const lay = at ?? prop.pos;
  const own = ownOf(state);
  state.field.props.splice(index, 1);
  // Contract 3 (R7; SOUND.md, P013: "A breakable prop breaks"): before what it held falls.
  ctx.emit({ type: 'propBroken', pos: { x: prop.pos.x, y: prop.pos.y } });
  if (prop.kind === PROP.food) {
    placePickup(state, ctx, lay, PICKUP.food, ctx.data.number('food_heal'));
  } else {
    const loot = own.propLoot[String(prop.id)];
    delete own.propLoot[String(prop.id)];
    placeCoin(state, ctx, lay, ctx.data.number(loot === LINE.pouch ? 'pouch' : 'coin'), LINE.breakable);
    // Its reserved tactical item, as rolled at its spawn, falls with the gold (BALANCE-build.md l.130, l.132).
    const item = own.propItem[String(prop.id)];
    delete own.propItem[String(prop.id)];
    if (item !== undefined) placePickup(state, ctx, lay, pickupKind(item), 0, true);
  }
}

/**
 * THE BAND OF A RING IS CLEAR. The lead's ruling of Dec 6, 2026, 12:49 AM MT (his, not a pick; seen on the
 * floors builder's sheet 47, where crates, a barrel and a chest of the map stood on the line of a ring and
 * its stakes ran through them): "at the raise (a) a prop that can break and whose foot lies in the band of
 * the wall breaks as if struck, and what it holds is laid at the nearest free place inside the ring; (b) a
 * pickup or a chest in the band is moved to the nearest free place inside; (c) a solid that cannot break
 * keeps its place". The solids are not the field's to move here: the floors builder leaves the pieces of
 * the ring off their feet.
 * The plan has no line of its own for a thing on the wall's line. The lines it stands on: BALANCE-feel.md
 * l.132 (the band: "a `0.40 L` outer stake/wall band on each side"); ENEMIES-bosses.md l.83 (the same band);
 * BALANCE-build.md l.132 ("Breakables exist only while legal on playable floor"), l.130 ("Props and carriers
 * carry their original rolls; boss arenas, relocation and save/resume never reroll them"); ENEMIES-bosses.md
 * l.70 (the gems and the coins "stay where they fall").
 * The seven readings below were sent to the lead before the build and stand by his word of Dec 6, 2026,
 * 12:53 AM MT; each is still a reading of mine, so each carries its mark:
 * PICK (the ruling, "the band of the wall"; BALANCE-feel.md l.132): the band lies from ring.r to ring.r and
 * boss_arena_band_L from the ring's centre.
 * PICK (the ruling, "whose foot lies in the band"): a prop is in the band where any part of its circle lies
 * between the two reaches. A pickup and a chest have no size in the data: theirs is their centre.
 * PICK (the ruling, "breaks as if struck"; BALANCE-build.md l.130): breakProp itself, with the prop's original
 * roll: the event at the prop's own place, the gold and the reserved item laid inside.
 * PICK (the ruling, "the nearest free place inside the ring"): straight toward the ring's middle, at the
 * first place his body can stand (ring.r less rider_body_radius_L from the centre: the touch,
 * pickup_collect_radius_L, reaches at least so far), and on along that way past a solid by freePlaceAlong.
 * PICK (the ruling, "a pickup or a chest"): every pickup of every kind, and every ground chest not yet
 * opened (an opened one is a husk that pays nothing). PICK (ENEMIES-bosses.md l.70): the gems and the coins
 * stay where they fell; the pull brings them.
 * PICK (the ruling, "at the raise"): every locked ring alike, a boss's, a giant's, a lord's, and on every
 * tick it stands locked, not on the tick of the lock alone: a thing laid in the band later (a body's drop,
 * a rim that moves) is held to the same law, and the rule keeps no state of its own.
 */
function clearBand(state: State, ctx: Ctx): void {
  const ring = state.boss?.ring;
  if (!ring || !ring.locked) return;
  const f = state.field;
  if (f.props.length === 0 && f.pickups.length === 0 && f.chests.length === 0) return;
  const outer = ring.r + proseNumber('boss_arena_band_L');
  const stand = Math.max(0, ring.r - ctx.data.number('rider_body_radius_L'));
  /** Whether a circle at a place reaches between the band's two reaches. */
  const inBand = (pos: Vec, radius: number): boolean => {
    const d = Math.sqrt(distSq(pos, ring));
    // PICK (BALANCE-feel.md l.132 gives the band a width and not the side its two exact reaches fall on): a
    // circle that only touches the rim from inside, or the outer reach from outside, is not in the band, and a
    // centre exactly on either is not. No ride lands on an exact reach but by a bed built to; the sweep of
    // this builder's record found no test that holds the side. To undo: `>=` and `<=` here.
    return d + radius > ring.r && d - radius < outer;
  };
  /** The nearest free place inside the ring for a thing at a place: on its own line to the middle. */
  const inside = (pos: Vec): Vec => {
    const dx = pos.x - ring.x;
    const dy = pos.y - ring.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    const ux = d > 0 ? dx / d : 0;
    const uy = d > 0 ? dy / d : 0;
    return freePlaceAlong(state, ctx, { x: ring.x + ux * stand, y: ring.y + uy * stand }, 0, -ux, -uy);
  };
  // (a) The breakables, oldest first: the ids of what they hold are taken in the order they were laid.
  for (let i = 0; i < f.props.length;) {
    const p = f.props[i]!;
    if (inBand(p.pos, p.radius)) breakProp(state, ctx, i, inside(p.pos));
    else i++;
  }
  // (b) The pickups, those just laid by a break too (they lie inside already), and the chests not yet opened.
  for (const p of f.pickups) if (inBand(p.pos, 0)) p.pos = inside(p.pos);
  for (const c of f.chests) if (!c.opened && inBand(c.pos, 0)) c.pos = inside(c.pos);
}

// ---------------------------------------------------------------------------------------------------
// The pickups' effects

/**
 * A pickup in his touch does its work. True where it is taken; false where it is left lying, which is the
 * Roast Haunch of a knight who misses no health and nothing else.
 */
function usePickup(state: State, ctx: Ctx, kind: PickupKind, amount: number, at: Vec): boolean {
  if (kind === PICKUP.food) {
    // food_heal of missing health, not a share (BALANCE-build.md l.122).
    // A KNIGHT WHO MISSES NOTHING LEAVES IT LYING (row O1949; the lead's ruling of Dec 11, 2026, 8:00 AM MT, his
    // and no pick: "RULED YES on the plans own line", GAME-PLAN-systems.md l.132, "Pickups stay on the ground
    // until taken; they never time out, so a heal can be saved for later (D12)"). The rider's heal says what
    // it gave back (src/sim/contract/modules.ts, `heal`: "gives what was healed"): where that is nothing the
    // haunch is not taken, not told, and lies as it lay, one of food_field_cap still.
    return ctx.modules.rider.heal(state, ctx, amount, PICKUP.food) > 0;
  }
  if (kind === PICKUP.horn) {
    // Every visible floor XP gem, merged ones too, is pulled to the rider and picked up as ordinary XP on
    // arrival. No gold, chest, food or gem outside the screen (BALANCE-build.md l.123).
    const own = ownOf(state);
    const fly = agesOf(own.flyGems, own.flyGemAge);
    for (const g of state.field.gems) if (inView(state, g.pos) && !fly.has(g.id)) fly.set(g.id, 0);
    own.flyGems = [...fly.keys()].sort((a, b) => a - b);
    own.flyGemAge = own.flyGems.map((id) => fly.get(id)!);
  } else if (kind === PICKUP.keg) {
    // Kills the visible ordinary enemies, helpers too; an elite, a giant, a boss and a lord take one hit of
    // min(max health x share, cap) by the pairs of keg_large_hit_by_class, the share raised by the Rot the
    // body carries and the cap not (BALANCE-build.md l.124).
    const pairs = ctx.data.numbers('keg_large_hit_by_class');
    const largeOrder = ['elite', 'giant', 'boss', 'lord'];
    const { x, y, w, h } = state.view;
    for (const e of [...state.enemies]) {
      if (e.gone || !e.targetable) continue;
      // At a viewport corner the body's bounding box can enter before its circle.
      const dx = Math.max(0, Math.abs(e.pos.x - x) - w / 2);
      const dy = Math.max(0, Math.abs(e.pos.y - y) - h / 2);
      if (dx * dx + dy * dy > e.radius * e.radius) continue;
      // A part is never killed by a keg: it takes one hit, as the body that holds it would. A boss's part (the
      // Warchief's planted standard) is the boss's to a reader that sorts by form: "aimed at and hit like the
      // boss", and "boss.damage ... never removes the body by its health". Contract 3A3 (the Chime Caller's
      // planted Chime-Staff): "an enemies' part is aimed at and hit like the elite that holds it", and "A
      // reader that sorts by form reads `owner` beside it" (src/sim/contract/types.ts, EnemyForm, 'part'). So
      // a part of the enemies' takes the elite's pair (the manager's BUILD-33, point 5: the two files agree).
      // The max health of the hit is the part's own, as it is the standard's.
      // PICK (BALANCE-build.md l.124 names the elite, the giant, the boss and the lord, and no part): a part
      // of the boss's takes the boss's pair of keg_large_hit_by_class, the contract's reading; one whose
      // hpClass is 'Lord' takes the lord's, as a lord does. To undo: the word 'boss' below.
      const part = e.form !== 'part' ? null : e.owner === 'enemies' ? 'elite' : 'boss';
      const form = part ?? (e.form === 'namedElite' ? 'elite' : e.form);
      const large = largeOrder.indexOf(e.hpClass === 'Lord' ? 'lord' : form);
      if (large < 0) ctx.modules.enemies.kill(state, ctx, e.id, null);
      // CONTRACT 2, for a frontal guard: a keg's blast is an area hit and comes from where the keg lay
      // (ENEMIES-behaviours.md l.163, "area hits ... bypass guard"; the manager's ruling of Dec 2, 2026,
      // 10:43 PM MT, Part 1 point 1: "A keg's blast is one too").
      else {
        // ROW O2883 (BALANCE-build.md l.124, "Rot can amplify up to the same listed HP cap"; l.90, "All
        // non-scripted damage gains the strongest unexpired bonus"): the share of a body that carries Rot is
        // raised by its Rot's bonus, and the cap of its class holds the raised hit as it holds the plain one.
        // The bonus is the weapons' to say (contract, WeaponsModule.rot: "the strongest unexpired bonus of
        // Rot on this body now ... The door lays no bonus and no cap: the asker does").
        // PICK (BALANCE-build.md l.90 names the norm, status_rot_damage_taken, and a larger row of the
        // evolved Flail that only the weapons' bag knows; src/sim/contract/modules.ts, WeaponsModule.rot,
        // "Absent = the asker's own stand-in"): with a weapons' module that gives no door, a body that shows
        // Rot (Enemy.shown, E14) takes the norm, which is low under an evolved row and never high. To undo:
        // the words after `??` below, once every weapons' module gives the door.
        const bonus = ctx.modules.weapons.rot?.(state, ctx, e.id) ?? ((e.shown ?? []).includes('rot') ? ctx.data.number('status_rot_damage_taken') : 0);
        ctx.modules.enemies.damage(state, ctx, { enemyId: e.id, amount: Math.min(e.maxHp * pairs[large * 2]! * (1 + bonus), pairs[large * 2 + 1]!), weapon: PICKUP.keg, crit: false, kind: 'area', from: { x: at.x, y: at.y } });
      }
    }
  } else if (kind === PICKUP.phial) {
    // The Stillwater Phial (BALANCE-build.md l.125; GAME-PLAN-systems.md l.127, "Freezes ordinary enemies on
    // screen ...; bosses and lords slow only"). Revision 1 of the contract: the Freeze, its immunity, the
    // elites' share and the hard bodies' slow are the weapons' (weapons.freeze); the field asks it once for
    // each body on screen, in id order, with the Phial's three settings.
    // PICK (l.125 names no body the Phial passes over but the hard ones): every live body whose circle
    // reaches the screen is asked, a helper too; what a warded or untargetable body takes is the weapons'.
    const freezeS = ctx.data.number('phial_freeze_s');
    // Contract 3 (R7; SOUND.md, P011: "The 2.0 s freeze from the Phial ends and the enemies move again"):
    // one event, phial_freeze_s after the touch (collect sends it).
    // PICK (src/sim/contract/events.ts l.196, "one event, sent by the field phial_freeze_s after the touch",
    // does not say what a second Phial touched within the first one's freeze does): the freeze is laid
    // again and ends once, phial_freeze_s after the later touch; one event then, none at the first one's
    // time. To undo: a list of ticks in place of the one.
    ownOf(state).thawAt = state.clock.tick + ctx.ticks(freezeS);
    const freeze = ctx.modules.weapons.freeze;
    if (freeze === undefined) return true;
    const hardSlow = ctx.data.number('phial_hard_body_slow');
    const hardSlowS = ctx.data.number('phial_hard_body_slow_s');
    for (const e of [...state.enemies]) {
      if (e.gone || !inView(state, e.pos, e.radius)) continue;
      freeze(state, ctx, e.id, freezeS, hardSlow, hardSlowS, PICKUP.phial);
    }
  }
  return true;
}

// ---------------------------------------------------------------------------------------------------
// The end of a run

/** LR58: the same level and wave threshold govern the minimum payout and the first-buy hint. */
export function firstDefeatWindow(state: State): boolean {
  const land = levels[0];
  const { level } = state.meta.level;
  if (!land || state.meta.level.land !== land.number || level !== land.levels[0]?.level) return false;
  const at = bossTimesS(level)[0];
  return at !== undefined && state.clock.wave >= ticksOf(at);
}

/**
 * The settlement (exact-rules G3 and its table, l.107 to l.115): the exact adjusted amounts are summed and
 * whole gold is taken once for each line, a part share rounded down, as the model's `settle` does
 * (game-plan/model/balance_model.py l.680 to l.695).
 */
function settleRun(state: State, ctx: Ctx, route: EndRoute, phase: RunPhase): void {
  if (state.run.end !== null) return; // paid once
  const gold = state.gold;
  const factor = landGoldFactor(state, ctx);
  const level = ctx.data.level(state.meta.start.level);
  const lord = level.fights.some((f) => f.row.lord === true);
  const collected = Math.floor(gold.collected);
  let kept = 0;
  let quarterGold = 0;
  let clearBonus = 0;
  let firstClearBonus = 0;
  let defeatFloor = 0;
  if (route === 'clear') {
    // Clear: full collected gold, earned quarters, the clear bonus and the first-clear bonus if owed.
    kept = collected;
    quarterGold = Math.floor(gold.quarters * ctx.data.number('quarter_bonus') * factor);
    clearBonus = Math.floor(ctx.data.number(lord ? 'lord_clear_bonus' : 'clear_bonus') * factor);
    if (!state.meta.start.clearedBefore) firstClearBonus = Math.floor(ctx.data.number(lord ? 'lord_first_clear_bonus' : 'first_clear_bonus') * factor);
  } else {
    // Every other end keeps the death share of collected gold, rounded down.
    kept = Math.floor(gold.collected * ctx.data.number('gold_kept_on_death'));
    if (route === 'death') {
      // Death or Fall: the earned quarters and defeat_floor on top, each apart.
      quarterGold = Math.floor(gold.quarters * ctx.data.number('quarter_bonus') * factor);
      defeatFloor = Math.floor(ctx.data.number('defeat_floor') * factor);
      if (state.meta.start.defeatedBefore === false && firstDefeatWindow(state)) {
        // Only fill the gap in base pay. The kept share and quarter lines stay intact.
        defeatFloor = Math.max(defeatFloor, ctx.data.number('first_defeat_least_gold') - kept - quarterGold);
      }
    }
    // End the run and Restart: the death share only. PICK (exact-rules G6 and the table l.107 to l.115: the
    // route `leave` of the contract is not a row of its own; Save and leave banks nothing and ends nothing,
    // and Phase 1 keeps no saved run): a Leave that ends the run is paid as End the run, the death share only.
  }
  const total = kept + quarterGold + clearBonus + firstClearBonus + defeatFloor;
  const lines: Record<string, number> = { ...gold.lines };
  if (quarterGold > 0) lines[LINE.quarter] = quarterGold;
  if (clearBonus > 0) lines[LINE.clear] = clearBonus;
  if (firstClearBonus > 0) lines[LINE.firstClear] = firstClearBonus;
  if (defeatFloor > 0) lines[LINE.defeatFloor] = defeatFloor;
  gold.lines = lines;
  gold.banked = total;
  // Exact-rules G7: the fight a loss ended in, for Defeat and the terminal receipt.
  let fight: Receipt['fight'] = null;
  const boss = state.boss;
  if (route !== 'clear' && boss !== null && IN_THE_FIGHT.includes(boss.stage) && boss.ring !== null) {
    const body = enemyById(state, boss.enemyId);
    if (body) fight = { fight: boss.fight, card: boss.card, hp: Math.max(0, body.hp), maxHp: body.maxHp };
  }
  const receipt: Receipt = {
    route, tick: state.clock.tick, waveTick: state.clock.wave, runLevel: state.xp.level, kills: state.stats.kills,
    collected, kept, notKept: collected - kept, quarters: gold.quarters, quarterGold, clearBonus, firstClearBonus, defeatFloor,
    chestGoldAtEnd: gold.chestGoldAtEnd, total, lines: { ...lines }, damageByWeapon: { ...state.stats.damageByWeapon }, fight,
  };
  ownOf(state).receipt = receipt;
  delete ownOf(state).thawAt; // the run ended within a Phial's freeze: no freezeEnded (the pick of beginClear)
  state.run.phase = phase;
  state.run.overlay = null;
  state.run.settleUntil = 0;
  state.run.end = { route, tick: state.clock.tick, bankedGold: total, runLevel: state.xp.level, kills: state.stats.kills };
  ctx.emit({ type: 'runEnded', route, bankedGold: total });
  ctx.checkpoint('end');
}

/** The ticks each pulled thing has flown, by its id: the two lists of the field's own part, side by side. */
function agesOf(ids: readonly number[], ages: readonly number[] | undefined): Map<number, number> {
  const out = new Map<number, number>();
  ids.forEach((id, i) => out.set(id, ages?.[i] ?? 0));
  return out;
}

/**
 * The speed of a pulled thing that has flown `age` ticks (BALANCE-feel.md l.194: "pickup_pull_speed_L_s =
 * 10.0 L/s (... accelerating to 16.0 L/s after 0.25 s of flight)"; l.486: "Initial fly-in speed of
 * magnetized pickups (ramps to 16.0 L/s)"). The two numbers of the prose are the data's
 * pickup_pull_ramp_speed_L_s and pickup_pull_ramp_after_s.
 * PICK (BALANCE-feel.md l.194 does not say how the speed rises): an even rise from the first speed on the
 * first tick of the flight to the ramp's speed at pickup_pull_ramp_after_s, held from there on.
 */
export function pullSpeed(ctx: Ctx, age: number): number {
  const first = ctx.data.number('pickup_pull_speed_L_s');
  const top = proseNumber('pickup_pull_ramp_speed_L_s');
  const over = ctx.ticks(proseNumber('pickup_pull_ramp_after_s'));
  const share = over > 0 ? Math.min(1, age / over) : 1;
  return first + (top - first) * share;
}

/** Move a thing toward the rider by a step; true when it arrives inside the touch radius. */
function flyToward(pos: Vec, to: Vec, step: number, touch: number): boolean {
  const dx = to.x - pos.x;
  const dy = to.y - pos.y;
  const d = hypot(dx, dy);
  // PICK (BALANCE-feel.md l.193 gives the touch a length, pickup_collect_radius_L, and not the side the exact
  // length falls on): a thing at exactly the touch and one step from him arrives. The sweep of this builder's
  // record found no test that holds the side. To undo: `<` here.
  if (d <= touch + step) return true;
  pos.x += (dx / d) * step;
  pos.y += (dy / d) * step;
  return false;
}

/** The field as it is built: CONTRACT 2's three calls of the solids and Contract 3's clearSolids (addendum 009) are optional on a field and are here. */
type BuiltField = FieldModule & Required<Pick<FieldModule, 'solidsWindow' | 'solidsNear' | 'freePlace' | 'freePlaceAlong' | 'clearSolids' | 'raise' | 'lower'>> & {
  /**
   * The walls of the run's level by the clear ground inside them, or null on an Open Field (./maps.ts). A
   * stand-in of the field's until the contract carries the bounds (the ask L1 of CONTRACT 3).
   */
  walls(state: State, ctx: Ctx): Walls | null;
  /**
   * What init writes to state.field.bounds, for a reader that runs before it: the rider's init comes before
   * the field's (MODULE_NAMES) and holds the view at the map's edge from tick 0.
   */
  bounds(state: State, ctx: Ctx): Bounds | null;
  /** The escape gates of the run's level whose middle lies within x0 to x1 along x (./maps.ts). A stand-in as walls is. */
  gates(state: State, ctx: Ctx, x0?: number, x1?: number): Gate[];
};

/**
 * The id of the chest on the ground that is not yet touched, on this tick: the chest of the boss that died
 * last, while its death still plays; undefined when none is held.
 *
 * PICK (game-plan/GAME-PLAN-systems.md l.68: "each drops a chest when killed", game-plan/BALANCE-build.md
 * l.118: "Drops stay until taken", and game-plan/BALANCE-feel.md l.193, the touch radius of a chest, name no
 * tick from which a dropped chest is touched; the lead's sc173 of Dec 10, 2026: "a chest that the knight can
 * take must be seen", and the scene shows a boss's chest "from the fade of the last death picture; the rules
 * own moment of the drop unchanged"): the chest of a boss or a war chest is touched from the tick the scene
 * first shows it and not before: the death's tick, and the hitstop, the fall less one key, and the tick
 * after, each in whole ticks (game-plan/ENEMIES-bosses.md l.223: "A boss's death plays 0.12 s of hitstop (a
 * tiny freeze) and a shockwave of dust, then the body falls and fades in 1.0 s"; l.231: "the four keys take
 * 0.25 s each of the 1.0 s fall and fade"). The figure has one place, ./chest-wait.ts, bossChestWaitTicks,
 * which the scene reads too (the lead's word of 9:53 AM MT that day). Before it, a knight on a dying boss's place opened its chest on the tick of the
 * kill, in no picture (MEASURED by the floors' builder, tests/world/floors/giant-chest-after-fall.test.ts).
 * An elite's chest is touched at once, as before. The reading easiest to undo: this one function; with it
 * gone the loop of collect is what it was. The other reading: no rule moves and the scene shows the chest
 * from its drop.
 *
 * Nothing new is kept, so no state moves but where a chest was taken early: the death's tick is the boss's
 * own record (state.stats.bossKillTicks, written by its death on the tick of the drop, before this step 9),
 * and the held chest is the youngest chest of a fight on the ground (chests are never taken off the list;
 * ids rise with the drops). An older chest of a fight does not wait again. A Runner that got away leaves no
 * tick on the record (NO_TICK), and nothing is held after it. The boss that ends a level drops no chest
 * (ENEMIES-bosses.md l.185) and its death clears the clock (Clock.held, `cleared`): nothing is held after it.
 */
function heldChest(state: State, ctx: Ctx): number | undefined {
  const kills = state.stats.bossKillTicks;
  const died = kills.length > 0 ? kills[kills.length - 1]! : NO_TICK;
  if (died <= NO_TICK || state.clock.held === 'cleared') return undefined;
  const shown = died + bossChestWaitTicks((name) => ctx.data.number(name), (seconds) => ctx.ticks(seconds));
  if (state.clock.tick >= shown) return undefined;
  let held: number | undefined;
  for (const c of state.field.chests) if (c.source !== 'elite') held = c.id;
  return held;
}

export const field: BuiltField = {
  /**
   * O158, THE SEVENTH CLAUSE, THE FIELD'S PART: a take-up from the store (the contract's door `resumed`,
   * src/sim/contract/modules.ts, `Resumable`; the lead's ruling ct131 of Dec 12, 2026, 6:28 PM MT, as the
   * contract builder gave it at 6:48 PM MT: "Your doors are `rider.resumed` and `field.resumed`, called
   * first and second"). Called by the loop's `resumeRide` alone, after the rider's door and before every
   * other; by the door's rules it writes the field's own keys alone, draws nothing, sends no event.
   * PICK (work/INTEGRATION.md, "O158, the row for the mapper", clause 2: of every body "a status on it"
   * is "dropped"; the row names no key of the field; game-plan/GAME-PLAN-exact-rules.md l.119, H1: no
   * "tell progress" is saved "for resuming combat"): the field's one key of a status is the time of the
   * Phial's thaw (`thawAt`), and it is dropped with no `freezeEnded`: the bodies are laid anew with no
   * Freeze on them, so nothing is frozen and nothing "move[s] again" (SOUND.md, P011). The same reading
   * as at a level's clearing and at a run's end (beginClear, settleRun). To undo: take the line out, and
   * the cue sounds at its saved time.
   * PICK (exact-rules l.125, H4, restores "XP and gold" and names nothing of the ground): every other
   * word of the field stands as saved: what lies on the ground, the gems and coins that fly to him, the
   * chests, the food's mark, the carriers, the solids, the solids a ring cleared, and the barriers (a
   * barrier is its raiser's, and its raiser lowers it through `lower` at its own door, which runs after
   * this one). To undo: lay the key anew here.
   */
  resumed(state) {
    delete ownOf(state).thawAt;
  },

  init(state, ctx) {
    const own: FieldOwn = {
      flyGems: [], flyCoins: [], foodNext: 1, propNext: 1, foodMarkUntil: -1, foodCarriers: [], propLoot: {},
      propItem: {}, carriers: {}, seenEnemy: state.nextId.enemy, flyGemAge: [], flyCoinAge: [], receipt: null,
    };
    state.field.own = own as unknown as JsonObject;
    // Contract 3 (S3): the legal ground of a walled map; absent on an Open Field.
    const bounds = boundsOf(state, ctx);
    if (bounds !== null) state.field.bounds = bounds;
    solidsWindow(state, ctx);
  },

  /** Step 3: a quarter mark of the wave clock was reached. It is paid at the settlement (exact-rules G3). */
  quarter(state, ctx, quarter) {
    state.gold.quarters += 1;
    ctx.emit({ type: 'quarterReached', quarter });
  },

  /**
   * Step 8: Clear (exact-rules F4, F5). Every already-dropped gem and coin is settled at once, off camera
   * too; the unopened chests pay their base gold (D9); the fly-in then plays for victory_settle_s. The
   * fly-in is presentation, not a second payout: the gems and coins left in the lists are already paid and
   * only fly to the rider.
   */
  beginClear(state, ctx) {
    if (state.run.phase !== 'live') return;
    // The phase is set first, so that cards.gainXp can tell the settlement from live play: thresholds
    // crossed here advance the run level and no hand is queued or opened (F4).
    state.run.phase = 'settling';
    // Contract 3 (C1; exact-rules F4): the cards drop the hands owed, right after the phase is set and
    // before a gem is settled.
    ctx.modules.cards.atClear?.(state, ctx);
    // PICK (src/sim/contract/events.ts l.196 does not say what a freeze does that outlives the level; l.198
    // says of the aura's end "not when the run ended first"): the same here. A level cleared or a run ended
    // within the freeze drops its time and tells nothing (here and in settleRun). To undo: send it from the
    // steps of the settling.
    delete ownOf(state).thawAt;
    state.run.settleUntil = state.clock.tick + ctx.ticks(ctx.data.number('victory_settle_s'));
    const f = state.field;
    for (const g of f.gems) {
      ctx.modules.cards.gainXp(state, ctx, g.xp, 'gem');
      ctx.emit({ type: 'pickupCollected', kind: 'gem', amount: g.xp, pos: { x: g.pos.x, y: g.pos.y }, size: g.tier });
    }
    for (const c of f.coins) {
      const amount = credit(state, ctx, c.gold, c.line);
      ctx.emit({ type: 'pickupCollected', kind: c.line, amount, pos: { x: c.pos.x, y: c.pos.y } });
    }
    // Exact-rules D9: a chest never opened pays its stored base gold, once, recorded apart from the coins.
    // Revision 1 of the contract (16; the lead's ruling, D9 with G3): payUnopened gives the RAW sum and
    // credits nothing; the field credits it here as gold earned at the clear, through the land and Gold gain
    // multipliers once, as an opened chest's gold is. state.gold.chestGoldAtEnd records the gold so paid.
    const raw = ctx.modules.chests.payUnopened(state, ctx);
    if (raw > 0) state.gold.chestGoldAtEnd += credit(state, ctx, raw, LINE.chestAtEnd);
    const own = ownOf(state);
    own.flyGems = [];
    own.flyCoins = [];
  },

  /** While the run is settling: one tick of the fly-in; at its end the bank and Victory. */
  settle(state, ctx) {
    if (state.run.phase !== 'settling') return;
    // The camera's way back from the last ring goes on in the settling (rider.settleCamera): the solids follow.
    solidsWindow(state, ctx);
    const left = state.run.settleUntil - state.clock.tick;
    if (left <= 0) {
      state.field.gems = [];
      state.field.coins = [];
      settleRun(state, ctx, 'clear', 'victory');
      return;
    }
    // Each thing closes an even share of its way, so that all arrive as the fly-in ends.
    const to = state.rider.pos;
    for (const list of [state.field.gems, state.field.coins] as { pos: Vec }[][]) {
      for (const t of list) {
        t.pos.x += (to.x - t.pos.x) / left;
        t.pos.y += (to.y - t.pos.y) / left;
      }
    }
  },

  /**
   * Step 9: what is in reach is collected. Gems and gold start flying at the pickup radius and are credited
   * at the touch radius; every other thing is taken at the touch radius (BALANCE-build.md l.118).
   */
  collect(state, ctx) {
    if (state.run.phase !== 'live') return;
    const own = ownOf(state);
    // Contract 3 (R7): the Phial's freeze is over, on the first tick at or past its time.
    if (own.thawAt !== undefined && state.clock.tick >= own.thawAt) {
      delete own.thawAt;
      ctx.emit({ type: 'freezeEnded' });
    }
    if (state.rider.hp <= 0) return;
    // The band of a locked ring is cleared before anything is taken (clearBand; the lead's ruling).
    clearBand(state, ctx);
    const f = state.field;
    const at = state.rider.pos;
    const reach = state.build.derived.pickupRadius;
    const reachSq = reach * reach;
    const touch = ctx.data.number('pickup_collect_radius_L');
    const step = (age: number): number => pullSpeed(ctx, age) * stepSeconds();

    if (f.gems.length > 0) {
      // A Horn can set the entire field flying together. When the IDs already
      // line up, read ages directly; retain the ID lookup for mixed fields.
      const aligned = own.flyGems.length === f.gems.length && f.gems.every((g, i) => g.id === own.flyGems[i]);
      const flying = aligned ? null : agesOf(own.flyGems, own.flyGemAge);
      // Compact a full Horn pull in place. Both write cursors stay at or
      // behind the current read, preserving field order and unread ages.
      const stay: Gem[] = aligned ? f.gems : [];
      const fly: number[] = aligned ? own.flyGems : [];
      const ages: number[] = aligned ? own.flyGemAge ?? [] : [];
      let kept = 0, pulled = 0;
      let lastAge: number | undefined, distance = 0;
      for (let i = 0; i < f.gems.length; i++) {
        const g = f.gems[i]!;
        const age = flying ? flying.get(g.id) : own.flyGemAge?.[i] ?? 0;
        if (age === undefined && distSq(g.pos, at) > reachSq) {
          stay[kept++] = g;
          continue;
        }
        const flown = age ?? 0;
        // The acceleration curve depends only on age within this tick.
        if (flown !== lastAge) {
          distance = step(flown);
          lastAge = flown;
        }
        if (flyToward(g.pos, at, distance, touch)) {
          // XP is applied when collected; the cards multiply it (BALANCE-build.md l.43; exact-rules B1).
          ctx.modules.cards.gainXp(state, ctx, g.xp, 'gem');
          ctx.emit({ type: 'pickupCollected', kind: 'gem', amount: g.xp, pos: { x: at.x, y: at.y }, size: g.tier });
        } else {
          if (stay !== f.gems || kept !== i) {
            stay[kept] = g;
            fly[pulled] = g.id;
          }
          kept++;
          ages[pulled++] = flown + 1;
        }
      }
      stay.length = kept;
      fly.length = ages.length = pulled;
      f.gems = stay;
      own.flyGems = fly;
      own.flyGemAge = ages;
    }

    if (f.coins.length > 0) {
      // Flying IDs are a subsequence of field order: drops append and capped drops
      // only increase an existing value. Walk both lists together, without a map.
      let fly = own.flyCoins, ages = own.flyCoinAge ?? [];
      const previous = fly.length;
      let read = 0, pulled = 0, kept = 0;
      let lastAge: number | undefined, distance = 0;
      for (let i = 0; i < f.coins.length; i++) {
        const c = f.coins[i]!;
        const moving = read < previous && own.flyCoins[read] === c.id;
        if (moving || distSq(c.pos, at) <= reachSq) {
          const flown = moving ? (own.flyCoinAge?.[read] ?? 0) : 0;
          if (moving) read++;
          if (flown !== lastAge) {
            distance = step(flown);
            lastAge = flown;
          }
          if (flyToward(c.pos, at, distance, touch)) {
            const amount = credit(state, ctx, c.gold, c.line);
            ctx.emit({ type: 'pickupCollected', kind: c.line, amount, pos: { x: at.x, y: at.y } });
            continue;
          }
          // A new pull may precede an unread flight. Split only on that collision.
          if (fly === own.flyCoins && pulled === read && read < previous) {
            fly = fly.slice(0, pulled);
            ages = ages.slice(0, pulled);
          }
          fly[pulled] = c.id;
          ages[pulled++] = flown + 1;
        }
        if (kept !== i) f.coins[kept] = c;
        kept++;
      }
      f.coins.length = kept;
      fly.length = ages.length = pulled;
      own.flyCoins = fly;
      own.flyCoinAge = ages;
    }

    const touchSq = touch * touch;
    if (f.pickups.length > 0) {
      let near: typeof f.pickups | undefined;
      for (const p of f.pickups) {
        if (distSq(p.pos, at) <= touchSq) (near ??= []).push(p);
      }
      if (near) {
        // All in his touch but the Roast Haunch leave the list before any does its work, as ever. A haunch
        // leaves it at its own turn and only if it is taken (usePickup; row O1949): one left lying never left
        // the list, so it keeps its place in it and its place under food_field_cap through the work of a Keg
        // beside it (a carrier of food the Keg fells lays none where the limit is full).
        const haunch = (p: { kind: string }): boolean => pickupKind(p.kind) === PICKUP.food;
        f.pickups = f.pickups.filter((p) => haunch(p) || distSq(p.pos, at) > touchSq);
        for (const p of near) {
          if (!usePickup(state, ctx, pickupKind(p.kind), p.amount, p.pos)) continue;
          if (haunch(p)) f.pickups = f.pickups.filter((x) => x.id !== p.id);
          ctx.emit({ type: 'pickupCollected', kind: p.kind, amount: p.amount, pos: { x: p.pos.x, y: p.pos.y } });
        }
      }
    }

    // A touched chest is noted, oldest first; step 13 opens it (exact-rules F1). A boss's chest waits till
    // it is shown (heldChest).
    const held = heldChest(state, ctx);
    for (const c of f.chests) {
      // PICK (BALANCE-feel.md l.193, the same length, and not the side the exact length falls on): a chest at
      // exactly his touch is touched. The sweep of this builder's record found no test that holds the side. To
      // undo: `>=` here.
      if (c.opened || c.touched || distSq(c.pos, at) > touchSq) continue;
      if (c.id === held) continue;
      c.touched = true;
      f.touchedChests.push(c.id);
    }

    // PICK (the plan does not say what breaks a breakable prop, and the contract gives the weapons no call
    // for it): a prop breaks when the rider's body circle (rider_body_radius_L) touches it.
    if (f.props.length > 0) {
      const body = ctx.data.number('rider_body_radius_L');
      for (let i = f.props.length - 1; i >= 0; i--) {
        const p = f.props[i]!;
        const r = body + p.radius;
        // PICK (the pick above names the two circles and not the side of their exact touch): a prop whose
        // circle meets his at one point breaks. The sweep of this builder's record found no test that holds
        // the side. To undo: `<` here.
        if (distSq(p.pos, at) <= r * r) breakProp(state, ctx, i);
      }
    }
  },

  /** Step 15: the gem merge, and the schedules of the wave clock (the food opportunity, the standard prop). */
  cleanUp(state, ctx) {
    // Contract 3 (S1): a barrier is taken off at its `until`, whatever the run's phase.
    barriersStepTold(state, ctx);
    if (state.run.phase !== 'live') return;
    // A gem is merged where it is placed, so the ground never holds more than gem_merge_over. This pass
    // holds the same for a list another hand has filled: the newest gems join by the same rule.
    // PICK (the contract's `flies` is a word of `place`, src/sim/contract/modules.ts, GroundThing; no line
    // says what this pass does with a gem in flight): the word is read at `place` alone. A flying gem taken
    // off and laid anew here lies, or joins a gem that lies, and is not pulled again. No hand of the game
    // fills the list past the cap (`place` holds the cap itself), so it is no path of play; no test holds
    // it. To undo: pullGem on the id placeGem gives, where the gem taken off stood in flyGems.
    const f = state.field;
    const cap = ctx.data.number('gem_merge_over');
    while (f.gems.length > cap) {
      const last = f.gems.pop()!;
      placeGem(state, ctx, last.pos, last.xp);
    }
    // Row O3546: a food breakable left far behind gives its place back, before the schedule of this step.
    farBarrels(state, ctx);
    schedule(state, ctx);
    // The solids near the view, for the view the camera wrote in step 5 of this tick.
    solidsWindow(state, ctx);
  },

  /**
   * For the enemies and the boss: what a body leaves (BALANCE-build.md l.126 to l.128; exact-rules F2).
   *  - an ordinary body: one gem of xp_<its health class>, and its coin if it carries one;
   *  - a caught Plunderer, beside its gem: its purse (BALANCE.md l.197, l.398; LR45; D8, the row O2465);
   *  - an elite: one gem of xp_elite and its pouch;
   *  - a helper: nothing (F2); a giant or a boss: nothing here. PICK (src/sim/contract/README.md, "who calls
   *    whom": the boss places its pile and pays the fight's reward itself): the field adds none of its own.
   * `credit` false is the field clearing of a warning (ruling O14): the gem and the carried coin are left on
   * the ground where an on-screen body fell, with no pull (a thing is pulled only inside the rider's reach), and
   * an off-screen body leaves nothing; a reserved food is not dropped and its reservation is lifted.
   */
  drop(state, ctx, from: Enemy, credit) {
    const own = ownOf(state);
    const fed = own.foodCarriers.indexOf(from.id);
    if (fed >= 0) {
      own.foodCarriers.splice(fed, 1);
      if (credit) placePickup(state, ctx, from.pos, PICKUP.food, ctx.data.number('food_heal'));
    }
    // A marked carrier's reservation goes to the loose pickup at its death; a body removed by the warning
    // leaves no reserved tactic and its reservation is lifted (BALANCE-build.md l.132).
    const tactic = own.carriers[String(from.id)];
    if (tactic !== undefined) {
      delete own.carriers[String(from.id)];
      if (credit) placePickup(state, ctx, from.pos, pickupKind(tactic), 0, true);
    }
    // A part (EnemyForm 'part': a boss's or an elite's) leaves nothing, whoever hands it and whatever its class
    // word: the lead's word of Dec 4, 2026, 4:38 PM MT, his and not a pick ("a part lays no gem whoever hands
    // it (the rule must not hang on a caller's manners)"; ENEMIES-elites.md l.540, the planted staff: "`Light`
    // health class ... zero XP/gold/chest on break"; types.ts, EnemyForm 'part': "pays no reward").
    if (from.form === 'helper' || from.form === 'giant' || from.form === 'boss' || from.form === 'part') return;
    // Exact-rules F2, ruling O14: at a field clearing only a body on screen leaves its gem and its carried
    // coin; one off screen is removed without loot. A body is on screen when its circle reaches the rectangle.
    if (!credit && !inView(state, from.pos, from.radius)) return;
    const elite = from.form === 'elite' || from.form === 'namedElite';
    const xpName = elite ? 'xp_elite' : `xp_${from.hpClass.toLowerCase()}`;
    if (xpName in ctx.data.tables.settings) placeGem(state, ctx, from.pos, ctx.data.number(xpName as SettingName));
    if (elite) placeCoin(state, ctx, from.pos, ctx.data.number('pouch'), LINE.pouch);
    if (from.carriesGold) placeCoin(state, ctx, from.pos, ctx.data.number('coin'), LINE.coin);
    // The gold runner's purse (BALANCE.md l.197: "its gem plus a purse of 50 gold x the land's gold factor if
    // killed, no chest ...; nothing if it escapes"; l.398: "Gold runner's purse, if caught | 50 | `purse`";
    // BALANCE-build.md l.127: "caught ordinary gold runner purse"; ENEMIES-behaviours.md l.488: "a kill drops
    // its ordinary class experience gem and a gold pile"). Raw land-1 gold, as every coin of the ground: the
    // land's factor and the Gold gain are credited where it is collected (l.127, "Credit land/gold multipliers
    // on earning"). An escape hands no body here (the enemies remove it silently), so it pays nothing.
    // PICK (BALANCE.md l.398, "if caught", names the catch and not a body that goes without one): only with
    // `credit`, the rider's kill; a Plunderer the field clearing takes, or one dead of no hit of the rider's,
    // leaves its gem as every body does (ruling O14) and no purse. To undo: take `credit` out of this line.
    // PICK (BALANCE-build.md l.127, "one elite pouch, caught ordinary gold runner purse", and
    // ENEMIES-behaviours.md l.500, "No scheduled elite or giant", settle no elite of this role): an elite pays
    // its pouch and no purse beside it. To undo: take `!elite` out of this line.
    if (credit && !elite && from.role === PLUNDERER) placeCoin(state, ctx, from.pos, ctx.data.number('purse'), LINE.purse);
  },

  /** For any module: put one thing on the ground. A coin's gold is raw land-1 gold. */
  place(state, ctx, thing: GroundThing) {
    if (thing.kind === 'gem') {
      const id = placeGem(state, ctx, thing.pos, thing.xp);
      if (id !== null && thing.flies === true) pullGem(state, id);
    } else if (thing.kind === 'coin') placeCoin(state, ctx, thing.pos, thing.gold, thing.line);
    else placePickup(state, ctx, thing.pos, pickupKind(thing.pickup), thing.amount);
  },

  /** For any module: credit raw land-1 gold at once to a gold line of the plan. */
  addGold(state, ctx, amount, line) {
    if (!(amount > 0)) return;
    credit(state, ctx, amount, line);
  },

  /** For the rider and the loop: the end by death, End the run, Restart or Leave. Nothing loose is pulled in (G3). */
  endRun(state, ctx, route) {
    settleRun(state, ctx, route, route === 'death' ? 'defeat' : 'ended');
  },

  /**
   * Revision 1 of the contract, for the weapons: a weapon's hit reached a breakable prop. It breaks as at the
   * rider's touch (its stored loot falls where it stood) and true is given; false when no such prop stands.
   * PICK (the plan names no health of a breakable): one hit of any weapon breaks it, whatever its damage.
   */
  hitProp(state, ctx, propId, _by) {
    if (state.run.phase !== 'live') return false;
    const index = state.field.props.findIndex((p) => p.id === propId);
    if (index < 0) return false;
    breakProp(state, ctx, index);
    return true;
  },

  /**
   * The solids of the Open Field (./solids.ts; CONTRACT 2). state.field.solids is made again for the view as
   * it stands: here in init, in step 15 and in the settling; the loop calls it where it takes an input `view`
   * at the gate and no step of the field runs.
   */
  solidsWindow(state, ctx) {
    solidsWindow(state, ctx);
  },

  /** For any module: every solid whose edge is within `reach` of `pos`, in id order. */
  solidsNear(state, ctx, pos, reach) {
    return solidsNear(state, ctx, pos, reach);
  },

  /**
   * For any module that puts a thing the knight must reach (a chest, an event's place): the place nearest to
   * `pos` that is free of every solid by the knight's way. The field's own things go through it already: a
   * gem, a coin, a pickup (place, drop, a broken prop's loot) and a breakable prop.
   */
  freePlace(state, ctx, pos, radius) {
    return freePlace(state, ctx, pos, radius);
  },

  /**
   * Contract 3B, for a thing that must go one way and no other (the boss's gems of a broken ring, moved
   * straight toward the ring's middle: kit/addenda/012-sizes-and-lengths.md, rule 10): the first place from
   * `pos` along the unit way, never back, that is free of every solid by the knight's way. It is the
   * field's own function (./solids.ts), which lays the breakables by it; a way of no length moves nothing.
   */
  freePlaceAlong,

  /**
   * Contract 3 (S1), for the enemies, the boss and the director: lay a solid for a time, which blocks and
   * never hurts, and give its id (./barriers.ts).
   */
  raise(state, ctx, ask) {
    return raiseBarrier(state, ctx, ask);
  },

  /**
   * Contract 3 (S1): take a barrier off before its `until`. True when there was one of that id.
   * T49: the one taken off is told once (barrierEnded) by its owner's word, 'lowered' where it says none.
   */
  lower(state, ctx, id, how) {
    return lowerBarrierTold(state, ctx, id, how);
  },

  /**
   * Addendum 009, rule 2: every solid any part of which lies inside the circle stops blocking for the rest
   * of the level; what this call cleared comes back, in id order. The field's solidsNear and the contract's
   * reader of the list leave a cleared solid out; the list keeps it, with its tick, for its picture.
   */
  clearSolids(state, ctx, x, y, r) {
    return clearSolids(state, ctx, x, y, r);
  },

  /** The walls of the Walled Courtyard and of the Bridge (BALANCE-feel.md l.304, l.306); null on an Open Field. */
  walls(state, ctx) {
    return wallsOf(state, ctx);
  },

  bounds(state, ctx) {
    return boundsOf(state, ctx);
  },

  /** The escape gates on those walls (BALANCE-feel.md l.307). */
  gates(state, ctx, x0, x1) {
    return gatesOf(state, ctx, x0, x1);
  },

  /**
   * The gate's rev (the contract's FieldGate): the escape gates whose middle lies within `reach` L of `pos`,
   * in the authoring order, each with the id of its one solid. Pure. None on an Open Field.
   */
  gatesNear(state, ctx, pos, reach) {
    return gatesNear(state, ctx, pos, reach);
  },
};
