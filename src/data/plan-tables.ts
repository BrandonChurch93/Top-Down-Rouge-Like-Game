// MADE BY pipeline/data.mjs from the plan. Never edit by hand: run "node pipeline/data.mjs".
import planTable0Json from './plan-tables/BALANCE-build.json';
import planTable1Json from './plan-tables/BALANCE-feel.json';
import planTable2Json from './plan-tables/BALANCE-weapons.json';
import planTable3Json from './plan-tables/BALANCE.json';
import planTable4Json from './plan-tables/ENEMIES-animation.json';
import planTable5Json from './plan-tables/ENEMIES-behaviours.json';
import planTable6Json from './plan-tables/ENEMIES-bosses.json';
import planTable7Json from './plan-tables/ENEMIES-elites.json';
import planTable8Json from './plan-tables/ENEMIES-lords.json';
import planTable9Json from './plan-tables/ENEMIES-rosters.json';
import planTable10Json from './plan-tables/GAME-PLAN-catalogue.json';
import planTable11Json from './plan-tables/GAME-PLAN-exact-rules.json';
import planTable12Json from './plan-tables/GAME-PLAN-settings.json';
import planTable13Json from './plan-tables/GAME-PLAN-systems.json';
import planTable14Json from './plan-tables/PACKS.json';
import planTable15Json from './plan-tables/SCREENS-menus.json';
import planTable16Json from './plan-tables/SCREENS-run.json';
import planTable17Json from './plan-tables/STORES.json';
import planTable18Json from './plan-tables/boss-cards--LA1-borderland-keep.json';
import planTable19Json from './plan-tables/boss-cards--LA2-blackwood-weald.json';
import planTable20Json from './plan-tables/boss-cards--LA3-blighted-mire.json';
import planTable21Json from './plan-tables/boss-cards--LA4-scorched-wastes.json';
import planTable22Json from './plan-tables/boss-cards--LA5-frostpeak-pass.json';
import planTable23Json from './plan-tables/boss-cards--LA6-ashen-citadel.json';
import planTable24Json from './plan-tables/boss-cards--LA7-gloaming-glade.json';
import planTable25Json from './plan-tables/boss-cards--LA8-dawnreach-terrace.json';

// The tables of the plan's files as the plan's own cells (the kept outputs the plan's check scripts read).
export interface PlanFileTable { id: string; section: string[]; header: string[]; rows: string[][] }
export interface PlanTableFile { file: string; tables: PlanFileTable[] }
export type PlanTableName =
  | "BALANCE"
  | "BALANCE-build"
  | "BALANCE-feel"
  | "BALANCE-weapons"
  | "ENEMIES-animation"
  | "ENEMIES-behaviours"
  | "ENEMIES-bosses"
  | "ENEMIES-elites"
  | "ENEMIES-lords"
  | "ENEMIES-rosters"
  | "GAME-PLAN-catalogue"
  | "GAME-PLAN-exact-rules"
  | "GAME-PLAN-settings"
  | "GAME-PLAN-systems"
  | "PACKS"
  | "SCREENS-menus"
  | "SCREENS-run"
  | "STORES"
  | "boss-cards--LA1-borderland-keep"
  | "boss-cards--LA2-blackwood-weald"
  | "boss-cards--LA3-blighted-mire"
  | "boss-cards--LA4-scorched-wastes"
  | "boss-cards--LA5-frostpeak-pass"
  | "boss-cards--LA6-ashen-citadel"
  | "boss-cards--LA7-gloaming-glade"
  | "boss-cards--LA8-dawnreach-terrace";
const planTableFiles = {
  "BALANCE-build": planTable0Json,
  "BALANCE-feel": planTable1Json,
  "BALANCE-weapons": planTable2Json,
  "BALANCE": planTable3Json,
  "ENEMIES-animation": planTable4Json,
  "ENEMIES-behaviours": planTable5Json,
  "ENEMIES-bosses": planTable6Json,
  "ENEMIES-elites": planTable7Json,
  "ENEMIES-lords": planTable8Json,
  "ENEMIES-rosters": planTable9Json,
  "GAME-PLAN-catalogue": planTable10Json,
  "GAME-PLAN-exact-rules": planTable11Json,
  "GAME-PLAN-settings": planTable12Json,
  "GAME-PLAN-systems": planTable13Json,
  "PACKS": planTable14Json,
  "SCREENS-menus": planTable15Json,
  "SCREENS-run": planTable16Json,
  "STORES": planTable17Json,
  "boss-cards--LA1-borderland-keep": planTable18Json,
  "boss-cards--LA2-blackwood-weald": planTable19Json,
  "boss-cards--LA3-blighted-mire": planTable20Json,
  "boss-cards--LA4-scorched-wastes": planTable21Json,
  "boss-cards--LA5-frostpeak-pass": planTable22Json,
  "boss-cards--LA6-ashen-citadel": planTable23Json,
  "boss-cards--LA7-gloaming-glade": planTable24Json,
  "boss-cards--LA8-dawnreach-terrace": planTable25Json,
} as unknown as Record<PlanTableName, PlanTableFile>;
export const planTableNames = /* @__PURE__ */ (() => Object.keys(planTableFiles) as PlanTableName[])();
/** Every table of one plan file, by the file's name without its ending (boss cards: "boss-cards--<file>"). */
export function planTable(name: PlanTableName): PlanTableFile { return planTableFiles[name]; }
