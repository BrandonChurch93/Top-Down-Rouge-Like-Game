// The stat order (game-plan/BALANCE-build.md l.28 to l.43): build.derived from the permanent ranks and the
// relics, each after its cap. Weapon rows are read as written for their rank or form: nothing here, and
// nothing in a weapon file, multiplies a row by weapon_rank_mult or weapon_evolved_mult (the model's budgets).
import { settings } from '../../data/index';
import type { Setting } from '../../data/index';
import type { Ctx, Derived, State } from '../contract/index';
import { PERCENT, num } from './frame';

/** A relic's row of the data: its total bonus at each rank, in the columns "Rank <n>". */
function relicRow(relic: string): Record<string, unknown> {
  const s = (settings as Record<string, Setting | undefined>)[relic];
  if (!s || s.kind !== 'columns') throw new Error(`The data holds no relic row ${relic}`);
  return s.value as Record<string, unknown>;
}

/** The first rank of each relic's row, read once: the lowest of its columns "Rank <n>". */
const firstRanks = new Map<string, number>();
function firstRank(relic: string): number {
  const known = firstRanks.get(relic);
  if (known !== undefined) return known;
  const ranks = Object.keys(relicRow(relic)).map((name) => /^Rank (\d+)$/.exec(name)).filter((m) => m !== null).map((m) => Number(m[1]));
  if (ranks.length === 0) throw new Error(`The relic row ${relic} holds no rank`);
  const first = Math.min(...ranks);
  firstRanks.set(relic, first);
  return first;
}

/**
 * A RELIC HELD (the mapper's row O1625): a slot of a relic at or above the first rank of the relic's own row.
 * game-plan/BALANCE-build.md l.7: "Rank 1 gives its listed bonus immediately and opens the matching
 * evolution ... A rank not owned gives zero"; game-plan/GAME-PLAN-systems.md l.138: "A rank 5 weapon with
 * its relic owned can evolve at a chest". The one word for both: the bonus (relicParts) and the evolution
 * (recipes.ts, readyIn). An item with no relic row in the data throws.
 */
export function relicHeld(slot: { item: string; rank: number }): boolean {
  return slot.rank >= firstRank(slot.item);
}

/** The total bonus of one carried relic at its rank: the columns of its row. Zero when not held. */
function relicParts(state: State, relic: string): number[] {
  const slot = state.build.relics.find((s) => s.item === relic);
  if (!slot || !relicHeld(slot)) return [];
  const cell = relicRow(relic)[`Rank ${slot.rank}`];
  if (typeof cell === 'number') return [cell];
  if (Array.isArray(cell) && cell.every((x) => typeof x === 'number')) return cell as number[];
  throw new Error(`The relic row ${relic} holds no numbers for rank ${slot.rank}`);
}

function relic(state: State, name: string, part = 0): number {
  return relicParts(state, name)[part] ?? 0;
}

/** The rank of a carried relic; 0 when not carried. */
export function relicRank(state: State, name: string): number {
  return state.build.relics.find((s) => s.item === name)?.rank ?? 0;
}

/**
 * p_x: the permanent rank times its up_x value.
 * PICK (src/sim/contract/types.ts l.65, "the kind's data id"): the key of a permanent rank is its setting
 * name, up_<kind>, as a relic's id is its setting name; the bare kind is read too. To undo: the keys `permanent` reads.
 */
function permanent(state: State, kind: string): number {
  const ranks = state.meta.start.permanentRanks;
  const rank = ranks[`up_${kind}`] ?? ranks[kind] ?? 0;
  return rank * num(`up_${kind}`);
}

/** build.derived, made again from nothing. */
export function derive(state: State): Derived {
  const pct = (name: string, part = 0) => relic(state, name, part) / PERCENT;
  const quiverRank = relicRank(state, 'relic_quiver');
  const more: Record<string, number> = {
    // Quiver's bonus rounds deal this share of the primary's hit (quiver_extra_hit_share, BLD l.24).
    quiverHitShare: quiverRank > 0 ? (settingList('quiver_extra_hit_share')[quiverRank - 1] ?? 0) / PERCENT : 0,
    // Gambler's Bones: the chest shifts in percentage points (BLD l.21, l.60), for the chests module.
    chestShift3Pct: relic(state, 'relic_gamblers_bones', 1),
    chestShift5Pct: relic(state, 'relic_gamblers_bones', 2),
  };
  return {
    damageMult: Math.min(num('damage_mult_cap'), 1 + permanent(state, 'damage') + pct('relic_whetstone')),
    attackRateMult: 1 + permanent(state, 'attack_speed') + pct('relic_hourglass'),
    areaMult: Math.min(num('area_mult_cap'), 1 + permanent(state, 'area') + pct('relic_grimoire')),
    flightSpeedMult: Math.min(num('projectile_speed_mult_cap'), 1 + pct('relic_fletching')),
    durationMult: Math.min(num('weapon_duration_mult_cap'), 1 + pct('relic_reliquary')),
    extraCount: Math.min(num('extra_projectile_cap'), relic(state, 'relic_quiver')),
    extraPierce: Math.min(num('extra_pierce_cap'), relic(state, 'relic_fletching', 1)),
    mountSpeed: Math.min(num('mount_speed_cap_L_s'), num('knight_ride_speed_L_s') * (1 + permanent(state, 'mount_speed') + pct('relic_gilded_spurs'))),
    maxHp: num('knight_health') * Math.min(num('max_health_mult_cap'), 1 + permanent(state, 'health') + pct('relic_trolls_heart')),
    regenPerS: Math.min(num('regen_cap_per_s'), num('knight_regen_per_s') + permanent(state, 'healing') + relic(state, 'relic_trolls_heart', 1)),
    armour: Math.min(num('armour_cap'), permanent(state, 'armour') + relic(state, 'relic_barding')),
    pickupRadius: num('pickup_reach_L') * Math.min(num('pickup_range_mult_cap'), 1 + permanent(state, 'pickup') + pct('relic_lodestone')),
    xpMult: Math.min(num('xp_mult_cap'), 1 + permanent(state, 'xp') + pct('relic_scholars_crown')),
    goldMult: Math.min(num('gold_gain_mult_cap'), 1 + permanent(state, 'gold')),
    critChancePct: Math.min(num('crit_chance_cap'), num('crit_base_chance') + relic(state, 'relic_gamblers_bones')),
    more,
  };
}

function settingList(name: string): number[] {
  const s = (settings as Record<string, Setting | undefined>)[name];
  if (!s || !Array.isArray(s.value)) throw new Error(`The setting ${name} is no list`);
  return s.value as number[];
}

/** For the cards and the chests: the build changed; make build.derived again by the stat order. */
export function rebuildDerived(state: State, _ctx: Ctx): void {
  state.build.derived = derive(state);
}
