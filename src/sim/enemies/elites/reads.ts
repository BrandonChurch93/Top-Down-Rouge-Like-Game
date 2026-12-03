// The reads of the sixteen named elites' 32 attack cards (game-plan/ENEMIES-elites.md l.32 to l.558): every
// number a card of this folder plays, none typed. A card asks `eliteNumber(heading, key)`.
//
// How a key is read, in this order, every one BY NAME:
//   1. `views.enemyAttacks` (the Ironclad Captain's two cards: the first Ride's).
//   2. `views.eliteAttacks` (the other 30 cards: the data agent's DV15, on main since d8ad8b5b; its rows are
//      pipeline/elite-numbers.where.tsv, card, key, read). MEASURED on d8ad8b5b: it holds every key the cards
//      of this folder asked of the old table of this file but the twelve of 3.
//   3. NAMED below: a measure the view does not hold yet, read by its own name in the card's field
//      (`enemyCardNumber(heading, field, name)` of src/data/enemy-card-measures). The rows were mailed to the
//      data agent (Dec 3, 2026, 2:00 AM MT); when the view holds them these lines go dead and come out.
// No read by place and no read by the card's words is left for a number. ONE stand-in is left for a class:
// `eliteClass(heading, 1)` of a card whose second class the data does not name (`standIns()` lists it).
// The plan line of every card is in ELITE_CARDS of ./cards.ts.
import { attackCard, enemyCardMeasures, enemyCardNumber, enemyCards, rosters, views } from '../../../data/index';
import type { DamageClass } from '../../contract/index';

/** A read by name: 'Field.name' of the card's own heading. */
type Read = string;

/** "With leading 0.65 L wide by 0.70 L deep hurtbox" (l.111) and its like in the Strike of the other five rushes (l.177, l.243, l.375, l.442, l.510). */
const BOX: Record<string, Read> = { boxWide_L: 'Strike.wide_L', boxDeep_L: 'Strike.deep_L' };
const NAMED: Record<string, Record<string, Read>> = {
  'Triple Briar Lunge, Alpha Dire Wolf': BOX,
  'Acid Stampede, Bile-Belly Troll': BOX,
  'Obsidian Lance-Charge, Obsidian Scarab-Guard': BOX,
  'Twin-Blade Rush, Dread Champion': BOX,
  'Glamour Spear-Vault, Huntsman of the Glade': BOX,
  'Cardinal Bastion March, Judicator of the Gate': BOX,
};

const CLASSES: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

type ViewCards = Record<string, { numbers: Record<string, number | undefined>; strikeClass: string | null } | undefined>;

/** The card in the one of the two views that holds it. */
function viewCard(heading: string): ViewCards[string] {
  return (views.enemyAttacks.cards as ViewCards)[heading] ?? (views.eliteAttacks.cards as ViewCards)[heading];
}

function byName(heading: string, read: Read): number {
  const dot = read.indexOf('.');
  return enemyCardNumber(heading, read.slice(0, dot), read.slice(dot + 1));
}

/** True when the card names the key (in a view or in the named reads above). */
export function eliteHas(heading: string, key: string): boolean {
  return viewCard(heading)?.numbers[key] !== undefined || NAMED[heading]?.[key] !== undefined;
}

/** A number of an elite's card by its key. Throws when neither a view nor the named reads hold it. */
export function eliteNumber(heading: string, key: string): number {
  const named = viewCard(heading)?.numbers[key];
  if (named !== undefined) return named;
  const read = NAMED[heading]?.[key];
  if (read === undefined) throw new Error(`The card "${heading}" names no ${key}`);
  return byName(heading, read);
}

const asClass = (word: string | null | undefined): DamageClass | null => CLASSES.find((c) => c === word) ?? null;

/** The class words of a card's Strike in the order the plan writes them, each once: the stand-in's reading. */
function classWords(heading: string): DamageClass[] {
  const strike = enemyCards.find((c) => c.heading === heading)?.fields['Strike'];
  if (!strike) throw new Error(`The data holds no Strike of the card "${heading}"`);
  const seen: DamageClass[] = [];
  for (const m of strike.raw.matchAll(/\b(Graze|Hit|Heavy|Crushing)\b/g)) {
    const word = asClass(m[1]);
    if (word && !seen.includes(word)) seen.push(word);
  }
  return seen;
}

/** True when the data names the card's classes one by one (`strikeClasses` of the attack cards: Glacial Cleave). */
function namesClasses(heading: string): boolean {
  return attackCard('elites', heading).strikeClasses !== undefined;
}

/**
 * The damage class of a card's strike, BY NAME: the view's `strikeClass` (the card's first class; null: "zero
 * direct damage"), and for a second class the `strikeClasses` of the data's attack card (Glacial Cleave:
 * Heavy, Graze).
 * A STAND-IN where a card has a second class the data does not name (Sunburst Split-Orb: "Hit once" the orb,
 * "Graze once" its two split disks, l.286): the `nth` class word of the card's Strike as the plan writes it.
 */
export function eliteClass(heading: string, nth = 0): DamageClass | null {
  const held = viewCard(heading);
  if (!held) throw new Error(`The data's views hold no card "${heading}"`);
  if (nth === 0) return asClass(held.strikeClass);
  const named = attackCard('elites', heading).strikeClasses;
  if (named) return asClass(named[nth]);
  return classWords(heading)[nth] ?? null;
}

/** The second classes this folder plays: the cards whose strike lays a thing of another class than its first. */
const SECOND_CLASS: readonly string[] = ['Sunburst Split-Orb, Sun-Priestess', 'Glacial Cleave, Frost Giant Jarl'];

/** Every stand-in read of this folder: the card, the key, the read. The ask of names to the data agent. */
export function standIns(): { heading: string; key: string; read: string }[] {
  return SECOND_CLASS.filter((h) => !namesClasses(h)).map((heading) => ({ heading, key: 'strikeClasses[1]', read: 'Strike~the second class word' }));
}

/** The reads this file still names itself, by name, for want of the key in the view: card, key, read. */
export function namedReads(): { heading: string; key: string; read: string }[] {
  return Object.entries(NAMED).flatMap(([heading, keys]) => Object.entries(keys).filter(([key]) => viewCard(heading)?.numbers[key] === undefined).map(([key, read]) => ({ heading, key, read })));
}

/** The field of an elite's own section that holds its band and its gait's word (l.35, l.67 ... l.533). */
const CLASS_WORDS = 'Class words';

/** The heading of an elite's own section in the data ("2. Houndmaster (LA1 Named Elite 2)"), by his name; null when none. */
function sectionOf(elite: string): string | null {
  const own = enemyCards.find((c) => c.fields[CLASS_WORDS] !== undefined && c.heading.replace(/^\d+\.\s*/, '').replace(/\s*\(.*$/, '') === elite);
  return own ? own.heading : null;
}

/** The distances an elite keeps to the rider between his cards, in L: the band's two edges, and where he backs off. */
export interface EliteBand { from: number; to: number; retreat: number }

/**
 * The band an elite holds between his cards, BY NAME: the measures `from_L` and `to_L` of his section's
 * "Class words" ("Holds `RitualBand` 3.00 to 4.80 L", l.133; l.67, l.265, l.331, l.465), and `inside_L` where
 * the plan names the distance he backs off at ("retreats at Slow if rider closes inside 2.00 L", l.331).
 * Null for an elite whose section names no band: the other eleven. An elite with a band and no `inside_L`
 * backs off at the band's near edge (the PICK is at the band's rule in ./play.ts).
 */
export function eliteBand(elite: string): EliteBand | null {
  const section = sectionOf(elite);
  const named = section === null ? undefined : enemyCardMeasures[section]?.[CLASS_WORDS]?.named;
  if (section === null || named?.['from_L'] === undefined || named['to_L'] === undefined) return null;
  const from = enemyCardNumber(section, CLASS_WORDS, 'from_L');
  return { from, to: enemyCardNumber(section, CLASS_WORDS, 'to_L'), retreat: named['inside_L'] === undefined ? from : enemyCardNumber(section, CLASS_WORDS, 'inside_L') };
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
