// What the big bodies (a giant, a boss, a named elite) read of the plan, every number by its name in src/data/
// or, for the few that src/data/ does not name yet, in plan-lines.json (made from game-plan/ by
// plan-lines.mjs). The fight's own times are the rules' own reading (src/sim/boss/kit.ts), so the picture and
// the rules cannot part. Nothing is typed.
import { catalogue, planTable, rosters, settingNumber, settingWord, settings } from '../../../data/index';
import { buildData } from '../../../sim/contract/data';
import { ticksOf } from '../../../sim/contract/ticks';
import { kitOf } from '../../../sim/boss/kit';
import type { Kit } from '../../../sim/boss/kit';
import type { CodeMotion, Gait } from '../plan';
import { GAITS, codeMotionOfRegular, drawnLengthL, edgeAndShadow, lineNumber, regularClipTable } from '../plan';
import planLinesJson from './plan-lines.json';
import keysJson from './keys.json';

type LineName = keyof typeof planLinesJson.values;
/** A number the plan gives on a line of prose (plan-lines.json: its file and line stand beside it). */
export function bigLineNumber(name: LineName): number {
  const v: unknown = planLinesJson.values[name].value;
  if (typeof v !== 'number') throw new Error(`plan-lines.json: ${name} is no number`);
  return v;
}

/**
 * A number the data names from DV17 on (kit/REQUESTS.md R21: the three times of a boss's death) and the plan's
 * own line names until then: the data's where src/data/settings.json holds the name, else the line's. One
 * reading for both trees, so the landing of DV17 changes no line here.
 */
export function dataOrLineNumber(name: LineName): number {
  const s = (settings as Record<string, { kind?: unknown; value?: unknown } | undefined>)[name];
  if (s !== undefined) {
    if (s.kind !== 'number' || typeof s.value !== 'number') throw new Error(`setting ${name} is not a number in src/data/settings.json`);
    return s.value;
  }
  return bigLineNumber(name);
}

let pulse: number | null = null;
/**
 * The colour of the pulse a big body shows at a hit, as 0xRRGGBB (kit/addenda/047-a-hits-pulse-is-warm-white.md,
 * rule 1: "The pulse a foe's body shows at a hit is drawn in `HitFlash_rgb`"): the data's setting, read by its name
 * and typed nowhere in this folder (tests/world/bodies/big/pulse.test.ts). One reader for every painter of the
 * folder that lays the whole shape; the tint under Flashing reduced is the bodies' plan's (../plan.ts,
 * reducedHitTint), which these painters lay as it is handed. Read once.
 */
export function hitPulseRgb(): number {
  if (pulse === null) {
    const word = settingWord('HitFlash_rgb');
    if (!/^#[0-9a-f]{6}$/i.test(word)) throw new Error(`setting HitFlash_rgb is no colour in src/data/settings.json: ${word}`);
    pulse = parseInt(word.slice(1), 16);
  }
  return pulse;
}

export type PartName = keyof typeof keysJson.parts;
/** What a part of assets-src/ holds for its one look: the pack, the look, the form and the count of keys of each clip. */
export interface PartKeys { readonly pack: string; readonly look: string; readonly form: string; readonly clips: Readonly<Record<string, number>> }
export function partKeys(part: PartName): PartKeys {
  return keysJson.parts[part];
}

function row(id: string): Record<string, { raw: string } | undefined> {
  for (const group of Object.values(catalogue)) {
    const item = group.items[id];
    if (item) return item as Record<string, { raw: string } | undefined>;
  }
  throw new Error(`The data's catalogue holds no "${id}"`);
}

/** The land of a body, from 1, as its row of the catalogue names it (`LA1`). */
export function landOf(id: string): number {
  const m = /^LA(\d+)$/.exec(row(id)['Land']?.raw ?? '');
  if (!m) throw new Error(`The catalogue gives "${id}" no land`);
  return Number(m[1]);
}

/**
 * The regular a giant grows from: the body of the same land whose kind and role is the giant's own role as a
 * regular (the catalogue's `Giant: Swarmer` beside `Regular: Swarmer`; game-plan/ENEMIES-bosses.md l.612, "a
 * regular made large").
 */
export function regularOfGiant(id: string): GiantRegular {
  const own = row(id);
  const m = /^Giant: (.+)$/.exec(own['Kind and role']?.raw ?? '');
  if (!m) throw new Error(`The catalogue does not call "${id}" a giant`);
  const found: string[] = [];
  for (const group of Object.values(catalogue)) {
    for (const [other, item] of Object.entries(group.items)) {
      const it = item as Record<string, { raw: string } | undefined>;
      if (it['Land']?.raw === own['Land']?.raw && it['Kind and role']?.raw === `Regular: ${m[1]}`) found.push(other);
    }
  }
  if (found.length !== 1) throw new Error(`The catalogue holds ${found.length} regulars of the role ${m[1]} in the land of "${id}"; one is read`);
  return giantRegular(found[0]!);
}

/** What a giant reads of the regular it grows from: its class in the plan's table of drawn lengths and its gait. */
export interface GiantRegular { readonly id: string; readonly className: string; readonly gait: Gait }

/**
 * A regular of the data, as /root/bodies_builder's `bodyOfPlan` reads one (src/world/bodies/plan.ts): its class is
 * its health's class, its gait its speed's. The roster writes the gait of a body whose attack moves it by its
 * card's distance and time as a class of its own (the Battering Rammer: "Walk gait (Ram uses card travel distance
 * and time)", `gait` in place of `speed`), which `bodyOfPlan` does not read: that body's gait is read here.
 */
function giantRegular(id: string): GiantRegular {
  const item = row(id);
  const name = item['Shown name']?.raw;
  const body = rosters.find((l) => l.code === item['Land']?.raw)?.bodies.find((b) => b.name === name);
  const classes = body?.fields['Stats']?.classes as Record<string, { class?: string } | undefined> | undefined;
  const className = classes?.['health']?.class;
  const gait = GAITS.find((g) => g === (classes?.['speed']?.class ?? classes?.['gait']?.class));
  if (!body || !className || !gait) throw new Error(`The data holds no roster body with a class and a gait for the id "${id}"`);
  return { id, className, gait };
}

let kits: Map<number, Kit> | null = null;
/** The kit of a land's fights, as the rules read it. */
export function kitOfLand(land: number): Kit {
  kits ??= new Map();
  let kit = kits.get(land);
  if (!kit) { kit = kitOf(buildData(), land); kits.set(land, kit); }
  return kit;
}

/** The times of the states no card times, in ticks (game-plan/ENEMIES-bosses.md l.225 to l.231; LR108, LR39). */
export interface BigTimes {
  /** boss_entry_key_s: each entry key. */
  entryKey: number;
  /** boss_flinch_s: the whole flinch. */
  flinch: number;
  /** The land's rest between two attacks (boss_rest_by_land_s), and the opening (boss_opening_s). */
  rest: number;
  opening: number;
  /** boss_first_loop_extra_tell_s: spent in the last tell key (LR79). */
  extraTell: number;
  /** boss_max_still_s: no picture stands still longer. */
  hold: number;
  /** boss_tell_pose_every_s, in seconds (the count of tell keys is ceil(T / this)), and boss_tell_pose_min. */
  tellKeyEveryS: number;
  tellKeysMin: number;
  /** A tell's last key is reached at this share of the tell (ENEMIES-animation.md l.47). */
  tellLastKeyShare: number;
  /** A boss's death: the hitstop, each key, the whole fall and fade. */
  deathHitstop: number;
  deathKey: number;
  deathFall: number;
}
export function bigTimes(land: number): BigTimes {
  const kit = kitOfLand(land);
  return {
    entryKey: ticksOf(settingNumber('boss_entry_key_s')),
    flinch: ticksOf(settingNumber('boss_flinch_s')),
    rest: ticksOf(kit.restS),
    opening: ticksOf(kit.openingS),
    extraTell: ticksOf(kit.firstLoopExtraTellS),
    hold: ticksOf(settingNumber('boss_max_still_s')),
    tellKeyEveryS: settingNumber('boss_tell_pose_every_s'),
    tellKeysMin: settingNumber('boss_tell_pose_min'),
    tellLastKeyShare: lineNumber('tell_last_key_share'),
    deathHitstop: ticksOf(dataOrLineNumber('boss_death_hitstop_s')),
    deathKey: ticksOf(dataOrLineNumber('boss_death_key_s')),
    deathFall: ticksOf(dataOrLineNumber('boss_death_fall_s')),
  };
}

/**
 * What code drives on a giant and on a boss: the regular's own limits (game-plan/ENEMIES-animation.md, section 3,
 * the rows Giant, "As regular, scaled", and Boss, "As regular").
 */
export function codeMotionOfBig(): CodeMotion {
  return codeMotionOfRegular();
}

/** Poses a second of a giant's walk: the walk of the regular it grows from, at that regular's gait (the same row Giant). */
export function giantMovePoseRate(id: string): number {
  return regularClipTable().movePoseRate[regularOfGiant(id).gait];
}

/** The gait of the regular a giant grows from: the gait of its card's lope or run. */
export function giantGait(id: string): Gait {
  return regularOfGiant(id).gait;
}

/** Poses a second of a walk at the gait Walk, the gait the rules walk a giant at between its attacks (src/sim/boss/kit.ts, walkLs). */
export function walkPoseRate(): number {
  return regularClipTable().movePoseRate.Walk;
}

/** The speed of a gait in L a second, as the rules read a gait's speed (src/sim/boss/kit.ts, walkLs: the gait's share of the rider's riding speed). */
export function gaitLs(gait: Gait): number {
  return settingNumber(GAIT_SPEED[gait]) * settingNumber('knight_ride_speed_L_s');
}
/** The data's name of each gait's speed (game-plan/BALANCE.md, the speed classes). */
const GAIT_SPEED = { Slow: 'speed_slow', Walk: 'speed_walk', Run: 'speed_run', Sprint: 'speed_sprint' } as const;

/**
 * The share of the shared shadow's frame a giant wears. PICK (game-plan/ENEMIES-animation.md l.32, the row
 * Giant: "As regular, scaled"; game-plan/BALANCE-feel.md l.222 gives the one shadow of every enemy): the
 * regular's shadow as /root/bodies_builder's painter lays it (no wider than the regular's drawn length), grown
 * by the giant's drawn length over the regular's.
 */
export function giantShadowShare(id: string): number {
  const regularL = drawnLengthL(regularOfGiant(id).className);
  return (Math.min(1, regularL / edgeAndShadow().shadowWL) * drawnLengthL('Giant')) / regularL;
}

/**
 * Poses a second of a boss's walk. PICK (game-plan/ENEMIES-animation.md l.34, the row Boss: code-driven "As
 * regular"; no line gives a boss's walk a rate of its own): the regular's rate at the gait Walk, the gait the
 * rules walk a boss at (src/sim/boss/kit.ts, walkLs, read from `speed_walk`).
 */
export function bossMovePoseRate(): number {
  return regularClipTable().movePoseRate.Walk;
}

/**
 * Poses a second of a boss's charging run. PICK (game-plan/ENEMIES-behaviours.md l.624, the row Move, gives a run's
 * four keys, "near step, rise, far step, drop", and its poses a second by gait; game-plan/boss-cards/
 * LA1-borderland-keep.md l.31 names "a charging run" and gives it no rate): the rate of the gait Sprint, the
 * fastest the table names, the Charge being the fastest a boss travels. To undo: name another gait here.
 */
export function bossChargePoseRate(): number {
  return regularClipTable().movePoseRate.Sprint;
}

/**
 * Poses a second of a boss that rides at Run (the Runner: game-plan/boss-cards/LA1-borderland-keep.md l.158, "a
 * boar at Run with Sprint bursts"). PICK (no line gives a boss's run a rate of its own): the regular's rate at
 * the gait Run, as the walk's and the charge's above; in a burst the Sprint's (bossChargePoseRate).
 */
export function bossRunPoseRate(): number {
  return regularClipTable().movePoseRate.Run;
}

/**
 * The share of the shared shadow's frame a boss wears. PICK (the same row Boss, "As regular"; game-plan/
 * BALANCE-feel.md l.222 gives the one shadow of every enemy): as wide as the body is drawn, as
 * /root/bodies_builder's painter lays a regular's (its drawn length over the shadow's width) and as a giant of
 * the same drawn length wears it; never smaller than the frame.
 */
export function bossShadowShare(): number {
  return Math.max(1, drawnLengthL('Boss') / edgeAndShadow().shadowWL);
}

// ---- a named elite ----

/** A colour the plan gives on a line of prose (plan-lines.json), as 0xRRGGBB. */
export function bigLineColour(name: LineName): number {
  const v: unknown = planLinesJson.values[name].value;
  if (typeof v !== 'string' || !/^#[0-9a-f]{6}$/i.test(v)) throw new Error(`plan-lines.json: ${name} is no colour`);
  return parseInt(v.slice(1), 16);
}

/** The clip table of an elite (game-plan/ENEMIES-behaviours.md, The animation set, the column Elite). */
export interface EliteClipTable {
  moveKeys: number;
  /** Poses a second of the walk by the body's gait. */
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

const ELITE = 'Elite';
let eliteClips: EliteClipTable | null = null;
export function eliteClipTable(): EliteClipTable {
  if (eliteClips) return eliteClips;
  const found = planTable('ENEMIES-behaviours').tables.filter((t) => ['Clip', 'Regular', ELITE, 'Flier'].every((h) => t.header.includes(h)));
  if (found.length !== 1) throw new Error(`The plan's file ENEMIES-behaviours holds ${found.length} clip tables; one is read`);
  const t = found[0]!, at = t.header.indexOf(ELITE);
  const read = (row: string, re: RegExp, what: string): number[] => {
    const rows = t.rows.filter((r) => r[0]?.startsWith(row));
    const m = rows.length === 1 ? re.exec(rows[0]![at] ?? '') : null;
    if (!m) throw new Error(`The plan's clip table does not give ${what} of an elite`);
    return m.slice(1).map(Number);
  };
  const [moveKeys, walk, run, sprint, slow] = read('Move', /^(\d+) frames, (\d+) frames\/s at Walk, (\d+) Run, (\d+) Sprint, (\d+) Slow\./, 'the walk keys and their rates');
  const [idleKeys, idlePoseRate] = read('Idle', /^(\d+) at (\d+) frames\/s/, 'the idle poses and their rate');
  const [arrivalKeys] = read('Arrival', /^(\d+) over `arrival_grace_s`/, 'the count of arrival keys');
  const [tellKeys, strikeKeys, recoveryKeys] = read('Wind-up', /^(\d+) \/ (\d+) \/ (\d+),/, 'the keys of wind-up, strike and recovery');
  const [hitKeys, hitS] = read('Hit', /^(\d+) over ([\d.]+) s/, 'the hit keys and their time');
  const [deathKeys, deathS] = read('Death', /^(\d+) over ([\d.]+) s/, 'the death keys and their time');
  eliteClips = {
    moveKeys: moveKeys!, movePoseRate: { Slow: slow!, Walk: walk!, Run: run!, Sprint: sprint! },
    idleKeys: idleKeys!, idlePoseRate: idlePoseRate!,
    arrivalKeys: arrivalKeys!, arrivalS: settingNumber('arrival_grace_s'),
    tellKeys: tellKeys!, strikeKeys: strikeKeys!, recoveryKeys: recoveryKeys!,
    hitKeys: hitKeys!, hitS: hitS!, deathKeys: deathKeys!, deathS: deathS!,
  };
  return eliteClips;
}

/**
 * The share of the shared shadow's frame a named elite wears. PICK (game-plan/ENEMIES-animation.md l.31, the
 * row Elite: code-driven "As regular"; game-plan/BALANCE-feel.md l.222 gives the one shadow of every enemy): as
 * wide as the body is drawn, as a boss's (above); never smaller than the frame.
 */
export function eliteShadowShare(): number {
  return Math.max(1, drawnLengthL(ELITE) / edgeAndShadow().shadowWL);
}
