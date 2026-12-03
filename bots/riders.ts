// The three riders' starts (game-plan/BALANCE.md, section 1; work/PHASE-1-MAP.md, 5.1): no upgrades, the
// expected upgrades, all upgrades. All three ride with the same skill; only their permanent ranks differ.
import { settings } from '../src/data/index';
import { firstRideStart } from '../src/sim/contract/index';
import type { LevelId, RunStart, SimData, ViewSize } from '../src/sim/contract/index';
import type { RiderName } from './plan';

/** The ten kinds of permanent upgrade: the settings up_<kind> of BALANCE.md, section 11 (their worth a rank). */
export function upgradeKinds(): string[] {
  return Object.keys(settings).filter((name) => name.startsWith('up_') && !name.startsWith('up_price_')).sort();
}

/**
 * How many ranks a kind has. PICK (game-plan/BALANCE.md l.96: "Ten kinds with five ranks each"; the count is
 * in no setting of its own): the count of rank prices the plan writes for a kind, read from the unparsed
 * setting price_per_rank (its weights, one a rank; its last number is their sum and is left out).
 */
export function upgradeRanks(): number {
  const row = settings.price_per_rank as unknown as { numbers?: number[] };
  const numbers = row.numbers ?? [];
  if (numbers.length < 2) throw new Error('The setting price_per_rank holds no list of rank weights');
  const weights = numbers.slice(0, -1);
  const sum = weights.reduce((a, b) => a + b, 0);
  if (Math.abs(sum - numbers[numbers.length - 1]!) > 1e-9) throw new Error('The weights of price_per_rank do not add up to the sum the row names');
  return weights.length;
}

/**
 * The ranks the expected rider holds on arrival at a level. He spends upgrade_spend_share of the gold banked
 * so far (BALANCE.md l.39). On a new save at the first level nothing is banked, so the share buys nothing and he
 * is the no-upgrades rider (BALANCE.md l.526, l.527; ruling O15: both rows are printed). For a later level the
 * ranks are the campaign's, which Phase 1 does not play: asked for one, this says so and does not guess.
 */
export function expectedRanks(bankedBefore: number, data: SimData): Record<string, number> {
  const toSpend = bankedBefore * data.number('upgrade_spend_share');
  if (toSpend > 0) throw new Error('The expected rider with gold to spend needs the campaign and the rank prices: not built in Phase 1 (one level, a new save)');
  return {};
}

export interface RiderStartOptions {
  level: LevelId;
  view: ViewSize;
  modelWay: boolean;
  data: SimData;
}

/** The start of a rider on a level. Everything but the ranks, the Revive and the model's way is a new save's first Ride. */
export function riderStart(rider: RiderName, options: RiderStartOptions): RunStart {
  const base: RunStart = { ...firstRideStart(options.data), level: options.level, view: { ...options.view }, modelWay: options.modelWay };
  if (rider === 'none') return base;
  if (rider === 'expected') return { ...base, permanentRanks: expectedRanks(0, options.data) };
  const ranks = upgradeRanks();
  // The all-upgrades rider: every rank of the ten kinds, and the Revive (balance_model.py, `rider`; the model's
  // output l.3). The other two single purchases are not his by the plan and stay off.
  return {
    ...base,
    permanentRanks: Object.fromEntries(upgradeKinds().map((kind) => [kind, ranks])),
    purchases: { ...base.purchases, revive: true },
  };
}
