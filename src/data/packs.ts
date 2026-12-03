// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
// What only the purchase code reads (game-plan/PACKS.md, "What a build with the setting off must not contain").
// index.ts does not name this module and no other module imports its two data files: a build with packs off
// carries neither the tables of the packs file nor the sample pack's name. Only src/packs/ imports it.
import packsTablesJson from './plan-tables/PACKS.json';
import packsTextJson from './packs-text.json';
import type { PlanTableFile } from './plan-tables';

/** Every table of the plan's packs file, as the plan's own cells (as planTable() gives the other files). */
export const packsPlanTable = /* @__PURE__ */ (() => packsTablesJson as unknown as PlanTableFile)();
/** The placeholders the text file fills from the pack list, with the longest value used in the check. */
export const packsPlaceholders = /* @__PURE__ */ (() => packsTextJson.placeholders as unknown as Record<string, { longest: string }>)();
