// The values the plan words in prose, read through the typed views of src/data/ (proseNumber, proseNumbers).
// Every such read of the enemies goes through this file.
import { enemyCards, proseNumber, proseNumbers } from '../../data/index';

const READS = {
  flank_near_L: () => proseNumber('flank_near_L'),
  flanker_lead_time_s: () => proseNumber('flanker_lead_time_s'),
  flanker_lead_cap_L: () => proseNumber('flanker_lead_cap_L'),
  flanker_side_offset_L: () => proseNumber('flanker_side_offset_L'),
  // "From 0.70 to 1.60 L": the least range first, the greatest second.
  cut_in_min_range_L: () => proseNumbers('cut_in_range_L')[0]!,
  cut_in_max_range_L: () => proseNumbers('cut_in_range_L')[1]!,
  // "two active Cut-ins, one if this is the first lesson beat".
  cut_in_active_cap: () => proseNumbers('cut_ins_active_max')[0]!,
  cut_in_active_cap_lesson: () => proseNumbers('cut_ins_active_max')[1]!,
  // The push table of BALANCE-build.md l.101 to l.103: the share of a requested push by class and pose.
  heavy_regular_push_share: () => proseNumber('heavy_regular_push_share'),
  named_elite_push_share_moving: () => proseNumber('named_elite_push_share_moving'),
  named_elite_push_share_named_recovery: () => proseNumber('named_elite_push_share_named_recovery'),
  named_elite_push_share_planted: () => proseNumber('named_elite_push_share_planted'),
  other_elite_push_share_most: () => proseNumber('other_elite_push_share_most'),
  other_elite_push_share_planted: () => proseNumber('other_elite_push_share_planted'),
  // The plan's one GuardMultiplier (ENEMIES-behaviours.md l.163): the Captain's and the Heavy Shieldbearer's.
  captain_guard_multiplier: () => proseNumber('GuardMultiplier'),
  // The Heavy Shieldbearer's GuardArc (ENEMIES-behaviours.md l.163) and its tougher tier's (l.175), whole angles.
  shieldbearer_guard_arc_deg: () => proseNumber('heavy_shieldbearer_GuardArc_deg'),
  shieldbearer_tougher_guard_arc_deg: () => proseNumber('heavy_shieldbearer_tougher_tier_GuardArc_deg'),
  feeler_ahead_L: () => proseNumber('ground_enemy_feeler_ahead_L'),
  feeler_rays: () => proseNumber('ground_enemy_feeler_rays'),
  captain_rally_targets: () => proseNumber('CaptainRallyTargets'),
} as const;

export type PlanName = keyof typeof READS;

/** One number of the plan's prose by the name this module gives it. */
export function planNumber(name: PlanName): number {
  return READS[name]();
}

/**
 * WarningBudget (ENEMIES-behaviours.md l.38; BALANCE.md l.331, "(2, 2, 2, 3, 3, 3, 3, 4 by land)"): the places
 * of a land (1 is the first) for the attacks under way at once, of regulars and elites together, whatever
 * the card. An event has one place of its own outside it.
 */
export function warningBudget(land: number): number {
  const byLand = proseNumbers('WarningBudget');
  const v = byLand[land - 1];
  if (v === undefined) throw new Error(`WarningBudget holds no number for land ${land}`);
  return v;
}

/**
 * The most Swarmer Hooks in progress at once on a land (ENEMIES-behaviours.md l.80): "at most two ...; at most
 * three from LA6 onward". The view gives the second as the pair [the count, the land it holds from].
 */
export function hookCap(land: number): number {
  const [count, fromLand] = proseNumbers('swarmer_hooks_in_progress_max_from_land');
  return count !== undefined && fromLand !== undefined && land >= fromLand ? count : proseNumber('swarmer_hooks_in_progress_max');
}

/** The data's StartGap, read once: the data does not change in a run. */
let startGap: number | null = null;

/**
 * StartGap (ENEMIES-behaviours.md l.38): "`StartGap` is 0.25 s between starts of different enemies in the same
 * behaviour, even when two places exist; do not shorten it across lands", in seconds.
 * PICK (ENEMIES-behaviours.md l.38; the data's views name no StartGap yet, asked of the data agent on Dec 3,
 * 2026): a stand-in reads the one measure in seconds of the field `Attack budget` of the card of the shared
 * rules, whose words those are. To undo: read the data's own name here when it lands.
 */
export function startGapS(): number {
  if (startGap === null) {
    const field = enemyCards.find((c) => c.fields['Attack budget']?.raw.includes('`StartGap`'))?.fields['Attack budget'];
    const seconds = field?.measures.filter((m) => m.unit === 's') ?? [];
    if (seconds.length !== 1) throw new Error('The data holds no single measure in seconds for StartGap');
    startGap = seconds[0]!.value;
  }
  return startGap;
}


/**
 * THE SWITCH (the manager's order, BUILD-25 point 3, Dec 3, 2026; ENEMIES-behaviours.md l.38, "An unmarked
 * authored strike still reserves its behaviour place and one `WarningBudget` place", and l.745, "If so, stop
 * counting unmarked swings against the global budget"): whether a regular's strike that lays no ground mark
 * in its tell takes a place of the land's WarningBudget. True, the plan's line, is the default; false is the
 * other state of his play review. It is read on the tick a card would begin, by this name and no other; the
 * behaviour's own cap and StartGap hold in both states.
 * PICK (ENEMIES-behaviours.md l.745 says "unmarked swings" and names no card): an unmarked strike is every
 * card of a regular whose tell lays no ground mark, the Single Bolt and the Acid Glob among them. To undo:
 * narrow `unmarked` where a card asks its place (index.ts, think and Host.place).
 */
export const SWITCHES = { unmarkedStrikeTakesPlace: true };
