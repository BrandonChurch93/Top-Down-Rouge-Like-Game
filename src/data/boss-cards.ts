// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import bossCardsJson from './boss-cards.json';
import type { SettingName } from './settings';
import type { PlanTable } from './types';

export interface BossCard { name: string; role?: string; giantOf?: string; settings: SettingName[]; tables: PlanTable[] }

/** The boss and giant cards of every land, by the land's code. */
export const bossCards = bossCardsJson as unknown as Record<string, BossCard[]>;
