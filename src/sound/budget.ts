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
import { beatNames } from './beats';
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
  /** "play at a random rate between 0.94 and 1.06" (l.136): the lower bound of the rate of a voice that varies. */
  rateMin?: number;
  /** The upper bound of that rate (l.136). With one bound alone no rate varies. */
  rateMax?: number;
  /** "and within about 2 dB of loudness" (l.136): how many decibels the loudness of a voice that varies may lie from its own. */
  loudnessDb?: number;
  /** "the music drops 6 dB under a warning and the level-up hand" (l.187): how many decibels (src/sound/drop.ts). */
  musicDropDb?: number;
  /** "with one second to recover" (l.187): the time the music takes back to its level, in seconds. With none it is back at once. */
  musicRecoverS?: number;
  /** "while the Pause panel is open the music turns down and stays on. The drop is 6 dB" (l.188): how many decibels. */
  musicPauseDropDb?: number;
  /**
   * "and further under the chest" (l.187): how many decibels. The plan gives it no number and the data none yet
   * (BUDGET_OWED); with none the chest drops the music as the hand does (src/sound/drop.ts).
   */
  musicChestDropDb?: number;
  /**
   * "Code lowers and dulls the music on Pause" (l.188): the frequency, in hertz, above which the music is dulled
   * while the Pause panel is open. The plan gives it no number and the data none yet (BUDGET_OWED); with none
   * nothing is dulled (src/sound/engine.ts).
   */
  musicPauseDullHz?: number;
  /**
   * "One beat per file; code plays it twice", "At 1.0 s and 2.0 s of every boss warning" (l.1636): for each cue
   * that beats (src/sound/beats.ts), the seconds after its moment at which each of its voices starts, in order.
   * The data holds no name for them yet (the data's builder's mail of Dec 12, 2026, 3:34 AM MT); with none for a
   * cue it sounds once, at its moment (src/sound/engine.ts).
   */
  beatsAtS?: Readonly<Record<string, readonly number[]>>;
  /**
   * "A limiter on the master holds the peak when the horde is thick" (l.177), "with the true peak not above -1 dB"
   * (l.176): the peak, in decibels under the whole, at which the limiter on the master starts to hold. The data
   * holds no name for it yet (BUDGET_TO_COME); with none no limiter is made (src/sound/engine.ts).
   */
  masterPeakDb?: number;
  /**
   * "one track plays at a time ... The changes are made in code (a fade out, a fade in)" (l.184); the music list's
   * "Fades in at level start": the time, in seconds, over which a track of the music begins. The plan gives it no
   * number and the data none yet (BUDGET_FADES); with none a track begins at its full (src/sound/engine.ts).
   */
  musicFadeInS?: number;
  /**
   * The time, in seconds, over which a track of the music ends (l.184, "a fade out"). The plan gives it no number
   * and the data none yet (BUDGET_FADES); with none a track ends as a loop does, by `rampS`.
   */
  musicFadeOutS?: number;
  /**
   * "The rise sound after an ad waits for the gate, 0.3 s at most" (l.218): the longest a cue that waits for the
   * gate (src/sound/gate.ts) waits under a cover, in seconds of the audio context's own time. The data holds it
   * (BUDGET_NAMES; the data's row O3354); with none handed it waits for as long as the cover lies
   * (src/sound/engine.ts, `lift`).
   */
  gateWaitS?: number;
  /**
   * "The game's sound fades ... before the ad shows, and resumes when it closes", "they fade out in about 0.2
   * seconds and come back the same way" (l.218): the time, in seconds of the audio context's own time, in which
   * the master volume runs to nothing under a cover and back to the setting's share after it. The data holds it
   * (BUDGET_NAMES; the data's row O3354); with none handed the cover cuts at once and is back at once
   * (src/sound/engine.ts, `turn`).
   */
  coverFadeS?: number;
  /**
   * "Gems step up in pitch in code as they chain" (l.109), "pickups that chain step up in pitch and reset after a
   * pause" (l.136): the share the rate of a gem's voice is multiplied by at each step of a chain. The plan gives
   * the chain no number and the data holds no name for it (ChainBudget); with not all three of the chain handed
   * nothing steps (src/sound/chain.ts).
   */
  chainStepRate?: number;
  /** The pause after which a chain begins again (l.136), in seconds of the audio context's own time. */
  chainPauseS?: number;
  /** The most steps a chain rises, a count: the plan names no top, and with none nothing steps (src/sound/chain.ts). */
  chainSteps?: number;
  /**
   * "It does not play on every flinch: the build sets the shortest gap between two plays and tunes it at the play
   * stop" (l.152): true where that gap is held. The gap is no number of the budget: it is the sound's own length
   * (CueFacts.spareS, and the PICK there).
   */
  flinchGap?: boolean;
}

/** The things of the budget the plan gives no number yet: the data owes each, under a name its builder has given. */
export type OwedBudget = 'musicChestDropDb' | 'musicPauseDullHz';
/** The thing of the budget that is no one number: the times of the cues that beat, whose names are src/sound/beats.json's. */
export type BeatBudget = 'beatsAtS';
/** The things of the budget the plan gives a number and the data no name yet: its builder has named each. */
export type ToComeBudget = 'masterPeakDb';
/** The two fades of a change of track, which the plan gives no number: its builder has named each for the data. */
export type FadeBudget = 'musicFadeInS' | 'musicFadeOutS';
/**
 * The three things of the chain of gems (l.109, l.136), which the plan gives no number: no table holds them and
 * the plan's budget hands none.
 */
// PICK (the lead's mail cm228 of Dec 12, 2026: "the data reads its numbers from the plan alone ... and your tests
// carry their own"): each is a field that only a budget made by hand fills, and no name of the data is made up
// here. To undo, the day the plan gives a number and the data a name: its row in a table as BUDGET_FADES'.
export type ChainBudget = 'chainStepRate' | 'chainPauseS' | 'chainSteps';
/** The thing of the budget that is no number: the gap of l.152, which is held or not (CueFacts.spareS). */
export type GapBudget = 'flinchGap';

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
  rateMin: 'sound_varied_rate_min',
  rateMax: 'sound_varied_rate_max',
  loudnessDb: 'sound_varied_loudness_dB',
  musicDropDb: 'sound_music_drop_dB',
  musicRecoverS: 'sound_music_drop_recover_s',
  musicPauseDropDb: 'sound_music_pause_drop_dB',
  gateWaitS: 'sound_ad_rise_gate_wait_max_s',
  // PICK (game-plan/SOUND.md l.218 writes the one time of a fade, "about 0.2 seconds", of the store's purchase
  // sheet, and of the ad only "fades"; the data's name is the sheet's, his row O3354): the engine is told a cover
  // and not what covers, so the one time is read for every cover. To undo: this row, and the cover cuts at once.
  coverFadeS: 'sound_purchase_sheet_fade_s', // PICK
} as const satisfies Record<Exclude<keyof SoundBudget, OwedBudget | BeatBudget | ToComeBudget | FadeBudget | ChainBudget | GapBudget>, ProseValueName>;

/**
 * The values of the plan for the sound that no rule of the sound reads yet: the fade of the sounds of skipped
 * Moments (l.1543) waits until a skip is told to the engine as a skip (src/sound/engine.ts ends a loop, and cuts a
 * cue played once, with no word of why).
 */
export const BUDGET_WAITS: readonly ProseValueName[] = ['sound_skipped_fade_ms'];

/**
 * The names the data will hold the owed things of the budget under (the data's builder's mail of Dec 12, 2026,
 * 2:58 AM MT: "the music's drop under the chest: sound_music_chest_drop_dB ... the dulling on Pause:
 * sound_music_pause_dull_Hz"; "NO ROW WITHOUT A VALUE; the name WAITS for the stop's number").
 */
// PICK (the lead's mail cm227 of Dec 12, 2026: the chest "as the hand, stands until the first listening stop (10.4)
// gives one; the name for the budgets place comes from the datas owner"; the dulling "a proposal to be tried at the
// same stop"): a name of these is no value of the data today, so it is asked of the data as a plain word, and read
// the day a number stands under it, with no turn of this file. To undo: this table and its loop in planBudget.
export const BUDGET_OWED: Readonly<Record<OwedBudget, string>> = {
  musicChestDropDb: 'sound_music_chest_drop_dB',
  musicPauseDullHz: 'sound_music_pause_dull_Hz',
};

/**
 * The names the data will hold the things to come under (the data's builder's mail of Dec 12, 2026, 3:58 AM MT:
 * "THE PEAK, a WORKING PICK of mine, not a row yet: the name sound_true_peak_max_db, one row of
 * pipeline/views.where.tsv on game-plan/SOUND.md ... The VALUE: my pick is -1, the number as the plan writes it
 * with its sign ... UNKNOWN ... whether the reader takes a leading minus ... read the sign from the data and not
 * from my pick"; and his mend of 4:17 AM MT, before any commit of his held the name: "the name I mean to build
 * for O3341 is sound_true_peak_max_dB", the unit as the plan writes it, as his three other names of that unit end).
 */
// PICK (the plan writes the peak's number, l.176, and the data holds no name for it today): the name is asked of
// the data as a plain word, and the peak is read the day a number stands under it, with no turn of this file; no
// number is typed until then, and no limiter is made. To undo: this table.
export const BUDGET_TO_COME: Readonly<Record<ToComeBudget, string>> = {
  masterPeakDb: 'sound_true_peak_max_dB',
};

/**
 * The names the data will hold the two fades of a change of track under (the data's builder's mail of Dec 12, 2026,
 * 4:14 AM MT, working picks of his with no row: sound_music_fade_in_s and sound_music_fade_out_s, apart from
 * sound_cleared_fade_ms, the name's end the unit).
 */
// PICK (the plan writes "a fade out, a fade in", l.184, and no time for either; the lead's mail cm228 of Dec 12,
// 2026, of a thing the plan gives no number: "the data reads its numbers from the plan alone; where its name holds
// no number nothing is dulled"): each name is asked of the data as a plain word, and the fade is read the day a
// number stands under it, with no turn of this file; no number is typed until then, nothing fades in and a track
// ends as a loop does. To undo: this table.
export const BUDGET_FADES: Readonly<Record<FadeBudget, string>> = {
  musicFadeInS: 'sound_music_fade_in_s',
  musicFadeOutS: 'sound_music_fade_out_s',
};

/** The milliseconds of a second: a unit, not a number of the game. */
const MS_PER_S = 1000;
/** The word the data writes milliseconds in (the column `unit` of a value of the plan's prose). */
const UNIT_MS = 'ms';

/**
 * The plan's own budget, each number read from the data by its name. A time the plan writes in milliseconds is
 * handed in seconds, which the audio context counts in: the data turns no unit. A time the plan writes in words
 * has no unit in the data and a name that ends in seconds (sound_music_drop_recover_s; the data's builder's mail
 * of Dec 12, 2026, 2:27 AM MT; sound_purchase_sheet_fade_s, his mail of 6:38 AM MT): it is handed as it stands. A thing the data owes (BUDGET_OWED) or has yet to name
 * (BUDGET_TO_COME), and a fade of a change of track (BUDGET_FADES), is absent until the data holds its name.
 */
export function planBudget(): SoundBudget {
  // The gap of l.152 is the plan's and is held; it reads no number (CueFacts.spareS).
  const budget: SoundBudget = { flinchGap: true };
  for (const [field, name] of Object.entries(BUDGET_NAMES) as [keyof typeof BUDGET_NAMES, ProseValueName][]) {
    const value = proseNumber(name);
    budget[field] = (views.prose[name] as { unit: string }).unit === UNIT_MS ? value / MS_PER_S : value;
  }
  const prose = views.prose as unknown as Readonly<Record<string, { value?: number } | undefined>>;
  for (const [field, name] of Object.entries({ ...BUDGET_OWED, ...BUDGET_TO_COME, ...BUDGET_FADES }) as [OwedBudget | ToComeBudget | FadeBudget, string][]) {
    const value = prose[name]?.value;
    if (value !== undefined) budget[field] = value; // PICK
  }
  // PICK (the names of a cue's times are the data's builder's working pick and no value of the data today): a
  // cue is handed its times the day the data holds every one of its names, with no turn of this file, and none
  // before: a cue with one time of two would beat once at the wrong time. To undo: this loop.
  for (const [cue, names] of Object.entries(beatNames)) {
    const times = names.map((name) => prose[name]?.value).filter((value): value is number => value !== undefined);
    if (times.length === names.length) budget.beatsAtS = { ...budget.beatsAtS, [cue]: times };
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
