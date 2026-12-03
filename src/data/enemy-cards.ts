// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import enemyCardsJson from './enemy-cards.json';
import type { CardField } from './types';

export interface EnemyCard { file: string; heading: string; section: string[]; fields: Record<string, CardField> }
/** The cards of the enemies, the elites and the lords: one field per labelled bullet, in the plan's own words. */
export const enemyCards = /* @__PURE__ */ (() => (enemyCardsJson as unknown as { cards: EnemyCard[] }).cards)();
/** The cards of a behaviour (a body of the rosters names its behaviour): indexes into enemyCards. */
export const enemyCardsByBehaviour = /* @__PURE__ */ (() => (enemyCardsJson as unknown as { byBehaviour: Record<string, number[]> }).byBehaviour)();
