// What the painted bodies read of the plan, every number by its name in src/data/ (or, for the few that
// src/data/ does not name, in plan-lines.json, made from game-plan/ by plan-lines.mjs). Nothing is typed.
import {
  attackCardsOf, catalogue, enemyAttackNumber, planTable, proseNumber, rosters, settingNumber, settingWord, settings, views,
} from '../../data/index';
import type { BehaviourAttackCard, EnemyAttackCard, PlanFileTable, SettingName } from '../../data/index';
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { ticksOf } from '../../sim/contract/ticks';
import planLinesJson from './plan-lines.json';

type LineName = keyof typeof planLinesJson.values;
/**
 * The lines the data names: the first eighteen since DV16 (d79eb59, on main with T26), the rim's six, the
 * ring's five and the ice's colour since DV31 (on main with T38; O173): every line of plan-lines.json, so the
 * code reads each from src/data by the same name. plan-lines.json keeps them for the scripts that make the
 * outline pair and the head's layer (assets-src/<part>/derive.py, crest.py, which read no TypeScript);
 * tests/world/bodies/painter.test.ts fails where the two part, and where a line stands in one alone.
 */
export const LINES_IN_DATA = [
  'tell_keys_min', 'tell_key_every_s', 'tell_last_key_share', 'hold_still_max_s', 'hold_shift_min_px',
  'edge_dark_rgb', 'edge_dark_L', 'edge_dark_inside_L', 'edge_dark_outside_max_L', 'edge_contour_alpha_pct',
  'edge_ivory_rgb', 'edge_ivory_L', 'contact_shadow_rgb', 'contact_shadow_w_L', 'contact_shadow_h_L',
  'contact_shadow_alpha_pct', 'contact_shadow_feather_L', 'enemy_contact_shadow_w_L',
  'elite_rim_gold_px', 'elite_rim_gold_rgb', 'elite_rim_dark_px', 'elite_rim_dark_rgb',
  'elite_rim_proof_desktop_px', 'elite_rim_proof_phone_px',
  'veteran_ring_light_px', 'veteran_ring_light_rgb', 'veteran_ring_dark_px', 'veteran_ring_dark_rgb',
  'veteran_ring_phone_width_px', 'ice_rgb',
  // the times and shares of a lord's keys (game-plan/ENEMIES-lords.md l.38, l.43, l.45) and the keys of a sweep's
  // flock (game-plan/ENEMIES-behaviours.md l.119): settings since DV74 (the data's painter, agent/data-views
  // 3a1bf365, Dec 6, 2026, 3:33 AM MT), under the names they were asked by
  'lord_gate_key_every_s', 'lord_death_key_every_s', 'lord_recovery_key_2_pct', 'lord_recovery_key_3_pct',
  'lord_open_key_2_pct', 'lord_open_guard_pct',
  'crow_sweep_tell_keys', 'crow_sweep_strike_keys', 'crow_sweep_recovery_keys',
] as const satisfies readonly (LineName & SettingName)[];
/**
 * The lines the data does NOT name yet, read from the plan's prose (plan-lines.mjs says each one's file and line):
 * NONE today. The lords' six and the crows' three stood here from Dec 5, 2026 until the data named them (DV74; the
 * list above). A line added to plan-lines.json before the data names it goes here: `lineNumber` reads it from
 * the prose, and on the day the data names it tests/world/bodies/painter.test.ts goes red until the name is moved
 * to the list above.
 * Typed as a list of line names, not as the empty tuple: a loop over it reads a `LineName`, never `never`.
 */
export const LINES_OF_PROSE: readonly LineName[] = [];
/**
 * Whether src/data holds a line under its own name (O173): then the code reads it there, with no edit of this
 * file on the day the data names another (the rim's, the ring's and the ice's lines are asked of the data's
 * painter under these names); tests/world/bodies/plan-names.test.ts holds the two to one value.
 */
export const lineInData = (name: LineName): name is LineName & SettingName => Object.hasOwn(settings, name);
/**
 * The data's name of a line, or nothing where the data does not name it. The readers below ask this and never
 * narrow the line's own name by `lineInData`: on the day src/data names every line, the type of "a line the data
 * does not name" is empty, and a prose arm that read a name so narrowed did not compile (TS2339 on `never`;
 * FOUND by the scene's agent on the union with the data's DV32, Dec 3, 2026, 11:37 PM MT). So the prose arm
 * reads by `LineName` whole and compiles with any count of the lines in the data, from none to all.
 */
const dataNameOf = (name: LineName): SettingName | undefined => (lineInData(name) ? name : undefined);

/** A number of the plan: by its name in src/data where the data names it, else from its line of prose (plan-lines.json: its file and line stand beside it). */
export function lineNumber(name: LineName): number {
  const inData = dataNameOf(name);
  if (inData !== undefined) return settingNumber(inData);
  const v: unknown = planLinesJson.values[name].value;
  if (typeof v !== 'number') throw new Error(`plan-lines.json: ${name} is no number`);
  return v;
}
/** A colour of the plan, as 0xRRGGBB: by its name in src/data (a setting of the kind `colour`) where the data names it, else from its line of prose. */
export function lineColour(name: LineName): number {
  const inData = dataNameOf(name);
  const v: unknown = inData !== undefined ? settingWord(inData) : planLinesJson.values[name].value;
  if (typeof v !== 'string' || !/^#[0-9a-f]{6}$/i.test(v)) throw new Error(`${inData !== undefined ? 'src/data/settings.json' : 'plan-lines.json'}: ${name} is no colour`);
  return parseInt(v.slice(1), 16);
}

/** Whole hundredths in one: a unit of share, not a number of the game. */
const PER_CENT = 100;
/** Degrees in half a turn: a unit of angle, not a number of the game. */
const HALF_TURN_DEG = 180;

function table(file: 'ENEMIES-behaviours' | 'ENEMIES-animation' | 'BALANCE-feel', has: readonly string[]): PlanFileTable {
  const found = planTable(file).tables.filter((t) => has.every((h) => t.header.includes(h)));
  if (found.length !== 1) throw new Error(`The plan's file ${file} holds ${found.length} tables with the columns ${has.join(', ')}; one is read`);
  return found[0]!;
}
function cell(t: PlanFileTable, row: string, column: string): string {
  const at = t.header.indexOf(column);
  const rows = t.rows.filter((r) => r[0]?.startsWith(row));
  const text = rows[0]?.[at];
  if (at < 0 || rows.length !== 1 || text === undefined) throw new Error(`The plan's table ${t.id} holds no one cell "${row}" by "${column}"`);
  return text;
}
function numbers(text: string, re: RegExp, what: string): number[] {
  const m = re.exec(text);
  if (!m) throw new Error(`The plan's words "${text}" do not give ${what}`);
  return m.slice(1).map(Number);
}

/** The gaits from the slowest, in the order the Move row writes their pose rates (BALANCE.md, the speed classes). */
export const GAITS = ['Slow', 'Walk', 'Run', 'Sprint'] as const;
export type Gait = (typeof GAITS)[number];

/** The clip table of a regular (ENEMIES-behaviours.md, The animation set): counts of keys, rates and lengths. */
export interface RegularClips {
  moveKeys: number;
  /** Poses a second of the walk by the body's gait: regular_move_pose_rate_per_s. */
  movePoseRate: Record<Gait, number>;
  idleKeys: number;
  idlePoseRate: number;
  arrivalKeys: number;
  /** arrival_grace_s. */
  arrivalS: number;
  tellKeys: number;
  strikeKeys: number;
  recoveryKeys: number;
  hitKeys: number;
  hitS: number;
  deathKeys: number;
  deathS: number;
}

let regularClips: RegularClips | null = null;
export function regularClipTable(): RegularClips {
  if (regularClips) return regularClips;
  const t = table('ENEMIES-behaviours', ['Clip', 'Regular', 'Elite', 'Flier']);
  const of = (row: string) => cell(t, row, 'Regular');
  const [moveKeys] = numbers(of('Move'), /^(\d+) frames:/, 'the count of walk keys');
  // the pose rates of the gaits are the data's view of the Move row (src/data/views.ts, RegularMovePoseRate; the keeper's
  // row O1448): asked by gait, no pattern over the cell's words here
  const rate = views.regularMovePoseRate.perS;
  const [idleKeys, idlePoseRate] = numbers(of('Idle'), /^(\d+) poses at (\d+) frames\/s/, 'the idle poses and their rate');
  const [arrivalKeys] = numbers(of('Arrival'), /^(\d+) frames over `arrival_grace_s`/, 'the count of arrival keys');
  const [tellKeys, strikeKeys, recoveryKeys] = numbers(of('Wind-up'), /^(\d+) \/ (\d+) \/ (\d+),/, 'the keys of wind-up, strike and recovery');
  const [hitKeys, hitS] = numbers(of('Hit'), /^(\d+) frames over ([\d.]+) s/, 'the hit keys and their time');
  const [deathKeys, deathS] = numbers(of('Death'), /^(\d+) over ([\d.]+) s/, 'the death keys and their time');
  regularClips = {
    moveKeys: moveKeys!,
    movePoseRate: { Slow: rate.Slow, Walk: rate.Walk, Run: rate.Run, Sprint: rate.Sprint },
    idleKeys: idleKeys!, idlePoseRate: idlePoseRate!,
    arrivalKeys: arrivalKeys!, arrivalS: settingNumber('arrival_grace_s'),
    tellKeys: tellKeys!, strikeKeys: strikeKeys!, recoveryKeys: recoveryKeys!,
    hitKeys: hitKeys!, hitS: hitS!, deathKeys: deathKeys!, deathS: deathS!,
  };
  return regularClips;
}

/**
 * The clip table of an elite (game-plan/ENEMIES-behaviours.md l.622 to l.629, the column Elite), read from the
 * table whole: `6 frames, 10 frames/s at Walk, 12 Run, 14 Sprint, 8 Slow` of the walk, `3 at 3 frames/s` of
 * the idle, `4 over arrival_grace_s`, `4 / 4 / 3` of wind-up, strike and recovery, `3 over 0.18 s` of the hit
 * and `4 over 0.44 s: impact, crest/shape breaks stance, weight goes down, slow rim goes dark` of the death.
 * The keys are the elite's own (assets-src/<part>-elite/own.json); the recovery's count is the regular's, and
 * its keys are the regular's still.
 * PICK (game-plan/ENEMIES-behaviours.md l.627, `4 / 4 / 3`: the recovery's count is the same in both columns):
 * an elite's recovery is played on the regular's three keys, no take of its own.
 */
let eliteClips: RegularClips | null = null;
export function eliteClipTable(): RegularClips {
  if (eliteClips) return eliteClips;
  const t = table('ENEMIES-behaviours', ['Clip', 'Regular', 'Elite', 'Flier']);
  const of = (row: string) => cell(t, row, ELITE_CLASS);
  // the Elite's cell writes the gaits in its own order: Walk, Run, Sprint, Slow
  const [moveKeys, walk, run, sprint, slow] = numbers(of('Move'), /^(\d+) frames, (\d+) frames\/s at Walk, (\d+) Run, (\d+) Sprint, (\d+) Slow/, 'the walk keys of an elite and the pose rates of the gaits');
  const [idleKeys, idlePoseRate] = numbers(of('Idle'), /^(\d+) at (\d+) frames\/s/, 'the idle poses of an elite and their rate');
  const [arrivalKeys] = numbers(of('Arrival'), /^(\d+) over `arrival_grace_s`/, 'the count of arrival keys of an elite');
  const [tellKeys, strikeKeys, recoveryKeys] = numbers(of('Wind-up'), /^(\d+) \/ (\d+) \/ (\d+),/, 'the keys of wind-up, strike and recovery of an elite');
  const [hitKeys, hitS] = numbers(of('Hit'), /^(\d+) over ([\d.]+) s/, 'the hit keys of an elite and their time');
  const [deathKeys, deathS] = numbers(of('Death'), /^(\d+) over ([\d.]+) s/, 'the death keys of an elite and their time');
  eliteClips = {
    moveKeys: moveKeys!,
    movePoseRate: { Slow: slow!, Walk: walk!, Run: run!, Sprint: sprint! },
    idleKeys: idleKeys!, idlePoseRate: idlePoseRate!,
    arrivalKeys: arrivalKeys!, arrivalS: settingNumber('arrival_grace_s'),
    tellKeys: tellKeys!, strikeKeys: strikeKeys!, recoveryKeys: recoveryKeys!,
    hitKeys: hitKeys!, hitS: hitS!, deathKeys: deathKeys!, deathS: deathS!,
  };
  return eliteClips;
}

/** The size table's row and the clip table's column of a heavy body (BALANCE-feel.md l.238; ENEMIES-behaviours.md l.622). */
export const HEAVY_CLASS = 'Heavy';

/**
 * A clip table as a painter plays it: a regular's, an elite's or a heavy body's. The Heavy column writes a
 * pose rate for two gaits only, so a rate may be absent; `clipsOf` (clip.ts) refuses a body whose gait has none.
 */
export interface ClipTable extends Omit<RegularClips, 'movePoseRate'> {
  movePoseRate: Partial<Record<Gait, number>>;
  /** The idle is played on the move's keys at the idle's rate (the Flier: `Reuse the 6 wingbeats at 8 frames/s`). Absent: the idle has its own keys. */
  idleReusesMove?: boolean;
  /** The strike's first key is held for the card's own time, the rest parted evenly after it (the Flier: `with Dive S1 held until landing`). Absent: an even strike. */
  firstStrikeKeyHeld?: boolean;
}

/**
 * The clip table of a heavy regular (game-plan/ENEMIES-behaviours.md l.622 to l.629, the column `Heavy (1.4x
 * moves use planted weight)`), read from the table whole: `6 frames, 8 frames/s at Slow, 10 at Walk` of the
 * walk, `2 at 2 frames/s` of the idle, `3 over arrival_grace_s`, `3 / 3 / 3 from its own card` of wind-up,
 * strike and recovery, `3 over 0.16 s` of the hit and `4 over 0.40 s` of the death.
 * The column writes no rate for Run or Sprint: none is given here, and none is made up.
 */
let heavyClips: ClipTable | null = null;
export function heavyClipTable(): ClipTable {
  if (heavyClips) return heavyClips;
  const t = table('ENEMIES-behaviours', ['Clip', 'Regular', 'Elite', 'Flier']);
  const column = t.header.filter((h) => h.startsWith(HEAVY_CLASS));
  if (column.length !== 1) throw new Error(`The plan's clip table holds ${column.length} columns that begin with ${HEAVY_CLASS}; one is read`);
  const of = (row: string) => cell(t, row, column[0]!);
  const [moveKeys, slow, walk] = numbers(of('Move'), /^(\d+) frames, (\d+) frames\/s at Slow, (\d+) at Walk\./, 'the walk keys of a heavy body and the pose rates of its gaits');
  const [idleKeys, idlePoseRate] = numbers(of('Idle'), /^(\d+) at (\d+) frames\/s/, 'the idle poses of a heavy body and their rate');
  const [arrivalKeys] = numbers(of('Arrival'), /^(\d+) over `arrival_grace_s`/, 'the count of arrival keys of a heavy body');
  const [tellKeys, strikeKeys, recoveryKeys] = numbers(of('Wind-up'), /^(\d+) \/ (\d+) \/ (\d+) from its own card/, 'the keys of wind-up, strike and recovery of a heavy body');
  const [hitKeys, hitS] = numbers(of('Hit'), /^(\d+) over ([\d.]+) s/, 'the hit keys of a heavy body and their time');
  const [deathKeys, deathS] = numbers(of('Death'), /^(\d+) over ([\d.]+) s/, 'the death keys of a heavy body and their time');
  heavyClips = {
    moveKeys: moveKeys!,
    movePoseRate: { Slow: slow!, Walk: walk! },
    idleKeys: idleKeys!, idlePoseRate: idlePoseRate!,
    arrivalKeys: arrivalKeys!, arrivalS: settingNumber('arrival_grace_s'),
    tellKeys: tellKeys!, strikeKeys: strikeKeys!, recoveryKeys: recoveryKeys!,
    hitKeys: hitKeys!, hitS: hitS!, deathKeys: deathKeys!, deathS: deathS!,
  };
  return heavyClips;
}

/** The clip table's column of a body that flies, and the behaviour's own name in the rosters (ENEMIES-behaviours.md l.434, l.622). */
export const FLIER_CLASS = 'Flier';

/**
 * The clip table of a Flier (game-plan/ENEMIES-behaviours.md l.622 to l.629, the column `Flier`), read from the
 * table whole: `6 frames, 12 frames/s` of the wingbeats, `Reuse the 6 wingbeats at 8 frames/s` of the idle, `3
 * over arrival_grace_s`, `3 / 3 / 3, with Dive S1 held until landing` of wind-up, strike and recovery, `2 over
 * 0.12 s` of the hit and `3 over 0.36 s` of the death.
 * PICK (l.623: the cell writes one rate and names no gait, where the Regular's, the Heavy's and the Elite's name
 * theirs): the wings beat at that one rate at every gait.
 * The column for an elite Flier (l.620, `an elite Flier uses the elite frame counts and the flier poses`) is not
 * read here: no elite Flier is painted yet.
 */
let flierClips: ClipTable | null = null;
export function flierClipTable(): ClipTable {
  if (flierClips) return flierClips;
  const t = table('ENEMIES-behaviours', ['Clip', 'Regular', 'Elite', 'Flier']);
  const of = (row: string) => cell(t, row, FLIER_CLASS);
  const [moveKeys, rate] = numbers(of('Move'), /^(\d+) frames, (\d+) frames\/s\./, 'the wingbeats of a Flier and their rate');
  const [idleKeys, idlePoseRate] = numbers(of('Idle'), /^Reuse the (\d+) wingbeats at (\d+) frames\/s/, 'the wingbeats a Flier idles on and their rate');
  if (idleKeys !== moveKeys) throw new Error(`The plan's clip table has a Flier idle on ${idleKeys} wingbeats and fly on ${moveKeys}`);
  const [arrivalKeys] = numbers(of('Arrival'), /^(\d+) over `arrival_grace_s`/, 'the count of arrival keys of a Flier');
  const [tellKeys, strikeKeys, recoveryKeys] = numbers(of('Wind-up'), /^(\d+) \/ (\d+) \/ (\d+), with Dive S1 held until landing/, 'the keys of wind-up, strike and recovery of a Flier');
  const [hitKeys, hitS] = numbers(of('Hit'), /^(\d+) over ([\d.]+) s/, 'the hit keys of a Flier and their time');
  const [deathKeys, deathS] = numbers(of('Death'), /^(\d+) over ([\d.]+) s/, 'the death keys of a Flier and their time');
  flierClips = {
    moveKeys: moveKeys!,
    movePoseRate: { Slow: rate!, Walk: rate!, Run: rate!, Sprint: rate! },
    idleKeys: idleKeys!, idlePoseRate: idlePoseRate!, idleReusesMove: true,
    arrivalKeys: arrivalKeys!, arrivalS: settingNumber('arrival_grace_s'),
    tellKeys: tellKeys!, strikeKeys: strikeKeys!, recoveryKeys: recoveryKeys!, firstStrikeKeyHeld: true,
    hitKeys: hitKeys!, hitS: hitS!, deathKeys: deathKeys!, deathS: deathS!,
  };
  return flierClips;
}

/**
 * The keys and times of a sweep's flock (game-plan/ENEMIES-behaviours.md l.112 to l.121, the Crow Sweep), each
 * read by its name: the counts `5 / 3 / 3` of its `Frames to draw` (l.119; plan-lines.json), the tell's time
 * `ev_stampede_warn_s` (l.115), the strike's loop `crow_sweep_pose_rate_per_s` (l.117), the recovery's time off
 * the card (l.118).
 * PICK (the card names no key of a hit or of a death, and the clip table's columns name no event's flock,
 * l.622 to l.629): a bird that is hit or dies in the air plays the Flier's column of those two rows and of the
 * arrival (`flight does not suddenly touch ground`, `wings close on the drop`).
 */
export interface SweepClips {
  card: string;
  tellKeys: number; tellS: number;
  strikeKeys: number; strikePoseRate: number;
  recoveryKeys: number; recoveryS: number;
  arrivalKeys: number; arrivalS: number;
  hitKeys: number; hitS: number;
  deathKeys: number; deathS: number;
}
export function sweepClipTable(card: string): SweepClips {
  const recoveryS = attackCardsOf(BEHAVIOURS).find((x) => x.card === card)?.recovery_s;
  if (recoveryS === undefined) throw new Error(`The card "${card}" gives no recovery in seconds`);
  const flier = flierClipTable();
  return {
    card,
    tellKeys: lineNumber('crow_sweep_tell_keys'), tellS: settingNumber('ev_stampede_warn_s'),
    strikeKeys: lineNumber('crow_sweep_strike_keys'), strikePoseRate: settingNumber('crow_sweep_pose_rate_per_s'),
    recoveryKeys: lineNumber('crow_sweep_recovery_keys'), recoveryS,
    arrivalKeys: flier.arrivalKeys, arrivalS: flier.arrivalS,
    hitKeys: flier.hitKeys, hitS: flier.hitS, deathKeys: flier.deathKeys, deathS: flier.deathS,
  };
}

/** What code drives on a regular (ENEMIES-animation.md, section 3, the row Regular; sections 4 and 5; BALANCE-feel.md). */
export interface CodeMotion {
  /** enemy_squash_height_share, as a share of the height. */
  squashShare: number;
  /** enemy_facing_tilt_deg, in radians. */
  tiltRad: number;
  /** HitFlash, in ticks. */
  flashTicks: number;
  /** A tell's last key is reached at this share of the tell and held to its end. */
  tellLastKeyShare: number;
  tellKeysMin: number;
  tellKeyEveryS: number;
  /** No painted picture stands still longer than this, in ticks; the least shift, in device pixels. */
  holdTicks: number;
  holdShiftPx: number;
}
let codeMotion: CodeMotion | null = null;
export function codeMotionOfRegular(): CodeMotion {
  if (codeMotion) return codeMotion;
  // the two limits are settings of the data since T45 (main 739c642a; the pipeline builder's word of Dec 5, 2026, 1:32 AM
  // MT): read by name, where they were read out of the words of the plan's table (ENEMIES-animation, Regular, Driven by
  // code). The squash is said in per cent (the setting's `unitInValue`).
  codeMotion = {
    squashShare: settingNumber('enemy_squash_height_share') / PER_CENT,
    tiltRad: (settingNumber('enemy_facing_tilt_deg') * Math.PI) / HALF_TURN_DEG,
    flashTicks: ticksOf(proseNumber('HitFlash_s')),
    tellLastKeyShare: lineNumber('tell_last_key_share'),
    tellKeysMin: lineNumber('tell_keys_min'),
    tellKeyEveryS: lineNumber('tell_key_every_s'),
    holdTicks: ticksOf(lineNumber('hold_still_max_s')),
    holdShiftPx: lineNumber('hold_shift_min_px'),
  };
  return codeMotion;
}

/** The outline pair and the contact shadow every body wears (BALANCE-feel.md l.214 to l.216, l.222; LR323). */
export interface EdgeAndShadow {
  darkRgb: number; darkInsideL: number; darkOutsideL: number;
  ivoryRgb: number; ivoryL: number;
  contourAlpha: number;
  shadowRgb: number; shadowWL: number; shadowHL: number; shadowAlpha: number; shadowFeatherL: number;
  /**
   * The strength of the shadow of a body ALOFT (a Flier, a sweep's bird): the plan's own shot shadow's,
   * `shot_shadow_alpha` (GAME-PLAN-settings; the shadow of a thing in the air over the floor), in place of the
   * contact shadow's. The lead's ruling of Dec 5, 2026, 1:52 PM MT, D: no new number.
   */
  aloftShadowAlpha: number;
}
export function edgeAndShadow(): EdgeAndShadow {
  return {
    darkRgb: lineColour('edge_dark_rgb'),
    darkInsideL: lineNumber('edge_dark_inside_L'),
    darkOutsideL: lineNumber('edge_dark_L') - lineNumber('edge_dark_inside_L'),
    ivoryRgb: lineColour('edge_ivory_rgb'), ivoryL: lineNumber('edge_ivory_L'),
    contourAlpha: lineNumber('edge_contour_alpha_pct') / PER_CENT,
    shadowRgb: lineColour('contact_shadow_rgb'),
    shadowWL: lineNumber('enemy_contact_shadow_w_L'), shadowHL: lineNumber('contact_shadow_h_L'),
    shadowAlpha: lineNumber('contact_shadow_alpha_pct') / PER_CENT, shadowFeatherL: lineNumber('contact_shadow_feather_L'),
    aloftShadowAlpha: settingNumber('shot_shadow_alpha'),
  };
}

/**
 * The words of the player's `flashing` (game-plan/GAME-PLAN-settings.md l.36), as `WorldSink.flashing` hands
 * them. The words of a setting, not numbers of the game.
 */
export const FLASHING_REDUCED = 'reduced', FLASHING_OFF = 'off';

/**
 * THE FORM WHOSE HIT IS A CAPPED PULSE WITH FLASHING ON TOO: the scene's form of a boss, which a lord's body
 * carries as well (lord.ts, LORD_FORM). A word of the contract's forms, not a number of the game.
 * RULED by the lead, Dec 6, 2026, 3:36 PM MT, "as a working value of mine that Brandon may change", on the
 * sheet assets-src/body-common/proof/"Dusk Knight - A boss when hit ...": "on a body of the form boss alone,
 * with Flashing on, the capped pulse that Flashing reduced has today, his picture read in every frame; a
 * regular and an elite keep the whole white of the plan (HitFlash 0.05 s, GAME-PLAN-settings.md l.97)", and
 * "A LORD TAKES THE SAME CAP: YES". WHY, MEASURED in the real level (proof/boss-flash.json): a boss in a thick
 * fight stood a whole white shape in up to 9 of 60 frames a second, his drawing gone in each.
 */
export const HIT_CAPPED_FORM = 'boss';

/**
 * THE FORMS WHOSE HIT IS A CAPPED PULSE WITH FLASHING ON TOO: a boss (above) and a giant, the scene's form of a
 * giant (src/contracts/world.ts, WorldItem.form). Words of the contract's forms, not numbers of the game.
 * RULED by the lead, Dec 6, 2026, 9:13 PM MT, "as a working value of mine that Brandon may change: A GIANT TAKES
 * THE SAME CAP AS A BOSS (the capped forms: boss and giant); a regular, an elite and a captain keep the whole
 * white of the plan (HitFlash 0.05 s, GAME-PLAN-settings.md l.97)". WHY, his words: "the giant of minute 5 is the
 * first big fight a player meets, and the reason of 3:36 PM (his drawing gone in each white frame under many
 * hits) holds for him as for a boss". Drawing alone: no rule of play reads it.
 * TURNED SO FAR AND NO FURTHER by the lead's fx192 (Dec 13, 2026, 1:57 PM MT, on the effects painter's sheet of
 * the keeper's row O2983 (b)): "one strength for the three forms that keep the whole form (a regular, an elite, a
 * captain)"; "the whole FORM stays, its strength under on is 0.70" (HIT_LOOK.onAlpha, below). The capped pulse
 * of a boss and a giant, reduced and off do not move.
 */
export const HIT_CAPPED_FORMS: readonly string[] = [HIT_CAPPED_FORM, 'giant'];

/** Whether a body of this form is laid the capped pulse with Flashing on (HIT_CAPPED_FORMS). No form: no. */
export function hitCapped(form: string | undefined): boolean {
  return form !== undefined && HIT_CAPPED_FORMS.includes(form);
}

/** The form of the line of the register whose painter draws now (paintedAs), or none: a painter asked by itself. */
let formNow: string | undefined;

/**
 * The painter of a line of the register, drawing as a body of the line's `form`: what its hit lays is asked
 * with that form (hitLookOf). A painter of any other form than the capped ones is handed back as it is. The
 * words a painter carries for the scene (the contract's WorldPainter: dimInMark, wholeOverFoes) stay on it.
 * Nothing of the state is read or kept: the form stands for the one asking and is put back after it, also
 * where the painter throws. index.ts (bodyLines) lays it round every line, the great bodies' and a lord's too.
 */
export function paintedAs(form: string, painter: WorldPainter): WorldPainter {
  if (!hitCapped(form)) return painter;
  const as = (item: WorldItem, sink: WorldSink): void => {
    const was = formNow;
    formNow = form;
    try { painter(item, sink); } finally { formNow = was; }
  };
  return Object.assign(as, painter);
}

/**
 * What a hit lays on a body under the word of `flashing` that the sink handed (absent: the setting's start,
 * on): 'white' the white shape (`HitFlash_s`); 'tint' under `reduced` (GAME-PLAN-settings.md l.97, `enemy
 * HitFlash becomes a gentle 0.05 s opacity tint with no bright pulse`; l.36, `reduced caps luminance pulses`);
 * 'none' under `off` (l.36, `off removes all flashes`), whatever flag came with the item.
 * `form`: the form of the body hit; absent, the form of the register's line that draws now (paintedAs). A body
 * of a capped form (HIT_CAPPED_FORMS: a boss, a giant) is laid 'tint' under on as under reduced: the same capped
 * shape for the same time.
 * The strength of 'white' is the painter's to lay: HIT_LOOK.onAlpha of the body's own (fx192; regular.ts).
 */
export function hitLookOf(flashing: string | undefined, form: string | undefined = formNow): 'white' | 'tint' | 'none' {
  if (flashing === FLASHING_OFF) return 'none';
  return flashing === FLASHING_REDUCED || hitCapped(form) ? 'tint' : 'white';
}

/**
 * THE COLOUR OF A HIT'S PULSE: the setting `HitFlash_rgb` of the data, read by its name and typed nowhere
 * (kit/addenda/047-a-hits-pulse-is-warm-white.md, rules 1 and 2: "The pulse a foe's body shows at a hit is drawn in
 * `HitFlash_rgb`: the whole shape of a regular and of an elite, the softer pulse of a boss, a lord and a giant, and
 * the tint under Flashing reduced. Each keeps the strength and the length it has." and "Every painter that lays
 * the pulse reads the colour from the data, and none types it"). The hit's shape is the body's own white picture;
 * this colour is its tint. One place for every painter (tests/world/bodies/hit-colour.test.ts).
 */
export function hitPulseRgb(): number {
  const v: string = settingWord('HitFlash_rgb');
  if (!/^#[0-9a-f]{6}$/i.test(v)) throw new Error('src/data/settings.json: HitFlash_rgb is no colour');
  return parseInt(v.slice(1), 16);
}

/**
 * PICKS of the hit's look: shares, none a number of the plan (as the ice's look values, ice.ts, ICE).
 * A name of its own for each (the manager's BUILD-49, 35, 4 (b)): no look value of the hit reads a line of the
 * plan that stands for another thing, so the contact shadow never moves with the hit's tint, nor the tint
 * with the shadow (tests/world/bodies/hit-look.test.ts holds the two apart).
 */
export const HIT_LOOK = {
  /**
   * The opacity of the body's white shape under Flashing `reduced`, as a part of the whole form (the shape laid
   * whole is 1).
   * RULED (BUILD-47, BUILD-49; the lead's mails of Dec 4, 2026, 6:12 to 6:26 AM MT; GAME-PLAN-settings.md
   * l.36): about a third, never above half of on's, told from no hit at the game's size with no pair beside
   * it. PICK of the number, taken by the lead: a little over a third; at 100 percent the pale wash is told
   * from no hit and the body's drawing stays readable through it (the measures: reduced-hit.test.ts).
   * The lead's fx192 (4) of Dec 13, 2026: "reduced, which keeps 0.35 OF THE WHOLE FORM as drawn today. So reduced
   * is now half of ons strength: the edge of my never above half of Dec 4, not over it." The value is unchanged.
   */
  reducedAlpha: 0.35,
  /**
   * The opacity of the body's white shape under Flashing on, as a part of the whole form, for the forms that
   * keep the whole form (a regular, an elite, a captain; not a capped form, HIT_CAPPED_FORMS).
   * RULED by the lead, fx192 of Dec 13, 2026, 1:57 PM MT, (2), on the effects painter's sheet of the keeper's row
   * O2983 (b), "a working look of mine and Brandons to refuse": "UNDER FLASHING ON THE WHITE OF A HIT FOE IS LAID
   * AT 0.70 OF THE WHOLE FORM."; (5): "The number is typed there once by this ruling, as 0.35 was". WHY, his eye
   * on the sheet: at this strength "the drawing stands under a pale wash, told at once from no hit and the
   * stronger beside reduced". The colour, the length and the count do not move. PICK of the name: the bodies
   * builder's (fx192 (5), "under a name of your pick"). Held: tests/world/bodies/hit-white.test.ts.
   */
  onAlpha: 0.70,
};

/**
 * The hit under `reduced`: a CAPPED PULSE. The body's own shape (its `flash-` frame) laid over it, not added,
 * in `rgb` at `alpha`, for `ticks` from the hit (`reduce_motion_HitFlash_tint_s`, read here alone; the scene's
 * flag stands `HitFlash_s` from the hit and times nothing of this).
 * RULED (the manager's BUILD-47 and BUILD-49; GAME-PLAN-settings.md l.36, `reduced caps luminance pulses and
 * drops bright strike flares`): under reduced the pulse is capped, not gone: on's own colour at a capped
 * opacity, never a white-out, no rim flare. Under Reduce Motion (l.97, `a gentle 0.05 s opacity tint with
 * no bright pulse`) the same capped shape stands for its time: a tint in a pale colour lightens what it lies
 * on, and at about a third of the whole form it is gentle. The dark tint that stood here before moved a body by 13 to 16 of
 * 255 toward the dark and was told from no hit only with the two side by side.
 * The strength is the hit's own look value (HIT_LOOK.reducedAlpha) and nothing else's.
 * One place for all painted bodies: the giants' painters read this too.
 */
export function reducedHitTint(): { rgb: number; alpha: number; ticks: number } {
  return { rgb: hitPulseRgb(), alpha: HIT_LOOK.reducedAlpha, ticks: ticksOf(proseNumber('reduce_motion_HitFlash_tint_s')) };
}

/** The class of an elite in the plan's table of classes (BALANCE-feel.md, the row Elite). */
export const ELITE_CLASS = 'Elite';

/**
 * The elite rim (LR70; LR175 words it as LR202 draws it by code): a gold line round the body and a dark line
 * outside it, each as a length in L.
 * PICK (game-plan/LEAD-RULINGS.md l.232, LR175: the two lines are given in px on two proofs, `108 desktop and
 * 130 upright phone px` of a body of the Elite's length; l.259, LR202: `never under 2 px light and 1 px
 * dark`): a line's px stand for the length they are on the proof with the fewer px a L (the desktop's), so
 * that the rim is its stated px there and no thinner on a screen with more px a L. That is the width where
 * the sink gives no length of a device pixel. Where it does (`sink.pixelL`, R11), each line is its stated
 * count of whole device px (`goldPx`, `darkPx`): LR175 gives the same two counts on both its proofs.
 */
export interface EliteRim { goldRgb: number; goldL: number; goldPx: number; darkRgb: number; darkL: number; darkPx: number }
export function eliteRim(): EliteRim {
  const pxPerL = Math.min(lineNumber('elite_rim_proof_desktop_px'), lineNumber('elite_rim_proof_phone_px')) / drawnLengthL(ELITE_CLASS);
  return {
    goldRgb: lineColour('elite_rim_gold_rgb'), goldL: lineNumber('elite_rim_gold_px') / pxPerL, goldPx: lineNumber('elite_rim_gold_px'),
    darkRgb: lineColour('elite_rim_dark_rgb'), darkL: lineNumber('elite_rim_dark_px') / pxPerL, darkPx: lineNumber('elite_rim_dark_px'),
  };
}

/**
 * The veteran ring (LR202, game-plan/LEAD-RULINGS.md l.259): outside the elite rim, a light line and a dark
 * line outside it, each as a length in L; `fromLevel`: the level of a land from which an elite is a veteran
 * (game-plan/ENEMIES-animation.md l.32).
 * THE WIDTHS (the manager's ruling of Dec 4, 2026, work/manager/BUILD-46.md, 12 (b), on LR202, l.259): `The
 * veteran's ring takes the rim's own widths, band for band: 2 px light and 1 px dark in device px in all four
 * windows at zoom 1.00, and as the rim's at every other zoom.` So the ring's two lines are the plan's own px
 * (`veteran_ring_light_px`, `veteran_ring_dark_px`: the count on the upright phone, which is the line's floor,
 * `never under 2 px light and 1 px dark`) in every window: where the sink gives the length of a device pixel
 * (`sink.pixelL`, R11) each line is that count of whole device px, as the rim's are. The letter's sum (`on
 * other screens multiply by screen width over 1179 and round up`) is built nowhere since that ruling; the
 * plan's line of the phone's width (`veteran_ring_phone_width_px`) is read by the proofs alone, which draw
 * the letter's ring beside the built one by the proof page's hand.
 * PICK (LR175, l.232, measures a body of the Elite's length at 130 px on that phone): where the sink gives no
 * length of a device pixel, a line's px stand for the length they are on that phone, as the elite rim's do on
 * its proof.
 */
export interface VeteranRing { lightRgb: number; lightL: number; lightPx: number; darkRgb: number; darkL: number; darkPx: number; fromLevel: number }
export function veteranRing(): VeteranRing {
  const pxPerL = lineNumber('elite_rim_proof_phone_px') / drawnLengthL(ELITE_CLASS);
  return {
    lightRgb: lineColour('veteran_ring_light_rgb'), lightL: lineNumber('veteran_ring_light_px') / pxPerL, lightPx: lineNumber('veteran_ring_light_px'),
    darkRgb: lineColour('veteran_ring_dark_rgb'), darkL: lineNumber('veteran_ring_dark_px') / pxPerL, darkPx: lineNumber('veteran_ring_dark_px'),
    // the data's own name (settings, `elite_veteran_from_level`; ENEMIES-animation.md l.32 is its line): O173
    fromLevel: settingNumber('elite_veteran_from_level'),
  };
}

/** The drawn length in L of a class (BALANCE-feel.md, Enemy body and hurt circles per class). */
export function drawnLengthL(className: string): number {
  const t = table('BALANCE-feel', ['Enemy class', 'Drawn length (L)']);
  const v = Number(cell(t, className, 'Drawn length (L)'));
  if (!(v > 0)) throw new Error(`The plan gives no drawn length for the class ${className}`);
  return v;
}

/** The body radius of a class in L, by the plan's own table (game-plan/BALANCE-feel.md l.233 to l.242, `Body radius (L)`). */
export function bodyRadiusL(className: string): number {
  const t = table('BALANCE-feel', ['Enemy class', 'Body radius (L)']);
  const v = Number(cell(t, className, 'Body radius (L)'));
  if (!(v > 0)) throw new Error(`The plan gives no body radius for the class ${className}`);
  return v;
}

/**
 * A body of the data as its painter needs it: its class, its gait and the cards of its role. `elite`: the
 * cards of its role's elite first (`<card>, elite <role>`: its own tell, strike and recovery, as
 * ENEMIES-behaviours.md l.88 and l.137 say, `use their own cards`), then the regular's.
 * PICK (game-plan/ENEMIES-behaviours.md l.88, l.137): the elite's card stands first, so it is the one a body
 * plays where the rules name no card; the regular's stay, found by their names.
 */
export interface BodyOfPlan {
  id: string; name: string; role: string;
  /** Its health class (ENEMIES-rosters.md, Stats). */
  className: string;
  gait: Gait;
  /**
   * The gait of its bursts, where the roster writes one after its speed (`Run speed (Sprint bursts when
   * chased)`: the Plunderers, game-plan/ENEMIES-rosters.md l.115). Absent: it has one gait.
   */
  burst?: Gait;
  /**
   * The card of the event it is the body of, where it has no card of a role (the Carrion Crow-Swarm, `Regular:
   * Swarmer (event)`: `Crow Sweep, Carrion Crow-Swarm event only`, game-plan/ENEMIES-behaviours.md l.112). Its
   * painter plays that card's own keys (clip.ts, sweepClipsOf). Absent: it is no event's own body.
   */
  sweep?: string;
  /** The headings of its role's cards as the plan writes them (ENEMIES-behaviours.md). */
  cards: string[];
  /** Its roster Size as the plan writes it (`1x`, `1.4x`). */
  size: string;
  /** Its Size is the Heavy row's size tier: it plays the Heavy column of the clip table. */
  heavy: boolean;
  /** Its behaviour is the Flier: it plays the Flier column of the clip table. */
  flier: boolean;
  /**
   * Its row of the size table (BALANCE-feel.md l.233 to l.242) as a regular: `a regular's row is chosen by its
   * roster Size, not by its health class: a Size: 1.4x regular uses the Heavy row whatever its health class;
   * among Size: 1x regulars the health class picks Fodder, Light or Medium` (l.244, LR200).
   */
  drawnClass: string;
}

/** The size tier of the Heavy row (BALANCE-feel.md l.238), as the roster writes a body's Size. */
function heavyTier(): string {
  return cell(table('BALANCE-feel', ['Enemy class', 'Size tier', 'Drawn length (L)']), HEAVY_CLASS, 'Size tier');
}

export function bodyOfPlan(id: string, elite = false): BodyOfPlan {
  for (const group of Object.values(catalogue)) {
    const item = group.items[id];
    if (!item) continue;
    const name = item['Shown name']?.raw;
    const body = rosters.find((l) => l.code === item['Land']?.raw)?.bodies.find((b) => b.name === name);
    const role = body?.fields['Behaviour']?.raw;
    const classes = body?.fields['Stats']?.classes;
    const className = classes?.['health']?.class;
    // the roster writes a body's pace under `speed`, and under `gait` where a card moves it by its own
    // distance and time (the Battering Rammer: `Walk gait (Ram uses card travel distance and time)`): O1143
    const pace = classes?.['speed']?.class ?? classes?.['gait']?.class;
    const gait = GAITS.find((g) => g === pace);
    // the note after the speed, as the data keeps it: `(<gait> bursts ...)` names the gait of its bursts
    const burstWord = classes?.['speed']?.note?.match(/^\((\w+) bursts\b/)?.[1];
    const burst = GAITS.find((g) => g === burstWord && g !== gait);
    const size = body?.fields['Size']?.raw;
    if (!body || !role || !className || !gait || !size) break;
    // the roster's Size may carry a note after the tier (`1x per flock unit`): its first word is the tier
    const heavy = size.split(' ')[0] === heavyTier();
    // every behaviour's cards are the data's attack cards of the set `behaviours` (DV15), in the plan's order;
    // the view enemyAttacks names six of them measure by measure, and the rules read the others here too
    const all = attackCardsOf(BEHAVIOURS).map((c) => c.card);
    const own = all.filter((h) => h.endsWith(`, ${role}`) && !h.endsWith(`, elite ${role}`));
    const cards = elite ? [...all.filter((h) => h.endsWith(`, elite ${role}`)), ...own] : own;
    // a card written for this one body's event alone names the body, not a role: `<attack>, <the body> event only`
    const sweep = all.find((h) => h.endsWith(`, ${body.name} event only`));
    return { id, name: body.name, role, className, gait, ...(burst ? { burst } : {}), ...(sweep !== undefined ? { sweep } : {}), cards, size, heavy, flier: role === FLIER_CLASS, drawnClass: heavy ? HEAVY_CLASS : className };
  }
  throw new Error(`The data holds no roster body with a role, a class and a gait for the id "${id}"`);
}

/** The set of the data's attack cards that holds the behaviours' cards (src/sim/enemies/bodies.ts reads the same). */
const BEHAVIOURS = 'behaviours';

/**
 * The three times of a card in whole ticks, as the rules count them (LR86: ticksOf). A card the view
 * enemyAttacks names is read there by the measure's name; every other card of a behaviour from the data's
 * view behaviourAttacks (DV16, the rules' second view) and, where that names none, from the data's attack
 * cards (DV15: `tell_s`, `strike_s`, `recovery_s`). A card that gives all three nowhere throws: its body's
 * clips cannot be timed by it (a brood on a death, a land's rule), and no time is made up.
 */
const CARD_TIMES = ['tell_s', 'strike_s', 'recovery_s'] as const;
export interface CardTicks { card: string; tellS: number; strikeS: number; recoveryS: number; tell: number; strike: number; recovery: number }
export function cardTicks(card: string): CardTicks {
  let tellS: number | undefined, strikeS: number | undefined, recoveryS: number | undefined;
  if (Object.hasOwn(views.enemyAttacks.cards, card)) {
    const named = card as EnemyAttackCard;
    tellS = enemyAttackNumber(named, 'tell_s'); strikeS = enemyAttackNumber(named, 'strike_s'); recoveryS = enemyAttackNumber(named, 'recovery_s');
  } else {
    // the rules' second view (src/sim/enemies/reads.ts asks enemyAttacks, then behaviourAttacks, DV16): it
    // holds a time the attack cards' table leaves unclear (the Single Bolt's strike, the Rally's tell and strike)
    const seen: Partial<Record<(typeof CARD_TIMES)[number], number>> | undefined = Object.hasOwn(views.behaviourAttacks.cards, card) ? views.behaviourAttacks.cards[card as BehaviourAttackCard].numbers : undefined;
    const c = attackCardsOf(BEHAVIOURS).find((x) => x.card === card);
    if (!seen && !c) throw new Error(`The data holds no attack card "${card}" of the behaviours`);
    tellS = seen?.tell_s ?? c?.tell_s; strikeS = seen?.strike_s ?? c?.strike_s; recoveryS = seen?.recovery_s ?? c?.recovery_s;
  }
  if (tellS === undefined || strikeS === undefined || recoveryS === undefined) throw new Error(`The card "${card}" does not give a tell, a strike and a recovery in seconds`);
  return { card, tellS, strikeS, recoveryS, tell: ticksOf(tellS), strike: ticksOf(strikeS), recovery: ticksOf(recoveryS) };
}

/** A card's cooldown in seconds, from where its times are read (`cardTicks`): the dev page spaces its attacks by it. */
export function cardCooldownS(card: string): number {
  const v = cardCooldownOrNoneS(card);
  if (v === undefined) throw new Error(`The card "${card}" gives no cooldown in seconds`);
  return v;
}

/**
 * A card's cooldown in seconds, or undefined where its card gives none: a card played once in a life (the Lit
 * Fuse, game-plan/ENEMIES-behaviours.md l.280: "Once per life") has no time after which it comes again.
 */
export function cardCooldownOrNoneS(card: string): number | undefined {
  return Object.hasOwn(views.enemyAttacks.cards, card) ? enemyAttackNumber(card as EnemyAttackCard, 'cooldown_s') : attackCardsOf(BEHAVIOURS).find((x) => x.card === card)?.cooldown_s;
}

/**
 * The speed of a gait in L a second: its share of the knight's riding speed (game-plan/BALANCE.md, the speed
 * classes), both read by name, as the rules read them (src/sim/enemies/bodies.ts, gaitSpeed).
 */
export function gaitSpeedL(gait: Gait): number {
  return settingNumber(`speed_${gait.toLowerCase()}` as SettingName) * settingNumber('knight_ride_speed_L_s');
}

/** The step rate of the rules, ticks a second. */
export function stepHz(): number {
  return settingNumber('sim_step_hz');
}

/**
 * THE THAW'S TWO TIMES, in whole ticks (the manager's BUILD-56 point 1: "THE ICE NEVER LEAVES A LIVING BODY IN
 * ONE FRAME: IT BREAKS AND FALLS AWAY"; the plan is silent on how the ice leaves and gives the thaw no time).
 * PICK 1 (BUILD-56 point 1 (c): the thaw is "the lesser of the two in every measure, smaller, weaker and
 * shorter" than a death): the break and the fall last THAW_OF_DEATH of the SHORTEST death of the plan's clip
 * table, a regular's (game-plan/ENEMIES-behaviours.md l.629, `3 over 0.30 s`), so that a thaw is over before
 * any death of the table is.
 * PICK 2 (BUILD-56 point 1 (d): "Under Reduce Motion the ice fades plainly and no piece flies, as the table's
 * own rows do with their 0.15 s and 0.20 s opacity fades (GAME-PLAN-settings.md l.98, l.100, l.101, l.104)"):
 * the plain fade lasts the one of those fades the plan names, `mark_preview_close_s` (GAME-PLAN-settings.md
 * l.103, `fade in over the same 0.15 s`).
 * `ticks`: the thaw's whole life, the longer of the two: for so long the scene lists the thaw's item.
 */
export const THAW_OF_DEATH = 0.8;
export interface ThawTimes { breakTicks: number; fadeTicks: number; ticks: number }
let thawTimesOf: ThawTimes | null = null;
export function thawTimes(): ThawTimes {
  if (thawTimesOf) return thawTimesOf;
  const breakTicks = ticksOf(regularClipTable().deathS * THAW_OF_DEATH), fadeTicks = ticksOf(settingNumber('mark_preview_close_s'));
  thawTimesOf = { breakTicks, fadeTicks, ticks: Math.max(breakTicks, fadeTicks) };
  return thawTimesOf;
}

/**
 * The ice block over a frozen body (game-plan/GAME-PLAN-systems.md l.175, the status's own column: `an ice
 * block over the body for Freeze`), drawn by code: its colours and the two lines' widths in L.
 * PICK (the plan names the block and gives it no colour): the ice is the one colour the plan itself says sits
 * on ice bodies (game-plan/GAME-PLAN-settings.md l.121, `their bright motion colours ... sit on ice and sand
 * bodies by design`; read from that line, plan-lines.json `ice_rgb`); the block wears the outline pair every
 * body wears, the dark edge outside and the ivory companion inside (game-plan/BALANCE-feel.md l.214, l.215;
 * LR323), each at its own width, so that it reads on every land's floor as a body does.
 */
export interface IceBlock { rgb: number; lightRgb: number; darkRgb: number; darkL: number; lightL: number }
export function iceBlock(): IceBlock {
  return {
    rgb: lineColour('ice_rgb'), lightRgb: lineColour('edge_ivory_rgb'), darkRgb: lineColour('edge_dark_rgb'),
    darkL: lineNumber('edge_dark_L'), lightL: lineNumber('edge_ivory_L'),
  };
}
