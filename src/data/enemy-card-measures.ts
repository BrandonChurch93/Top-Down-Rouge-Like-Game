// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import enemyCardMeasuresJson from './enemy-card-measures.json';
import type { NamedMeasures } from './types';

/** The named measures of the enemy cards, by the card's heading and the field's label (beside enemyCards' measures). */
export const enemyCardMeasures = enemyCardMeasuresJson as unknown as Record<string, Record<string, NamedMeasures>>;
/** A named measure of an enemy card's field. Throws if the plan's words do not name it, or name two numbers by it. */
export function enemyCardNumber(heading: string, field: string, name: string): number {
  const v = enemyCardMeasures[heading]?.[field]?.named[name];
  if (v === undefined) throw new Error('the card ' + heading + ' names no ' + name + ' in ' + field);
  return v;
}
