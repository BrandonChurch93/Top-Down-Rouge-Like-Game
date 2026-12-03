// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import levelsJson from './levels.json';
import type { SettingName } from './settings';
import type { PlanCell, PlanTable } from './types';

export interface Fight { raw: string; at_s: number | null; who: string; strongerForm: boolean; slot?: string; body?: string; role?: string; giantOf?: string[]; lord?: boolean; card?: number; cardName?: string }
export interface LandLevel { level: number; fights: Fight[]; columns?: Record<string, PlanCell> }

export interface LandLevels { number: number; name: string; code?: string; bosses: Record<string, { raw: string }>[]; lord?: { name: string; attacks: { code: string; heading: string }[]; settings: SettingName[]; tables: PlanTable[] }; levels: LandLevel[] }
/** Which boss stands on which level of every land, and when. A fight's card is an index into bossCards[land.code]. */
export const levels = /* @__PURE__ */ (() => (levelsJson as unknown as { lands: LandLevels[] }).lands)();
