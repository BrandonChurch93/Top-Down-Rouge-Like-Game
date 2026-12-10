// THE CHEST'S SHOW AS A SCHEDULE (kit/addenda/030, rules 2 to 11; the lead's orders of Dec 5, 2026, 11:10 and
// 11:20 AM MT): one pure reading of what the show of a chest plays and when, in the steps of the page's loop. It
// holds no state of the app, draws nothing, sends no sound and reads no clock: the app keeps the step the part
// began on, asks, and does what the answer says. Asked twice with the same words it answers the same.
//
// THE STEPS. Step 0 is the step of the event the part begins at: `chestOpened` for a chest's show, and the
// `chestChoice` that carries no choice for the part after Not now (rule 6). That step is the first moment's
// first, as `revealStep` of src/app/core.ts counts the reveal of a change (its count is set and counted down
// once in the event's own step), and a length in seconds becomes steps by the same `ticksOf` of the contract.
// A moment holds the steps `first` to `first + steps - 1`; on its last step its count runs out, and there the
// app lays what comes next, as `revealStep` does.
//
// THE PICKS, each the reading easiest to undo, each marked PICK below with its place:
//  1. a lock is turned into steps by itself, and moment 4 is the count of places times that (rule 2);
//  2. the step a Skip is taken on is the first step the show no longer holds (rule 8);
//  3. the calm frame has no Skip, so a Skip that falls on it cuts nothing (rules 8 and 10);
//  4. Reduce Motion turned on in mid show: the calm frame begins on that step, its sound is sent only where
//     the lid's moment had not sent it, the sounds of the moving part fade as at a Skip, and a count cut so
//     sounds no end: it is ended by the moment `cut`, which starts no cue (rules 10 and 11);
//  5. rows that would flash faster than the measure allows: the flash that would be one too many is left
//     out and counted in `leftOut` (rule 11);
//  6. a moment whose row has no length is no moment: it stops here by name (rule 2).
import { stepHz, ticksOf } from '../../sim/contract/index';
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
  /**
   * The step Flashing was last turned on at in mid show, counted as the moments are: no light rose before it,
   * so the list of flashes holds none before it. Not named, or null: Flashing stands as the part began with it.
   * Read only while `flashing` is true. (Not named is allowed so that an ask written out by hand before this
   * word was made stays an ask.)
   */
  flashingAt?: number | null;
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
  /** How many flashes the measure left out of the steps above (rule 11); 0 by the rows as they read today. */
  leftOut: number;
  /** Whether the wheel of rays stands on the peak. */
  rays: boolean;
  /**
   * A part cut short: the step, what the app sends on it, and the cues still sounding there, which fade. A
   * count that ran is ended by what is sent: by the Skip's cue, or by `cut` where Reduce Motion cut it.
   */
  cut: { at: number; cues: Cue[]; fades: Cue[] } | null;
  then: { by: 'skip' | 'own' | 'none'; shows: 'choice' | 'summary' | 'reveal'; cues: Cue[]; arm: number | null };
}

/** The senders' words of the show's cues (kit/addenda/030, rule 4; src/sound/triggers.ts names the triggers). */
const said = (key: string): Cue => ({ trigger: 'app.chestShow', key });
/** Moment 1's sound is the rules' own, sent by their event `chestOpened` (rule 4: "as built"). */
const LANDS: Cue = { trigger: 'chestOpened', key: '' };
const LID = said('lid');
const RISE = said('rise');
const LOCK = said('lock');
const SUMMARY = said('summary');
const READY = said('ready');
const SKIP = said('skip');
/**
 * A count cut with no Skip and no end of its own: the third end of the count's loop in the data
 * (src/data/sound-ends.json, the row of `app.goldCount` `run`; the sound's builder's line of Dec 5, 2026,
 * 1:57 PM MT). It starts no cue.
 */
const CUT = said('cut');
const RUN: Cue = { trigger: 'app.goldCount', key: 'run' };
const END: Cue = { trigger: 'app.goldCount', key: 'end' };
/**
 * The peaks that have a cue of their own, in the order of the counts above the least (rule 2: "of three, R019;
 * of five, R020; of one, R018, since a chest of one has no peak cue of its own and the count's end sounds
 * there"). A count takes its peak by its place among the data's counts, so no count is typed.
 */
const PEAKS: readonly Cue[] = [said('peakThree'), said('peakFive')];

const same = (a: Cue, b: Cue): boolean => a.trigger === b.trigger && a.key === b.key;

/**
 * A length of the data in steps.
 * PICK 6 (kit/addenda/030, rule 2, "Each moving moment lasts as long as its own sound"; no line says what a
 * row of no length gives): a moment of no step is no moment, and the strobe would have no beat to keep, so it
 * stops here by name and no show is laid on it.
 */
function stepsOf(seconds: number, what: string): number {
  const steps = ticksOf(seconds);
  if (steps <= 0) throw new Error(`The chest's show reads no length at ${what}`);
  return steps;
}
const soundSteps = (data: ShowData, cue: Cue): number => stepsOf(data.lengthS(cue), `${cue.trigger} ${cue.key}`);

/** A step of the ask: a whole number of zero or more, or none. */
function stepAsked(step: number | null, what: string): number | null {
  if (step !== null && (!Number.isInteger(step) || step < 0)) throw new Error(`${what} is no step of the chest's show: ${step}`);
  return step;
}

/** The place of a count among the data's counts; a count the data does not name is no chest. */
function placeOf(count: number, data: ShowData): number {
  const at = data.counts.indexOf(count);
  if (at < 0) throw new Error(`No chest holds ${count} places: the data names ${data.counts.join(', ')}`);
  if (data.counts.length !== PEAKS.length + 1) throw new Error(`The data names ${data.counts.length} counts of a chest and the show ${PEAKS.length + 1} peaks`);
  return at;
}

/**
 * The moving part, whole: moments 1 and 2 before a choice (rule 6), moments 1 to 4 and the peak of a plain
 * chest (rule 5), moments 3 and 4 and the peak after Not now (rule 6).
 */
function moving(ask: Ask, data: ShowData, at: number): Moment[] {
  const moments: Moment[] = [];
  let next = 0;
  const lay = (name: MomentName, sound: Cue, cues: Cue[], gold: GoldWord, place: number | null = null): void => {
    const steps = soundSteps(data, sound);
    moments.push({ name, place, first: next, steps, sound, cues, gold });
    next += steps;
  };
  if (ask.chosen === 'none') {
    lay('lands', LANDS, [], 'none');
    lay('lid', LID, [LID], 'none');
    // No item is drawn until the choice is made (rule 6; exact-rules D5).
    if (ask.ready) return moments;
  }
  lay('rise', RISE, [RISE], 'none');
  // PICK 1 (kit/addenda/030, rule 2: "each for R016, so the moment lasts the count of places times R016"):
  // each lock is turned into steps by itself, so every lock begins on a whole step and moment 4 is the count
  // times a lock's steps. The count's loop is sent with the first lock and stopped with the peak (rules 3, 4).
  for (let place = 0; place < ask.places; place++) lay('lock', LOCK, place === 0 ? [LOCK, RUN] : [LOCK], 'runs', place);
  const own = at === 0 ? null : PEAKS[at - 1]!;
  lay('peak', own ?? END, own === null ? [END] : [END, own], 'stops');
  return moments;
}

/**
 * The steps a light rises on (rule 11): one at each lock's first step and, on a peak above the least count,
 * the strobe's beats: one at the peak's first step and one more each lock's length after it while the peak's
 * sound lasts. None where Flashing is not on.
 * PICK 5 (kit/addenda/030, rule 11: "the show holds no more than chest_flashes_most_per_s flashes in any one
 * second" and "The flashes are these and no others"; no line says which gives way where a row's length would
 * make the two disagree): the measure stands, and a flash that would be one too many in the second that ends
 * on it is left out. By the rows as they read today none is. A flash left out is never silent (the lead's word
 * of Dec 5, 2026, 11:29 AM MT): `all` holds every step the rule names and `kept` those that stand, so the
 * schedule says how many it left out, and tests/app/chest-show holds that number at 0 by today's rows.
 */
function lights(ask: Ask, data: ShowData, moments: Moment[], at: number): { all: number[]; kept: number[] } {
  if (!ask.flashing) return { all: [], kept: [] };
  // Rule 11 (kit/addenda/030-the-chests-show.md l.42: "Flashing and Reduce Motion are read as they stand at each
  // step (line 18): one changed while a show plays holds from the next step"): turned on in mid show, the lights
  // rise from that step on. No light rose before it, so none of before is listed, counted in the measure or left
  // out by it: a reader of this list (the app's steps since the newest flash) is given no afterglow of a flash
  // that was never lit, and none of one lit before Flashing was turned off (the lead's rulings of Dec 7, 2026,
  // 6:36 PM and 7:14 PM MT: "after Flashing is turned off in a show, the afterglow of an earlier flash does NOT
  // come back when Flashing is turned on again; what comes after starts from the next flash told").
  const from = ask.flashingAt ?? 0;
  const begun = moments.filter((m) => m.name === 'lock').map((m) => m.first);
  const peak = moments.find((m) => m.name === 'peak');
  if (peak !== undefined && at > 0) {
    const beat = soundSteps(data, LOCK);
    for (let step = peak.first; step < peak.first + peak.steps; step += beat) begun.push(step);
  }
  const rises = begun.filter((step) => step >= from);
  const second = stepHz();
  const kept: number[] = [];
  for (const step of rises) if (kept.filter((f) => f > step - second).length < data.flashesMost) kept.push(step);
  return { all: rises, kept };
}

/** The moments begun before a step, the one the step falls in cut on it. */
function cutTo(moments: Moment[], at: number): Moment[] {
  return moments.filter((m) => m.first < at).map((m) => (m.first + m.steps > at ? { ...m, steps: at - m.first } : m));
}

/**
 * The cues begun before a step and still sounding on it, in the order they were sent: a loop until the count's
 * end was sent, every other cue for the length of its row (rule 8: "The sounds of the moments skipped fade out
 * in about 80 ms and are not cut"; the fade is the sender's).
 */
function sounding(moments: Moment[], at: number, data: ShowData): Cue[] {
  const ended = moments.some((m) => m.first < at && m.cues.some((c) => same(c, END)));
  let found: Cue[] = [];
  for (const m of moments) {
    if (m.first >= at) continue;
    for (const cue of m.name === 'lands' && m.sound !== null ? [m.sound] : m.cues) {
      const sounds = data.loops(cue) ? !ended : m.first + soundSteps(data, cue) > at;
      if (sounds) found = [...found.filter((c) => !same(c, cue)), cue];
    }
  }
  return found;
}

/**
 * The show of a chest, or the part of it after Not now, as the ask stands. Throws for a count the data does
 * not name and for a choice made where no change stood ready.
 */
export function chestShow(ask: Ask, data: ShowData): Show {
  const at = placeOf(ask.places, data);
  if (!ask.ready && ask.chosen !== 'none') throw new Error(`A chest with no change ready has no choice made: ${ask.chosen}`);
  const skipAt = stepAsked(ask.skipAt, 'The step of a Skip');
  const calmAsked = stepAsked(ask.reduceMotionAt, 'The step Reduce Motion was turned on at');
  stepAsked(ask.flashingAt ?? null, 'The step Flashing was turned on at');
  // The part after Not now is the app's alone, over the rules' summary (rule 6): the app ends it by itself and
  // arms the summary's buttons by its own count of card_input_delay_s (rule 7). A chest's show ends by the
  // `skip` the app sends the rules, whose own guard arms what comes (rule 7).
  const by: Show['then']['by'] = ask.chosen === 'notNow' ? 'own' : 'skip';
  const summary = (how: Show['then']['by']): Show['then'] => ({ by: how, shows: 'summary', cues: [SUMMARY], arm: how === 'own' ? ticksOf(data.inputDelayS) : null });
  const decision = (how: Show['then']['by']): Show['then'] => (ask.ready && ask.chosen === 'none' ? { by: how, shows: 'choice', cues: [READY], arm: null } : summary(how));
  /** The gold where nothing counts: whole wherever it is drawn, and not drawn before a choice (rule 6). */
  const still: Show['gold'] = ask.ready && ask.chosen === 'none' ? { first: null, whole: null } : { first: null, whole: 0 };
  const none = { moments: [], steps: 0, gold: still, flashes: [], leftOut: 0, rays: false, cut: null };

  // Rule 9, Quick Chests: no moving moment, no peak and no reveal; the rules stand at their decision already,
  // so nothing is sent to them. R004 sounds once a chest, on the step of `chestOpened`, beside R005 or R021,
  // and not again after the choice.
  if (ask.quickChests) return { ...none, cut: ask.chosen === 'none' ? { at: 0, cues: [SKIP], fades: [] } : null, then: decision('none') };
  // Rule 6, a change picked: its reveal plays as built (src/app/core.ts, `revealStep`), and the other places
  // get no stream, no lock and no peak.
  if (ask.chosen === 'change') return { ...none, then: { by: 'none', shows: 'reveal', cues: [], arm: null } };

  const moments = moving(ask, data, at);
  const steps = moments.reduce((n, m) => n + m.steps, 0);
  const locks = moments.filter((m) => m.name === 'lock');
  const peak = moments.find((m) => m.name === 'peak');
  // Rule 3: the figure counts from 0 through moment 4 and stands whole at the last lock's end.
  const gold: Show['gold'] = peak === undefined ? still : { first: locks[0]!.first, whole: peak.first };
  const lit = lights(ask, data, moments, at);
  const flashes = lit.kept;
  // The wheel of rays stands on the peak of the greatest count alone, and turns; it does not flash (rule 11).
  const rays = (m: Moment[]): boolean => ask.flashing && at === data.counts.length - 1 && m.some((x) => x.name === 'peak');
  const whole: Show = { moments, steps, gold, flashes, leftOut: lit.all.length - flashes.length, rays: rays(moments), cut: null, then: decision(by) };

  /** The moving part cut on a step: what stood before it, the gold whole at once, no end of a count cut (rule 8). */
  const cutOn = (step: number, cues: Cue[]): Show => {
    const begun = cutTo(moments, step);
    return {
      moments: begun,
      steps: step,
      gold: { first: gold.first !== null && gold.first < step ? gold.first : null, whole: gold.whole === null ? null : Math.min(step, gold.whole) },
      flashes: flashes.filter((f) => f < step),
      leftOut: lit.all.filter((f) => f < step).length - flashes.filter((f) => f < step).length,
      rays: rays(begun),
      cut: { at: step, cues, fades: sounding(moments, step, data) },
      then: decision(by),
    };
  };

  // Rule 11: Reduce Motion is read as it stands at each step; where it was on as the part began the calm form
  // is the whole of it (rule 10), and turned on in mid show the moving part ends on that step.
  const calmAt = ask.reduceMotion ? (calmAsked ?? 0) : null;
  // PICK 2 (kit/addenda/030, rule 8, "Skip goes to the next decision"; no line says whose the step of the
  // press is): the step a Skip is taken on is the first step the show no longer holds, so the moment it falls
  // in is cut before it, and on it R004 sounds and the gold stands whole. A Skip on a step after the show's
  // last cuts nothing: the show had ended by itself.
  // PICK 3 (rule 8, "the plated Skip button stands on every moving moment"; rule 10, "no press acts before the
  // guard is over"): the calm frame has no Skip, so a Skip on a step of it, or on the step it begins, cuts
  // nothing.
  if (skipAt !== null && skipAt < steps && (calmAt === null || skipAt < calmAt)) return cutOn(skipAt, [SKIP]);
  if (calmAt === null || calmAt >= steps) return whole;

  // Rule 10, Reduce Motion: no moment moves. The chest stands as the calm open-chest frame, which fades for
  // chest_reduce_motion_fade_s into the next decision; after Not now the summary stands at once. The frame's
  // sound is R014 and the gold stands whole with no count.
  // PICK 4 (rule 11, "under Reduce Motion turned on in mid show the moving part ends there and the chest goes
  // to its next decision as rule 10 has it"; no line says what sounds there): the frame begins on that step;
  // its sound is sent with it only where the lid's moment had not sent it already; the sounds of the moving
  // part fade as at a Skip, with no R004; and a count cut so sounds no end: where the count's loop still
  // sounds on that step the app sends the moment `cut`, the loop's third end in the data, which starts no cue
  // (the lead's word of Dec 5, 2026, 2:29 PM MT); where no count runs nothing is sent.
  const counting = sounding(moments, calmAt, data).some((cue) => same(cue, RUN));
  const cut = cutOn(calmAt, counting ? [CUT] : []);
  const calm: Show = { ...cut, cut: calmAt === 0 ? null : cut.cut };
  if (ask.chosen === 'notNow') return calm;
  const fade = stepsOf(data.fadeS, 'chest_reduce_motion_fade_s');
  const frame: Moment = { name: 'calm', place: null, first: calmAt, steps: fade, sound: null, cues: cut.moments.some((m) => m.name === 'lid') ? [] : [LID], gold: ask.ready ? 'none' : 'stops' };
  return { ...calm, moments: [...cut.moments, frame], steps: calmAt + fade };
}

/**
 * HOW A FLASH IS COUNTED (rule 11): a flash is a step of `Show.flashes`, a step a light of the show rises on.
 * This is the most of them in any run of one second of steps, the first step counted and the step one second
 * later not.
 */
export function worstSecond(show: Show): number {
  const second = stepHz();
  return Math.max(0, ...show.flashes.map((from) => show.flashes.filter((f) => f >= from && f < from + second).length));
}

/** The moment that holds a step, or null where the part holds it no longer. */
export function momentAt(show: Show, step: number): Moment | null {
  return show.moments.find((m) => step >= m.first && step < m.first + m.steps) ?? null;
}
