// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import firstRunJson from './first-run.json';
import type { SettingName } from './settings';
import type { PlanTable } from './types';

/** One need of the first playable run: where it stands in the plan, the settings named there, its tables. */
export interface FirstRunNeed { where: { file: string; heading: string }[]; settings: SettingName[]; tables: PlanTable[]; [more: string]: unknown }

/** What the first playable run needs, read from the plan by heading (pipeline/first-run.where.tsv). */
export const firstRun = firstRunJson as unknown as Record<string, FirstRunNeed>;
