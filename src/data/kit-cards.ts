// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import kitCardsJson from './kit-cards.json';
import type { CardField, NamedMeasures } from './types';

// The kit cards of the bosses file (Card B1 and the rest): one field a bullet, in the plan's own words.

export interface KitCardField extends CardField, NamedMeasures { duration_s?: number; note?: string }
export type KitCardCode =
  | "B1"
  | "B2"
  | "B3"
  | "B4"
  | "Bo1"
  | "Bo2"
  | "Bo3"
  | "Bo4"
  | "G1"
  | "G2"
  | "G3"
  | "G4"
  | "M1"
  | "M2"
  | "M3"
  | "M4"
  | "R1"
  | "R2"
  | "R3"
  | "R4"
  | "S1"
  | "S2"
  | "S3"
  | "S4"
  | "W1"
  | "W2"
  | "W3"
  | "W4";
export interface KitCard { code: KitCardCode; name: string; who: string; after?: string; fieldOrder: string[]; fields: Record<string, KitCardField> }
export const kitCards = /* @__PURE__ */ (() => (kitCardsJson as unknown as { cards: Record<KitCardCode, KitCard> }).cards)();
/** A kit card by its code. */
export function kitCard(code: KitCardCode): KitCard { return kitCards[code]; }
/** The time a kit card's field names in its label ("Strike, 0.15 s"), in seconds. Throws if the label names none. */
export function kitCardDurationS(code: KitCardCode, field: string): number {
  const d = kitCards[code].fields[field]?.duration_s;
  if (d === undefined) throw new Error('the card ' + code + ' names no time in the label of ' + field);
  return d;
}
/** A named measure of a kit card's field. Throws if the plan's words do not name it, or name two numbers by it. */
export function kitCardNumber(code: KitCardCode, field: string, name: string): number {
  const v = kitCards[code].fields[field]?.named[name];
  if (v === undefined) throw new Error('the card ' + code + ' names no ' + name + ' in ' + field);
  return v;
}
