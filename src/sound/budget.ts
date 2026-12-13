// How many sounds play at once, and which wins (game-plan/SOUND.md section 5.4, l.159 to l.172: "Starting values,
// to be tuned on a real phone at the second play review ... the numbers are a PROPOSAL of the practice researcher
// ... taken up by Project Planner").
//
// HIS RULING (the lead's mail of Dec 5, 2026, 2:30 PM MT): "The voice budget of game-plan/SOUND.md 5.4 (l.164 to
// l.170): YES, built after SOUND 35, every number read from the data by name, none typed in code."
//
// This file holds no number. It says what each cue is to the budget, from the data and the pairing: its place among
// the plan's seven groups, the kind of sound the plan caps it as, whether it is the hurt sound, a gem tick or a mount
// effect. The numbers are handed to the engine (src/sound/engine.ts) as a SoundBudget; a thing left out is not held.
import { musicList, proseNumber, soundCues, views } from '../data/index';
import type { ProseValueName } from '../data/index';
import { isLoop } from './loops';
import { pairing } from './pairing';
import { TRIGGERS } from './triggers';
import type { TriggerFacts } from './triggers';

/** What the engine is held to beside the volumes. A thing left out is not held. */
export interface SoundBudget {
  /** The length of the ramp by which a loop ends, in seconds (l.167, l.1543). With none a loop ends at once. */
  rampS?: number;
  /** "at most 16 effect voices beside the music and one ambience bed" (l.164): how many. */
  effectVoices?: number;
  /** "of the same sound at once, at most 3 for a weapon" (l.165): how many. */
  sameWeapon?: number;
  /** "2 for an enemy family" (l.165): how many. */
  sameEnemy?: number;
  /** "1 for an interface sound" (l.165): how many. */
  sameInterface?: number;
  /** "at most 3 voices for a hit row" (l.166): how many. */
  hitVoices?: number;
  /** "one play for an attack inside 0.05 s however many bodies it strikes" (l.166): the time, in seconds. */
  onceWindowS?: number;
  /** "the gem tick is held to about ten a second" (l.170): how many a second. */
  gemTicksPerS?: number;
  /** "About three mount effects sound at once" (l.170): how many. */
  mountEffects?: number;
  /**
   * "It does not play on every flinch: the build sets the shortest gap between two plays and tunes it at the play
   * stop" (l.152): true where that gap is held. The gap is no number of the budget: it is the sound's own length
   * (CueFacts.spareS, and the PICK there).
   */
  flinchGap?: boolean;
  /**
   * THE SOUND KEEPS THE PICTURE'S CLOCK (the lead's cm242 of Dec 12, 2026, 6:48 PM MT; src/sound/flinch.ts): true
   * where a row whose own words name the flinch starts its voice only on the blow that begins a flinch anew. It
   * is no number of the budget: the clock is the picture's (`boss_flinch_s`), kept from the events.
   */
  flinchClock?: boolean;
}

/** The things of the budget that are numbers of the plan: every one but the gap of l.152, which is held or not. */
export type BudgetNumber = Exclude<keyof SoundBudget, 'flinchGap' | 'flinchClock'>;

/**
 * The name of the plan's value each thing of the budget is read by: the values of the plan's prose the data holds
 * for game-plan/SOUND.md 5.4 (src/data, proseNumber(name); the data's builder's mail of Dec 5, 2026, 5:58 PM MT).
 */
// PICK (the lead's ruling is "A loop ends by a ramp ... the ramps length a setting read by name", and the plan
// writes a fade of a sound twice, l.167 for "a tell sound whose attack is cleared" and l.1543 for "the sounds of
// the Moments skipped", and for a loop that ends in neither): the ramp of every loop reads the first of the two,
// the fade of a sound whose cause is over. To undo: the name on the line marked.
export const BUDGET_NAMES = {
  rampS: 'sound_cleared_fade_ms', // PICK
  effectVoices: 'sound_effect_voices_max',
  sameWeapon: 'sound_same_weapon_voices_max',
  sameEnemy: 'sound_same_enemy_family_voices_max',
  sameInterface: 'sound_same_interface_voices_max',
  hitVoices: 'sound_hit_row_voices_max',
  onceWindowS: 'sound_attack_once_window_s',
  gemTicksPerS: 'sound_gem_ticks_per_s_max',
  mountEffects: 'sound_mount_effects_max',
} as const satisfies Record<BudgetNumber, ProseValueName>;

/**
 * The values of the plan for the sound that no rule of the sound reads yet: the fade of the sounds of skipped
 * Moments (l.1543) waits until a skip is told to the engine as a skip (src/sound/engine.ts ends a loop, and cuts a
 * cue played once, with no word of why).
 */
export const BUDGET_WAITS: readonly ProseValueName[] = ['sound_skipped_fade_ms'];

/** The milliseconds of a second: a unit, not a number of the game. */
const MS_PER_S = 1000;
/** The word the data writes milliseconds in (the column `unit` of a value of the plan's prose). */
const UNIT_MS = 'ms';

/**
 * The plan's own budget, each number read from the data by its name. A time the plan writes in milliseconds is
 * handed in seconds, which the audio context counts in: the data turns no unit.
 */
export function planBudget(): SoundBudget {
  // The gap of l.152 is the plan's and is held; it reads no number (CueFacts.spareS). The picture's clock of a
  // flinch is kept (the lead's cm242; src/sound/flinch.ts); it reads none here either.
  const budget: SoundBudget = { flinchGap: true, flinchClock: true };
  for (const [field, name] of Object.entries(BUDGET_NAMES) as [BudgetNumber, ProseValueName][]) {
    const value = proseNumber(name);
    budget[field] = (views.prose[name] as { unit: string }).unit === UNIT_MS ? value / MS_PER_S : value;
  }
  return budget;
}

/**
 * The plan's seven groups of priority, highest first (l.171: "1 warnings and hurt; 2 rewards (chest, level up,
 * evolution); 3 the knight's weapons; 4 elites, bosses and lords; 5 regular enemy families; 6 pickups; 7 ambience.
 * A lower group never takes a voice from a higher one").
 */
export const PRIORITY_GROUPS = ['warnings and hurt', 'rewards', 'the knight\'s weapons', 'elites, bosses and lords', 'regular enemy families', 'pickups', 'ambience'] as const;
export type PriorityGroup = (typeof PRIORITY_GROUPS)[number];
/** The highest of the seven: warnings and hurt. */
const [FIRST_GROUP] = PRIORITY_GROUPS;

/**
 * The group of the plan's list a cue stands in (the column `group` of game-plan/sound/cues.tsv; the sections of
 * game-plan/SOUND.md part 6) to its group of priority.
 */
// PICK (l.171 names seven groups and the list has twelve; three of the list's are named by none of the seven: M,
// "Knight and mount", X, "Mutations, relics and other effects on the rider", U, "Interface"): the knight's own
// sounds and the effects on him stand with the knight's weapons, and a press of the interface with the rewards,
// which are the other sounds of the screens. The hurt sound is taken out of M by its line, not by this table.
// To undo: the three lines marked.
const GROUP_OF_LIST: Readonly<Record<string, PriorityGroup>> = {
  S: 'warnings and hurt',
  R: 'rewards',
  U: 'rewards', // PICK
  W: 'the knight\'s weapons',
  M: 'the knight\'s weapons', // PICK
  X: 'the knight\'s weapons', // PICK
  L: 'elites, bosses and lords',
  B: 'elites, bosses and lords',
  D: 'elites, bosses and lords',
  E: 'regular enemy families',
  P: 'pickups',
  A: 'ambience',
};

/** The kinds of sound the plan caps "of the same sound at once" (l.165), and a hit row (l.166). */
export type SameKind = 'weapon' | 'enemy' | 'interface' | 'hit';

// PICK (l.165 names three kinds, "a weapon", "an enemy family", "an interface sound", and says not which rows of
// the list each is): a weapon is a row of the list's group W, an enemy family a row of E, an interface sound a row
// of U; a row of another group has no cap of its own kind and is held by the cap of all the effects alone.
// To undo: this table.
const SAME_OF_LIST: Readonly<Record<string, SameKind>> = { W: 'weapon', E: 'enemy', U: 'interface' };

/** The words of the list's own columns. */
const GROUP_COLUMN = 'group';
/** The list's group of the knight and his mount, and of the ambience. */
const MOUNT_GROUP = 'M';
const AMBIENCE_GROUP = 'A';
/** The column of a row's name, and the plan's words for the many gems that arrive at once (l.170: "a flood of gems is one sound"). */
const NAME_COLUMN = 'name';
// PICK (l.170 names "a flood of gems" and no row of the list; the list has one row for it, "A flood of gems
// arrives at once", game-plan/sound/cues.tsv l.1181, and its lines of the pairing are a horn's, a boss's death and
// a level cleared, which other rows share): the flood is the row whose name holds the plan's own words, in any
// case of letters, and is told by no id. To undo: the line of `flood` in factsOf.
const FLOOD_WORDS = 'flood of gems';
/** The kind an experience gem is collected as (src/sim/contract/events.ts, pickupCollected; src/sound/signals.ts). */
const GEM_KIND = 'gem';
/** The trigger of a gem that is large or merged: only a gem has a size. */
const GEM_SIZE_TRIGGER = 'pickupCollected.size';
/** The columns of a row's own words of when it plays, and of its length in seconds. */
const WHEN_COLUMN = 'plays_when';
const LENGTH_COLUMN = 'length_s';
// PICK (l.152 says "A sound that a card's Flinch pose names ... does not play on every flinch" and names no row of
// the list; the rows it added say of themselves "not on every flinch", game-plan/sound/cues.tsv l.921 to l.930, and
// the lords' rows of effort and flinch "not on every hit", e.g. l.1018): a row is held to the gap where its own
// words of when it plays hold these, in any case of letters, and is told by no id. The rows that say "each time
// the body flinches" (Land 4's four) and the coffer's lid ("Flinch key 3") do not say so and are not held. To
// undo: the line of `spareS` in factsOf.
const SPARE_WORDS = 'not on every';

/** What a cue is to the budget. */
export interface CueFacts {
  /** Its group of priority. */
  group: PriorityGroup;
  /** The place of that group among the seven, the highest first: a smaller place wins. */
  place: number;
  /** The kind it is capped as "of the same sound at once", or none. */
  same: SameKind | null;
  /** True for a voice that counts among the effect voices: not the music, not an ambience bed. */
  effect: boolean;
  /** True for the hurt sound: "The hurt sound always wins" (l.170). */
  hurt: boolean;
  /** True for a gem tick (l.170). */
  gem: boolean;
  /** True for a mount effect (l.170). */
  mount: boolean;
  /** True for the flood of gems (l.170). */
  flood: boolean;
  /**
   * The shortest gap between two plays of a row that says it does not play on every flinch, or every hit (l.152),
   * in seconds; null for every other cue.
   */
  // PICK (l.152: "the build sets the shortest gap between two plays and tunes it at the play stop"; the plan names
  // no number and the data holds no setting for it, and no number of the game is typed here): the gap is the
  // sound's own length, the list's column `length_s`: such a sound does not begin again while its last play still
  // sounds. To undo: a setting the lead names, read by the budget as its other numbers, in place of this field.
  spareS: number | null;
}

const cueRows = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;
const known = new Map<string, CueFacts>();

/** The events of the rules a cue's lines are told from. */
const eventsOf = (cue: string): (string | undefined)[] => (pairing[cue] ?? []).map((pair) => (TRIGGERS[pair.trigger] as TriggerFacts).event);

/**
 * What a cue is to the budget, read from the list and the pairing.
 *
 * A HIT ROW (l.166) is a cue a line of which is told from a hit on an enemy. THE HURT SOUND is a cue a line of
 * which is told from a hit on the knight; it stands in the first group whatever its group of the list. A GEM TICK is
 * a cue of a collected gem. THE FLOOD is the row the list names a flood of gems. A MOUNT EFFECT is a cue of the list's group of the knight and his mount that is played
 * once and is not the hurt sound. AN EFFECT VOICE is every voice but the music's and an ambience loop's ("beside
 * the music and one ambience bed", l.164).
 */
// PICK (l.166, "a hit row", and l.170, "the gem tick", "mount effects", "the hurt sound", name no row of the list):
// the readings above, each from the cue's own lines or its group, none by a cue's id. To undo: the line of each.
export function factsOf(cue: string): CueFacts {
  const found = known.get(cue);
  if (found) return found;
  const music = cue in musicList;
  const letter = String(cueRows[cue]?.[GROUP_COLUMN] ?? '');
  const events = eventsOf(cue);
  const hurt = events.includes('riderHit');
  const listed = GROUP_OF_LIST[letter];
  if (!music && listed === undefined) throw new Error(`${cue}: the group "${letter}" of the sound list has no group of priority in src/sound/budget.ts`);
  // A track of the music is no effect voice and takes no voice from one: it stands with the highest.
  const group: PriorityGroup = hurt || listed === undefined ? FIRST_GROUP : listed;
  const facts: CueFacts = {
    group,
    place: PRIORITY_GROUPS.indexOf(group),
    same: music ? null : events.includes('enemyHit') ? 'hit' : SAME_OF_LIST[letter] ?? null,
    effect: !music && !(letter === AMBIENCE_GROUP && isLoop(cue)),
    hurt,
    gem: (pairing[cue] ?? []).some((pair) => pair.trigger === GEM_SIZE_TRIGGER || (pair.trigger === 'pickupCollected' && pair.key === GEM_KIND)),
    mount: letter === MOUNT_GROUP && !isLoop(cue) && !hurt,
    flood: !music && String(cueRows[cue]?.[NAME_COLUMN] ?? '').toLowerCase().includes(FLOOD_WORDS),
    spareS: String(cueRows[cue]?.[WHEN_COLUMN] ?? '').toLowerCase().includes(SPARE_WORDS) ? Number(cueRows[cue]?.[LENGTH_COLUMN]) : null,
  };
  known.set(cue, facts);
  return facts;
}

/** The cap "of the same sound at once" a budget hands for a kind; none where the budget has none or the cue no kind. */
export function sameCapOf(kind: SameKind | null, budget: SoundBudget): number | undefined {
  switch (kind) {
    case 'weapon': return budget.sameWeapon;
    case 'enemy': return budget.sameEnemy;
    case 'interface': return budget.sameInterface;
    case 'hit': return budget.hitVoices;
    default: return undefined;
  }
}
