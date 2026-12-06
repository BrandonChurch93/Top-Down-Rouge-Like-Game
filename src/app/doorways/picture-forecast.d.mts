export interface Span { low: number; high: number }
export interface PlanBody { name: string; kind: string; lengthL: number; look: string }
export interface LandPlan { code: string; bodies: PlanBody[]; levels: { level: number; big: string[] }[] }
export interface ForecastBody extends PlanBody { label: string; frames: number | null; low: number | null; high: number | null; flashLow: number | null; flashHigh: number | null; like?: string[]; part?: string; packLengthL?: number }
export interface ForecastLevel { level: number; big: string[]; unknown: string[]; frames: Span; sheets: Span; noFlash: Span }
export interface LandForecast {
  code: string; pxPerL: number; fill: number;
  ground: { parts: string[]; frames: number; bytes: number };
  unlisted: { parts: string[]; frames: number; bytes: number };
  bodies: ForecastBody[]; unknown: string[];
  whole: { measured: number; frames: Span; sheets: Span };
  land: { frames: Span; sheets: Span };
  levels: ForecastLevel[]; heaviest: ForecastLevel;
}
export const MEASURED: string;
export const FORECAST: string;
export const UNKNOWN: string;
export const KINDS: Record<string, string>;
export const TOUGHER_LINE: string;
export const BY_LEVEL: string[];
export function lookOf(code: string, name: string): string;
export function eliteFormNames(code: string, slots: unknown): string[];
export function planOfLand(code: string, data: { rosters: unknown; levels: unknown; table: unknown; slots: unknown }): LandPlan;
export function forecastOfLand(pack: unknown, plan: LandPlan): LandForecast;
export function forecastLines(f: LandForecast, beside: { besideBytes: number; dangerMb: number; played?: { bytes: number; window: string; tripwireMb: number } | null }): string[];
export function forecastsOf(root?: string, codes?: string[]): LandForecast[];
