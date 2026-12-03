// The numbers of the two fights of Phase 1, each read from the data by its name. Nothing is typed here.
//
// Where they come from:
// - the settings of the plan (src/data/settings.json), through ctx.data;
// - the card "Giant Hook, inherited giant Swarmer move" of ENEMIES-behaviours.md (src/data/enemy-cards.json:
//   the measures of its fields Tell, Strike, Recovery and When);
// - the kit cards' own numbers, for which src/data/ holds no view yet: the stand-in kit-from-plan.json beside
//   this file (made from the lines of game-plan/ by tests/sim/boss/plan-kit.ts, kept true by a test). Every
//   read of it goes through `plan()` below: when the lead mails the name of the data view, swap that one
//   function.
import type { CardField, SettingName } from '../../data/index';
import type { DamageClass, SimData } from '../contract/index';
import kitFromPlan from './kit-from-plan.json';

/** One turn in degrees: a unit of angle, not a number of the game. */
const DEG_PER_TURN = 360;
const RAD_PER_DEG = (Math.PI * 2) / DEG_PER_TURN;

/** A length of angle of the plan, written in degrees, in radians. */
export function rad(deg: number): number {
  return deg * RAD_PER_DEG;
}

/** The ONE place the stand-in is read (see the head of this file). */
function plan(name: keyof typeof kitFromPlan.values): number {
  return kitFromPlan.values[name].value;
}

export type BossKind = 'giant' | 'breaker';

/** One attack of a loop: its times in seconds and the class of its hit. */
export interface AttackTimes {
  /** The attack's name on its card. */
  name: string;
  tellS: number;
  /** For a charge the strike's length follows the lane: null here. */
  strikeS: number | null;
  recoveryS: number;
  class: DamageClass;
  /** True when the recovery is open (the opening bonus). */
  openRecovery: boolean;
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
  leadingEdgeL: number;
  helperClearanceL: number;
  killProcShare: number;
  giant: {
    entryS: number;
    bodyR: number;
    hurtR: number;
    openBonus: number;
    hook: AttackTimes & { reachL: number; halfAngle: number; rangeL: number };
    warcry: AttackTimes & { radiusL: number; bandL: number };
    helperCap: number;
  };
  breaker: {
    entryS: number;
    bodyR: number;
    hurtR: number;
    openBonus: number;
    charge: AttackTimes & { lengthL: number; paceLs: number; rangeMinL: number };
    smash: AttackTimes & { rangeL: number; radiusL: number; offsetL: number };
    quake: AttackTimes & { innerL: number; outerL: number; bandL: number; gap: number; gapOffset: number };
    wallStunS: number;
    wrongFoot: { turn: number; windowS: number; openS: number };
  };
}

/** The measure of a unit in a field of a card; throws when the card does not give exactly what is asked. */
function measure(field: CardField | undefined, unit: string, what: string): number {
  const found = field?.measures.filter((m) => m.unit === unit) ?? [];
  if (found.length !== 1) throw new Error(`The card Giant Hook gives ${found.length} measures in ${unit} for ${what}; one is needed`);
  return found[0]!.value;
}

function giantHook(data: SimData): Kit['giant']['hook'] {
  const cards = data.tables.enemyCards.filter((c) => c.heading.startsWith('Giant Hook'));
  if (cards.length !== 1) throw new Error(`The data holds ${cards.length} cards named Giant Hook; one is needed`);
  const f = cards[0]!.fields;
  return {
    name: 'Giant Hook',
    tellS: measure(f['Tell'], 's', 'the tell'),
    strikeS: measure(f['Strike'], 's', 'the strike'),
    recoveryS: measure(f['Recovery'], 's', 'the recovery'),
    // ENEMIES-bosses.md, the giants' table: "Hook: Cone ... Hit".
    class: 'Hit',
    openRecovery: false,
    reachL: measure(f['Strike'], 'L', 'the reach of the cone'),
    // The card names the cone by its full angle (ENEMIES-behaviours.md, Hook: "55-degree full Cone").
    halfAngle: rad(measure(f['Strike'], 'degree', 'the angle of the cone')) / 2,
    rangeL: measure(f['When'], 'L', 'the range at which it is tried'),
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
  const kit: Kit = {
    warningS: n('boss_warning_s'),
    clearAtS: plan('warning.clear_at_s'),
    ringR: n('boss_arena_radius_L'),
    restS: rest,
    openingS: n('boss_opening_s'),
    firstLoopExtraTellS: n('boss_first_loop_extra_tell_s'),
    reviveRestS: n('revive_boss_rest_s'),
    walkLs: n('speed_walk') * n('knight_ride_speed_L_s'),
    leadingEdgeL: n('boss_leading_edge_L'),
    helperClearanceL: n('boss_helper_clearance_L'),
    killProcShare: n('boss_kill_proc_every_share'),
    giant: {
      entryS: plan('giant.entry_s'),
      bodyR: n('enemy_giant_body_radius_L'),
      hurtR: n('enemy_giant_hurt_radius_L'),
      openBonus: n('open_bonus_giant'),
      hook: giantHook(data),
      warcry: {
        name: 'Warcry Rally',
        tellS: plan('giant.warcry.tell_s'),
        strikeS: plan('giant.warcry.strike_s'),
        recoveryS: plan('giant.warcry.recovery_s'),
        // ENEMIES-bosses.md, card G1: "the band grows to 2.5 L. Hit".
        class: 'Hit',
        openRecovery: false,
        radiusL: plan('giant.warcry.radius_L'),
        bandL: plan('shared.band_L'),
      },
      // PICK (ENEMIES-bosses.md l.105, l.627): the data holds boss_helper_cap as one number, and it is the
      // Giant Swarmer's cap ("cap 6"). The caps of the other roles are not in the data; the Breaker calls none
      // by its kit, so nothing reads one for it.
      helperCap: n('boss_helper_cap'),
    },
    breaker: {
      entryS: plan('boss.entry_s'),
      bodyR: n('enemy_boss_body_radius_L'),
      hurtR: n('enemy_boss_hurt_radius_L'),
      openBonus: n('open_bonus_boss'),
      charge: {
        name: 'Breaker Charge',
        tellS: n('breaker.charge.tell_s'),
        strikeS: null,
        recoveryS: plan('breaker.charge.recovery_s'),
        // ENEMIES-bosses.md, card B1: "Only its leading edge hurts ... Heavy".
        class: 'Heavy',
        openRecovery: false,
        lengthL: n('breaker.charge.length_L'),
        paceLs: n('breaker.charge.pace_L_per_s'),
        rangeMinL: n('breaker.charge.range_min_L'),
      },
      smash: {
        name: 'Overhead Smash',
        tellS: n('breaker.smash.tell_s'),
        strikeS: plan('breaker.smash.strike_s'),
        recoveryS: plan('breaker.smash.recovery_s'),
        // Card B2: "the whole ring hurts at once. Heavy"; its recovery is open.
        class: 'Heavy',
        openRecovery: true,
        rangeL: n('breaker.smash.range_L'),
        radiusL: plan('breaker.smash.radius_L'),
        offsetL: plan('breaker.smash.offset_L'),
      },
      quake: {
        name: 'Quake Stomp',
        tellS: n('breaker.quake.tell_s'),
        strikeS: plan('breaker.quake.strike_s'),
        recoveryS: plan('breaker.quake.recovery_s'),
        // Card B3: "Only the band hurts, and only where it is at that moment. Hit".
        class: 'Hit',
        openRecovery: false,
        innerL: plan('breaker.quake.inner_L'),
        outerL: plan('breaker.quake.outer_L'),
        bandL: plan('breaker.quake.band_L'),
        gap: rad(n('breaker.quake.gap_deg')),
        gapOffset: rad(n('breaker.quake.gap_offset_deg')),
      },
      wallStunS: n('breaker.wall_stun_s'),
      wrongFoot: {
        turn: rad(n('ogre.wrongfoot_turn_deg')),
        windowS: n('ogre.wrongfoot_window_s'),
        openS: n('ogre.wrongfoot_open_s'),
      },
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

/** Which loop a fight of the level's list plays; null when Phase 1 does not hold it. */
export function kindOf(row: { giantOf?: string[]; role?: string }): BossKind | null {
  if (row.giantOf && row.giantOf.includes('Swarmer')) return 'giant';
  if (row.role === 'Breaker') return 'breaker';
  return null;
}
