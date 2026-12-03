// What ends a loop.
//
// The pairing (src/sound/pairing.json) names what starts a cue. A loop of the sound list sounds until its
// row's own words end it ("it stops when input stops", "from ring lock to boss death"): src/sound/ends.json
// names that end for every loop, a trigger and a key a line, as the pairing does. It is made by
// tests/sound/gen/ends-gen.ts from the pairing and held to it by tests/sound/ends.test.ts.
import endsJson from './ends.json';
import { readerOf } from './match';
import { sourceOf } from './triggers';
import type { Pair, Signal, TriggerSource } from './triggers';

/** Loop cue id to the lines that end it, in the data's cue order. */
export const ends = endsJson as unknown as Readonly<Record<string, readonly Pair[]>>;

/** The loops a signal ends, each once. None for a signal that ends none. */
export const endsOf: (signal: Signal) => string[] = /* @__PURE__ */ readerOf(ends, 'The end');

/** Where the ends of a loop come from: `rules` when an event of today's contract ends it. */
export function endSourcesOf(cue: string): TriggerSource[] {
  return [...new Set((ends[cue] ?? []).map((pair) => sourceOf(pair.trigger)))];
}
