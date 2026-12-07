// The measures of an enemy card by their names. A hand of cards asks `num(heading, name)`; the answer is the
// data's named measure: of the view enemyAttacks (the module's own cards and the Captain's) or of the view
// behaviourAttacks (the hands' cards, DV16). A measure neither view names throws. A card's damage class and
// its ground marks are the data's too (the views' strikeClass; src/data/attack-cards). No number of the game
// and no place in a sentence stands in this file.
import { attackCard, attackCardHas, attackCardLaysMark, enemyCards, views } from '../../data/index';
import type { AttackMarkTerm, EnemyCard } from '../../data/index';
import type { AnyShape, DamageClass, Enemy, HazardMark } from '../contract/index';

/** The count words of the plan's sentences, each at the place of its count. */
export const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'] as const;

interface Named { numbers: Record<string, number | undefined>; strikeClass?: string | null }

/** The views of cards by their headings, in the order they are asked. */
const VIEWS: readonly Record<string, Named | undefined>[] = [views.enemyAttacks.cards, views.behaviourAttacks.cards];

/** The card as a view of the data names it; undefined for a card no view holds. */
function namedOf(heading: string): Named | undefined {
  for (const cards of VIEWS) if (cards[heading]) return cards[heading];
  return undefined;
}

/** The card of a heading, as the data holds it. */
export function cardOf(heading: string): EnemyCard {
  const card = enemyCards.find((c) => c.heading === heading);
  if (!card) throw new Error(`The data holds no enemy card "${heading}"`);
  return card;
}

function fieldOf(heading: string, field: string): EnemyCard['fields'][string] {
  const f = cardOf(heading).fields[field];
  if (!f) throw new Error(`The card "${heading}" holds no field ${field}`);
  return f;
}

/** The set of the data's attack cards that holds the hands' cards. */
const SET = 'behaviours';

function find(heading: string, name: string): number | undefined {
  return namedOf(heading)?.numbers[name];
}

/** True when the data names the measure for the card. */
export function has(heading: string, name: string): boolean {
  return find(heading, name) !== undefined;
}

/** One measure of a card by its name. Throws when the data names none. */
export function num(heading: string, name: string): number {
  const v = find(heading, name);
  if (v === undefined) throw new Error(`The card "${heading}" names no ${name}`);
  return v;
}

/**
 * The recovery of a hand's card in seconds, by the data's attack cards (the measures' view names none for a
 * card whose body is gone before it: the Sapper's fuses). Throws where the data's card names none.
 */
export function recoveryOf(heading: string): number {
  const v = attackCard(SET, heading).recovery_s;
  if (v === undefined) throw new Error(`The attack card "${heading}" names no recovery_s`);
  return v;
}

/**
 * The key of a body's own bag that says it is the tougher form of its role: `true` on a tougher body, absent
 * on a plain one. The same word as the director's (src/sim/director/tier.ts, TOUGH_KEY: a module imports no
 * other module, so the word stands twice; tests/sim/enemies/tier-body.test.ts holds the two equal). The
 * director writes it at the body's birth by its clock of the tier (game-plan/ENEMIES-behaviours.md l.717 to
 * l.719); nothing writes it after (l.643, l.645: a body keeps the tier it came with).
 * A stand-in until the contract's word of a body is in this tree (`Enemy.tougher`, the contract builder's
 * 67a294a0): then `tougher` reads `e.tougher === true` and `markTougher` writes it, and this key goes.
 */
export const TOUGH_KEY = 'tough';

/**
 * True for a body that is the tougher form of its role. The tier is a word of the BODY and no number of the
 * level (the lead's order of Dec 7, 2026, 9:35 AM MT, "THE TOUGHER TIER BY THE CLOCK"): on a level of the
 * tier a body the director sent plain is plain. What a tougher body does is its cards' (l.717, "Changes are
 * in each card"); nothing of health, damage or experience moves with it (the lead's ruling of 9:22 AM MT).
 */
export function tougher(e: Enemy): boolean {
  return e.ai[TOUGH_KEY] === true;
}

/** Say that a body is the tougher form of its role: at its birth alone, by who asks for the body. */
export function markTougher(e: Enemy): void {
  e.ai[TOUGH_KEY] = true;
}

/** A measure as the body's tier has it: the card's `tougher_<name>` for a tougher body where it names one. */
export function tierNum(e: Enemy, heading: string, name: string): number {
  return tougher(e) && has(heading, `tougher_${name}`) ? num(heading, `tougher_${name}`) : num(heading, name);
}

const CLASS_WORDS: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

/**
 * The class word of a mark that harms nothing (a birth circle, a rally's outline): the contract's Hazard
 * holds a class for every hazard, so a neutral mark carries the least, with raw 0 and own.effect 'none',
 * until CONTRACT 3's Hazard.mark says it.
 */
export const NEUTRAL_CLASS: DamageClass = CLASS_WORDS[0]!;

/**
 * The damage classes a card's Strike names, in the order of its words: the data's strikeClasses where its
 * attack card names several (the Deep Fuse's "Heavy in core or Hit in outer area", ENEMIES-behaviours.md
 * l.292). STAND-IN, the one left of this file: where the attack card names one class or none, the class
 * words of the card's Strike in their order (the Toad's pool, l.268: "a falling-shadow Hit glob ... the
 * fixed 1.00 L diameter pool deals Graze once"; the data names the glob's class alone; asked of the data).
 */
export function classesOf(heading: string): DamageClass[] {
  const named = attackCardHas(SET, heading) ? attackCard(SET, heading).strikeClasses : undefined;
  if (named) return named.flatMap((w) => CLASS_WORDS.filter((c) => c === w));
  const raw = fieldOf(heading, 'Strike').raw;
  return CLASS_WORDS.map((c) => ({ c, at: raw.search(new RegExp(`\\b${c}\\b`)) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at).map((x) => x.c);
}

/**
 * The damage class of a card's strike: the data's strikeClass, of a view or of the attack cards. Throws for
 * a card the data gives no class (a card of no strike of its own).
 */
export function classOf(heading: string): DamageClass {
  const word = classOrNone(heading);
  if (word === 'none') throw new Error(`The data names no damage class for the card "${heading}"`);
  return word;
}

/** The damage class of a card's strike, or 'none' for a card the data gives no class (a rally, a summons). */
export function classOrNone(heading: string): DamageClass | 'none' {
  const named = namedOf(heading)?.strikeClass ?? (attackCardHas(SET, heading) ? attackCard(SET, heading).strikeClass : null);
  return CLASS_WORDS.find((c) => c === named) ?? 'none';
}

/**
 * The danger marks a card lays on the ground, by the plan's terms: the data's attack cards (DV15). For a
 * regular on a card whose plan line says "No ground mark for a regular" (ENEMIES-behaviours.md l.81, l.243,
 * l.318, l.493) they are what a regular still lays (the Toad's Landing ring); for an elite, a giant, a boss or
 * a lord on such a card, the mark of the stronger forms beside them.
 */
export function marksOf(heading: string, regular: boolean): AttackMarkTerm[] {
  const g = attackCard(SET, heading).groundMark;
  const marks = g.regularNone && !regular ? [...(g.eliteMarks ?? []), ...g.marks] : g.marks;
  return marks.map((m) => m.term);
}

/**
 * The printed footprint of a body's own blow whose card lays no ground mark for it ("No ground mark for a
 * regular (LR467 (1)). The wind-up is the warning", ENEMIES-behaviours.md l.81; l.40,
 * `attack.<card>.ground_mark_for_regular = none`): the contract's kind 'none', "no mark at all" (H7), on the
 * hazard of the strike, so that nothing is painted on the ground where the tell showed nothing. Null where
 * the data's card lays a mark for the body (an elite's, a giant's, a boss's and a lord's keep theirs; a
 * regular's attack of `regular_mark_min_travel_L` or more of ground travel keeps its own, l.40): the
 * hazard then carries no `mark` and is drawn as its shape from its tell, as before.
 */
export function unmarked(heading: string, regular: boolean, shape: AnyShape, tick: number): HazardMark | null {
  return marked(heading, regular) ? null : { kind: 'none', shape, from: tick };
}

/** True when the card lays a danger mark on the ground in its tell; with a term, a mark of that term. */
export function marked(heading: string, regular: boolean, term?: AttackMarkTerm): boolean {
  return term === undefined ? attackCardLaysMark(SET, heading, regular) : marksOf(heading, regular).includes(term);
}
