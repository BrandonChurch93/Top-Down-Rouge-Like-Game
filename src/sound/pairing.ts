// The pairing of every sound cue with what fires it, as code reads it.
//
// The lines are the data's view (src/data/sound-triggers.json, made by pipeline/data.mjs from the plan; DV15):
// `soundTriggers.cues`, in the data's cue order. Over it lie the cues that are ahead of the view: a line the
// sound has mailed to the data as a row and the view does not hold yet (src/sound/pairing-ahead.json, made by
// tests/sound/gen/pairing-gen.ts and held to it by tests/sound/pairing.test.ts; never mended by hand). When the
// view takes a row, the file's line for that cue says what the view says and is ahead of nothing: nothing that
// calls cuesOf() changes, no test goes red on the day the view moves, and the next making of the file drops it.
import { soundTriggers } from '../data/index';
import aheadJson from './pairing-ahead.json';
import { readerOf } from './match';
import { sourceOf } from './triggers';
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

/** The cues a signal fires, each once, in the data's order. None for a signal the pairing does not name. */
export const cuesOf: (signal: Signal) => string[] = /* @__PURE__ */ readerOf(pairing, 'The pairing');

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
 * list no count of a run may leave. Every other cue waits for CONTRACT 3, the screens or the scene.
 */
export const CUES_OF_TODAY: readonly string[] = /* @__PURE__ */ cuesFrom('rules');

/** The cues no event of today's contract fires: `waits` names what each waits for. */
export function cuesWaiting(): { cue: string; waits: TriggerSource[] }[] {
  return CUE_IDS.filter((cue) => !sourcesOf(cue).includes('rules')).map((cue) => ({ cue, waits: sourcesOf(cue) }));
}
