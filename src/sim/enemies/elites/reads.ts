// The reads of the sixteen named elites' 32 attack cards (game-plan/ENEMIES-elites.md l.32 to l.558): every
// number a card of this folder plays, none typed. A card asks `eliteNumber(heading, key)`.
//
// Every read is BY NAME, of the data's views (the data agent's DV15 and DV16; the rows of each number are
// pipeline/elite-numbers.where.tsv):
//   - a card's numbers and its first class: `views.enemyAttacks` (the Ironclad Captain's two cards: the first
//     Ride's) or `views.eliteAttacks` (the other 30 cards);
//   - a card's second class: `strikeClasses` of the data's attack card;
//   - an elite's own numbers (the band he keeps between his cards): `views.eliteBodies`;
//   - an elite's gait: the roster's class word.
//   - what a summoning card raises (the child's name, its health class and its gait, three words and no
//     number): `views.eliteSummons`, by `eliteSummon` (the data agent's view of the cards' Strike lines; the
//     keeper's row O2449). Until that view stood the names were typed in ./cards.ts and the two words were
//     read from the line by a pick of this folder (./words.ts, gone).
//   - the bodies a rallying card lists in its brackets (names, no number): `views.eliteNames`, by
//     `eliteNameList` with the key `rallyBodies` (the data agent's view of the card's When line; the keeper's
//     row O2449, its remainder). Until that view stood the Pack Snarl's three names were typed in ./cards.ts.
// No read by place, none by the card's words and no stand-in is left. The plan line of every card is in
// ELITE_CARDS of ./cards.ts. (One thing of a card that no view names is no number and is read elsewhere: the
// FX code of its lane in ./way.ts.)
import { attackCard, eliteBodyHas, eliteBodyNumber, eliteBodyWord, eliteNameList, eliteNameListHas, eliteSummon, eliteTrimClass, eliteTrimNumber, eliteTrimOfCard, rosters, views } from '../../../data/index';
import type { EliteNameKey } from '../../../data/index';
import type { DamageClass } from '../../contract/index';

const CLASSES: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];
/** The key of the data's lists of bodies that names whom a rally links (pipeline/elite-names.where.tsv). */
const RALLY_BODIES: EliteNameKey = 'rallyBodies';

type ViewCards = Record<string, { numbers: Record<string, number | undefined>; strikeClass: string | null } | undefined>;

/** The card in the one of the two views that holds it. */
function viewCard(heading: string): ViewCards[string] {
  return (views.enemyAttacks.cards as ViewCards)[heading] ?? (views.eliteAttacks.cards as ViewCards)[heading];
}

/**
 * What a summoning card raises, by the card's heading (game-plan/ENEMIES-elites.md l.21: "Summoned adds called
 * by an elite follow ... Raise rules (Fodder, Walk, ...; Houndmaster's Kennel Call is the sole deliberate
 * exception, spelled out on its card)", and each card's Strike line, "the clamped batch (1 to 3 ...)"): the
 * child's name in its land's roster, and the health class and the gait the line names of it (null where the
 * line names none). The data's view gives all three (views.eliteSummons). Throws for a card the view does not
 * hold: a summoning card of the hand with no line of the plan behind it.
 */
export function eliteChild(heading: string): { child: string; childClass: string | null; childGait: string | null } {
  const row = eliteSummon(heading);
  if (row === null) throw new Error(`The data's view of the elites' summons holds no card "${heading}"`);
  return { child: row.child, childClass: row.childClass, childGait: row.childGait };
}

/**
 * The bodies a rallying card lists in its brackets, by the card's heading, in the card's order
 * (game-plan/ENEMIES-elites.md l.119: "walking or running Weald regular (Briar Thrall, Dire Wolf, Briarling)").
 * The data's view gives them (views.eliteNames, the key `rallyBodies`). Throws for a card the view does not
 * hold or that lists none: a card of the hand that links by a list with no line of the plan behind it, which
 * would otherwise link every body of its land.
 */
export function eliteListed(heading: string): readonly string[] {
  const card = views.eliteNames.order.find((h) => h === heading);
  if (card === undefined || !eliteNameListHas(card, RALLY_BODIES)) throw new Error(`The data's view of the elites' lists holds no bodies for the card "${heading}"`);
  return eliteNameList(card, RALLY_BODIES);
}

/** True when the card names the key. */
export function eliteHas(heading: string, key: string): boolean {
  return viewCard(heading)?.numbers[key] !== undefined;
}

/** A number of an elite's card by its key. Throws when the views do not hold it. */
export function eliteNumber(heading: string, key: string): number {
  const named = viewCard(heading)?.numbers[key];
  if (named === undefined) throw new Error(`The card "${heading}" names no ${key}`);
  return named;
}

const asClass = (word: string | null | undefined): DamageClass | null => CLASSES.find((c) => c === word) ?? null;

/**
 * The damage class of a card's strike, BY NAME: the view's `strikeClass` (the card's first class; null: "zero
 * direct damage"), and for a later hit of another class the `strikeClasses` of the data's attack card
 * (Glacial Cleave: Heavy, Graze, l.308; Sunburst Split-Orb: Hit, Graze, l.286). Null where the data names none.
 */
export function eliteClass(heading: string, nth = 0): DamageClass | null {
  const held = viewCard(heading);
  if (!held) throw new Error(`The data's views hold no card "${heading}"`);
  if (nth === 0) return asClass(held.strikeClass);
  return asClass(attackCard('elites', heading).strikeClasses?.[nth]);
}

/** A veteran trim as a card plays it: the plan's name of the thing, its numbers by key and its class. */
export interface Trim {
  name: string;
  n(key: string): number;
  /** Null where the trim's Changes write no class of their own. */
  cls: DamageClass | null;
}

/**
 * The veteran trim an attack card bears (ENEMIES-elites.md l.24: "each elite's veteran trim adds EXACTLY ONE new
 * thing the rider must answer, stated on ONE move card"), BY NAME of the data's views (`eliteTrimOfCard`,
 * `eliteTrimNumber`, `eliteTrimClass`); null for a card that bears none.
 */
export function eliteTrimOf(heading: string): Trim | null {
  const t = eliteTrimOfCard(heading);
  if (!t) return null;
  return { name: t.trim, n: (key) => eliteTrimNumber(t.name, key), cls: asClass(eliteTrimClass(t.name)) };
}

/** The distances an elite keeps to the rider between his cards, in L: the band's two edges, and where he backs off. */
export interface EliteBand { from: number; to: number; retreat: number }

/**
 * The band an elite holds between his cards, BY NAME, of `views.eliteBodies`: `bandFrom_L` and `bandTo_L`
 * ("Holds `RitualBand` 3.00 to 4.80 L", l.133; l.67, l.265, l.331, l.465), and `retreatInside_L` where the
 * plan names the distance he backs off at ("retreats at Slow if rider closes inside 2.00 L", l.331).
 * Null for an elite whose section names no band: the other eleven. An elite with a band and no
 * `retreatInside_L` backs off at the band's near edge (the PICK is at the band's rule in ./play.ts).
 */
export function eliteBand(elite: string): EliteBand | null {
  if (!eliteBodyHas(elite, 'bandFrom_L') || !eliteBodyHas(elite, 'bandTo_L')) return null;
  const from = eliteBodyNumber(elite, 'bandFrom_L');
  return { from, to: eliteBodyNumber(elite, 'bandTo_L'), retreat: eliteBodyHas(elite, 'retreatInside_L') ? eliteBodyNumber(elite, 'retreatInside_L') : from };
}

/** The plan's own word of when an elite keeps his band: the last word of "when both moves are on cooldown" (l.67). */
const WHEN_ON_COOLDOWN = 'cooldown';

/**
 * True for an elite whose band is his cooldown's alone, BY NAME, of `views.eliteBodies`: the word `bandWhen`
 * ("Retreats along `RitualBand` 2.60 to 4.40 L when both moves are on cooldown", l.67), which the data makes
 * from the plan's line and gives no elite whose band the plan "Holds" (l.133, l.265, l.331, l.465). No name
 * of an elite is held here: the plan's line decides who. A word of the view this hand does not know is no
 * band kept at all times: it throws, so that a new when of the plan is built and not passed over.
 */
export function eliteBandOnCooldown(elite: string): boolean {
  const when = eliteBodyWord(elite, 'bandWhen');
  if (when === null) return false;
  if (when !== WHEN_ON_COOLDOWN) throw new Error(`The hand knows no band kept when "${when}" (${elite})`);
  return true;
}

/**
 * The word of a body's gait as its land's roster names it ("Light health, Hit damage on cut-in, Run speed"), by
 * the land's code and the body's name; null when the roster holds no such body or names no gait. The body's
 * def of the module is made of the same word (../bodies.ts, `gait`: "The roster writes a body's gait under
 * `speed` or under `gait`"), which a hand may not import (../frame.ts).
 */
export function rosterGait(land: string, name: string): string | null {
  const classes = rosters.find((l) => l.code === land)?.bodies.find((b) => b.name === name)?.fields['Stats']?.classes;
  return (classes?.['speed'] ?? classes?.['gait'])?.class ?? null;
}

/** The word of an elite's gait as the roster names it ("Elite health, Hit damage, Slow speed"); null when it names none. */
export function eliteGait(elite: string): string | null {
  for (const land of rosters) {
    // The roster writes a gait under `speed` or under `gait` ("Run gait": a body whose card travels by its own distance and time).
    const classes = land.bodies.find((b) => b.name === elite)?.fields['Stats']?.classes;
    const word = (classes?.['speed'] ?? classes?.['gait'])?.class;
    if (word !== undefined) return word;
  }
  return null;
}
