// The measures of an enemy card by their names (Phase 2, wave 0). A hand of cards asks `num(heading, name)`;
// the answer is the data's named measure of the view enemyAttacks where the data names it, and a STAND-IN
// where it does not yet: the card's own words in the data, found by field, unit and place, or by a pattern
// in the field's text. A stand-in is no guess of a form: each is one line for one measure of one card, with
// the plan's line beside it. Every stand-in falls when DATA2 names the measure (the list was mailed to the
// data agent on Dec 3, 2026, 12:39 AM MT; work/reports/enemies_builder.md holds it): the name is asked of
// the view first, so a name that lands is read with no change here. A measure with no name and no stand-in
// throws. No number of the game stands in this file: a place is a count of measures in a sentence, a
// pattern is the plan's own words.
import { enemyCards, views } from '../../data/index';
import type { EnemyCard } from '../../data/index';
import type { DamageClass, State, Ctx } from '../contract/index';

/** A measure found by its place: the nth measure of a unit in a field of the card. */
interface ByPlace { f: string; u: string; n: number }
/** A measure found by the plan's words: the first group of a pattern in a field's text (digits or a count word). */
interface ByWords { f: string; re: string }
/** A measure another card holds (\"Single Bolt's ... FireBand\"). */
interface ByCard { of: string; name: string }
type StandIn = ByPlace | ByWords | ByCard;

const at = (f: string, u: string, n: number): ByPlace => ({ f, u, n });
const words = (f: string, re: string): ByWords => ({ f, re });
const like = (of: string, name: string): ByCard => ({ of, name });

/** The count words of the plan's sentences, each at the place of its count. */
const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'] as const;

/** The low end of \"A to B L\". */
const LOW = '([\\d.]+) to [\\d.]+ L';

const SINGLE_BOLT = 'Single Bolt, Skirmisher';
const FAN_SHOT = 'Fan Shot, elite Skirmisher';

/**
 * The stand-ins, card by card. EB = game-plan/ENEMIES-behaviours.md; the line is the card's field.
 */
const STAND: Record<string, Record<string, StandIn>> = {
  // EB l.242 to l.250.
  [SINGLE_BOLT]: {
    rangeFrom_L: like(FAN_SHOT, 'rangeFrom_L'), range_L: like(FAN_SHOT, 'range_L'),
    cooldown_s: at('When', 's', 0), tell_s: at('Tell', 's', 0), strike_s: at('Strike', 's', 0),
    shotReach_L: at('Strike', 'L', 0), shotTravel_s: at('Strike', 's', 1), shotDiameter_L: at('Strike', 'L', 1),
    recovery_s: at('Recovery', 's', 0), tougher_cooldown_s: at('Changes', 's', 0),
    capInLessons: words('When', 'At most (\\w+) Skirmisher in early lessons'),
    cap: words('When', 'lessons, (\\w+) normally'), capLater: words('When', 'and (\\w+) from LA\\d'),
    capLaterFromLand: words('When', 'and \\w+ from LA(\\d)'),
  },
  // EB l.254 to l.261.
  [FAN_SHOT]: {
    rangeFrom_L: words('When', LOW), range_L: at('When', 'L', 0),
    cooldown_s: at('When', 's', 0), tell_s: at('Tell', 's', 0), raySpread_deg: at('Tell', 'degree', 0),
    rays: words('Tell', 'for (\\w+) separate Bolt lines'),
    strike_s: at('Strike', 's', 1), shotReach_L: at('Strike', 'L', 1), shotTravel_s: at('Strike', 's', 0),
    shotDiameter_L: at('Strike', 'L', 0), recovery_s: at('Recovery', 's', 0),
  },
};

/** Add the stand-ins of a behaviour's cards: each behaviour's file names its own beside its rules. */
export function standIns(table: Record<string, Record<string, StandIn>>): void {
  for (const [heading, rows] of Object.entries(table)) STAND[heading] = { ...(STAND[heading] ?? {}), ...rows };
}

/**
 * Every stand-in of the folder, card by card: the name a hand reads, where the plan's card holds it today
 * (the field with its unit and place, the field with the words sought, or the card it is copied from) and
 * the value read; undefined where the card holds none. The list the data is asked to name (DATA2).
 */
export function standInTable(): { heading: string; name: string; from: string; value: number | undefined }[] {
  const out: { heading: string; name: string; from: string; value: number | undefined }[] = [];
  for (const [heading, rows] of Object.entries(STAND)) {
    for (const [name, via] of Object.entries(rows)) {
      const from = 'of' in via ? `as ${via.name} of "${via.of}"` : 'u' in via ? `${via.f}, ${via.u} measure ${via.n}` : `${via.f}, the words /${via.re}/`;
      out.push({ heading, name, from, value: find(heading, name) });
    }
  }
  return out;
}

export { at, like, words, LOW, COUNT_WORDS };
export type { StandIn };

interface Named { numbers: Record<string, number | undefined>; strikeClass?: string | null }

function namedOf(heading: string): Named | undefined {
  return (views.enemyAttacks.cards as unknown as Record<string, Named | undefined>)[heading];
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

function standIn(heading: string, name: string, via: StandIn): number | undefined {
  if ('of' in via) return find(via.of, via.name);
  if ('u' in via) return fieldOf(heading, via.f).measures.filter((m) => m.unit === via.u)[via.n]?.value;
  const found = new RegExp(via.re).exec(fieldOf(heading, via.f).raw)?.[1];
  if (found === undefined) return undefined;
  const count = COUNT_WORDS.findIndex((w) => w === found.toLowerCase());
  const value = count >= 0 ? count : Number(found);
  if (!Number.isFinite(value)) throw new Error(`The words of ${name} on "${heading}" hold no number: "${found}"`);
  return value;
}

function find(heading: string, name: string): number | undefined {
  const named = namedOf(heading)?.numbers[name];
  if (named !== undefined) return named;
  const via = STAND[heading]?.[name];
  return via ? standIn(heading, name, via) : undefined;
}

/** True when the card holds the measure, by the data's name or by a stand-in. */
export function has(heading: string, name: string): boolean {
  return find(heading, name) !== undefined;
}

/** One measure of a card by its name. Throws when neither the data nor a stand-in holds it. */
export function num(heading: string, name: string): number {
  const v = find(heading, name);
  if (v === undefined) throw new Error(`The card "${heading}" names no ${name}`);
  return v;
}

/** True on a level of the tougher tier (BALANCE.md l.958: tier 2 from tier2_from_level). */
export function tougher(state: State, ctx: Ctx): boolean {
  return state.meta.level.level >= ctx.data.number('tier2_from_level');
}

/** A measure as the level's tier has it: the card's `tougher_<name>` on a tougher level where it names one. */
export function tierNum(state: State, ctx: Ctx, heading: string, name: string): number {
  return tougher(state, ctx) && has(heading, `tougher_${name}`) ? num(heading, `tougher_${name}`) : num(heading, name);
}

const CLASS_WORDS: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];

/**
 * The class word of a mark that harms nothing (a birth circle, a rally's outline): the contract's Hazard
 * holds a class for every hazard, so a neutral mark carries the least, with raw 0 and own.effect 'none',
 * until CONTRACT 3's Hazard.mark says it.
 */
export const NEUTRAL_CLASS: DamageClass = CLASS_WORDS[0]!;

/**
 * The damage classes a card's Strike names, in the order of its words (a stand-in until the data names each:
 * the Deep Fuse's "Heavy in core or Hit in outer area", ENEMIES-behaviours.md l.292).
 */
export function classesOf(heading: string): DamageClass[] {
  const raw = fieldOf(heading, 'Strike').raw;
  return CLASS_WORDS.map((c) => ({ c, at: raw.search(new RegExp(`\\b${c}\\b`)) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at).map((x) => x.c);
}

/**
 * The damage class of a card's strike: the data's strikeClass where the view names the card; else (a
 * stand-in, as the measures) the first class word of the card's Strike.
 */
export function classOf(heading: string): DamageClass {
  const named = namedOf(heading)?.strikeClass;
  const word = CLASS_WORDS.find((c) => c === named) ?? classesOf(heading)[0];
  if (!word) throw new Error(`The card "${heading}" names no damage class`);
  return word;
}

/**
 * True when the card lays a ground mark in its tell. A stand-in until the data names `mark` and `eliteMark`
 * (ENEMIES-behaviours.md l.81, l.243, l.318, l.493: "No ground mark for a regular (LR467 (1))", with the mark
 * of the line after it "when an elite, a giant, a boss or a lord uses this move"): a card whose Tell opens
 * with "No ground mark" or "No danger mark" lays none for a regular; any other body's and any other card's
 * tell is marked.
 */
export function marked(heading: string, regular: boolean): boolean {
  const tell = cardOf(heading).fields['Tell']?.raw ?? '';
  const none = /^No (ground|danger) mark/.test(tell);
  if (!none) return true;
  return !regular && Object.keys(cardOf(heading).fields).some((f) => f.startsWith('Mark when an elite'));
}
