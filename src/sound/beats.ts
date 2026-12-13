// The cues that beat: one file, played more than once, each time at a time of its own after its moment.
//
// A cue played once sounds at its moment. One row of the sound list says more: the warning drum has "One beat per
// file; code plays it twice", "At 1.0 s and 2.0 s of every boss warning, after the horn" (game-plan/SOUND.md
// l.1636; game-plan/ENEMIES-bosses.md l.59: "then two drum beats at 1.0 s and 2.0 s"). src/sound/beats.json names,
// for each such cue, the value of the data each of its times is read by, in their order; no number stands in it.
// It is held to the plan's row by tests/sound/warning-drum.test.ts. The times themselves are the budget's
// (src/sound/budget.ts, `beatsAtS`), and the engine tells each voice its time (src/sound/engine.ts).
import beatsJson from './beats.json';
import { DROPS_OVER } from './drop';
import type { Signal } from './triggers';

/**
 * Cue id to the names of the data its times are read by, in the plan's order (the data's builder's mail of Dec
 * 12, 2026, 3:34 AM MT: "TWO names in views.prose, read as value only like your other two:
 * boss_warning_drum_first_at_s (1.0 s) and boss_warning_drum_second_at_s (2.0 s)").
 */
export const beatNames = beatsJson as unknown as Readonly<Record<string, readonly string[]>>;

/** The cues that beat, in the table's order. */
export const BEAT_CUES: readonly string[] = Object.keys(beatNames);

/**
 * The cues whose beats still to come the signals of one moment let go: all of them where a run ends or begins,
 * none at any other moment.
 */
// PICK (the plan says when the beats sound, not what becomes of one that is still to come when the run is over,
// e.g. the knight falls in the warning's first second): it is let go, so that no drum sounds over the menus, at the
// moments that end every drop of the music (src/sound/drop.ts, DROPS_OVER). To undo: this function returns none.
export function hushOf(signals: readonly Signal[]): string[] {
  return signals.some((signal) => DROPS_OVER.includes(signal.trigger)) ? [...BEAT_CUES] : [];
}
