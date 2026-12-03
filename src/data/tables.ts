// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import tablesJson from './tables.json';
import type { SettingName } from './settings';
import type { TextKey } from './text';
import type { PlanCell } from './types';

// The tables of their own: the statuses, the pickups, the mutation lines and stages, the mounts, the upgrades,
// the store rows with their prices, the achievements and the lessons. Each row has an id (the plan's own ID or
// name in code marks, or one made from the plan's words by the rule the table names) and the plan's cells.
export type DataTableName =
  | "achievements"
  | "landLessons"
  | "landPages"
  | "lessons"
  | "mounts"
  | "mutations"
  | "pickups"
  | "statuses"
  | "store"
  | "upgradeSingles"
  | "upgrades";
export interface DataTableIds {
  "statuses": | "bleed" | "burn" | "chill" | "rot" | "shock" | "smite";
  "pickups": | "chest" | "experience_gem" | "gold_coin" | "powder_keg" | "rallying_horn" | "roast_haunch" | "stillwater_phial" | "war_chest";
  "mutations": | "blight" | "fire" | "frost" | "holy" | "steel" | "storm";
  "mounts": | "mount_aurochs" | "mount_destrier" | "mount_giant_boar" | "mount_gryphon" | "mount_ninth" | "mount_sabre_cat" | "mount_war_bear" | "mount_war_wolf" | "mount_wingless_drake";
  "upgrades": | "up_area" | "up_armour" | "up_attack_speed" | "up_damage" | "up_gold" | "up_healing" | "up_health" | "up_mount_speed" | "up_pickup" | "up_xp";
  "upgradeSingles": | "single_chest_redraw" | "single_extra_reroll" | "single_revive";
  "store": | "armour_ashen_citadel" | "armour_blackwood_weald" | "armour_blighted_mire" | "armour_borderland_keep" | "armour_crown_of_swords" | "armour_crowned_marshal" | "armour_default" | "armour_dragonslayer" | "armour_fae_court" | "armour_frostpeak_pass" | "armour_gravewarden" | "armour_lion_knight" | "armour_old_legion" | "armour_raven_knight" | "armour_scorched_wastes" | "armour_sunward_paladin" | "armour_tourney_champion" | "armour_winged_helm" | "armour_winged_lancer" | "banner_black_raven" | "banner_broad_oak" | "banner_charging_boar" | "banner_coiled_serpent" | "banner_default" | "banner_gold_key" | "banner_golden_stag" | "banner_silver_crescent" | "banner_silver_wolf" | "banner_smiths_anvil" | "banner_upright_bear" | "banner_white_horseshoe" | "banner_white_tower" | "card_frame_antler_bone" | "card_frame_carved_oak" | "card_frame_castle_stone" | "card_frame_default" | "card_frame_gold_filigree" | "card_frame_riveted_iron" | "card_frame_stitched_leather" | "cinder_hatchets" | "dye_azure_and_gold" | "dye_black_and_white" | "dye_blackened" | "dye_blight" | "dye_damascus_steel" | "dye_default" | "dye_fire" | "dye_forest_green_and_silver" | "dye_frost" | "dye_galaxy" | "dye_gilded" | "dye_hammered_bronze" | "dye_holy" | "dye_many_coloured" | "dye_obsidian_ember" | "dye_pale_bone" | "dye_royal_purple_and_silver" | "dye_sand_and_turquoise" | "dye_steel" | "dye_storm" | "dye_tarnished" | "dye_verdigris_copper" | "dye_weathered_stone" | "dye_yellow_and_black" | "greatsword" | "horse_cloth_amber_steps" | "horse_cloth_copper_lozenges" | "horse_cloth_crimson_sunbursts" | "horse_cloth_ivory_loops" | "horse_cloth_midnight_chevrons" | "horse_cloth_pine_leaves" | "iron_snares" | "knight_lance" | "longbow" | "plague_mire" | "pyre_nova" | "rime_glaive" | "rune_stones" | "saints_ray" | "spiked_flail" | "storm_falcons";
  "achievements": | "achievement_all_six_ablaze" | "achievement_bound_in_union" | "achievement_dawnbringer" | "achievement_forge_master" | "achievement_keeper_of_the_bestiary" | "achievement_rider_of_every_beast" | "achievement_slayer_of_hosts" | "achievement_unbroken_oath" | "achievement_unscathed";
  "lessons": | "run.teach.first_boss" | "run.teach.first_boss_alt" | "run.teach.first_card" | "run.teach.first_card_tools" | "run.teach.first_chest" | "run.teach.first_chest_collect" | "run.teach.ride" | "run.teach.ride_point";
  "landLessons": | "LA1" | "LA2" | "LA3" | "LA4" | "LA5" | "LA6" | "LA7" | "LA8";
  "landPages": | "ashen_citadel" | "blackwood_weald" | "blighted_mire" | "borderland_keep" | "frostpeak_pass" | "gloaming_glade" | "highdawn_terrace" | "scorched_wastes";
}
export type DataTableId<T extends DataTableName> = DataTableIds[T];
/** One stage of a mutation line: its number, its id (the id its card's text keys hold), the plan's name and words. */
export interface DataTableStage { stage: number; id: string; name: string; words: string; textKeys: TextKey[] }
/** One row. name: the plan's first cell. cells: the other cells by the header's words. settings: the setting names the row holds in code marks. textKeys: the keys of the text file that are this row's. lands: the land codes the row names. parts: the same thing's row in another table of the plan. */
export interface DataTableRow { name: string; cells: Record<string, PlanCell>; settings: SettingName[]; lands: string[]; textKeys?: TextKey[]; group?: string; stages?: DataTableStage[]; parts?: Record<string, { name: string; cells: Record<string, PlanCell> }> }
export interface DataTable<T extends DataTableName = DataTableName> { file: string; heading: string[]; header: string[]; idRule: string; order: DataTableId<T>[]; rows: Record<DataTableId<T>, DataTableRow>; otherRows?: DataTableRow[]; groups?: string[]; sectionSettings?: SettingName[]; bullets?: string[]; parts?: Record<string, { file: string; heading: string[]; header: string[]; idRule: string }> }
export const dataTables = /* @__PURE__ */ (() => (tablesJson as unknown as { tables: { [T in DataTableName]: DataTable<T> } }).tables)();
export const dataTableNames = /* @__PURE__ */ (() => (tablesJson as unknown as { order: DataTableName[] }).order)();
/** One table of its own, by name. */
export function dataTable<T extends DataTableName>(name: T): DataTable<T> { return dataTables[name]; }
/** The ids of a table in the plan's order. */
export function dataTableIds<T extends DataTableName>(name: T): DataTableId<T>[] { return [...dataTables[name].order]; }
/** Whether a text is an id of the table (a save names ids: this is the check). */
export function dataTableHas<T extends DataTableName>(name: T, id: string): id is DataTableId<T> { return Object.hasOwn(dataTables[name].rows, id); }
/** One row by its id. Throws when the table holds no such row. */
export function dataTableRow<T extends DataTableName>(name: T, id: DataTableId<T>): DataTableRow {
  const row = (dataTables[name].rows as Record<string, DataTableRow>)[id];
  if (!row) throw new Error('the table ' + name + ' holds no row ' + id);
  return row;
}
/** A cell of a row that is one number (a price, a target). Throws when the cell is not one number. */
export function dataTableNumber<T extends DataTableName>(name: T, id: DataTableId<T>, column: string): number {
  const c = dataTableRow(name, id).cells[column];
  if (!c || c.kind !== 'number' || typeof c.value !== 'number') throw new Error('the cell "' + column + '" of ' + id + ' in the table ' + name + ' is not one number');
  return c.value;
}
/** A cell of a row that is a list of numbers (the prices of the five ranks). Throws when it is not. */
export function dataTableNumbers<T extends DataTableName>(name: T, id: DataTableId<T>, column: string): number[] {
  const c = dataTableRow(name, id).cells[column];
  if (!c || c.kind !== 'list' || !Array.isArray(c.value) || !c.value.every((v) => typeof v === 'number')) throw new Error('the cell "' + column + '" of ' + id + ' in the table ' + name + ' is not a list of numbers');
  return [...(c.value as number[])];
}
