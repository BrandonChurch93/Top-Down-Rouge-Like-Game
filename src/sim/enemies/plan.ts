// The values the plan words in prose, read through the typed views of src/data/ (proseNumber, proseNumbers).
// Every such read of the enemies goes through this file.
import { pickWord, proseNumber, proseNumbers, settingNumber } from '../../data/index';
import { COUNT_WORDS, ORDER_WORDS, cardOf } from './reads';

const READS = {
  flank_near_L: () => proseNumber('flank_near_L'),
  flanker_lead_time_s: () => proseNumber('flanker_lead_time_s'),
  // "Tougher tier Light to Medium, lead time 0.52 s with the same cap" (ENEMIES-behaviours.md l.137).
  flanker_tougher_lead_time_s: () => proseNumber('flanker_tougher_tier_lead_time_s'),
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
  // "At 1.0 s: the field clears" (ENEMIES-bosses.md l.60): seconds into a middle boss's warning.
  boss_warning_field_clears_at_s: () => proseNumber('boss_warning_field_clears_at_s'),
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

/** The Shield Shove's card, by its heading. */
export const SHOVE_CARD = 'Shield Shove, Heavy Shieldbearer';

/**
 * The Shield Shove's cap (ENEMIES-behaviours.md l.167, the card's When: "one active, with a second allowed
 * from LA6 onward only on a different rider approach angle"; the lead's en33 of Dec 10, 2026, point 2): the
 * count through the early lands, the count from the later land on, and that land.
 * PICK (ENEMIES-behaviours.md l.167; the data names no measure of this sentence, as it names the Hook's in
 * the prose view and the hands' in behaviourAttacks: cap, capLater, capLaterFromLand): the three are read at
 * their places in the card's own sentence, a count in words as the land rules read theirs (./reads.ts,
 * COUNT_WORDS). To undo: the data's named measures here, asked of the data's builder.
 */
export function shoveCap(): { cap: number; later: number; fromLand: number } {
  const m = /(\w+) active, with a (\w+) allowed from LA(\d+) onward/.exec(cardOf(SHOVE_CARD).fields['When']?.raw ?? '');
  const cap = COUNT_WORDS.findIndex((w) => w === m?.[1]);
  const later = ORDER_WORDS.findIndex((w) => w === m?.[2]);
  const fromLand = Number(m?.[3]);
  if (cap < 0 || later < 0 || !Number.isInteger(fromLand)) throw new Error(`The card "${SHOVE_CARD}" names no cap in its When`);
  return { cap, later, fromLand };
}

/**
 * StartGap (ENEMIES-behaviours.md l.38): "`StartGap` is 0.25 s between starts of different enemies in the same
 * behaviour, even when two places exist; do not shorten it across lands", in seconds: the data's own name
 * (DV19).
 */
export function startGapS(): number {
  return proseNumber('StartGap');
}

/**
 * `route_probe_step_s` (ENEMIES-behaviours.md l.39, "Use `route_probe_step_s` 0.10 s"), in seconds: the step
 * of the way out's probe, and so the least wait before a start that found no way out asks again (the
 * rider's hand's mail of Dec 3, 2026, 7:39 AM MT: "on null, ask again no sooner than one route_probe_step_s
 * later"). The data's setting of that name (DV20).
 */
export function routeProbeStepS(): number {
  return settingNumber('route_probe_step_s');
}

/**
 * The side of the picture the elite Boar Raider's weapon is on, 1 for the screen's lower side (y grows
 * downward) or -1 for its upper side. The data's pick `elite_boar_raider_weapon_hand` names the hand that holds
 * the weapon while he faces the picture's right (the bodies' painter's eye on EN27, a PICK of the data's, not
 * measured); the picture is mirrored with the facing, so the weapon keeps its side of the screen in both
 * facings (the lead's word of Dec 3, 2026, 6:14 AM MT).
 */
export function weaponSide(): 1 | -1 {
  const hand = pickWord('elite_boar_raider_weapon_hand');
  if (hand !== 'right' && hand !== 'left') throw new Error(`The data's weapon hand is "${hand}": neither right nor left`);
  return hand === 'right' ? 1 : -1;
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
