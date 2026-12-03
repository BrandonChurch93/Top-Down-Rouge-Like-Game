// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import type { SettingName } from './settings';

/** A cell of a plan table: the plan's own text, and the value where the whole cell is one. */
export interface PlanCell { raw: string; kind?: string; value?: unknown; unit?: string }
export interface PlanTable { file: string; heading: string; header: string[]; rows: Record<string, PlanCell>[] }

export interface CardField { raw: string; measures: { value: number; unit: string }[]; settings: SettingName[] }

/** A measure named by the plan's words beside it (radius_L, thick_L, from_L, duration_s ...). unclear: names the words give two numbers. */
export interface NamedMeasures { named: Record<string, number>; unclear: string[] }
