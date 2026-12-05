// The pairing of every sound cue with what fires it, as code reads it.
//
// The lines are the data's view (src/data/sound-triggers.json, made by pipeline/data.mjs from the plan; DV15):
// `soundTriggers.cues`, in the data's cue order. Over it lie the cues that are ahead of the view: a line the
// sound has mailed to the data as a row and the view does not hold yet (src/sound/pairing-ahead.json, made by
// tests/sound/gen/pairing-gen.ts and held to it by tests/sound/pairing.test.ts; never mended by hand). When the
// view takes a row, the file's line for that cue says what the view says and is ahead of nothing: nothing that
// calls cuesOf() changes, no test goes red on the day the view moves, and the next making of the file drops it.
import { musicList, soundTriggers } from '../data/index';
import { eliteCuesFitting } from './elite';
import aheadJson from './pairing-ahead.json';
import { readerOf } from './match';
import { ANY, KEY_JOIN, sourceOf } from './triggers';
import type { Pair, Signal, TriggerSource } from './triggers';

type Lines = Readonly<Record<string, readonly Pair[]>>;

const view = soundTriggers.cues as unknown as Lines;
const ahead = aheadJson as unknown as Lines;

const same = (a: readonly Pair[], b: readonly Pair[] | undefined): boolean =>
  b !== undefined && a.length === b.length && a.every((pair, i) => pair.trigger === b[i]!.trigger && pair.key === b[i]!.key);

/** The cues of the file, in its order. */
const HELD: readonly string[] = Object.keys(ahead);

/** The cues whose lines are the sound's own, ahead of the data's view: those of the file the view does not hold yet. */
export const CUES_AHEAD: readonly string[] = /* @__PURE__ */ HELD.filter((cue) => !same(ahead[cue]!, view[cue]));

/** The cues of the file the view holds by now, line for line: the next making of the file drops them. */
export const CUES_CAUGHT_UP: readonly string[] = /* @__PURE__ */ HELD.filter((cue) => same(ahead[cue]!, view[cue]));

/** Cue id to its lines, in the data's cue order. */
export const pairing: Lines = /* @__PURE__ */ (() => {
  for (const cue of HELD) if (view[cue] === undefined) throw new Error(`The pairing is ahead on ${cue}, a cue the data's view does not hold`);
  return Object.fromEntries(Object.keys(view).map((cue) => [cue, ahead[cue] ?? view[cue]!]));
})();

/** Every cue id of the pairing, in the data's order. */
export const CUE_IDS: readonly string[] = Object.keys(pairing);

/** The cues whose lines a signal fits, each once, in the data's order: the pairing as it is written, before the rule of the tracks below. */
export const cuesFitting: (signal: Signal) => string[] = /* @__PURE__ */ readerOf(pairing, 'The pairing');

/** A track of the music list (game-plan/SOUND.md section 7; the data's `kind` of the row), not a stinger. */
const TRACK = 'track';
const isTrack = (cue: string): boolean => (musicList as Record<string, Record<string, string | number | null>>)[cue]?.['kind'] === TRACK;

/**
 * THE ORDER (the lead's mail of Dec 3, 2026, 5:17 AM MT, on the manager's mail BUILD-24, 5:10 AM MT, point 3;
 * game-plan/SOUND.md l.1690, l.1691): where a cue is paired with a trigger at a named key and another with the
 * same trigger at `*`, the named key's cue alone fires at that key: S021 alone at the Dawn Archon's ring, S020
 * at every other lord's.
 *
 * PICK (game-plan/SOUND.md l.215: "Only the playing music track is held decoded"): the rule holds between two
 * tracks of the music list, of which one plays at a time, and between no other two cues. The other cues that
 * meet at one trigger this way are one-shots the plan sounds together (the boss music S018 and a boss's own
 * entry; M012 "with row 12"): the count of them stands in tests/sound/contract3.test.ts and in the report.
 * To undo: widen `isTrack`.
 *
 * Here: a signal's own words (its trigger, a space, its key) to the track named there and the track at `*`
 * that gives way to it. Two tracks named at one key, or two at `*` of one trigger, are a throw: the pairing
 * would not say which plays.
 */
const NAMED_TRACKS: ReadonlyMap<string, { own: string; gives: string }> = /* @__PURE__ */ (() => {
  const any = new Map<string, string>();
  const named: { trigger: string; key: string; cue: string }[] = [];
  for (const cue of CUE_IDS) {
    if (!isTrack(cue)) continue;
    for (const pair of pairing[cue]!) {
      if (pair.key === ANY) {
        const other = any.get(pair.trigger);
        if (other !== undefined && other !== cue) throw new Error(`The pairing gives two tracks at "${pair.trigger}" for any key: ${other} and ${cue}`);
        any.set(pair.trigger, cue);
      } else if (!pair.key.split(KEY_JOIN).includes(ANY)) named.push({ trigger: pair.trigger, key: pair.key, cue });
    }
  }
  const out = new Map<string, { own: string; gives: string }>();
  for (const { trigger, key, cue } of named) {
    const gives = any.get(trigger);
    if (gives === undefined || gives === cue) continue;
    const at = `${trigger} ${key}`;
    const other = out.get(at);
    if (other !== undefined && other.own !== cue) throw new Error(`The pairing gives two tracks at "${at}": ${other.own} and ${cue}`);
    out.set(at, { own: cue, gives });
  }
  return out;
})();

/** A track of a place's own (named at a key), to the track at `*` of the same trigger, which gives way to it there. */
export const OWN_TRACKS: Readonly<Record<string, string>> = /* @__PURE__ */ Object.fromEntries([...NAMED_TRACKS.values()].map(({ own, gives }) => [own, gives]));

/**
 * The cues a signal fires, each once, in the data's order. None for a signal the pairing does not name. Of two
 * tracks that meet at the signal, one named at its key and one at `*`, the named one alone (THE ORDER above).
 */
export function cuesOf(signal: Signal): string[] {
  const found = cuesAt(signal);
  // HIS RULING (the lead's mail of Dec 4, 2026, 3:40 AM MT, the map's row O1009: "no second ask, on the sound's
  // side"): what the first half of one happening asked for, its second half asks for no second time
  // (Signal.after; src/sound/signals.ts says which signals are such halves).
  if (signal.after === undefined || found.length === 0) return found;
  const had = cuesAt(signal.after);
  return found.filter((cue) => !had.includes(cue));
}

/**
 * The cues a signal asks for: those whose lines of the pairing it fits and, beside them, those it starts at the
 * rate of an elite form's move (src/sound/elite.ts: the data's lines, a regular's move under the elite card's
 * attack), each once, in the data's order.
 */
function cuesAsked(signal: Signal): string[] {
  const plain = cuesFitting(signal);
  const low = eliteCuesFitting(signal);
  if (low.length === 0) return plain;
  for (const cue of low) if (pairing[cue] === undefined) throw new Error(`The lines of the elite forms start ${cue}, a cue the pairing does not hold`);
  return CUE_IDS.filter((cue) => plain.includes(cue) || low.includes(cue));
}

function cuesAt(signal: Signal): string[] {
  const found = cuesAsked(signal);
  if (found.length < 2) return found;
  const at = NAMED_TRACKS.get(`${signal.trigger} ${signal.key}`);
  return at === undefined ? found : found.filter((cue) => cue !== at.gives);
}

/** Where a cue's triggers come from: `rules` when an event of today's contract fires it. */
export function sourcesOf(cue: string): TriggerSource[] {
  return [...new Set((pairing[cue] ?? []).map((pair) => sourceOf(pair.trigger)))];
}

/** The cues with a line of the given source. */
export function cuesFrom(source: TriggerSource): string[] {
  return CUE_IDS.filter((cue) => sourcesOf(cue).includes(source));
}

/**
 * The cues the rules of today can fire, by an event of the contract as it stands or by the run's start: the
 * list no count of a run may leave. Every other cue waits for the screens or the scene.
 */
export const CUES_OF_TODAY: readonly string[] = /* @__PURE__ */ cuesFrom('rules');

/** The cues no event of today's contract fires: `waits` names what each waits for. */
export function cuesWaiting(): { cue: string; waits: TriggerSource[] }[] {
  return CUE_IDS.filter((cue) => !sourcesOf(cue).includes('rules')).map((cue) => ({ cue, waits: sourcesOf(cue) }));
}
