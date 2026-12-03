// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import rostersJson from './rosters.json';

export interface RosterField { raw: string; level?: number; times?: number; note?: string; classes?: Record<string, { class: string; note?: string }> }
export interface RosterBody { number: number; name: string; note?: string; fields: Record<string, RosterField>; lines: Record<string, { raw: string; note?: string }> }
export interface RosterLand { number: number; name: string; code: string; bodies: RosterBody[] }

/** The regular enemies and named elites of every land. */
export const rosters = /* @__PURE__ */ (() => (rostersJson as unknown as { lands: RosterLand[] }).lands)();
