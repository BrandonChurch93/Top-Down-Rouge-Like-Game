// The pairing of every sound cue with what fires it, as code reads it.
//
// src/sound/pairing.json is made by tests/sound/gen/pairing-gen.ts from the cues of src/data/sound.json and
// the plan's own map (game-plan/sound/coverage.tsv), and held to it by tests/sound/pairing.test.ts. It is a
// stand-in on the sound's side until the data agent's view of the same thing is on main (DATA2 of
// work/PHASE-2-MAP.md); then this file reads that view, and nothing that calls cuesOf() changes.
import pairingJson from './pairing.json';
import { ANY, KEY_JOIN, TRIGGER_NAMES, sourceOf } from './triggers';
import type { Pair, Signal, TriggerName, TriggerSource } from './triggers';

/** Cue id to its lines, in the data's cue order. */
export const pairing = pairingJson as unknown as Readonly<Record<string, readonly Pair[]>>;

/** Every cue id of the pairing, in the data's order. */
export const CUE_IDS: readonly string[] = Object.keys(pairing);

interface Pattern {
  parts: readonly string[];
  cue: string;
}

interface TriggerIndex {
  /** A key with no `*` in it, to its cues. */
  exact: Map<string, string[]>;
  /** The keys with a `*` in a part. */
  patterns: Pattern[];
}

const index: ReadonlyMap<TriggerName, TriggerIndex> = /* @__PURE__ */ (() => {
  const map = new Map<TriggerName, TriggerIndex>();
  for (const name of TRIGGER_NAMES) map.set(name, { exact: new Map(), patterns: [] });
  for (const cue of CUE_IDS) {
    for (const pair of pairing[cue]!) {
      const of = map.get(pair.trigger);
      if (!of) throw new Error(`The pairing of ${cue} names "${pair.trigger}", which is no trigger of src/sound/triggers.ts`);
      const parts = pair.key.split(KEY_JOIN);
      if (parts.includes(ANY)) of.patterns.push({ parts, cue });
      else {
        const list = of.exact.get(pair.key);
        if (list) list.push(cue);
        else of.exact.set(pair.key, [cue]);
      }
    }
  }
  return map;
})();

/** A key with `*` parts against a signal's key: `*` alone is any key; else part by part. */
function fits(parts: readonly string[], key: readonly string[]): boolean {
  if (parts.length === 1) return true;
  if (parts.length !== key.length) return false;
  return parts.every((part, i) => part === ANY || part === key[i]);
}

/** The cues a signal fires, each once, in the data's order. None for a signal the pairing does not name. */
export function cuesOf(signal: Signal): string[] {
  const of = index.get(signal.trigger);
  if (!of) return [];
  const found = new Set<string>(of.exact.get(signal.key));
  if (of.patterns.length > 0) {
    const key = signal.key.split(KEY_JOIN);
    for (const pattern of of.patterns) if (fits(pattern.parts, key)) found.add(pattern.cue);
  }
  return found.size > 1 ? CUE_IDS.filter((cue) => found.has(cue)) : [...found];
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
 * list no count of a run may leave. Every other cue waits for CONTRACT 3, the screens or the scene.
 */
export const CUES_OF_TODAY: readonly string[] = /* @__PURE__ */ cuesFrom('rules');

/** The cues no event of today's contract fires: `waits` names what each waits for. */
export function cuesWaiting(): { cue: string; waits: TriggerSource[] }[] {
  return CUE_IDS.filter((cue) => !sourcesOf(cue).includes('rules')).map((cue) => ({ cue, waits: sourcesOf(cue) }));
}
