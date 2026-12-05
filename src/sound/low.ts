// Which cues of a moment play low: at the rate of an elite form's move (src/sound/elite.ts).
import { eliteMoveDeathLines, views } from '../data/index';
import type { EnemyForm } from '../sim/contract/index';
import { eliteCuesFitting } from './elite';
import { readerOf } from './match';
import type { Lines } from './match';
import type { Signal, TriggerName } from './triggers';

/** The form whose moves are the elite cards', as the contract writes it. */
const ELITE: EnemyForm = 'elite';
const FALL_OF_A_FORM: TriggerName = 'enemyKilled.form';

/**
 * HIS RULING (the lead's mail of Dec 4, 2026, 11:57 PM MT, point 3: "the elite Splitters death goes at the rate
 * too"). An elite card played where its body falls has no beat of an attack to key a line on (Backlog Brood: its
 * regular, Split, sounds as the body falls), and neither a fall's key nor a body's beat's holds a form. The data's row names it
 * (views.eliteMoveSounds.onDeath, read through eliteMoveDeathLines; game-plan/SOUND.md l.157,
 * game-plan/ENEMIES-behaviours.md l.349 to l.351): card by card the regular's cues, each with the regular's own
 * lines of the fall. Cue id to those lines, in the data's order; nothing of it is derived here.
 */
export const eliteFallLines: Lines = /* @__PURE__ */ (() => {
  const lines: Record<string, Lines[string]> = {};
  for (const card of views.eliteMoveSounds.onDeath.order) {
    for (const cue of Object.keys(views.eliteMoveSounds.onDeath.cards[card]?.cues ?? {})) lines[cue] ??= eliteMoveDeathLines(cue);
  }
  return lines;
})();

/** The cues that go low at the fall of an elite: the cues of the data's row. */
export const ELITE_FALL_CUES: readonly string[] = /* @__PURE__ */ (() => Object.keys(eliteFallLines))();

/** The cues whose lines of an elite's fall a signal fits, each once, in the data's order. */
export const eliteFallCuesFitting: (signal: Signal) => string[] = /* @__PURE__ */ readerOf(eliteFallLines, 'The lines of the falls of the elite forms');

/**
 * True of a signal that says its moment is an elite's: the fall of a body of that form, or a beat of its own
 * that a body of that form said. HIS RULING (the lead's mail of Dec 5, 2026, 7:03 AM MT: "E076 and E077 hang on
 * enemyBeat body|split in the datas table"): the rules say a Splitter's split and then its fall, two events of
 * one tick (src/sim/enemies/splitter.ts, `died`), so the split's moment holds no fall; the beat's signal
 * carries the body's form (src/sound/signals.ts). Where the lines of the data's row hang, on the fall or on the
 * beat, is the data's: both are read here.
 */
const ofAnElite = (signal: Signal): boolean => (signal.trigger === FALL_OF_A_FORM && signal.key === ELITE) || signal.form === ELITE;

/**
 * The cues the signals of one moment ask for at the rate, each once, by two readers of lines: `moves`, the
 * lines of an elite's move, asked of every signal; `falls`, the lines of an elite's fall, asked only where the
 * moment is an elite's. `lowOf` hands it the data's lines; a test hands it lines of its own.
 */
export function lowWith(signals: readonly Signal[], moves: (signal: Signal) => string[], falls: (signal: Signal) => string[]): string[] {
  const low: string[] = [];
  const add = (cue: string): void => {
    if (!low.includes(cue)) low.push(cue);
  };
  for (const signal of signals) for (const cue of moves(signal)) add(cue);
  if (signals.some(ofAnElite)) {
    for (const signal of signals) for (const cue of falls(signal)) add(cue);
  }
  return low;
}

/**
 * The cues the signals of one moment ask for at the rate, each once: those of an elite's move (the data's
 * lines), and, where the moment is an elite's, those of the data's lines of such a fall.
 */
export function lowOf(signals: readonly Signal[]): string[] {
  return lowWith(signals, eliteCuesFitting, eliteFallCuesFitting);
}
