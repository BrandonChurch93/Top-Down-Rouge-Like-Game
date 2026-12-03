// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import catalogueJson from './catalogue.json';
import type { PlanCell } from './types';

export interface CatalogueGroup { idColumn: string; header: string[]; order: string[]; items: Record<string, Record<string, PlanCell>> }
/** The catalogue by ID: every table of the catalogue file whose first column is an ID, by its heading. */
export const catalogue = /* @__PURE__ */ (() => (catalogueJson as unknown as { groups: Record<string, CatalogueGroup> }).groups)();
