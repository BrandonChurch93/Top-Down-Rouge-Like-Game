// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import attackCardsJson from './attack-cards.json';

// The attack cards under one shape: every enemy card with a Tell and a Strike (the behaviours, the elites, the
// lords), every kit card of the bosses file, and every boss and giant card with its attacks. For each its form
// by name, the danger mark on the ground its plan line names (or none), and the measures every card shares.
export type AttackCardSet =
  | "behaviours"
  | "elites"
  | "kit"
  | "lords";
/** The plan's own term for a danger mark on the ground. */
export type AttackMarkTerm =
  | "Bell-Arc"
  | "Bolt line"
  | "Charge lane"
  | "Clamp box"
  | "Cone"
  | "Fissure strip"
  | "Landing ring"
  | "Shockwave ring"
  | "Stampede lane";
/** The shape of a mark: one of the plan's words for it. */
export type AttackMarkShape =
  | "box"
  | "cone"
  | "lane"
  | "line"
  | "ring"
  | "strip";
export type AttackCardForm =
  | "arc"
  | "backCone"
  | "beam"
  | "boltLine"
  | "box"
  | "charge"
  | "cone"
  | "copy"
  | "deadFuse"
  | "deathPulse"
  | "disk"
  | "dive"
  | "donut"
  | "entryMark"
  | "erupt"
  | "fissure"
  | "fuse"
  | "grid"
  | "gust"
  | "landingRing"
  | "lane"
  | "lash"
  | "other"
  | "patchHurt"
  | "patchSlow"
  | "raise"
  | "raiseRing"
  | "rally"
  | "ridge"
  | "ring"
  | "rush"
  | "segments"
  | "shards"
  | "shockwave"
  | "shockwaveRing"
  | "shot"
  | "shotPool"
  | "shots"
  | "spawn_marks"
  | "split"
  | "strip"
  | "summon"
  | "sweep";
/** One mark a card names. words: the plan's words found. count: the count the plan writes before the term, where it writes one. */
export interface AttackMark { term: AttackMarkTerm; shape: AttackMarkShape; words: string[]; count?: number; countWords?: string }
/**
 * The ground mark of a card. lays: the card's plan line names a danger mark. regularNone: the plan says a regular
 * lays none for it (ground_mark_for_regular = none); then marks are what a regular still lays (a puddle's ring),
 * eliteMarks the mark when an elite, a giant, a boss or a lord uses the move, and laysForRegular says whether
 * marks holds any. neutral: the plan's words of a harmless cue found in the Tell (never a danger mark).
 */
export interface AttackGroundMark { lays: boolean; regularNone: boolean; laysForRegular?: boolean; marks: AttackMark[]; eliteMarks?: AttackMark[]; neutral: string[] }
/** A measure the rule could not read from one place: its name, the field, why, and the plan's words. */
export interface AttackCardUnclear { name: string; field: string; why: string; words: string }
/** One attack card. card: the plan's heading (an enemy card) or the kit card's code. strikeUpTo: the Strike opens "Up to". lordMark: the treatment of a lord card's mark. */
export interface AttackCard {
  set: AttackCardSet; card: string; file: string; form: AttackCardForm; groundMark: AttackGroundMark;
  tell_s?: number; strike_s?: number; strikeUpTo?: boolean; recovery_s?: number; cooldown_s?: number;
  strikeClass: string | null; strikeClasses?: string[]; noDamage?: boolean; unclear: AttackCardUnclear[];
  code?: string; lordMark?: { treatment: string; fx?: string }[]; name?: string; who?: string;
}
/** One attack of a boss or a giant: a row of the boss's attack table (kit), a giant's inherited move or its added attack. */
export interface BossAttack { kind: 'kit' | 'inherited' | 'added'; name?: string; kitCard?: string; card?: string; set?: AttackCardSet; form: AttackCardForm; lays: boolean; marks: AttackMarkTerm[]; ownMarks?: AttackMarkTerm[]; ownMarkWords?: string; ownMarksAreTheKitCards?: boolean }
export interface BossAttackCard { land: string; name: string; role?: string; giantOf?: string; file: string; attacks: BossAttack[] }
export interface AttackCardCount { cards: number; withMark: number; withoutMark: number; noneForARegular: number; noneForARegularAtAll: number }
export interface AttackCards {
  sets: AttackCardSet[]; forms: Record<AttackCardSet, AttackCardForm[]>; shapes: AttackMarkShape[]; terms: { term: AttackMarkTerm; shape: AttackMarkShape }[]; classes: string[];
  counts: { enemy: AttackCardCount; kit: AttackCardCount; bySet: Record<AttackCardSet, AttackCardCount>; bosses: Record<string, number> };
  cards: AttackCard[]; bosses: BossAttackCard[];
}
export const attackCards = attackCardsJson as unknown as AttackCards;
/** The cards of one set in the plan's order. */
export function attackCardsOf(set: AttackCardSet): AttackCard[] { return attackCards.cards.filter((c) => c.set === set); }
/** Whether the set holds a card of that heading (a kit card: of that code). */
export function attackCardHas(set: AttackCardSet, card: string): boolean { return attackCards.cards.some((c) => c.set === set && c.card === card); }
/** One card by its set and the plan's heading (a kit card: its code). Throws when the set holds no such card. */
export function attackCard(set: AttackCardSet, card: string): AttackCard {
  const c = attackCards.cards.find((x) => x.set === set && x.card === card);
  if (!c) throw new Error('the attack cards of ' + set + ' hold no card ' + card);
  return c;
}
/** The form of a card, by name. */
export function attackCardForm(set: AttackCardSet, card: string): AttackCardForm { return attackCard(set, card).form; }
/** Whether a card lays a danger mark on the ground. forRegular: for a regular enemy using a card of the behaviours. */
export function attackCardLaysMark(set: AttackCardSet, card: string, forRegular = false): boolean {
  const g = attackCard(set, card).groundMark;
  return forRegular && g.regularNone ? g.laysForRegular === true : g.lays;
}
/** The boss and giant cards with their attacks, of one land (its code) or of all. */
export function bossAttackCards(land?: string): BossAttackCard[] { return attackCards.bosses.filter((b) => land === undefined || b.land === land); }
/** The counts of the cards with a mark and without (quality bar M9). */
export function groundMarkCounts(): AttackCards['counts'] { return attackCards.counts; }
