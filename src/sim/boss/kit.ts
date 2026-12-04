// The numbers of the two fights of Phase 1, each read from the data by its name. Nothing is typed here.
//
// Where they come from:
// - the settings of the plan (src/data/settings.json), through ctx.data;
// - the card "Giant Hook, inherited giant Swarmer move" of ENEMIES-behaviours.md, by the data's view of the
//   enemy cards' named measures (enemyCardNumber);
// - the kit cards B1, B2, B3 and G1 of ENEMIES-bosses.md, by the data's view of the kit cards (kitCardNumber,
//   kitCardDurationS);
// - two values the plan holds only in its words, by the data's view of them (proseNumber): the moment the
//   field clears and the thickness of a travelling band;
// - the two entry times of LR108 and the step by which the Quake's gap turns (ENEMIES-bosses.md l.280), by
//   the data's view of the plan's words (proseNumber: boss_entry_s, giant_entry_s,
//   breaker.quake.gap_turn_step_deg);
// - the helper cap of card G1 (ENEMIES-bosses.md l.627), by the data's view of the kit cards
//   (kitCardNumber('G1', 'When', 'cap')).
// The stand-in kit-from-plan.json, which held what the data did not name, is gone: every number is the data's.
import { enemyCardNumber, inheritedAttackNumber, kitCardDurationS, kitCardNumber, kitNumber, proseNumber } from '../../data/index';
import type { SettingName } from '../../data/index';
import type { DamageClass, DataId, SimData } from '../contract/index';

/** One turn in degrees: a unit of angle, not a number of the game. */
const DEG_PER_TURN = 360;
const RAD_PER_DEG = (Math.PI * 2) / DEG_PER_TURN;

/** A length of angle of the plan, written in degrees, in radians. */
export function rad(deg: number): number {
  return deg * RAD_PER_DEG;
}

/** `role`: a role of the kit played through the seam of role.ts (the Skylord, the Warlord, the Runner); the frame keeps the fight, the role its loop. */
export type BossKind = 'giant' | 'breaker' | 'role';

/** One attack of a loop: its times in seconds and the class of its hit. */
export interface AttackTimes {
  /** The attack's name on its card. */
  name: string;
  /**
   * The code of its card, as Hazard.card and EnemyAct.card hold it (the contract's H8): a kit card's code;
   * for an enemy's card the plan's heading, the key the data's attack cards are read by (src/data/attack-cards.ts).
   */
  code: string;
  tellS: number;
  /** For a charge the strike's length follows the lane: null here. */
  strikeS: number | null;
  recoveryS: number;
  class: DamageClass;
  /** True when the recovery is open (the opening bonus). */
  openRecovery: boolean;
}

/** A lane a giant lunges along: its length and its width, and how deep the leading body is that hurts. */
export interface LungeLane {
  longL: number;
  wideL: number;
  deepL: number;
}

export interface Kit {
  /** The warning. */
  warningS: number;
  clearAtS: number;
  ringR: number;
  /** The loop. */
  restS: number;
  openingS: number;
  firstLoopExtraTellS: number;
  reviveRestS: number;
  /** Walk, in L a second, and the leading edge of a travelling body. */
  walkLs: number;
  /** The gaits a giant's card can name (giantGait), each in L a second: `speed_slow`, `speed_walk`, `speed_run` of the riding speed. */
  gaitLs: Record<Gait, number>;
  /** A ground body's feelers (BALANCE-feel.md l.331): how far ahead they run, in L, and how many they are. */
  feelerAheadL: number;
  feelerRays: number;
  leadingEdgeL: number;
  /** The way-out check (LR29): the rider's plain riding speed, the margin off the tell, the widths. */
  rideLs: number;
  reachMarginS: number;
  safeGapL: number;
  wayOutClearL: number;
  helperClearanceL: number;
  giant: {
    entryS: number;
    bodyR: number;
    hurtR: number;
    openBonus: number;
    hook: AttackTimes & { reachL: number; halfAngle: number; rangeL: number };
    warcry: AttackTimes & { radiusL: number; bandL: number };
    helperCap: number;
    /** The Giant Pack Flanker's inherited move, the Giant Cut-in: one lane; strikeS is the time of a whole lane. */
    cutin: AttackTimes & LungeLane & { fromL: number; toL: number; leadS: number; leadCapL: number };
    /**
     * Its added attack, the Pounce Chain (card G2): `lanes` lanes, each told for tellS; strikeS is the time of
     * one whole lunge and crouchS the time it crouches between two.
     */
    pounce: AttackTimes & LungeLane & { fromL: number; toL: number; lanes: number; crouchS: number };
    /** The Giant Charger's inherited move, the Giant Ram: one lane; strikeS is the time of a whole lane. */
    ram: AttackTimes & LungeLane & { fromL: number; toL: number };
    /**
     * Its added attack, the Wall Breaker (card G3): the Giant Ram's lane, and at its end a ring of ringR that
     * hurts for ringS when the run is over. No far end of its range: the rider is fromL away or more.
     */
    wallbreaker: AttackTimes & LungeLane & { fromL: number; ringR: number; ringS: number };
    /** The Giant Heavy's inherited move, the Giant Shield Shove: a fan from the body's front, as the Giant Hook's. */
    shove: AttackTimes & { reachL: number; halfAngle: number; rangeL: number };
    /**
     * Its added attack, the Bulwark Slam (card G4): a band bandL thick that grows from innerL to outerL round
     * the giant, with a gap `gap` wide behind it; tried with the rider within withinL. Its recovery is open
     * from the half behind the giant only.
     */
    bulwark: AttackTimes & { withinL: number; innerL: number; outerL: number; bandL: number; gap: number };
    /**
     * The Giant Heavy's guard, the Heavy Shieldbearer's made large (ENEMIES-behaviours.md l.163; ENEMIES-bosses.md
     * l.612, LR74): half the arc of its front in radians, and the share of a direct frontal hit it lets through.
     */
    guard: { half: number; mult: number };
  };
  breaker: {
    entryS: number;
    bodyR: number;
    hurtR: number;
    openBonus: number;
    charge: AttackTimes & { lengthL: number; paceLs: number; rangeMinL: number };
    smash: AttackTimes & { rangeL: number; radiusL: number; offsetL: number };
    quake: AttackTimes & { innerL: number; outerL: number; bandL: number; gap: number; gapOffset: number; gapTurnStep: number };
    /** The stronger form's added attack (card B4): two runs of the Charge's lane and pace; recoveryS is its skid. */
    twin: AttackTimes;
    wallStunS: number;
  };
}

/** The heading of the Giant Swarmer's inherited move, as the plan writes it (ENEMIES-behaviours.md). */
const GIANT_HOOK = 'Giant Hook, inherited giant Swarmer move';

function giantHook(): Kit['giant']['hook'] {
  const of = (field: string, name: string) => enemyCardNumber(GIANT_HOOK, field, name);
  return {
    name: 'Giant Hook',
    code: GIANT_HOOK,
    tellS: of('Tell', 'duration_s'),
    strikeS: of('Strike', 'duration_s'),
    recoveryS: of('Recovery', 'duration_s'),
    // ENEMIES-bosses.md, the giants' table: "Hook: Cone ... Hit".
    class: 'Hit',
    openRecovery: false,
    reachL: of('Strike', 'cone_L'),
    // The card names the cone by its full angle (ENEMIES-behaviours.md, Hook: "55-degree full Cone").
    halfAngle: rad(of('Strike', 'angle_deg')) / 2,
    rangeL: of('When', 'within_L'),
  };
}

/** The heading of the Giant Pack Flanker's inherited move, as the plan writes it (ENEMIES-behaviours.md l.150). */
const GIANT_CUT_IN = 'Giant Cut-in, inherited giant Pack Flanker move';

function giantCutIn(): Kit['giant']['cutin'] {
  const of = (field: string, name: string) => enemyCardNumber(GIANT_CUT_IN, field, name);
  return {
    name: 'Giant Cut-in',
    code: GIANT_CUT_IN,
    tellS: of('Tell', 'duration_s'),
    strikeS: of('Strike', 'for_s'),
    recoveryS: of('Recovery', 'duration_s'),
    // ENEMIES-bosses.md, the giants' table: "Cut-in: Charge lane ... Hit".
    class: 'Hit',
    openRecovery: false,
    longL: of('Strike', 'long_L'),
    wideL: of('Strike', 'wide_L'),
    deepL: of('Strike', 'deep_L'),
    // The When at giant size, by the data's own names of it (DV21): the manager's addendum 010, rule 1 ("At
    // giant size the inherited rush has no near end"), is the data's override of the row's near end.
    fromL: proseNumber('giant_cut_in_from_L'),
    toL: proseNumber('giant_cut_in_to_L'),
    // "aim at the capped predicted intercept as Cut-in" (l.152): the regular's lead (l.125).
    leadS: proseNumber('flanker_lead_time_s'),
    leadCapL: proseNumber('flanker_lead_cap_L'),
  };
}

function giantPounce(cutin: Kit['giant']['cutin']): Kit['giant']['pounce'] {
  return {
    name: 'Pounce Chain',
    code: 'G2',
    tellS: kitCardNumber('G2', 'Tell', 'for_s'),
    // "each 2.25 L in 0.30 s (... `giant.pounce.travel_s` = 0.30)": the card's own time, which is the setting's.
    strikeS: kitCardNumber('G2', 'Strike', 'in_s'),
    recoveryS: kitCardDurationS('G2', 'Recovery'),
    // Card G2: "Hit each"; "Recovery, 1.0 s: ... Open."
    class: 'Hit',
    openRecovery: true,
    longL: kitCardNumber('G2', 'Tell', 'long_L'),
    wideL: kitCardNumber('G2', 'Tell', 'wide_L'),
    // PICK (card G2 gives its lanes a width and a length and no depth of the body that hurts; ENEMIES-bosses.md
    // l.608 "Their inherited moves use the giant-size rows written by the behaviours part"): the leading body
    // of a lunge is as deep as the Giant Cut-in's, the same body on the same lane.
    deepL: cutin.deepL,
    fromL: kitCardNumber('G2', 'When', 'from_L'),
    toL: kitCardNumber('G2', 'When', 'to_L'),
    // "three Charge lanes" (ENEMIES-bosses.md l.638): the data's name of the card's count (DV20).
    lanes: kitNumber('G2', 'Tell', 'count'),
    crouchS: kitCardNumber('G2', 'Timeline', 'for_s'),
  };
}

/** The heading of the Giant Charger's inherited move, as the plan writes it (ENEMIES-behaviours.md l.225). */
const GIANT_RAM = 'Giant Ram, inherited giant Telegraphed Charger move';

/**
 * The Giant Ram (ENEMIES-behaviours.md l.225 to l.234; l.229 "4.80 L in 0.70 s, 1.90 L wide and leading depth
 * 1.90 L"): the lane's length and the depth of the leading body are the data's names of the inherited move
 * (DV20: laneLength_L, frontDepth_L); the rest the card names itself.
 */
function giantRam(): Kit['giant']['ram'] {
  const of = (field: string, name: string) => enemyCardNumber(GIANT_RAM, field, name);
  return {
    name: 'Giant Ram',
    code: GIANT_RAM,
    tellS: of('Tell', 'time_s'),
    strikeS: of('Strike', 'in_s'),
    recoveryS: of('Recovery', 'duration_s'),
    // ENEMIES-behaviours.md l.229: "Heavy once on overlap during travel"; l.230 "No bonus damage during normal recovery".
    class: 'Heavy',
    openRecovery: false,
    longL: inheritedAttackNumber(GIANT_RAM, 'laneLength_L'),
    wideL: of('Strike', 'wide_L'),
    deepL: inheritedAttackNumber(GIANT_RAM, 'frontDepth_L'),
    // The When at giant size, by the data's own names of it (DV21; addendum 010, rule 1, as the Cut-in's).
    fromL: proseNumber('giant_ram_from_L'),
    toL: proseNumber('giant_ram_to_L'),
  };
}

/** The heading of the Giant Heavy's inherited move, as the plan writes it (ENEMIES-behaviours.md l.188). */
const GIANT_SHIELD_SHOVE = 'Giant Shield Shove, inherited giant Heavy Shieldbearer move';

/** The Giant Shield Shove (ENEMIES-behaviours.md l.188 to l.197). */
function giantShove(): Kit['giant']['shove'] {
  const of = (field: string, name: string) => enemyCardNumber(GIANT_SHIELD_SHOVE, field, name);
  return {
    name: 'Giant Shield Shove',
    code: GIANT_SHIELD_SHOVE,
    tellS: of('Tell', 'duration_s'),
    strikeS: of('Strike', 'duration_s'),
    recoveryS: of('Recovery', 'duration_s'),
    // ENEMIES-behaviours.md l.193 "Hit once"; l.194 "damage is not multiplied".
    class: 'Hit',
    openRecovery: false,
    reachL: of('Strike', 'long_L'),
    // The card names the cone by its whole angle (l.193 "70-degree stationary Cone").
    halfAngle: rad(of('Strike', 'angle_deg')) / 2,
    rangeL: of('When', 'within_L'),
  };
}

/** The Bulwark Slam (card G4, ENEMIES-bosses.md l.655 to l.662). */
function giantBulwark(): Kit['giant']['bulwark'] {
  const of = (field: string, name: string) => kitCardNumber('G4', field, name);
  return {
    name: 'Bulwark Slam',
    code: 'G4',
    // "filling 1.0 s"; "Wind-up, 1.0 s".
    tellS: of('Tell', 'filling_s'),
    strikeS: of('Strike', 'duration_s'),
    recoveryS: kitCardDurationS('G4', 'Recovery'),
    // Card G4: "the band grows from 1 to 4 L. Heavy."; "Recovery, 1.0 s: ... Open from behind only".
    class: 'Heavy',
    openRecovery: true,
    withinL: of('When', 'within_L'),
    innerL: of('Strike', 'from_L'),
    outerL: of('Strike', 'to_L'),
    bandL: of('Tell', 'thick_L'),
    gap: rad(of('Tell', 'wide_deg')),
  };
}

function giantWallBreaker(ram: Kit['giant']['ram']): Kit['giant']['wallbreaker'] {
  return {
    name: 'Wall Breaker',
    code: 'G3',
    // "both fill together over 1.1 s"; "Wind-up, 1.1 s".
    tellS: kitCardNumber('G3', 'Tell', 'over_s'),
    // "it runs the 4.8 L lane in 0.7 s".
    strikeS: kitCardNumber('G3', 'Strike', 'in_s'),
    recoveryS: kitCardDurationS('G3', 'Recovery'),
    // Card G3: "leading edge Heavy ... the end ring hurts, Heavy"; "Recovery, 1.2 s: ... Open."
    class: 'Heavy',
    openRecovery: true,
    longL: kitCardNumber('G3', 'Tell', 'long_L'),
    wideL: kitCardNumber('G3', 'Tell', 'wide_L'),
    // PICK (card G3 gives its lane a width and a length and no depth of the body that hurts; l.650 "a travel
    // attack, the inherited Giant Ram's length and time"): the leading body is as deep as the Giant Ram's.
    deepL: ram.deepL,
    // "the rider is 3 L or more away" (ENEMIES-bosses.md l.647): the data's name (DV20).
    fromL: kitNumber('G3', 'When', 'from_L'),
    ringR: kitCardNumber('G3', 'Tell', 'radius_L'),
    // "the end ring hurts, Heavy, 0.15 s" (l.650): the data's name (DV20).
    ringS: kitNumber('G3', 'Strike', 'ring_s'),
  };
}

const cache = new WeakMap<SimData, Map<number, Kit>>();

/** The kit of the fights of a land (the rest between attacks is the land's: boss_rest_by_land_s). */
export function kitOf(data: SimData, land: number): Kit {
  let byLand = cache.get(data);
  if (!byLand) {
    byLand = new Map();
    cache.set(data, byLand);
  }
  const kept = byLand.get(land);
  if (kept) return kept;
  const n = (name: SettingName) => data.number(name);
  const rest = data.numbers('boss_rest_by_land_s')[land - 1];
  if (rest === undefined) throw new Error(`boss_rest_by_land_s holds no rest for land ${land}`);
  const cutin = giantCutIn();
  const ram = giantRam();
  const kit: Kit = {
    warningS: n('boss_warning_s'),
    clearAtS: proseNumber('boss_warning_field_clears_at_s'),
    ringR: n('boss_arena_radius_L'),
    restS: rest,
    openingS: n('boss_opening_s'),
    firstLoopExtraTellS: n('boss_first_loop_extra_tell_s'),
    reviveRestS: n('revive_boss_rest_s'),
    walkLs: n('speed_walk') * n('knight_ride_speed_L_s'),
    gaitLs: {
      slow: n('speed_slow') * n('knight_ride_speed_L_s'),
      walk: n('speed_walk') * n('knight_ride_speed_L_s'),
      run: n('speed_run') * n('knight_ride_speed_L_s'),
    },
    feelerAheadL: proseNumber('ground_enemy_feeler_ahead_L'),
    feelerRays: proseNumber('ground_enemy_feeler_rays'),
    leadingEdgeL: n('boss_leading_edge_L'),
    rideLs: n('knight_ride_speed_L_s'),
    reachMarginS: n('boss_reach_margin_s'),
    safeGapL: n('boss_safe_gap_L'),
    wayOutClearL: n('way_out_clear_L'),
    helperClearanceL: n('boss_helper_clearance_L'),
    giant: {
      entryS: proseNumber('giant_entry_s'),
      bodyR: n('enemy_giant_body_radius_L'),
      hurtR: n('enemy_giant_hurt_radius_L'),
      openBonus: n('open_bonus_giant'),
      hook: giantHook(),
      warcry: {
        name: 'Warcry Rally',
        code: 'G1',
        tellS: kitCardNumber('G1', 'Tell', 'filling_s'),
        strikeS: kitCardDurationS('G1', 'Strike'),
        recoveryS: kitCardDurationS('G1', 'Recovery'),
        // ENEMIES-bosses.md, card G1: "the band grows to 2.5 L. Hit".
        class: 'Hit',
        openRecovery: false,
        radiusL: kitCardNumber('G1', 'Tell', 'to_L'),
        bandL: proseNumber('travelling_band_thick_L'),
      },
      // The manager's ruling of Dec 2, 7:29 PM MT: the giant's cap is card G1's own number (ENEMIES-bosses.md
      // l.627 "calls up to 6 of its own regular kind (cap 6)"), not boss_helper_cap, which is six numbers by
      // role (l.107).
      helperCap: kitCardNumber('G1', 'When', 'cap'),
      cutin,
      pounce: giantPounce(cutin),
      ram,
      wallbreaker: giantWallBreaker(ram),
      shove: giantShove(),
      bulwark: giantBulwark(),
      // PICK (ENEMIES-behaviours.md l.163 gives the regular an arc of 100 degrees and its tougher tier one of
      // 120; ENEMIES-bosses.md l.612, LR74, makes the giant of the regular and names no tier of it;
      // game-plan/boss-cards/LA4-scorched-wastes.md l.246 writes 100 degrees on the Golem's own card): every
      // giant made of the Heavy carries the plain arc, on every level. To undo: read the tier's name here.
      guard: { half: rad(proseNumber('heavy_shieldbearer_GuardArc_deg')) / 2, mult: proseNumber('GuardMultiplier') },
    },
    breaker: {
      entryS: proseNumber('boss_entry_s'),
      bodyR: n('enemy_boss_body_radius_L'),
      hurtR: n('enemy_boss_hurt_radius_L'),
      openBonus: n('open_bonus_boss'),
      charge: {
        name: 'Breaker Charge',
        code: 'B1',
        tellS: n('breaker.charge.tell_s'),
        strikeS: null,
        recoveryS: kitCardDurationS('B1', 'Recovery'),
        // ENEMIES-bosses.md, card B1: "Only its leading edge hurts ... Heavy".
        class: 'Heavy',
        openRecovery: false,
        lengthL: n('breaker.charge.length_L'),
        paceLs: n('breaker.charge.pace_L_per_s'),
        rangeMinL: n('breaker.charge.range_min_L'),
      },
      smash: {
        name: 'Overhead Smash',
        code: 'B2',
        tellS: n('breaker.smash.tell_s'),
        strikeS: kitCardDurationS('B2', 'Strike'),
        recoveryS: kitCardDurationS('B2', 'Recovery'),
        // Card B2: "the whole ring hurts at once. Heavy"; its recovery is open.
        class: 'Heavy',
        openRecovery: true,
        rangeL: n('breaker.smash.range_L'),
        radiusL: kitCardNumber('B2', 'Tell', 'radius_L'),
        offsetL: kitCardNumber('B2', 'Tell', 'centredInFront_L'),
      },
      quake: {
        name: 'Quake Stomp',
        code: 'B3',
        tellS: n('breaker.quake.tell_s'),
        strikeS: kitCardDurationS('B3', 'Strike'),
        recoveryS: kitCardDurationS('B3', 'Recovery'),
        // Card B3: "Only the band hurts, and only where it is at that moment. Hit".
        class: 'Hit',
        openRecovery: false,
        innerL: kitCardNumber('B3', 'Strike', 'from_L'),
        outerL: kitCardNumber('B3', 'Strike', 'to_L'),
        bandL: kitCardNumber('B3', 'Strike', 'thick_L'),
        gap: rad(n('breaker.quake.gap_deg')),
        gapOffset: rad(n('breaker.quake.gap_offset_deg')),
        gapTurnStep: rad(proseNumber('breaker.quake.gap_turn_step_deg')),
      },
      twin: {
        name: 'Twin Charge',
        code: 'B4',
        tellS: n('breaker.twin.tell_s'),
        strikeS: null,
        // The skid after the second run (ENEMIES-bosses.md l.296 "Otherwise a 0.9 s skid after the second run"),
        // by its name in the view of the numbers of the kit cards.
        recoveryS: kitNumber('B4', 'Recovery', 'skid_s'),
        // ENEMIES-bosses.md, card B4: "two runs at B1's pace ..., leading edge only. Heavy".
        class: 'Heavy',
        openRecovery: false,
      },
      wallStunS: n('breaker.wall_stun_s'),
    },
  };
  byLand.set(land, kit);
  return kit;
}

/** A two-boss level has two fights: a count of a list, not a number of the game. */
const FIGHTS_OF_A_TWO_BOSS_LEVEL = 2;

/** The health of the boss of a fight of a level (BALANCE.md l.177, l.232, l.242, l.946, l.960; ruling O8). */
export function bossHealth(data: SimData, levelId: `LA${number}.${number}`, fight: number): number {
  const level = data.level(levelId);
  const row = level.fights[fight];
  if (!row) throw new Error(`The level ${levelId} has no fight ${fight}`);
  const n = (name: SettingName) => data.number(name);
  // The level's and the land's growth; a boss takes boss_scaling_share of it and none of the clock's.
  const growth = (1 + n('level_hp_step') * (level.level - 1)) * (1 + n('land_hp_step') * (level.land - 1));
  const slots = data.numbers('boss_slot_mult');
  const slot = slots[Math.min(fight, slots.length - 1)]!;
  let hp = n('hp_boss') * (1 + n('boss_scaling_share') * (growth - 1)) * slot;
  if (row.row.strongerForm) hp *= n('strong_boss_mult');
  // "in a two-boss level (levels 1 and 2) the last boss is the second, x1.5 and then x1.35" (LR88).
  // PICK (BALANCE.md l.177): the two-boss level is told by the count of its fights, not by the level numbers
  // 1 and 2 of the setting's name: in every land the levels 1 and 2 are the ones with two fights.
  if (row.last && level.fights.length === FIGHTS_OF_A_TWO_BOSS_LEVEL) hp *= n('last_boss_hp_mult_l12');
  // Ruling O8: a giant is the Boss class times giant_hp_share.
  if (row.row.giantOf && row.row.giantOf.length > 0) hp *= n('giant_hp_share');
  return hp;
}

/**
 * The data id of a body of a land by the name the plan shows for it: the id of its row in the plan's catalogue
 * (the rows of one land hold each shown name once). A body's `body` and a SpawnRequest's are this id, not the
 * shown name. Throws when the catalogue holds no such row: a body without its id cannot be drawn or looked up.
 */
export function bodyIdOf(data: SimData, land: number, name: string): DataId {
  const code = data.tables.rosters.find((l) => l.number === land)?.code;
  for (const group of Object.values(data.tables.catalogue)) {
    for (const id of group.order) {
      const item = group.items[id]!;
      if (item['Land']?.raw === code && item['Shown name']?.raw === name) return id;
    }
  }
  throw new Error(`The catalogue holds no body "${name}" of land ${land}`);
}

/**
 * The giants that are built, by the regular they are made of (ENEMIES-bosses.md l.606, l.610 to l.613): the
 * role's name as the level's row writes it.
 */
export const GIANTS = ['Swarmer', 'Pack Flanker', 'Charger', 'Heavy'] as const;
export type GiantOf = (typeof GIANTS)[number];

/** A gait a giant's card names: the plan's Slow, Walk and Run (`speed_slow`, `speed_walk`, `speed_run`). */
export type Gait = 'slow' | 'walk' | 'run';

/**
 * The gait each giant's card names, by land and by the regular the giant is made of (the lead's ruling of
 * Dec 4, 2026, 5:42 AM MT, point 5: "The card's gait where a card names one (LA4 l.246 the Golem at Slow,
 * l.225 the Jackal at Run, l.204 the Skitterer at Walk); where a card names none, Walk as today"; the
 * manager's BUILD-48). A word of the card, no number: its line of body and gait in game-plan/boss-cards/.
 * Which cards name one, the lead's ruling of Dec 4, 2026, 7:17 AM MT: "a card names a gait where its
 * body-and-gait line carries one of the four gait words, in small letters as in capitals. So lands 2, 3 and 4
 * as you read them; in land 1 the Giant Gargoyle Hound (LA1 l.201, runs at the rider in a crouched lope)
 * takes Run and the two that walk stay at Walk; in land 7 the giant of l.220 takes Run and the two that walk
 * stay at Walk; land 8 stays at Walk; lands 5 and 6 name none and stay at Walk as today."
 * tests/sim/boss/giant-gait.test.ts reads every giant's card and holds this table to the cards.
 */
const GIANT_GAITS: Partial<Record<number, Partial<Record<GiantOf, Gait>>>> = {
  // LA1-borderland-keep.md l.188 "Walks at the rider", l.201 "runs at the rider in a crouched lope", l.214
  // "Walks heavily".
  1: { Swarmer: 'walk', 'Pack Flanker': 'run', Charger: 'walk' },
  // LA2-blackwood-weald.md l.186 "jerky Walk", l.196 "wide Run arcs", l.205 "Slow shuffling square steps".
  2: { Swarmer: 'walk', 'Pack Flanker': 'run', Heavy: 'slow' },
  // LA3-blighted-mire.md l.187 "shuffling Walk", l.196 "Run by drawing tail to mouth", l.206 "Slow wade".
  3: { Swarmer: 'walk', 'Pack Flanker': 'run', Heavy: 'slow' },
  // LA4-scorched-wastes.md l.204 "Travels at Walk", l.225 "Travels at Run", l.246 "Travels at Slow".
  4: { Swarmer: 'walk', 'Pack Flanker': 'run', Heavy: 'slow' },
  // LA5-frostpeak-pass.md l.173, l.187, l.201 and LA6-ashen-citadel.md l.172, l.186, l.200 name none.
  // LA7-gloaming-glade.md l.207 "Walks at the rider", l.220 "runs in a low springing lope", l.234 "Walks at
  // the rider".
  7: { Swarmer: 'walk', 'Pack Flanker': 'run', Heavy: 'walk' },
  // LA8-dawnreach-terrace.md l.212 "Walks at the rider", l.239 "it walks with the lance braced"; l.226, the
  // Giant Brazen Eye-Wheel, "rolls upright at the rider" and names none.
  8: { Swarmer: 'walk', Charger: 'walk' },
};

/** The gait a giant's card names; Walk where its card names none. */
export function giantGait(land: number, giant: GiantOf): Gait {
  return GIANT_GAITS[land]?.[giant] ?? 'walk';
}

/** Which giant a row of a level names: the first of its roles that is built; null where none is. */
export function giantOf(row: { giantOf?: string[] }): GiantOf | null {
  for (const name of row.giantOf ?? []) {
    const built = GIANTS.find((g) => g === name);
    if (built !== undefined) return built;
  }
  return null;
}

/** Which loop a fight of the level's list plays; null where it is not built. */
export function kindOf(row: { giantOf?: string[]; role?: string }): BossKind | null {
  if (giantOf(row) !== null) return 'giant';
  if (row.role === 'Breaker') return 'breaker';
  return null;
}
