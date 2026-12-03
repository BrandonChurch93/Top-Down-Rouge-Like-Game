// S9 of work/PHASE-1-MAP.md: the field. The things on the ground (gems, coins, the pouch, food, the other
// pickups, breakable props), what a body leaves, collection in reach and the pull, XP through cards.gainXp,
// the gem merge, gold credit by the plan's gold lines, the quarter marks, Clear and its fly-in, the other
// ends of a run, the settlement and the results receipt.
//
// Plain rules: no drawing, no browser call, no clock of the machine. Every number is a setting read from the
// data. Another module is reached only through ctx.modules.
import { enemyById, stepSeconds, takeId } from '../contract/index';
import type { Coin, Ctx, EndRoute, Enemy, FieldModule, Gem, GroundThing, JsonObject, RunPhase, State, Vec } from '../contract/index';
import type { SettingName } from '../../data/index';

// ---------------------------------------------------------------------------------------------------
// Names. Code words and the plan's own gold lines; none is a number of the game.

/** The kind words of the pickups (GAME-PLAN-systems.md l.118 to l.129). The shown names are text keys. */
export const PICKUP = { food: 'food', horn: 'horn', keg: 'keg', phial: 'phial' } as const;
/** The role word of the body that is never a carrier (BALANCE-build.md l.130). */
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
 *  - foodCarrier: the id of the regular marked to carry food; -1 when none.
 *  - propLoot: the gold rolled for a standard prop at its spawn, by the prop's id ('pouch' or 'coin').
 *  - receipt: the results receipt; null until the run ends.
 */
interface FieldOwn {
  flyGems: number[];
  flyCoins: number[];
  foodNext: number;
  propNext: number;
  foodMarkUntil: number;
  foodCarrier: number;
  propLoot: Record<string, string>;
  receipt: Receipt | null;
}

function ownOf(state: State): FieldOwn {
  return state.field.own as unknown as FieldOwn;
}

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
 */
function placeGem(state: State, ctx: Ctx, pos: Vec, xp: number): void {
  if (!(xp > 0)) return;
  const gems = state.field.gems;
  if (gems.length >= ctx.data.number('gem_merge_over')) {
    const large = ctx.data.numbers('gem_tier_breaks').length;
    const into = nearest(gems, pos, (g) => g.tier === large) ?? nearest(gems, pos);
    if (into) {
      into.xp += xp;
      into.tier = large;
      return;
    }
  }
  gems.push({ id: takeId(state, 'gem'), pos: { x: pos.x, y: pos.y }, xp, tier: gemTier(ctx, xp) });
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
  coins.push({ id: takeId(state, 'coin'), pos: { x: pos.x, y: pos.y }, gold, line });
}

/** The cap of a pickup kind on the field, if the data holds one (food_field_cap, horn_field_cap ...). */
function pickupCap(ctx: Ctx, kind: string): number | null {
  const name = `${kind}_field_cap`;
  return name in ctx.data.tables.settings ? ctx.data.number(name as SettingName) : null;
}

/** Food on the field, reserved and loose: the pickups, the food props, a marked carrier, a mark that waits. */
function foodCount(state: State): number {
  const own = ownOf(state);
  let n = 0;
  for (const p of state.field.pickups) if (p.kind === PICKUP.food) n++;
  for (const p of state.field.props) if (p.kind === PROP.food) n++;
  if (own.foodCarrier >= 0) n++;
  if (own.foodMarkUntil >= 0) n++;
  return n;
}

/** Put a pickup on the ground. A drop at its kind's cap is not made (BALANCE-build.md l.132). */
function placePickup(state: State, ctx: Ctx, pos: Vec, kind: string, amount: number): boolean {
  const cap = pickupCap(ctx, kind);
  if (cap !== null) {
    let n = 0;
    for (const p of state.field.pickups) if (p.kind === kind) n++;
    if (n >= cap) return false;
  }
  state.field.pickups.push({ id: takeId(state, 'pickup'), pos: { x: pos.x, y: pos.y }, kind, amount });
  return true;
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
 * PICK (BALANCE-build.md l.132: "placements and fallback use the feel sheet"; BALANCE-feel.md names no place
 * for a breakable): prop_start_clear_L from the rider, in a direction drawn on the stream prop.drop, with
 * the radius of the small class (prop_small_radius_L). A standard prop's gold is rolled at its spawn
 * (BALANCE-build.md l.130: a pouch by breakable_gold_pouch_chance, else a single coin).
 * NOT BUILT: the tactical roll of a standard prop (Horn, Keg, Phial). Its shares stand only in prose
 * (BALANCE-build.md l.123 to l.125, l.130); the data holds no setting `drop_chances`.
 */
function placeProp(state: State, ctx: Ctx, kind: string): void {
  const stream = ctx.stream('prop.drop');
  const angle = stream.next() * 2 * Math.PI;
  const far = ctx.data.number('prop_start_clear_L');
  const r = state.rider.pos;
  const id = takeId(state, 'prop');
  // PICK (the plan names no health of a breakable): hp is not used; a prop breaks at the rider's touch.
  state.field.props.push({ id, pos: { x: r.x + Math.cos(angle) * far, y: r.y + Math.sin(angle) * far }, kind, hp: 0, radius: ctx.data.number('prop_small_radius_L') });
  if (kind === PROP.standard) ownOf(state).propLoot[String(id)] = stream.next() < ctx.data.number('breakable_gold_pouch_chance') ? LINE.pouch : LINE.coin;
}

/** The schedules of the wave clock: one food opportunity every food_every_s, one standard prop every breakable_every_s. */
function schedule(state: State, ctx: Ctx): void {
  const own = ownOf(state);
  const wave = state.clock.wave;
  // No food or prop source is made by time spent in a fight with the wave clock stopped (BALANCE-build.md l.132).
  if (state.clock.held !== 'none') return;
  while (wave >= own.propNext * ctx.ticks(ctx.data.number('breakable_every_s'))) {
    own.propNext += 1;
    placeProp(state, ctx, PROP.standard);
  }
  while (wave >= own.foodNext * ctx.ticks(ctx.data.number('food_every_s'))) {
    const n = own.foodNext;
    own.foodNext += 1;
    // Food due while its limit is full skips that opportunity (BALANCE-build.md l.132).
    if (foodCount(state) >= ctx.data.number('food_field_cap')) continue;
    // Odd opportunities place a food breakable; even ones mark the next eligible regular (BALANCE-build.md l.122).
    if (n % 2 === 1) placeProp(state, ctx, PROP.food);
    else own.foodMarkUntil = wave + ctx.ticks(ctx.data.number('food_carrier_fallback_s'));
  }
  if (own.foodMarkUntil >= 0) {
    // Eligible: a natural, payout-eligible ordinary regular, no helper, elite, boss or Plunderer
    // (BALANCE-build.md l.130). PICK (l.122, "mark the next eligible regular in stable order"): the first
    // live one in id order, at once if one is on the field, else the first that comes inside the fallback.
    const mark = state.enemies.find((e) => !e.gone && e.owner === 'enemies' && e.form === 'regular' && e.role !== PLUNDERER);
    if (mark) {
      own.foodCarrier = mark.id;
      own.foodMarkUntil = -1;
    } else if (wave >= own.foodMarkUntil) {
      own.foodMarkUntil = -1;
      placeProp(state, ctx, PROP.food);
    }
  }
  // A carrier that left without a kill lifts its reservation.
  if (own.foodCarrier >= 0) {
    const e = enemyById(state, own.foodCarrier);
    if (!e || e.gone) own.foodCarrier = -1;
  }
}

/** A prop breaks: its stored loot falls where it stood. */
function breakProp(state: State, ctx: Ctx, index: number): void {
  const prop = state.field.props[index]!;
  const own = ownOf(state);
  state.field.props.splice(index, 1);
  if (prop.kind === PROP.food) {
    placePickup(state, ctx, prop.pos, PICKUP.food, ctx.data.number('food_heal'));
  } else {
    const loot = own.propLoot[String(prop.id)];
    delete own.propLoot[String(prop.id)];
    placeCoin(state, ctx, prop.pos, ctx.data.number(loot === LINE.pouch ? 'pouch' : 'coin'), LINE.breakable);
  }
}

// ---------------------------------------------------------------------------------------------------
// The pickups' effects

function usePickup(state: State, ctx: Ctx, kind: string, amount: number): void {
  if (kind === PICKUP.food) {
    // food_heal of missing health, not a share (BALANCE-build.md l.122).
    ctx.modules.rider.heal(state, ctx, amount, PICKUP.food);
  } else if (kind === PICKUP.horn) {
    // Every visible floor XP gem, merged ones too, is pulled to the rider and picked up as ordinary XP on
    // arrival. No gold, chest, food or gem outside the screen (BALANCE-build.md l.123).
    const own = ownOf(state);
    const fly = new Set(own.flyGems);
    for (const g of state.field.gems) if (inView(state, g.pos)) fly.add(g.id);
    own.flyGems = [...fly].sort((a, b) => a - b);
  } else if (kind === PICKUP.keg) {
    // Kills the visible ordinary enemies, helpers too; an elite, a giant, a boss and a lord take one hit of
    // min(max health x share, cap) by the pairs of keg_large_hit_by_class (BALANCE-build.md l.124).
    const pairs = ctx.data.numbers('keg_large_hit_by_class');
    const largeOrder = ['elite', 'giant', 'boss', 'lord'];
    for (const e of [...state.enemies]) {
      if (e.gone || !e.targetable || !inView(state, e.pos, e.radius)) continue;
      const form = e.form === 'namedElite' ? 'elite' : e.form;
      const large = largeOrder.indexOf(e.hpClass === 'Lord' ? 'lord' : form);
      if (large < 0) ctx.modules.enemies.kill(state, ctx, e.id, null);
      else ctx.modules.enemies.damage(state, ctx, { enemyId: e.id, amount: Math.min(e.maxHp * pairs[large * 2]!, pairs[large * 2 + 1]!), weapon: PICKUP.keg, crit: false });
    }
  } else if (kind === PICKUP.phial) {
    // The Stillwater Phial (BALANCE-build.md l.125; GAME-PLAN-systems.md l.127, "Freezes ordinary enemies on
    // screen ...; bosses and lords slow only"). Revision 1 of the contract: the Freeze, its immunity, the
    // elites' share and the hard bodies' slow are the weapons' (weapons.freeze); the field asks it once for
    // each body on screen, in id order, with the Phial's three settings.
    // PICK (l.125 names no body the Phial passes over but the hard ones): every live body whose circle
    // reaches the screen is asked, a helper too; what a warded or untargetable body takes is the weapons'.
    const freeze = ctx.modules.weapons.freeze;
    if (freeze === undefined) return;
    const freezeS = ctx.data.number('phial_freeze_s');
    const hardSlow = ctx.data.number('phial_hard_body_slow');
    const hardSlowS = ctx.data.number('phial_hard_body_slow_s');
    for (const e of [...state.enemies]) {
      if (e.gone || !inView(state, e.pos, e.radius)) continue;
      freeze(state, ctx, e.id, freezeS, hardSlow, hardSlowS, PICKUP.phial);
    }
  }
}

// ---------------------------------------------------------------------------------------------------
// The end of a run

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
  if (route !== 'clear' && boss !== null && boss.stage === 'fight' && boss.ring !== null) {
    const body = enemyById(state, boss.enemyId);
    if (body) fight = { fight: boss.fight, card: boss.card, hp: Math.max(0, body.hp), maxHp: body.maxHp };
  }
  const receipt: Receipt = {
    route, tick: state.clock.tick, waveTick: state.clock.wave, runLevel: state.xp.level, kills: state.stats.kills,
    collected, kept, notKept: collected - kept, quarters: gold.quarters, quarterGold, clearBonus, firstClearBonus, defeatFloor,
    chestGoldAtEnd: gold.chestGoldAtEnd, total, lines: { ...lines }, damageByWeapon: { ...state.stats.damageByWeapon }, fight,
  };
  ownOf(state).receipt = receipt;
  state.run.phase = phase;
  state.run.overlay = null;
  state.run.settleUntil = 0;
  state.run.end = { route, tick: state.clock.tick, bankedGold: total, runLevel: state.xp.level, kills: state.stats.kills };
  ctx.emit({ type: 'runEnded', route, bankedGold: total });
  ctx.checkpoint('end');
}

/** Move a thing toward the rider by a step; true when it arrives inside the touch radius. */
function flyToward(pos: Vec, to: Vec, step: number, touch: number): boolean {
  const dx = to.x - pos.x;
  const dy = to.y - pos.y;
  const d = Math.hypot(dx, dy);
  if (d <= touch + step) return true;
  pos.x += (dx / d) * step;
  pos.y += (dy / d) * step;
  return false;
}

export const field: FieldModule = {
  init(state, _ctx) {
    const own: FieldOwn = { flyGems: [], flyCoins: [], foodNext: 1, propNext: 1, foodMarkUntil: -1, foodCarrier: -1, propLoot: {}, receipt: null };
    state.field.own = own as unknown as JsonObject;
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
    state.run.settleUntil = state.clock.tick + ctx.ticks(ctx.data.number('victory_settle_s'));
    const f = state.field;
    for (const g of f.gems) {
      ctx.modules.cards.gainXp(state, ctx, g.xp, 'gem');
      ctx.emit({ type: 'pickupCollected', kind: 'gem', amount: g.xp, pos: { x: g.pos.x, y: g.pos.y } });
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
    if (state.run.phase !== 'live' || state.rider.hp <= 0) return;
    const f = state.field;
    const own = ownOf(state);
    const at = state.rider.pos;
    const reach = state.build.derived.pickupRadius;
    const reachSq = reach * reach;
    const touch = ctx.data.number('pickup_collect_radius_L');
    // NOT BUILT: the pull's rise to a faster speed after a part of its flight stands only in prose
    // (BALANCE-feel.md l.194, l.486) and is no setting; the pull keeps pickup_pull_speed_L_s.
    const step = ctx.data.number('pickup_pull_speed_L_s') * stepSeconds();

    if (f.gems.length > 0) {
      const flying = new Set(own.flyGems);
      const stay: Gem[] = [];
      const fly: number[] = [];
      for (const g of f.gems) {
        if (!flying.has(g.id) && distSq(g.pos, at) > reachSq) {
          stay.push(g);
          continue;
        }
        if (flyToward(g.pos, at, step, touch)) {
          // XP is applied when collected; the cards multiply it (BALANCE-build.md l.43; exact-rules B1).
          ctx.modules.cards.gainXp(state, ctx, g.xp, 'gem');
          ctx.emit({ type: 'pickupCollected', kind: 'gem', amount: g.xp, pos: { x: at.x, y: at.y } });
        } else {
          stay.push(g);
          fly.push(g.id);
        }
      }
      f.gems = stay;
      own.flyGems = fly;
    }

    if (f.coins.length > 0) {
      const flying = new Set(own.flyCoins);
      const stay: Coin[] = [];
      const fly: number[] = [];
      for (const c of f.coins) {
        if (!flying.has(c.id) && distSq(c.pos, at) > reachSq) {
          stay.push(c);
          continue;
        }
        if (flyToward(c.pos, at, step, touch)) {
          const amount = credit(state, ctx, c.gold, c.line);
          ctx.emit({ type: 'pickupCollected', kind: c.line, amount, pos: { x: at.x, y: at.y } });
        } else {
          stay.push(c);
          fly.push(c.id);
        }
      }
      f.coins = stay;
      own.flyCoins = fly;
    }

    const touchSq = touch * touch;
    if (f.pickups.length > 0) {
      const taken = f.pickups.filter((p) => distSq(p.pos, at) <= touchSq);
      if (taken.length > 0) {
        f.pickups = f.pickups.filter((p) => distSq(p.pos, at) > touchSq);
        for (const p of taken) {
          usePickup(state, ctx, p.kind, p.amount);
          ctx.emit({ type: 'pickupCollected', kind: p.kind, amount: p.amount, pos: { x: p.pos.x, y: p.pos.y } });
        }
      }
    }

    // A touched chest is noted, oldest first; step 13 opens it (exact-rules F1).
    for (const c of f.chests) {
      if (c.opened || c.touched || distSq(c.pos, at) > touchSq) continue;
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
        if (distSq(p.pos, at) <= r * r) breakProp(state, ctx, i);
      }
    }
  },

  /** Step 15: the gem merge, and the schedules of the wave clock (the food opportunity, the standard prop). */
  cleanUp(state, ctx) {
    if (state.run.phase !== 'live') return;
    // A gem is merged where it is placed, so the ground never holds more than gem_merge_over. This pass
    // holds the same for a list another hand has filled: the newest gems join by the same rule.
    const f = state.field;
    const cap = ctx.data.number('gem_merge_over');
    while (f.gems.length > cap) {
      const last = f.gems.pop()!;
      placeGem(state, ctx, last.pos, last.xp);
    }
    schedule(state, ctx);
  },

  /**
   * For the enemies and the boss: what a body leaves (BALANCE-build.md l.126 to l.128; exact-rules F2).
   *  - an ordinary body: one gem of xp_<its health class>, and its coin if it carries one;
   *  - an elite: one gem of xp_elite and its pouch;
   *  - a helper: nothing (F2); a giant or a boss: nothing here. PICK (src/sim/contract/README.md, "who calls
   *    whom": the boss places its pile and pays the fight's reward itself): the field adds none of its own.
   * `credit` false is the field clearing of a warning (ruling O14): the gem and the carried coin are left on
   * the ground where an on-screen body fell, with no pull (a thing is pulled only inside the rider's reach), and
   * an off-screen body leaves nothing; a reserved food is not dropped and its reservation is lifted.
   */
  drop(state, ctx, from: Enemy, credit) {
    const own = ownOf(state);
    if (own.foodCarrier === from.id) {
      own.foodCarrier = -1;
      if (credit) placePickup(state, ctx, from.pos, PICKUP.food, ctx.data.number('food_heal'));
    }
    if (from.form === 'helper' || from.form === 'giant' || from.form === 'boss') return;
    // Exact-rules F2, ruling O14: at a field clearing only a body on screen leaves its gem and its carried
    // coin; one off screen is removed without loot. A body is on screen when its circle reaches the rectangle.
    if (!credit && !inView(state, from.pos, from.radius)) return;
    const elite = from.form === 'elite' || from.form === 'namedElite';
    const xpName = elite ? 'xp_elite' : `xp_${from.hpClass.toLowerCase()}`;
    if (xpName in ctx.data.tables.settings) placeGem(state, ctx, from.pos, ctx.data.number(xpName as SettingName));
    if (elite) placeCoin(state, ctx, from.pos, ctx.data.number('pouch'), LINE.pouch);
    if (from.carriesGold) placeCoin(state, ctx, from.pos, ctx.data.number('coin'), LINE.coin);
  },

  /** For any module: put one thing on the ground. A coin's gold is raw land-1 gold. */
  place(state, ctx, thing: GroundThing) {
    if (thing.kind === 'gem') placeGem(state, ctx, thing.pos, thing.xp);
    else if (thing.kind === 'coin') placeCoin(state, ctx, thing.pos, thing.gold, thing.line);
    else placePickup(state, ctx, thing.pos, thing.pickup, thing.amount);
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
};
