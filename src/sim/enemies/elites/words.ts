// The one read of this folder that is by a card's WORDS, and it is no number: the health class of a summoning
// card's child. Every number a card plays is read by name in ./reads.ts, which reads no card's words
// (tests/sim/enemies/elites/reads.test.ts holds that of that file); no view of the data names this word, so
// it stands here, alone, until one does.
import { enemyCards, settings } from '../../../data/index';

/**
 * The health class a summoning card's Strike line names of its child (game-plan/ENEMIES-elites.md l.21:
 * "Summoned adds called by an elite follow `ENEMIES-behaviours.md` Raise rules (Fodder, Walk, 0.60 s
 * `ChildGrace`, zero experience, zero gold, zero chest; Houndmaster's Kennel Call is the sole deliberate
 * exception, spelled out on its card)", and that card, l.77: "Kennel Call raises Fodder Gargoyle Hounds at
 * Run speed"; the lead's ruling of Dec 6, 2026, 5:20 PM MT: "EVERY summon card ... the word read from its
 * Strike line in the data").
 * PICK (no view of the data names the word; the ruling names the line and not how it is read): the line's
 * capitalised words that are health classes of the data (a word the settings hold a health for,
 * `hp_<word>`); the one such word is the class. Null when the line names none (the roster's class then
 * stands); a line that names two different ones throws, here, at the cards' making. To undo: a key of the
 * data's view for the word, read by name in ./reads.ts.
 */
export function eliteChildClass(heading: string): string | null {
  const line = enemyCards.find((c) => c.heading === heading)?.fields['Strike']?.raw;
  if (line === undefined) throw new Error(`The data's cards hold no Strike line of "${heading}"`);
  const named = [...new Set((line.match(/[A-Z][a-z]+/g) ?? []).filter((w) => `hp_${w.toLowerCase()}` in settings))];
  if (named.length > 1) throw new Error(`The Strike line of "${heading}" names more than one health class: ${named.join(', ')}`);
  return named[0] ?? null;
}
