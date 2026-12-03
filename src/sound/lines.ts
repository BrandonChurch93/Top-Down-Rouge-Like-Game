// The lines one source must send: for the app and the scene, the list their own tests hold their code to.
//
// The riders reach only the cues an event of the rules fires. A cue of the screens (a press, a screen that
// stands) or of the scene (a drawn prop in view) fires when the app or the scene sends its signal; the proof
// that it does is a test of theirs: every line of linesFrom('app') (or 'scene') is sent, unsent() is empty.
import { ends } from './ends';
import { pairing } from './pairing';
import { ANY, KEY_JOIN, sourceOf } from './triggers';
import type { Pair, Signal, TriggerName, TriggerSource } from './triggers';

/** One line of trigger and key, with the cues it fires and the loops it ends. */
export interface Line {
  trigger: TriggerName;
  /** `*` in a part: any. */
  key: string;
  fires: string[];
  ends: string[];
}

/** Every line of the pairing and of the ends that a source sends, each once, in the order the cues name them. */
export function linesFrom(source: TriggerSource): Line[] {
  const found = new Map<string, Line>();
  const take = (table: Readonly<Record<string, readonly Pair[]>>, into: 'fires' | 'ends'): void => {
    for (const [cue, pairs] of Object.entries(table)) {
      for (const pair of pairs) {
        if (sourceOf(pair.trigger) !== source) continue;
        const name = `${pair.trigger} ${pair.key}`;
        const line = found.get(name) ?? { trigger: pair.trigger, key: pair.key, fires: [], ends: [] };
        if (!line[into].includes(cue)) line[into].push(cue);
        found.set(name, line);
      }
    }
  };
  take(pairing, 'fires');
  take(ends, 'ends');
  return [...found.values()];
}

/** True when a signal sent fits a line: the same trigger, and the key part by part, `*` in the line for any. */
function fits(line: Line, signal: Signal): boolean {
  if (line.trigger !== signal.trigger) return false;
  const parts = line.key.split(KEY_JOIN);
  if (parts.length === 1 && parts[0] === ANY) return true;
  const key = signal.key.split(KEY_JOIN);
  return parts.length === key.length && parts.every((part, i) => part === ANY || part === key[i]);
}

/** The lines of a source that none of the signals sent fits: empty when the source sends all it must. */
export function unsent(source: TriggerSource, sent: readonly Signal[]): Line[] {
  return linesFrom(source).filter((line) => !sent.some((signal) => fits(line, signal)));
}
