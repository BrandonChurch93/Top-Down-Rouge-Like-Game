// Which cues of a moment play low: at the rate of an elite form's move (src/sound/elite.ts).
import { views } from '../data/index';
import type { EnemyForm } from '../sim/contract/index';
import { eliteCuesFitting, eliteLines } from './elite';
import { cuesOf, pairing } from './pairing';
import { KEY_JOIN } from './triggers';
import type { Signal, TriggerName } from './triggers';

/** The form whose moves are the elite cards', as the contract writes it. */
const ELITE: EnemyForm = 'elite';
const FALL_OF_A_BODY: TriggerName = 'enemyKilled.body';
const FALL_OF_A_FORM: TriggerName = 'enemyKilled.form';

/**
 * HIS RULING (the lead's mail of Dec 4, 2026, 11:57 PM MT, point 3: "the elite Splitters death goes at the rate
 * too"; the data's mail of 11:56 PM MT: "an elite Splitter's death at the rate is yours to key by form"). The
 * data lays no line for an elite card whose regular's move sounds at no beat of an attack (Backlog Brood: its
 * regular, Split, sounds where the body falls, at `enemyKilled.body`), and a fall's key holds no form.
 *
 * PICK (game-plan/SOUND.md l.157 names the rule and no key; game-plan/ENEMIES-behaviours.md l.349 to l.351,
 * Backlog Brood, "with the first group and active cap from Split"): the cues that go low at the fall of an elite
 * are read from the data and typed nowhere. An elite card with no line of its own is such a card; the bodies of
 * its behaviour are the bodies the lines of the same behaviour's other elite cards name; its regular's sound is
 * every cue the pairing starts at the fall of those bodies and of no other body (a land's own fall sound is
 * shared with bodies of other behaviours and stays as it is). To undo: a row of the data that names the cues,
 * read here in place of the three steps.
 */
export const ELITE_FALL_CUES: readonly string[] = /* @__PURE__ */ (() => {
  const cards = views.eliteMoveSounds.order.map((card) => views.eliteMoveSounds.cards[card]);
  const behaviours = new Set(cards.filter((card) => card.lines === 0).map((card) => card.behaviour));
  const attacks = new Set(cards.filter((card) => behaviours.has(card.behaviour)).map((card) => card.attack));
  const bodies = new Set<string>();
  for (const lines of Object.values(eliteLines)) {
    for (const line of lines) {
      const [body, attack] = line.key.split(KEY_JOIN);
      if (body !== undefined && attack !== undefined && attacks.has(attack)) bodies.add(body);
    }
  }
  return Object.keys(pairing).filter((cue) => {
    const falls = pairing[cue]!.filter((pair) => pair.trigger === FALL_OF_A_BODY);
    return falls.length > 0 && falls.every((pair) => bodies.has(pair.key));
  });
})();

/**
 * The cues the signals of one moment ask for at the rate, each once: those of an elite's move (the data's
 * lines), and at the fall of an elite the sound of its regular's fall (ELITE_FALL_CUES).
 */
export function lowOf(signals: readonly Signal[]): string[] {
  const low: string[] = [];
  const add = (cue: string): void => {
    if (!low.includes(cue)) low.push(cue);
  };
  for (const signal of signals) for (const cue of eliteCuesFitting(signal)) add(cue);
  if (signals.some((signal) => signal.trigger === FALL_OF_A_FORM && signal.key === ELITE)) {
    for (const signal of signals) {
      if (signal.trigger !== FALL_OF_A_BODY) continue;
      for (const cue of cuesOf(signal)) if (ELITE_FALL_CUES.includes(cue)) add(cue);
    }
  }
  return low;
}
