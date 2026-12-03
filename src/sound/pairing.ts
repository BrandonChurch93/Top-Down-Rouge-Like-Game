// The pairing of every sound cue with what fires it, as code reads it.
//
// src/sound/pairing.json is made by tests/sound/gen/pairing-gen.ts from the cues of src/data/sound.json and
// the plan's own map (game-plan/sound/coverage.tsv), and held to it by tests/sound/pairing.test.ts. It is a
// stand-in on the sound's side until the data agent's view of the same thing is on main (DATA2 of
// work/PHASE-2-MAP.md); then this file reads that view, and nothing that calls cuesOf() changes.
import pairingJson from './pairing.json';
import { readerOf } from './match';
import { sourceOf } from './triggers';
import type { Pair, Signal, TriggerSource } from './triggers';

/** Cue id to its lines, in the data's cue order. */
export const pairing = pairingJson as unknown as Readonly<Record<string, readonly Pair[]>>;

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
