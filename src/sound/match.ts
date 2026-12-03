// A table of cue id to lines of trigger and key, read by a signal: the cues whose lines the signal fits.
// The pairing (what fires a cue) and the ends (what ends a loop) are both such tables.
import { ANY, KEY_JOIN, TRIGGER_NAMES } from './triggers';
import type { Pair, Signal, TriggerName } from './triggers';

export type Lines = Readonly<Record<string, readonly Pair[]>>;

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

/** A key with `*` parts against a signal's key: `*` alone is any key; else part by part. */
function fits(parts: readonly string[], key: readonly string[]): boolean {
  if (parts.length === 1) return true;
  if (parts.length !== key.length) return false;
  return parts.every((part, i) => part === ANY || part === key[i]);
}

/** The reader of a table: a signal in, its cues out, each once, in the table's order. `what` names the table in a throw. */
export function readerOf(table: Lines, what: string): (signal: Signal) => string[] {
  const ids = Object.keys(table);
  const index = new Map<TriggerName, TriggerIndex>();
  for (const name of TRIGGER_NAMES) index.set(name, { exact: new Map(), patterns: [] });
  for (const cue of ids) {
    for (const pair of table[cue]!) {
      const of = index.get(pair.trigger);
      if (!of) throw new Error(`${what} of ${cue} names "${pair.trigger}", which is no trigger of src/sound/triggers.ts`);
      const parts = pair.key.split(KEY_JOIN);
      if (parts.includes(ANY)) of.patterns.push({ parts, cue });
      else {
        const list = of.exact.get(pair.key);
        if (list) list.push(cue);
        else of.exact.set(pair.key, [cue]);
      }
    }
  }
  return (signal) => {
    const of = index.get(signal.trigger);
    if (!of) return [];
    const found = new Set<string>(of.exact.get(signal.key));
    if (of.patterns.length > 0) {
      const key = signal.key.split(KEY_JOIN);
      for (const pattern of of.patterns) if (fits(pattern.parts, key)) found.add(pattern.cue);
    }
    return found.size > 1 ? ids.filter((cue) => found.has(cue)) : [...found];
  };
}
