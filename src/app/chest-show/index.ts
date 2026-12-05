// THE CHEST'S SHOW AS A SCHEDULE (kit/addenda/030, rules 2 to 11; the lead's order of Dec 5, 2026, 11:10 AM MT):
// one pure reading of what the show of a chest plays and when, in the steps of the page's loop. It holds no
// state of the app, draws nothing, sends no sound and reads no clock: the app asks it and does what it says.
//
// THE STEPS. Step 0 is the step of the event the part begins at: `chestOpened` for a chest's show, and the
// `chestChoice` that carries no choice for the part after Not now (rule 6). That step is the first moment's
// first, as `revealStep` of src/app/core.ts counts the reveal of a change (its count is set and counted down
// once in the event's own step), and a length in seconds becomes steps by the same `ticksOf`. A moment holds the
// steps `first` to `first + steps - 1`; on its last step its count runs out, and there the app lays what comes
// next, as `revealStep` does.
//
// THE STAND-IN (red first): the shapes stand and the schedule is empty.
import type { TriggerName } from '../../sound/triggers';

/** What was chosen where a change was ready: nothing yet, a change, or Not now. */
export type Chosen = 'none' | 'change' | 'notNow';

/** A cue by its sender's words: the trigger and its key, as the pairing of the sounds names it. No cue id. */
export interface Cue { trigger: TriggerName; key: string }

/** The moments by the addendum's words; `calm` is the calm open-chest frame of Reduce Motion (rule 10). */
export type MomentName = 'lands' | 'lid' | 'rise' | 'lock' | 'peak' | 'calm';

/** What the gold figure does through a moment: not drawn, counting, or standing at its whole figure. */
export type GoldWord = 'none' | 'runs' | 'stops';

export interface Moment {
  name: MomentName;
  /** Of a lock: the chest's place that locks, the first place none; of every other moment null. */
  place: number | null;
  /** Its first step, counted from the step of the event the part begins at. */
  first: number;
  /** Its length in steps. */
  steps: number;
  /** The cue whose row gives the moment its length; null for the calm frame, whose length is its setting's. */
  sound: Cue | null;
  /** What the app sends on the moment's first step, in order. */
  cues: Cue[];
  gold: GoldWord;
}

export interface Ask {
  /** The count of the chest's places. */
  places: number;
  /** Whether a change stood ready as the chest opened. */
  ready: boolean;
  chosen: Chosen;
  quickChests: boolean;
  reduceMotion: boolean;
  /** The step Reduce Motion was turned on at in mid show; null where it stood so as the part began. */
  reduceMotionAt: number | null;
  /** Flashing as it stands: true for its word `on` alone, false for reduced and for off. */
  flashing: boolean;
  /** The step a Skip is taken on, counted as the moments are; null where none is. */
  skipAt: number | null;
}

/** The data the schedule reads; src/app/chest-show/data.ts gives the game's. */
export interface ShowData {
  /** The counts of places a chest may hold, rising. */
  counts: readonly number[];
  /** The length in seconds of the one cue a sender's words fire. */
  lengthS(cue: Cue): number;
  /** Whether that cue is a loop. */
  loops(cue: Cue): boolean;
  /** card_input_delay_s. */
  inputDelayS: number;
  /** chest_reduce_motion_fade_s. */
  fadeS: number;
  /** The most flashes of a light in any one second (addendum 030, rule 11). */
  flashesMost: number;
}

export interface Show {
  moments: Moment[];
  /** The steps the part holds: its moments' lengths together, or the steps before a Skip. */
  steps: number;
  /** The gold: it counts on the steps `first` to `whole - 1` and stands whole from `whole`. Null: none. */
  gold: { first: number | null; whole: number | null };
  /** The steps a light flashes on. */
  flashes: number[];
  /** Whether the wheel of rays stands on the peak. */
  rays: boolean;
  /** A part cut short: the step, what the app sends on it, and the cues still sounding there, which fade. */
  cut: { at: number; cues: Cue[]; fades: Cue[] } | null;
  then: { by: 'skip' | 'own' | 'none'; shows: 'choice' | 'summary' | 'reveal'; cues: Cue[]; arm: number | null };
}

export function chestShow(_ask: Ask, _data: ShowData): Show {
  return { moments: [], steps: 0, gold: { first: null, whole: null }, flashes: [], rays: false, cut: null, then: { by: 'none', shows: 'summary', cues: [], arm: null } };
}

/** The most flashes the schedule holds in any one second. */
export function worstSecond(_show: Show): number {
  return Number.POSITIVE_INFINITY;
}

/** The moment that holds a step, or null where the part holds it no longer. */
export function momentAt(_show: Show, _step: number): Moment | null {
  return null;
}
