// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import weaponsJson from './weapons.json';
import type { SettingName } from './settings';
import type { PlanCell, PlanTable } from './types';

export interface WeaponData { armoury: Record<string, string>; number?: number; store?: Record<string, PlanCell>; headings?: string[]; settings?: SettingName[]; tables?: PlanTable[] }
export interface FusionData { armoury: Record<string, string>; parents: string[]; headings?: string[]; settings?: SettingName[]; tables?: PlanTable[] }
/** The 18 weapons and the fusions, each with its own section of the weapons file. */
export const weapons = /* @__PURE__ */ (() => (weaponsJson as unknown as { weapons: Record<string, WeaponData> }).weapons)();
export const fusions = /* @__PURE__ */ (() => (weaponsJson as unknown as { fusions: Record<string, FusionData> }).fusions)();
