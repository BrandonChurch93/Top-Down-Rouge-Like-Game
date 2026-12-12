// THE GROUND'S LEDGER, ON THE REAL LOOP (rule 24 (6), the rider and field's builder's own piece; tests alone).
//
// Why: what a body leaves, the merge at the cap, the flight to him, the credit and the settlement are each
// held on a stage of stubs (./ground.test.ts, ./first-ten.test.ts, ./purse.test.ts, ./settle-held.test.ts),
// and the end's sums are held in play against the settings (tests/data/first-level-end-in-play.test.ts,
// tests/data/first-level-defeat-in-play.test.ts). No test followed one gem or one coin through a whole ride:
// from the body that fell, over the ground, to his experience and his purse. This file rides the first level
// on the real modules and keeps the books of the ground on every tick: nothing that fell is lost, nothing is
// his that did not fall, and what the ride tells (the events a screen and a sound hear) is what he holds.
//
// The plan:
//  - game-plan/BALANCE-build.md l.126: an experience gem, "One per eligible ordinary, Plunderer or elite
//    death; ... no helper or no-loot child drops", "`gem_merge_over` ... XP floor objects total, no separate
//    per-colour reservation or disappearing XP";
//  - game-plan/BALANCE-build.md l.127: "`coin` ..., `pouch` ..., `purse` ... land-1 raw gold; boss pile uses
//    `boss_gold_pile`. Credit land/gold multipliers on earning", "one elite pouch, caught ordinary gold runner
//    purse, named boss pile", "`gold_pickup_field_cap` ... loose gold objects of all sizes combined. Exact
//    raw-value merge at cap; no reward deleted";
//  - game-plan/BALANCE-build.md l.134: "At the XP cap, merge new raw XP into the nearest large gem ... The
//    ring break and clear magnet visuals do not create duplicate payable objects";
//  - game-plan/BALANCE-build.md l.118: a thing is his at his touch, and stays until taken;
//  - game-plan/BALANCE.md l.365 to l.373: "the fight pays once, when the ring breaks into gems": a middle
//    boss "1.5 of the rider's current level-ups: 1.5 x the experience the rider needs for his next level,
//    paid as one shower of gems that all fly to him"; "the payment is fixed when the boss dies"; "The
//    Experience gain upgrade and the Scholar's Crown relic apply to it"; game-plan/GAME-PLAN-exact-rules.md
//    B1: "Apply XP when collected";
//  - game-plan/GAME-PLAN-exact-rules.md l.97 (G3): "Collected gold means credited in-run gold ... Apply the
//    land and Gold gain multipliers at earning, not again at settlement. Sum exact adjusted amounts and take
//    whole gold only once per settlement line ... A non-Victory exit does not pull in loose gold or unopened
//    chests";
//  - game-plan/GAME-PLAN-exact-rules.md l.85, l.87 (F4, F5): at the Clear every dropped gem and coin is
//    settled at once, and the fly-in pays nothing again.
//
// THE RIDES, each on both seeds of the bed, on the first level, till the run ends:
//  - `at`: the rider of tests/sound/arms.ts who rides at the nearest body, and falls by it;
//  - `kept`: the same rider under the contract's switch `keptAlive` (Contract 3, R11), who rides the whole
//    level to its Clear, through its elites, its props, its chests and its two fights;
//  - `kiter`: the bed's rider, who turns from every body and falls in a fight.
// The watch reads the state before and after each step and the events of the step, and writes nothing.
//
// THE MIDDLE BOSS'S PAYMENT (Dec 12, 2026; the row O2979 of the keeper's list, the lead's ruling of Dec 10,
// 11:56 PM MT, built by the boss's builder: src/sim/boss/index.ts, SHOWER_FLIES). Till that row the fight
// credited its payment at once and laid nothing, and clause (2) priced the gems of a tick from the bodies
// alone: a boss leaves no gem of the field's. With the row a middle boss's payment lies on the ground as gems
// that fly to him, so on the tick of its death more comes to the ground than the bodies left, and (2) was red
// on the kept rides ("573 came to the ground and 0 fell"), with nothing wrong on the ground. The books take
// the payment in by what the tick TELLS, and lean on no switch of the boss's: a payment credited at once is
// told as experience gained from the boss, and is not on the ground; one that is not told so lies there, the
// whole of it. Clause (13) holds that the fight pays once, by the one road or the other, and its sum.
//
// No number of the game is typed here: what a body leaves is priced from the data by its form, its class and
// what it carries, the caps and the gold of a prop and of a pile are the data's, and every sum is the ride's.
import { describe, expect, it, vi } from 'vitest';
import { buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { Enemy, RunStart, SimEvent, State } from '../../../src/sim/index';
import { LINE, receiptOf } from '../../../src/sim/field/index';
import type { Receipt } from '../../../src/sim/field/index';
import { AtRider } from '../../sound/arms';
import { BED_SEEDS, EveryTickRider, data, level, realModules, start } from '../integration/bed';
import { LEVEL_LIMIT_MS } from '../rider/ride-limit';

vi.setConfig({ testTimeout: LEVEL_LIMIT_MS });

const NONE = 0;
/** The most faults one clause prints. */
const SHOWN = 5;
/** The kind word of a gem in `pickupCollected`, and the source word of its experience (src/sim/field/index.ts). */
const GEM = 'gem';
/** The source word of a fight's payment credited at once (src/sim/boss/index.ts: gainXp, 'boss'). */
const BOSS = 'boss';
/** The kind word of food in `itemDropped` (the contract's PICKUP_KINDS). */
const FOOD = 'food';
/** The role word of the gold runner (BALANCE.md l.197; src/sim/field/index.ts, PLUNDERER). */
const PLUNDERER = 'Plunderer';
/** The gold lines of the plan: a `pickupCollected` of one of these kinds is gold, credited. */
const GOLD_LINES: readonly string[] = Object.values(LINE);
/** The forms that leave nothing of the field's (exact-rules F2; src/sim/field/index.ts, drop). */
const NO_LOOT: readonly string[] = ['helper', 'giant', 'boss', 'part'];
const ELITES: readonly string[] = ['elite', 'namedElite'];

type Who = 'at' | 'kept' | 'kiter';
const WHO: readonly Who[] = ['at', 'kept', 'kiter'];
const RIDES = WHO.flatMap((who) => BED_SEEDS.map((seed) => ({ who, seed })));

/** What the field lays for a body, raw, by the plan (BALANCE-build.md l.126, l.127). */
interface Left { xp: number; gold: number }
type Body = Pick<Enemy, 'form' | 'hpClass' | 'role' | 'carriesGold'>;

function setting(name: string): number | null {
  return name in data.tables.settings ? data.number(name as Parameters<typeof data.number>[0]) : null;
}

/**
 * The gem of a body, whoever fells it: none of a helper, a giant, a boss or a part; an elite's; else its class's.
 * A no-drop child and a summon leave nothing either (ENEMIES-behaviours.md l.59: "specifically no-drop
 * children, summons and fight helpers are not ordinary wave bodies"; the enemies hand neither to the field)
 * and are not told apart here: the first level's rides meet none, and a ride that met one would show it in
 * clause (2) as a gem that did not come.
 */
function gemOf(body: Body): number {
  if (NO_LOOT.includes(body.form)) return NONE;
  if (ELITES.includes(body.form)) return data.number('xp_elite');
  return setting(`xp_${body.hpClass.toLowerCase()}`) ?? NONE;
}

/** The loose gold of a body he felled: an elite's pouch, a carried coin, a caught runner's purse. */
function goldOf(body: Body): number {
  if (NO_LOOT.includes(body.form)) return NONE;
  const elite = ELITES.includes(body.form);
  let gold = elite ? data.number('pouch') : NONE;
  if (body.carriesGold) gold += data.number('coin');
  if (!elite && body.role === PLUNDERER) gold += data.number('purse');
  return gold;
}

/** The factor of a credit: the land's and his Gold gain (BALANCE-build.md l.43; BALANCE.md l.412). */
function creditOf(state: State): number {
  return (1 + data.number('land_gold_step') * (state.meta.level.land - 1)) * state.build.derived.goldMult;
}

/**
 * The phases of a Clear: its settling and Victory. At the Clear every gem and coin that lies is settled at once
 * and "the fly-in is presentation, not a second payout" (exact-rules F4, F5; src/sim/field/index.ts,
 * beginClear): what the lists hold from then on is paid and only flies to him, so it is no thing of the
 * ground's books. A fall and every other end leave the lists as they lay, unpaid (G3).
 */
const PAID: readonly string[] = ['settling', 'victory'];
const xpOn = (state: State): number => (PAID.includes(state.run.phase) ? NONE : state.field.gems.reduce((sum, g) => sum + g.xp, NONE));
const goldOn = (state: State): number => (PAID.includes(state.run.phase) ? NONE : state.field.coins.reduce((sum, c) => sum + c.gold, NONE));

/**
 * Whether a sum of raw gold is that of the broken props of a tick: each standard one a coin's or a pouch's
 * (BALANCE-build.md l.130), each food one no gold (l.122: it leaves its food, told as an item dropped).
 */
function propsGold(sum: number, props: number, food: number): boolean {
  for (let standard = Math.max(NONE, props - food); standard <= props; standard++) {
    for (let pouches = NONE; pouches <= standard; pouches++) {
      if (sum === pouches * data.number('pouch') + (standard - pouches) * data.number('coin')) return true;
    }
  }
  return false;
}

interface Ledger {
  ticks: number;
  route: string | null;
  /** The faults of each clause, a line a tick. */
  xpLost: string[];
  xpMade: string[];
  xpCleared: string[];
  unpaired: string[];
  purse: string[];
  goldLost: string[];
  goldMade: string[];
  goldElse: string[];
  over: string[];
  fightPay: string[];
  /** The sums of the ride. */
  laidXp: number;
  toldXp: number;
  laidGold: number;
  toldGold: Record<string, number>;
  toldChests: number;
  killsTold: number;
  ended: { tick: number; bankedGold: number; route: string }[];
  /** The end. */
  xpOnGround: number;
  goldOnGround: number;
  gems: number;
  coins: number;
  collected: number;
  chestGoldAtEnd: number;
  kills: number;
  end: State['run']['end'];
  receipt: Receipt | null;
  /** What the ride met, for the record: the clauses are not idle on it. */
  gains: number[];
  met: { most: { gems: number; coins: number }; joined: number; clearings: number; props: number; piles: number; unseen: number; kinds: string[]; middles: number; showers: number; atOnce: number };
}

function ride(who: Who, seed: number): Ledger {
  const begun: RunStart = who === 'kept' ? { ...start, keptAlive: true } : start;
  const sim = createSim(begun, seed, 'computer', buildModules());
  const rider = who === 'kiter' ? new EveryTickRider(seed) : new AtRider(seed);
  const out: Ledger = {
    ticks: NONE, route: null, xpLost: [], xpMade: [], xpCleared: [], unpaired: [], purse: [], goldLost: [], goldMade: [], goldElse: [], over: [], fightPay: [],
    laidXp: NONE, toldXp: NONE, laidGold: NONE, toldGold: {}, toldChests: NONE, killsTold: NONE, ended: [],
    xpOnGround: NONE, goldOnGround: NONE, gems: NONE, coins: NONE, collected: NONE, chestGoldAtEnd: NONE, kills: NONE, end: null, receipt: null, gains: [],
    met: { most: { gems: NONE, coins: NONE }, joined: NONE, clearings: NONE, props: NONE, piles: NONE, unseen: NONE, kinds: [], middles: NONE, showers: NONE, atOnce: NONE },
  };
  const gemCap = data.number('gem_merge_over');
  const coinCap = data.number('gold_pickup_field_cap');
  // A ride ends with its run; the cap is the bed's own, twice the level's length, and is never met by a run that ends.
  const cap = ticksOf(level.lengthS) + ticksOf(level.lengthS);
  /** The largest gem a body of the ride has stood for, so far. */
  let top = NONE;
  for (; out.ticks < cap && sim.state.run.end === null; out.ticks++) {
    const before = sim.state;
    const bodies = new Map<number, Body>();
    let standing: Left = { xp: NONE, gold: NONE };
    for (const e of before.enemies) {
      const body: Body = { form: e.form, hpClass: e.hpClass, role: e.role, carriesGold: e.carriesGold };
      bodies.set(e.id, body);
      top = Math.max(top, gemOf(body));
      standing = { xp: standing.xp + gemOf(body), gold: standing.gold + (body.carriesGold ? data.number('coin') : NONE) };
    }
    const xp0 = xpOn(before);
    const gold0 = goldOn(before);
    const gems0 = before.field.gems.length;
    const purse0 = before.gold.collected;
    const chestEnd0 = before.gold.chestGoldAtEnd;
    // What he needs for his next level as the step finds him: a middle boss's payment is so many of these,
    // "fixed when the boss dies" (BALANCE.md l.369, l.373).
    const need0 = sim.ctx.modules.cards.xpForNextLevel(before, sim.ctx);

    const events: SimEvent[] = sim.step(rider.inputs(sim.state)).events;
    const state = sim.state;
    const tick = state.clock.tick;
    const factor = creditOf(state);

    const gemsTold: number[] = [];
    const xpGained: number[] = [];
    let goldTold = NONE;
    let chests = NONE;
    let fell: Left = { xp: NONE, gold: NONE };
    // What a body may have left that came and fell within the one step, and so stood in no list to be priced.
    let unseen: Left = { xp: NONE, gold: NONE };
    let fallen = NONE;
    let clearings = NONE;
    let props = NONE;
    let piles = NONE;
    let food = NONE;
    // The middle bosses that died on the tick, and the experience the tick told as gained from a fight.
    let middles = NONE;
    let atOnce = NONE;
    let lasts = NONE;
    for (const event of events) {
      if (event.type === 'pickupCollected') {
        if (!out.met.kinds.includes(event.kind)) out.met.kinds.push(event.kind);
        if (event.kind === GEM) gemsTold.push(event.amount);
        else if (GOLD_LINES.includes(event.kind)) {
          goldTold += event.amount;
          out.toldGold[event.kind] = (out.toldGold[event.kind] ?? NONE) + event.amount;
        }
      } else if (event.type === 'xpGained' && event.source === GEM) xpGained.push(event.amount);
      else if (event.type === 'xpGained' && event.source === BOSS) atOnce += event.amount;
      else if (event.type === 'chestCollected') chests += event.gold;
      else if (event.type === 'enemyKilled') {
        out.killsTold += event.credit ? 1 : NONE;
        const body = bodies.get(event.id);
        if (body === undefined) {
          // A body that came and fell within the step. A form that leaves nothing needs no price and an
          // elite's is its form's; of any other the class and the coin were not seen: it left no more than
          // the largest gem a body of this ride has left, a coin and a purse, and the tick is held to that.
          if (!event.credit || NO_LOOT.includes(event.form)) continue;
          out.met.unseen += 1;
          if (ELITES.includes(event.form)) fell = { xp: fell.xp + data.number('xp_elite'), gold: fell.gold + data.number('pouch') };
          else unseen = { xp: unseen.xp + top, gold: unseen.gold + data.number('coin') + data.number('purse') };
        } else if (event.credit) {
          fell = { xp: fell.xp + gemOf(body), gold: fell.gold + goldOf(body) };
          if (gemOf(body) > NONE) fallen += 1;
        }
      } else if (event.type === 'fieldCleared') clearings += 1;
      else if (event.type === 'propBroken') props += 1;
      else if (event.type === 'bossKilled') {
        piles += 1;
        if (event.last) lasts += 1;
        else middles += 1;
      }
      else if (event.type === 'itemDropped' && event.kind === FOOD) food += 1;
      else if (event.type === 'runEnded') out.ended.push({ tick: event.tick, bankedGold: event.bankedGold, route: event.route });
    }
    const gemsSum = gemsTold.reduce((a, b) => a + b, NONE);

    // A gem is told raw and gained through his Experience gain (BALANCE-build.md l.126: "at spawn, then
    // collection modifiers"; BALANCE.md l.370; src/sim/cards/index.ts, gainXp).
    const gain = state.build.derived.xpMult;

    // The payment of a middle boss that died on the tick (BALANCE.md l.365 to l.373): `boss_payout_levels` of
    // what he needs for his next level, "fixed when the boss dies". The death falls inside the step, so what
    // he needed there is what the step found or what it left; on a tick that moves his level by nothing else
    // the two are one number. Told as gained from the fight, the payment is his at once and none of it lies;
    // not told so, the whole of it lies, raw (exact-rules B1: "Apply XP when collected").
    const need1 = sim.ctx.modules.cards.xpForNextLevel(state, sim.ctx);
    const worths = middles === NONE ? [NONE] : [need0, need1].map((need) => middles * data.number('boss_payout_levels') * need);
    const showers = middles === NONE || atOnce > NONE ? [NONE] : worths;
    if (middles > NONE) {
      out.met.middles += middles;
      if (atOnce > NONE) out.met.atOnce += 1;
      else out.met.showers += 1;
      if (atOnce > NONE && !worths.some((worth) => atOnce === worth * gain)) out.fightPay.push(`tick ${tick}: ${atOnce} was gained of a middle boss's fight at a gain of ${gain}, and its payment is ${worths.join(' or ')}`);
    } else if (atOnce > NONE && lasts === NONE) out.fightPay.push(`tick ${tick}: ${atOnce} was gained of a fight and no boss died`);

    // Experience: what lies and what was taken, against what lay.
    const xpRise = xpOn(state) + gemsSum - xp0;
    if (xpRise < NONE) out.xpLost.push(`tick ${tick}: ${xp0} lay, ${xpOn(state)} lie and ${gemsSum} were taken`);
    if (clearings === NONE) {
      if (!showers.some((shower) => xpRise >= fell.xp + shower && xpRise <= fell.xp + shower + unseen.xp)) {
        out.xpMade.push(`tick ${tick}: ${xpRise} came to the ground and ${fell.xp} fell${unseen.xp > NONE ? `, with up to ${unseen.xp} more of bodies not seen` : ''}${middles > NONE ? `, with a middle boss's payment of ${showers.join(' or ')} to lie` : ''}`);
        if (middles > NONE) out.fightPay.push(`tick ${tick}: ${xpRise - fell.xp} came to the ground beside the bodies' gems and ${atOnce} was gained at once; the payment is ${worths.join(' or ')}`);
      }
    } else if (!showers.some((shower) => xpRise - fell.xp - shower <= standing.xp)) out.xpCleared.push(`tick ${tick}: ${xpRise - fell.xp} came of a clearing of bodies worth ${standing.xp}`);
    if (gemsTold.length !== xpGained.length || gemsTold.some((amount, i) => amount * gain !== xpGained[i])) out.unpaired.push(`tick ${tick}: gems told ${gemsTold.join(',')} and experience gained ${xpGained.join(',')} at a gain of ${gain}`);

    // Gold: the purse against what the tick told, and the ground as the experience's.
    const paidAtEnd = state.gold.chestGoldAtEnd - chestEnd0;
    const purseRise = state.gold.collected - purse0;
    if (purseRise !== goldTold + chests + paidAtEnd) out.purse.push(`tick ${tick}: the purse rose by ${purseRise}; told ${goldTold} of the ground, ${chests} of a chest opened and ${paidAtEnd} of one left closed`);
    const goldRise = (goldOn(state) - gold0) * factor + goldTold;
    if (goldRise < NONE) out.goldLost.push(`tick ${tick}: ${gold0} lay, ${goldOn(state)} lie and ${goldTold} were taken`);
    const beside = goldRise - fell.gold * factor;
    if (clearings === NONE && props === NONE && piles === NONE) {
      if (beside < NONE || beside > unseen.gold * factor) out.goldMade.push(`tick ${tick}: ${goldRise} came to the ground and ${fell.gold * factor} fell${unseen.gold > NONE ? `, with up to ${unseen.gold * factor} more of bodies not seen` : ''}`);
    } else if (clearings === NONE && unseen.gold === NONE) {
      if (!propsGold(beside / factor - piles * data.number('boss_gold_pile'), props, food)) out.goldElse.push(`tick ${tick}: ${beside} came of ${props} props and ${piles} piles`);
    } else if (beside < NONE || beside > (standing.gold + unseen.gold + props * data.number('pouch') + piles * data.number('boss_gold_pile')) * factor) {
      out.goldElse.push(`tick ${tick}: ${beside} came of ${props} props, ${piles} piles and a clearing of bodies that carried ${standing.gold}`);
    }

    // The caps of the ground.
    const gems = state.field.gems.length;
    const coins = state.field.coins.length;
    if (gems > gemCap) out.over.push(`tick ${tick}: ${gems} gems lie`);
    if (coins > coinCap) out.over.push(`tick ${tick}: ${coins} loose gold things lie`);

    out.laidXp += xpRise;
    out.toldXp += gemsSum;
    if (gemsTold.length > NONE && !out.gains.includes(gain)) out.gains.push(gain);
    out.laidGold += goldRise;
    out.toldChests += chests;
    out.met.most.gems = Math.max(out.met.most.gems, gems);
    out.met.most.coins = Math.max(out.met.most.coins, coins);
    // A gem joined to one that lay: more gems fell than the list grew by, with none taken on the tick.
    if (gemsTold.length === NONE && clearings === NONE && fallen > gems - gems0) out.met.joined += 1;
    out.met.clearings += clearings;
    out.met.props += props;
    out.met.piles += piles;
  }
  const state = sim.state;
  out.route = state.run.end === null ? null : state.run.end.route;
  out.xpOnGround = xpOn(state);
  out.goldOnGround = goldOn(state) * creditOf(state);
  out.gems = state.field.gems.length;
  out.coins = state.field.coins.length;
  out.collected = state.gold.collected;
  out.chestGoldAtEnd = state.gold.chestGoldAtEnd;
  out.kills = state.stats.kills;
  out.end = state.run.end === null ? null : { ...state.run.end };
  out.receipt = structuredClone(receiptOf(state));
  return out;
}

/** Each ride is ridden once, by the first clause that asks for it. */
const ridden = new Map<string, Ledger>();
function rideOf(who: Who, seed: number): Ledger {
  const key = `${who} ${seed}`;
  let got = ridden.get(key);
  if (got === undefined) {
    got = ride(who, seed);
    ridden.set(key, got);
  }
  return got;
}

const shown = (faults: readonly string[]): string => `${faults.length} such; the first: ${faults.slice(NONE, SHOWN).join('; ')}`;
const sumOf = (lines: Record<string, number>): number => Object.values(lines).reduce((a, b) => a + b, NONE);

describe('the ground\'s ledger on the real loop (BALANCE-build.md l.126, l.127, l.134; exact-rules G3)', () => {
  it('the field, the bodies, the cards, the chests and the boss of the rides are the real ones, and the data prices a gem, a coin, a pouch and a pile', () => {
    const real = realModules();
    for (const name of ['field', 'rider', 'enemies', 'cards', 'chests', 'boss', 'weapons'] as const) expect(real, name).toContain(name);
    for (const name of ['xp_elite', 'coin', 'pouch', 'purse', 'boss_gold_pile', 'gem_merge_over', 'gold_pickup_field_cap'] as const) expect(data.number(name), name).toBeGreaterThan(NONE);
  });

  describe.each(RIDES)('$who, seed $seed', ({ who, seed }) => {
    it('the ride ends as its rider ends: a kept knight clears the level, the others fall', () => {
      const r = rideOf(who, seed);
      expect(r.route).toBe(who === 'kept' ? 'clear' : 'death');
    });

    it('(1) no gem vanishes from the ground: on every tick the experience that lies and what he took of it are no less than what lay', () => {
      const r = rideOf(who, seed);
      expect(r.xpLost, shown(r.xpLost)).toEqual([]);
    });

    it('(2) on every tick with no clearing what comes to the ground is the gems of the bodies he felled, by form and class: no more, and no less where a gem joins another at the cap', () => {
      const r = rideOf(who, seed);
      expect(r.laidXp).toBeGreaterThan(NONE);
      expect(r.xpMade, shown(r.xpMade)).toEqual([]);
    });

    it('(3) a warning\'s clearing lays no more than the gems of the bodies that stood', () => {
      const r = rideOf(who, seed);
      expect(r.xpCleared, shown(r.xpCleared)).toEqual([]);
    });

    it('(4) each gem told as taken is experience gained, its amount by his Experience gain, in its order, on its tick', () => {
      const r = rideOf(who, seed);
      expect(r.toldXp).toBeGreaterThan(NONE);
      expect(r.unpaired, shown(r.unpaired)).toEqual([]);
    });

    it('(5) the purse rises on a tick by what the tick tells and no more: the gold taken from the ground, a chest opened, a chest left closed at the Clear', () => {
      const r = rideOf(who, seed);
      expect(r.purse, shown(r.purse)).toEqual([]);
      expect(r.collected).toBe(sumOf(r.toldGold) + r.toldChests + r.chestGoldAtEnd);
    });

    it('(6) no loose gold vanishes from the ground: on every tick what lies and what he took of it are no less than what lay', () => {
      const r = rideOf(who, seed);
      expect(r.goldLost, shown(r.goldLost)).toEqual([]);
    });

    it('(7) on a tick with no prop broken, no fight won and no clearing what comes to the ground is the pouch, the coin and the purse of the bodies he felled: no more and no less', () => {
      const r = rideOf(who, seed);
      expect(r.goldMade, shown(r.goldMade)).toEqual([]);
    });

    it('(8) beside the bodies\' gold a broken prop lays a coin\'s or a pouch\'s, a fight won its pile, a clearing no more than the bodies carried', () => {
      const r = rideOf(who, seed);
      expect(r.goldElse, shown(r.goldElse)).toEqual([]);
    });

    it('(9) the ground is never over its caps: gem_merge_over gems, gold_pickup_field_cap loose gold things', () => {
      const r = rideOf(who, seed);
      expect(r.over, shown(r.over)).toEqual([]);
    });

    it('(10) at the end: a Clear leaves the ground bare with every gem and every coin his; a fall leaves there what he did not take, and none of it is his', () => {
      const r = rideOf(who, seed);
      // What lies at the end is what was laid less what was taken, whatever the end.
      expect(r.xpOnGround).toBe(r.laidXp - r.toldXp);
      expect(r.goldOnGround).toBe(r.laidGold - sumOf(r.toldGold));
      if (r.route === 'clear') {
        expect({ gems: r.gems, coins: r.coins, xp: r.xpOnGround, gold: r.goldOnGround }).toEqual({ gems: NONE, coins: NONE, xp: NONE, gold: NONE });
        expect(r.toldXp).toBe(r.laidXp);
        expect(sumOf(r.toldGold)).toBe(r.laidGold);
      } else {
        expect(r.chestGoldAtEnd).toBe(NONE);
        expect(r.receipt?.chestGoldAtEnd).toBe(NONE);
      }
    });

    it('(11) the receipt holds what the ride told: each line of the ground its sum, the gold collected their whole sum rounded down once, the kills those told as his', () => {
      const r = rideOf(who, seed);
      const receipt = r.receipt;
      expect(receipt).not.toBeNull();
      if (receipt === null) return;
      for (const line of Object.keys(r.toldGold)) expect(receipt.lines[line], line).toBe(r.toldGold[line]);
      for (const line of [LINE.coin, LINE.pouch, LINE.purse, LINE.breakable, LINE.bossPile]) expect(receipt.lines[line] ?? NONE, line).toBe(r.toldGold[line] ?? NONE);
      expect(receipt.collected).toBe(Math.floor(r.collected));
      expect({ told: r.killsTold, receipt: receipt.kills, end: r.end?.kills }).toEqual({ told: r.kills, receipt: r.kills, end: r.kills });
    });

    it('(12) the end is told once, on its tick, with the gold the receipt banks', () => {
      const r = rideOf(who, seed);
      expect(r.ended).toEqual([{ tick: r.end?.tick, bankedGold: r.receipt?.total, route: r.route }]);
      expect(r.end?.bankedGold).toBe(r.receipt?.total);
    });

    it('(13) a middle boss\'s fight pays once (BALANCE.md l.365 to l.373): boss_payout_levels of what he needs for his next level, gained at once by his Experience gain or laid whole on the ground as gems, never both and never neither; no fight pays where no boss died; the kept knight meets each middle boss of the level', () => {
      const r = rideOf(who, seed);
      expect(r.fightPay, shown(r.fightPay)).toEqual([]);
      expect(r.met.showers + r.met.atOnce).toBe(r.met.middles);
      if (who === 'kept') expect(r.met.middles).toBe(level.fights.filter((fight) => !fight.last).length);
    });
  });
});
