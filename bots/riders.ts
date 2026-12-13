// The three riders' starts (game-plan/BALANCE.md, section 1; work/PHASE-1-MAP.md, 5.1): no upgrades, the
// expected upgrades, all upgrades. All three ride with the same skill; only their permanent ranks differ.
import { dataTableIds, dataTableNumber, pricePerRankWeights, settings } from '../src/data/index';
import type { DataTableId } from '../src/data/index';
import { loanAt } from '../src/sim/cards/index';
import { firstRideStart, parseLevelId } from '../src/sim/contract/index';
import type { LevelId, RunStart, SimData, ViewSize } from '../src/sim/contract/index';
import { CORRECTED_OUTPUT_FILE, MODEL_FILE, readBuyOrder, readLandArrival } from './plan';
import type { CampaignRule, LandArrival, RiderName } from './plan';

/** PICK (the contract's permanentRanks names no keys): the ranks are keyed by the settings' names. The ten kinds of permanent upgrade: the settings up_<kind> of BALANCE.md, section 11 (their worth a rank). */
export function upgradeKinds(): string[] {
  return Object.keys(settings).filter((name) => name.startsWith('up_') && !name.startsWith('up_price_')).sort();
}

/**
 * How many ranks a kind has (game-plan/BALANCE.md l.96: "Ten kinds with five ranks each"): the count of the
 * rank weights of price_per_rank, from the data's view of that row.
 */
export function upgradeRanks(): number {
  return pricePerRankWeights().length;
}

/** The header of a kind's base price in the data's table of the upgrades (game-plan/BALANCE.md l.99, the plan's own word). */
const BASE_PRICE = 'Base price';

/**
 * The price of rank `rank` (1 is the first) of a kind: its base times the weight of the rank (BALANCE.md
 * l.113), rounded as the game's own forge rounds it (src/ui/binders/upgrades.ts, rankPrice).
 */
export function rankPrice(kind: string, rank: number): number {
  const kinds: readonly string[] = dataTableIds('upgrades');
  const weight = pricePerRankWeights()[rank - 1];
  if (!kinds.includes(kind) || weight === undefined) throw new Error(`No price of rank ${rank} of "${kind}": the data's table of the upgrades holds ${kinds.join(', ')} with ${upgradeRanks()} ranks each`);
  return Math.round(dataTableNumber('upgrades', kind as DataTableId<'upgrades'>, BASE_PRICE) * weight);
}

/** What a sum of gold buys in the buy order: the rank of each kind bought, how many ranks, and what they cost. */
export interface RanksBought {
  ranks: Record<string, number>;
  count: number;
  spent: number;
}

/**
 * The ranks a sum of gold buys, as the model's rider buys them (balance_model.py, `ranks_from_total`,
 * `upgrade_cost`, `ranks_affordable`): one rank of each kind in turn, in the buy order, a kind that is full
 * passed over; he stops at the first rank the gold does not reach, though a cheaper one later in the order
 * could still be paid.
 */
export function ranksBought(gold: number, order: readonly string[]): RanksBought {
  const cap = upgradeRanks();
  const ranks: Record<string, number> = {};
  let count = 0;
  let spent = 0;
  // Every turn through the order buys a rank of each kind that is not full: `cap` turns fill them all.
  for (let turn = 0; turn < cap; turn++) {
    for (const kind of order) {
      const price = rankPrice(kind, turn + 1);
      if (spent + price > gold) return { ranks, count, spent };
      ranks[kind] = turn + 1;
      count++;
      spent += price;
    }
  }
  return { ranks, count, spent };
}

/**
 * The ranks the expected rider holds on arrival at a level. He spends upgrade_spend_share of the gold banked
 * so far (BALANCE.md l.39), in the model's buy order (bots/plan.ts, readBuyOrder). On a new save at the first
 * level nothing is banked, so the share buys nothing and he is the no-upgrades rider (BALANCE.md l.526, l.527;
 * ruling O15: both rows are printed). The gold banked before a later level is the campaign's (`campaign`,
 * below) or, at the start of a land past the first, the model's of the land before (bots/plan.ts,
 * readLandArrival); this does not guess it.
 */
export function expectedRanks(bankedBefore: number, data: SimData, order?: readonly string[]): Record<string, number> {
  const toSpend = bankedBefore * data.number('upgrade_spend_share');
  if (!(toSpend > 0)) return {};
  if (!order) throw new Error("The expected rider with gold to spend needs the model's buy order (bots/plan.ts, readBuyOrder)");
  return ranksBought(toSpend, order).ranks;
}

/**
 * Whether the expected rider owns the Revive: from the first attempt at which the gold he does not put into
 * ranks reaches its price (BALANCE.md l.39, D31; balance_model.py, `campaign`: "owned = gold * (1 -
 * UPGRADE_SPEND_SHARE) >= SINGLES["revive"]"). Bought once and kept: the gold banked never falls.
 */
export function ownsRevive(bankedBefore: number, data: SimData): boolean {
  return bankedBefore * (1 - data.number('upgrade_spend_share')) >= data.number('single_revive');
}

// ---------------------------------------------------------------------------------------------------
// The campaign: the gold the expected rider has banked when he comes to a level

/** One ride of an attempt, as the campaign needs it: the gold it banked and whether it cleared the level. */
export interface CampaignRide {
  goldBanked: number;
  cleared: boolean;
}

/** One attempt at a level by the share of the riders still stuck on it. */
export interface CampaignAttempt {
  attempt: number;
  /** The share of the riders who ride this attempt: 1 at the first, then those no attempt before cleared it for. */
  share: number;
  /** The gold banked before it: what the ranks of this attempt are bought with. */
  bankedBefore: number;
  rides: number;
  clearRate: number;
  /** The mean gold a ride of this attempt banked, cleared or not. */
  meanBanked: number;
}

export interface CampaignLevel {
  level: LevelId;
  /** The gold banked before the first attempt: the expected rider of the plan's tables rides with its ranks. */
  bankedOnArrival: number;
  attempts: CampaignAttempt[];
  /** The share still stuck when the level is left. */
  stuck: number;
}

export interface Campaign {
  levels: CampaignLevel[];
  /** The gold banked after the last level. */
  banked: number;
}

/**
 * The levels ridden in order as the model's campaign rides them (balance_model.py, `def campaign`; BALANCE.md
 * l.39: "the model plays the 80 levels in order and, before every attempt, spends 75% of all gold earned so
 * far"): attempts are counted as expected values over the riders. After each attempt the share still stuck on
 * the level tries again with the gold it now has, while that share is over `stuckShare` and for at most
 * `maxAttempts` attempts; an attempt adds its share times the mean gold its rides banked (the model's
 * "mass * (p * gc + (1 - p) * gd)": the mean over the rides that cleared and the rides that did not).
 * `ride` plays one attempt: the rides of a level by the rider whose ranks `bankedBefore` buys; it may take its
 * time (the command plays an attempt's rides side by side). `bankedAtStart` is the gold the first level is come
 * to with: nothing when not given, and for a land past the first the gold of bots/plan.ts, readLandArrival.
 */
export async function campaign(
  levels: readonly LevelId[],
  rule: CampaignRule,
  ride: (level: LevelId, attempt: number, bankedBefore: number) => readonly CampaignRide[] | Promise<readonly CampaignRide[]>,
  bankedAtStart = 0,
): Promise<Campaign> {
  let banked = bankedAtStart;
  const out: CampaignLevel[] = [];
  for (const level of levels) {
    const bankedOnArrival = banked;
    const attempts: CampaignAttempt[] = [];
    let share = 1;
    for (let attempt = 0; share > rule.stuckShare && attempt < rule.maxAttempts; attempt++) {
      const rides = await ride(level, attempt, banked);
      if (rides.length === 0) throw new Error(`The campaign's attempt ${attempt + 1} at ${level} gave no ride`);
      const clearRate = rides.filter((r) => r.cleared).length / rides.length;
      const meanBanked = rides.reduce((a, r) => a + r.goldBanked, 0) / rides.length;
      attempts.push({ attempt, share, bankedBefore: banked, rides: rides.length, clearRate, meanBanked });
      banked += share * meanBanked;
      share *= 1 - clearRate;
    }
    out.push({ level, bankedOnArrival, attempts, stuck: share });
  }
  return { levels: out, banked };
}

export interface RiderStartOptions {
  level: LevelId;
  view: ViewSize;
  modelWay: boolean;
  data: SimData;
  /** The gold the expected rider has banked before this attempt (the campaign's); nothing when not given. */
  banked?: number;
  /** The model's buy order (bots/plan.ts, readBuyOrder): owed where the expected rider has gold to spend. */
  buyOrder?: readonly string[];
  /** Whether the save rode before this attempt though it banked nothing. */
  rodeBefore?: boolean;
  /** Whether the save was defeated before this Ride (RunStart.defeatedBefore). Given, the start says it; absent, the start names no key and the rules read it as told true. */
  defeatedBefore?: boolean;
}

/**
 * The start of a rider on a level. Everything but the ranks, the Revive, the first run, the model's way and the
 * find the level lends is a new save's first Ride.
 * PICK (game-plan/GAME-PLAN-exact-rules.md l.67, E1, "If not bought at Ride, add only that level's loan", and
 * l.75, E5, "Before purchase, every later Ride on this reveal level lends it again", speak of a Ride of the
 * game; no line says a rider of the tables is lent it): the rider starts the level as a player of the app does,
 * the loan laid by the rules' own function as the app lays it (src/app/core.ts, start.loan = loanAt(start.level,
 * start.poolUnlocks)). No rider has bought a find, so every level of the reveal schedule lends its own. To undo:
 * drop `loan` from `base`.
 */
export function riderStart(rider: RiderName, options: RiderStartOptions): RunStart {
  const first = firstRideStart(options.data);
  const base: RunStart = { ...first, level: options.level, view: { ...options.view }, modelWay: options.modelWay, loan: loanAt(options.level, first.poolUnlocks) };
  // PICK (the lead's kp127 (7) of Dec 13, 2026 names the rule and not which rider of the tables rides a save's first defeat): the start says the key only on the caller's word, so no ride that does not ask is moved. To undo: drop the option and this line.
  if (options.defeatedBefore !== undefined) base.defeatedBefore = options.defeatedBefore;
  if (rider === 'none') return base;
  if (rider === 'expected') {
    const banked = options.banked ?? 0;
    const start: RunStart = { ...base, permanentRanks: expectedRanks(banked, options.data, options.buyOrder) };
    // A save that banked gold, or rode before, is not on its first run (src/sim/contract/types.ts, RunStart.firstRun).
    if (banked > 0 || options.rodeBefore) start.firstRun = false;
    if (ownsRevive(banked, options.data)) start.purchases = { ...base.purchases, revive: true };
    return start;
  }
  const ranks = upgradeRanks();
  // The all-upgrades rider: every rank of the ten kinds, and the Revive (balance_model.py, `rider`; the model's
  // output l.3). The other two single purchases are not his by the plan and stay off.
  return {
    ...base,
    permanentRanks: Object.fromEntries(upgradeKinds().map((kind) => [kind, ranks])),
    purchases: { ...base.purchases, revive: true },
  };
}

/** What the start of the rider expected takes of his gold (RiderStartOptions): nothing of it at the first land. */
export type ExpectedGold = Pick<RiderStartOptions, 'banked' | 'buyOrder' | 'rodeBefore'>;

/**
 * The gold the rider expected comes into a land with, as his start takes it: read once here for every command
 * of the riders that starts him on a level alone (bots/command.ts, bots/levels-ride.ts, bots/record.ts; row
 * O2419 of work/OWED.md), from the corrected copy's output and the model's own text. It is the reading of
 * readLandArrival (bots/plan.ts, the PICK there): nothing at the first land, and at a land after it the gold
 * the model's campaign has banked by the end of the land before, spent in the model's buy order, on a save
 * that rode before.
 */
export function expectedGoldOf(correctedText: string, modelText: string, data: SimData, land: number): { arrival: LandArrival; gold: ExpectedGold } {
  const arrival = readLandArrival(correctedText, CORRECTED_OUTPUT_FILE, data.tables.levels.map((l) => l.number), land);
  if (arrival.after === null) return { arrival, gold: {} };
  return { arrival, gold: { banked: arrival.banked, buyOrder: readBuyOrder(modelText).value, rodeBefore: true } };
}

/**
 * The start of a rider on a level ridden alone, from the plan's files: riderStart, and for the rider expected
 * the gold his level's land is come to with (expectedGoldOf). The files are read for him alone, so a caller who
 * rides another rider owes no file.
 * PICK (game-plan/BALANCE.md l.39, "before every attempt, spends 75% of all gold earned so far on upgrades",
 * gives the rider expected of a level past the first of its land the gold of the levels before it too; a level
 * ridden alone has no ride of those levels to take it from): he starts every level of a land with the gold of
 * the land's start alone, as bots/command.ts starts him, and a table that rides him so says he is not the
 * plan's there (bots/table.ts, NOT_THE_PLANS_EXPECTED); the campaign (bots/campaign-ride.ts) rides him with
 * his gold. To undo: call riderStart with the gold a campaign of the land banked before the level.
 */
export function riderStartOfLand(rider: RiderName, options: Omit<RiderStartOptions, keyof ExpectedGold>, read: (file: string) => string): RunStart {
  if (rider !== 'expected') return riderStart(rider, options);
  return riderStart(rider, { ...options, ...expectedGoldOf(read(CORRECTED_OUTPUT_FILE), read(MODEL_FILE), options.data, parseLevelId(options.level).land).gold });
}
