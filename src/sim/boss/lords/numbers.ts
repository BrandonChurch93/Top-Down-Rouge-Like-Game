// The numbers of the lords, each read from the data by its name. Nothing of the game is typed here.
//
// Where they come from:
// - the settings of the plan (src/data/settings.json), through ctx.data: lord_entry_warning_s, lord_phases,
//   lord_phase_break_s, lord_death_s, lord_hit_grace_s, lord_moving_head_depth_L, lord_helper_lifetime_s,
//   lord_helper_clearance_L, lord_payout_levels, hp_lord, lord_hp_land_mult, lord_land_step,
//   open_bonus_lord, enemy_lord_body_radius_L, enemy_lord_hurt_radius_L, and the ones the
//   two built bosses read too (speed_walk, knight_ride_speed_L_s, boss_reach_margin_s, boss_safe_gap_L,
//   way_out_clear_L, rider_body_radius_L);
// - the named measures of the lords' cards (enemyCardNumber: V1's Strike angle_deg, to_L ...);
// - the measures of a lord's card that enemy-card-measures.json does not name, by the key the data's view of
//   the lords' cards gives each (`keyed` below; views.lordNumbers, lordNumber(card, key), laid from
//   pipeline/lord-numbers.where.tsv and held on the plan's own lines by tests/data/lord-numbers.test.ts).
//   The six files of the keeper's row O397 (this one, cards.ts, vane.ts, warden.ts, baron.ts, pharaoh.ts)
//   read so and by no place (tests/sim/boss/lords/reads-by-name.test.ts);
// - THE SEAM OF THE DATA (one place, `measure` below), which stands for the later lords' four files alone
//   (the row O375): a measure read from enemy-cards.json by its card, its field, its unit and its place
//   among the measures of that unit in the field. tests/sim/boss/lords/numbers.test.ts reads these again
//   off their own lines of game-plan/, so a read that lands on another number of the same field fails there;
// - the lords' rest by land and the shares of health at their gates: the data's view of the lords' shared
//   sentences (DV17: lordBaseRest, lordGateShare; ENEMIES-lords.md l.767, l.38);
// - a lord's fight order, helpers, mount and land: the data's view of the lords' fights (DV16,
//   lordFightOfLand), where the pipeline has read his section card's words.
// - what a lord's strike is multiplied by in his land, lord_hit_land_mult: the data's view of the plan's row
//   by all eight lands (DV17, landMult; BALANCE.md l.254, l.263), land 1's own note in it.
import { enemyCardNumber, enemyCards, landMult, levels, lordBaseRest, lordFightOfLand, lordGateShare, lordNumber, lordNumberHas, proseNumber, views } from '../../../data/index';
import type { LordNumberCard, LordNumberName, SettingName } from '../../../data/index';
import type { DataId, SimData } from '../../contract/index';

const SHARED_SPACE = 'Fight, space and warnings';
const SHARED_PHASES = 'Phases, loops, helpers and the wall';
const LORDS_FILE = 'ENEMIES-lords';

function cardOf(heading: string): (typeof enemyCards)[number] {
  const found = enemyCards.filter((c) => c.heading === heading && c.file.endsWith(`${LORDS_FILE}.md`));
  if (found.length !== 1) throw new Error(`the lords' file holds ${found.length} cards headed "${heading}"`);
  return found[0]!;
}

/** The words of a field of a card of the lords' file. Throws when the card has no such field. */
export function words(heading: string, field: string): string {
  const f = cardOf(heading).fields[field];
  if (!f) throw new Error(`the card "${heading}" has no field ${field}`);
  return f.raw;
}

/** True when a card of the lords' file has the field. */
export function hasField(heading: string, field: string): boolean {
  return cardOf(heading).fields[field] !== undefined;
}

/**
 * THE SEAM OF THE DATA: the nth measure (from 0) of a unit in a field of a card, in the order of the plan's
 * words. Throws when the field holds fewer.
 */
export function measure(heading: string, field: string, unit: string, nth: number): number {
  const f = cardOf(heading).fields[field];
  if (!f) throw new Error(`the card "${heading}" has no field ${field}`);
  const of = f.measures.filter((m) => m.unit === unit);
  const m = of[nth];
  if (!m) throw new Error(`the card "${heading}", ${field}: ${of.length} measures in ${unit}, none at place ${nth}`);
  return m.value;
}

/** How many measures of a unit a field of a card holds. */
export function measureCount(heading: string, field: string, unit: string): number {
  const f = cardOf(heading).fields[field];
  return f ? f.measures.filter((m) => m.unit === unit).length : 0;
}

/** True when the heading is a card of the data's view of the lords' cards (views.lordNumbers). */
function isLordCard(heading: string): heading is LordNumberCard {
  return (views.lordNumbers.order as readonly string[]).includes(heading);
}

/**
 * A measure of a card of the lords' file by the key the data gives it (views.lordNumbers; lordNumber). Throws
 * when the view holds no such card, or the card no such key.
 */
export function keyed(heading: string, key: LordNumberName): number {
  if (!isLordCard(heading)) throw new Error(`the data's view of the lords' cards holds no card "${heading}"`);
  return lordNumber(heading, key);
}

/** True when the data's view of the lords' cards holds the key on the card. */
export function hasKey(heading: string, key: LordNumberName): boolean {
  return isLordCard(heading) && lordNumberHas(heading, key);
}

/** A measure the data names (enemyCardNumber). */
export function named(heading: string, field: string, name: string): number {
  return enemyCardNumber(heading, field, name);
}

/** The first and the second place of a list: places, not numbers of the game. */
const FIRST = 0;
const SECOND = 1;
const THIRD = 2;
const FOURTH = 3;
const FIFTH = 4;
const SIXTH = 5;
export const PLACE = { FIRST, SECOND, THIRD, FOURTH, FIFTH, SIXTH } as const;

/** What every lord shares (ENEMIES-lords.md l.24 to l.46), for a land. */
export interface LordKit {
  land: number;
  /** l.26: the entrance, and the moment in it the field clears. */
  warningS: number;
  clearAtS: number;
  /** l.27: the ring's radius, how far inside it the locked rider must be, the lord's stand toward the gate. */
  ringR: number;
  insideL: number;
  standL: number;
  /** BALANCE-feel.md l.132: the stake and wall band outside the ring's floor; the ring's outer edge is ringR and this. */
  bandL: number;
  /** l.33: what every tell gains in the first pass through the loop of Phase I. */
  firstLoopExtraS: number;
  /** l.34: the grace after a hit of a lord. */
  hitGraceS: number;
  /** l.28: the depth of a travelling lane's head. */
  headDepthL: number;
  /** l.38: the phases, and the time of a break. */
  phases: number;
  breakS: number;
  /** l.40: how long he may walk up before the plain fallback takes the slot; the rest after a recovery. */
  approachS: number;
  restS: number;
  openBonus: number;
  /** l.41: a helper's life and its clearance from the rider. */
  helperLifeS: number;
  helperClearL: number;
  /** l.43: the death. */
  deathS: number;
  payoutLevels: number;
  bodyR: number;
  hurtR: number;
  walkLs: number;
  /** l.840: the length of one step of a lord's march, a weight transfer. */
  marchStepL: number;
  rideLs: number;
  riderBodyR: number;
  /** l.30: the room to answer. */
  reachMarginS: number;
  safeGapL: number;
  wayOutClearL: number;
  /** BALANCE.md l.263, l.1042: what a lord's strike is multiplied by in this land. */
  hitMult: number;
}

const cache = new WeakMap<SimData, Map<number, LordKit>>();

export function lordKit(data: SimData, land: number): LordKit {
  let byLand = cache.get(data);
  if (!byLand) cache.set(data, (byLand = new Map()));
  const have = byLand.get(land);
  if (have) return have;
  const n = (name: SettingName) => data.number(name);
  const kit: LordKit = {
    land,
    warningS: n('lord_entry_warning_s'),
    // Arrival: "`lord_arrival_s` = 900 s ... `lord_entry_warning_s` = 3.0 s ... At 1.0 s into the warning".
    clearAtS: keyed(SHARED_SPACE, 'clearAt_s'),
    // Arena: "at least 2 L inside (LR29) ... Radius is 8 L unless a card changes it".
    insideL: keyed(SHARED_SPACE, 'inside_L'),
    ringR: keyed(SHARED_SPACE, 'ring_L'),
    standL: named(SHARED_SPACE, 'Arena', 'to_L'),
    // BALANCE-feel.md l.132: "plus a `0.40 L` outer stake/wall band on each side ... lord ring `8 L` (`16.0 L`
    // floor / `16.8 L` outer)" (the data's view of the plan's words, DV15).
    bandL: proseNumber('boss_arena_band_L'),
    // Tell floors: "0.90 to 1.05 s ... never below 1.20 s. Add 0.20 s to every tell in the first pass".
    firstLoopExtraS: keyed(SHARED_SPACE, 'firstLoopExtra_s'),
    hitGraceS: n('lord_hit_grace_s'),
    headDepthL: n('lord_moving_head_depth_L'),
    phases: n('lord_phases'),
    breakS: n('lord_phase_break_s'),
    // Loops: "last 0.50 to 1.00 s ... Approach at Walk up to 1.2 s if needed".
    approachS: keyed(SHARED_PHASES, 'approach_s'),
    // "Use the exact evenly stepped base rest ... The table rounds the durations only for display" (l.767).
    restS: lordBaseRest(land),
    openBonus: n('open_bonus_lord'),
    helperLifeS: n('lord_helper_lifetime_s'),
    helperClearL: n('lord_helper_clearance_L'),
    deathS: n('lord_death_s'),
    payoutLevels: n('lord_payout_levels'),
    bodyR: n('enemy_lord_body_radius_L'),
    hurtR: n('enemy_lord_hurt_radius_L'),
    walkLs: n('speed_walk') * n('knight_ride_speed_L_s'),
    marchStepL: n('lord_march_step_L'),
    rideLs: n('knight_ride_speed_L_s'),
    riderBodyR: n('rider_body_radius_L'),
    reachMarginS: n('boss_reach_margin_s'),
    safeGapL: n('boss_safe_gap_L'),
    wayOutClearL: n('way_out_clear_L'),
    // BALANCE.md l.254 "Lands 1 to 3 are 1 in every row", l.263 the row of lands 4 to 8 and its own note
    // "(land 1: 1.08, LR58)": the data's view of the row by all eight lands (DV17, landMult), which throws
    // for a land the plan does not hold. No factor is fallen back to here.
    hitMult: landMult('lord_hit_land_mult', land),
  };
  byLand.set(land, kit);
  return kit;
}

/**
 * A lord's health (BALANCE.md l.178, l.269): hp_lord times the shared scaling (a boss's share of the level's
 * and the land's growth, as the two built bosses take it) times the land's lord_hp_land_mult, with the lever
 * lord_land_step (BALANCE.md l.1022, off).
 * PICK (BALANCE.md l.269 "times the shared scaling"): the shared scaling is the bosses' own line of l.242,
 * 1 + boss_scaling_share x (growth - 1), with no slot factor and no stronger form: a lord has neither.
 */
export function lordHealth(data: SimData, land: number, level: number): number {
  const n = (name: SettingName) => data.number(name);
  const growth = (1 + n('level_hp_step') * (level - 1)) * (1 + n('land_hp_step') * (land - 1));
  const mult = data.numbers('lord_hp_land_mult')[land - 1];
  if (mult === undefined) throw new Error(`lord_hp_land_mult holds no factor for land ${land}`);
  return n('hp_lord') * (1 + n('boss_scaling_share') * (growth - 1)) * mult * (1 + n('lord_land_step') * (land - 1));
}

/** The health a phase ends at: two notches on one bar (ENEMIES-lords.md l.38). */
export function gateHealth(maxHp: number, phase: number, phases: number): number {
  if (phase >= phases) return 0;
  // "Put two notches on one bar at lord_three_phase_gate_first_share = two thirds and
  // lord_three_phase_gate_second_share = one third of maximum health remaining" (l.38): the share by the plan's
  // own name of the gate, the gates in the plan's order.
  const gates = views.lordRules.gateShares.order;
  const name = gates[phase - 1];
  if (gates.length !== phases - 1 || name === undefined) throw new Error(`the plan names ${gates.length} gates of a lord; a fight of ${phases} phases has no gate at the end of phase ${phase}`);
  return maxHp * lordGateShare(name);
}

// ---------------------------------------------------------------------------------------------------
// A lord's own section

/** Number words of the plan's prose ("Two base Battering Rammers, cap two"): words of English, no numbers of the game. */
const COUNT_WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];

export function countWord(word: string): number {
  const at = COUNT_WORDS.indexOf(word.toLowerCase());
  if (at < 0) throw new Error(`"${word}" is no count the lords' reader knows`);
  return at;
}

export interface LordSection {
  land: number;
  name: string;
  /** The heading of his section card ("Borderland Keep: Castellan Vane"). */
  heading: string;
  /** The cards of each phase in order, by code (V1 ...), the plain fallback and the signature. */
  order: string[][];
  /**
   * The one-time card a phase begins with, by code; null for a phase with none (l.40 "any phase-entry card is
   * used once and does not stand in for the loop's last card"; the Sovereign's "II: F3 once to set the rim,
   * then F4, F2, F6", l.378).
   */
  entry: (string | null)[];
  fallback: string;
  signature: string;
  /**
   * True when his Fight order has him reset at a gate (Vane's "Reset in the gate-side half", l.54): the view
   * carries where (LordFight.reset, DV19), null for a lord who stands through his break.
   */
  resets: boolean;
  /** The heading of each attack card in the data, by its code. */
  cardHeading: Record<string, string>;
  /** The mount his first defeat opens (the catalogue's id) and the land (its number); null where the plan names none. */
  mount: DataId | null;
  opensLand: number | null;
}

/**
 * A lord's section: his fight's order, entry cards, plain fallback, signature, mount and land from the data's
 * view of the lords' fights (DV16, views.lordFights by the land's code), where the pipeline reads the plan's
 * words once; the headings from the levels' rows. No pattern over the plan's words stands here.
 */
/** The levels' row of a land that has a lord, and the land's code (LA1 to LA8), by which the views name it. */
function lordRow(land: number): { row: (typeof levels)[number] & { lord: NonNullable<(typeof levels)[number]['lord']> }; code: string } {
  const row = levels.find((l) => l.number === land);
  if (!row || !row.lord || row.code === undefined) throw new Error(`the data names no lord of land ${land}`);
  return { row: row as (typeof levels)[number] & { lord: NonNullable<(typeof levels)[number]['lord']> }, code: row.code };
}

export function lordSection(_data: SimData, land: number): LordSection {
  const { row, code: landCode } = lordRow(land);
  const fight = lordFightOfLand(landCode);
  if (fight.name !== row.lord.name) throw new Error(`the lord of ${landCode} is ${row.lord.name} by the levels and ${fight.name} by the lords' fights`);
  const heading = `${row.name}: ${row.lord.name}`;
  const cardHeading: Record<string, string> = {};
  for (const a of row.lord.attacks) cardHeading[a.code] = `${a.code}. ${a.heading}`;
  for (const code of [...fight.phases.flat(), ...fight.phaseEntry.filter((e): e is string => e !== null), fight.fallback, fight.signature]) {
    if (!cardHeading[code]) throw new Error(`${row.lord.name}'s fight order names ${code}, which is no card of his`);
  }
  const opens = fight.firstClear.opensLand;
  const next = opens === null ? undefined : levels.find((l) => l.code === opens);
  if (opens !== null && !next) throw new Error(`${row.lord.name}'s first clear opens ${opens}, which is no land of the levels`);
  return {
    land,
    name: row.lord.name,
    heading,
    order: fight.phases.map((loop) => [...loop]),
    entry: [...fight.phaseEntry],
    fallback: fight.fallback,
    signature: fight.signature,
    resets: fight.reset !== null,
    cardHeading,
    mount: fight.firstClear.mount,
    opensLand: next ? next.number : null,
  };
}

/**
 * A lord's helpers from the same view: the body by its id, the most alive at once and the rest after a call;
 * null for a lord who calls none. `name` is the body's shown name in the catalogue, read by the id.
 */
export function lordHelpers(data: SimData, land: number): { name: string; body: DataId; cap: number; postCallRestS: number } | null {
  const { row, code: landCode } = lordRow(land);
  const helpers = lordFightOfLand(landCode).helpers;
  if (helpers === null) return null;
  let name: string | undefined;
  for (const group of Object.values(data.tables.catalogue)) {
    const shown = group.items[helpers.body]?.['Shown name']?.raw;
    if (shown !== undefined) name = shown;
  }
  if (name === undefined) throw new Error(`the catalogue shows no name for ${helpers.body}, the helpers of ${row.lord.name}`);
  return { name, body: helpers.body, cap: helpers.cap, postCallRestS: helpers.postCallRest_s };
}

/** The damage of a class of a lord's strike on this level before armour (Hazard.raw). */
export function lordRaw(data: SimData, kit: LordKit, level: number, cls: 'Graze' | 'Hit' | 'Heavy' | 'Crushing'): number {
  const n = (name: SettingName) => data.number(name);
  // The class's number of land 1, level 1 times the level's and the land's damage steps, as the two built
  // bosses and the rider read a class (src/sim/boss/index.ts rawOf; src/sim/rider/index.ts classDamage), times
  // the lord's own factor of the land (BALANCE.md l.263).
  return n(cls.toLowerCase() as SettingName) * (1 + n('level_dmg_step') * (level - 1)) * (1 + n('land_dmg_step') * (kit.land - 1)) * kit.hitMult;
}
