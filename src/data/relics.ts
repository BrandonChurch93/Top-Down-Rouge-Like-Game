// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import relicsJson from './relics.json';

// The relics, keyed by their setting names, in the order of the plan's table.
export type RelicId =
  | "relic_barding"
  | "relic_fletching"
  | "relic_gamblers_bones"
  | "relic_gilded_spurs"
  | "relic_grimoire"
  | "relic_hourglass"
  | "relic_lodestone"
  | "relic_quiver"
  | "relic_reliquary"
  | "relic_scholars_crown"
  | "relic_trolls_heart"
  | "relic_whetstone";
export interface Relic { setting: RelicId; name: string; cells: Record<string, string> }
export interface Relics { file: string; section: string[]; header: string[]; order: RelicId[]; items: Record<RelicId, Relic> }
export const relics = relicsJson as unknown as Relics;
export function relic(id: RelicId): Relic { return relics.items[id]; }
