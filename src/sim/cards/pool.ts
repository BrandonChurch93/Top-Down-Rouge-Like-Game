// The item identities of the cards (exact-rules A1 to A3), read from the data: the weapons of the armoury,
// the twelve relics, which relic evolves which weapon, which weapons are in every run's pool, and the hidden
// draw weights. Nothing here is state: every table is made once from src/data/ and never changes.
import { catalogue, firstRun, fusions, settings } from '../../data/index';
import type { PlanTable } from '../../data/index';
import type { DataId } from '../contract/index';

export type ItemKind = 'weapon' | 'relic';

function tableOf(need: string, pick: (t: PlanTable) => boolean): PlanTable {
  const found = (firstRun[need]?.tables ?? []).filter(pick);
  if (found.length !== 1) throw new Error(`The data's first-run need "${need}" holds ${found.length} tables where one was looked for`);
  return found[0]!;
}

const armoury = catalogue['Armoury and build IDs']!;

/** Every weapon's id (the catalogue's Base ID), in the catalogue's order: the stable order of ties. */
export const WEAPON_IDS: readonly DataId[] = armoury.order;

const weaponIdOfName = new Map<string, DataId>(WEAPON_IDS.map((id) => [armoury.items[id]!['Shown name']!.raw, id]));

// The relic ids (the lead's ruling of Dec 2, 2026, 6:28 PM MT: a relic's DataId is its setting name). The names
// and the ids stand together in the relic table of BALANCE.md, section 3: "Whetstone (`relic_whetstone`)".
const relicBudget = tableOf('weapons', (t) => (t.header[0] ?? '').startsWith('Relic (`relic_'));
const relicIdOfName = new Map<string, DataId>();
for (const row of relicBudget.rows) {
  const m = /^(.+) \(`(relic_[a-z_]+)`\)$/.exec(row[relicBudget.header[0]!]!.raw);
  if (!m) throw new Error(`A row of the relic table names no relic id: "${row[relicBudget.header[0]!]!.raw}"`);
  if (!(m[2]! in settings)) throw new Error(`The relic id ${m[2]} is no setting`);
  relicIdOfName.set(m[1]!, m[2]!);
}

// The order of the relics is the order of the table "The 12 relics" (GAME-PLAN-systems.md, section 4).
const relicList = tableOf('weapons', (t) => t.header.join('|') === 'Relic|Raises|Evolves');
/** Every relic's id, in the order of the plan's relic table: the stable order of ties. */
export const RELIC_IDS: readonly DataId[] = relicList.rows.map((row) => {
  const id = relicIdOfName.get(row['Relic']!.raw);
  if (!id) throw new Error(`The relic "${row['Relic']!.raw}" has no id in the relic table of BALANCE.md`);
  return id;
});

// The weapons table of GAME-PLAN-systems.md, section 4: which are in the pool from the first run, and the relic of each.
const weaponTable = tableOf('weapons', (t) => t.header.includes('Starter or found') && t.header.includes('Relic'));
const partner = new Map<DataId, DataId>();
const alwaysOpen: DataId[] = [];
for (const row of weaponTable.rows) {
  const id = weaponIdOfName.get(row['Weapon']!.raw);
  const relic = relicIdOfName.get(row['Relic']!.raw);
  if (!id || !relic) throw new Error(`The weapons table row "${row['Weapon']!.raw}" names a weapon or a relic the data does not hold`);
  partner.set(id, relic);
  // GAME-PLAN-systems.md l.186, l.187: in the card pool from the first run are the four starters and the weapons "Open from run 1".
  const how = row['Starter or found']!.raw;
  if (how.startsWith('Starter') || how.startsWith('Open from run 1')) alwaysOpen.push(id);
}
/** The weapons in every run's pool, in the catalogue's order. */
export const ALWAYS_OPEN: readonly DataId[] = WEAPON_IDS.filter((id) => alwaysOpen.includes(id));

const evolvedOf = new Map<DataId, DataId>(WEAPON_IDS.map((id) => [id, armoury.items[id]!['Evolved ID']!.raw]));
const baseOfEvolved = new Map<DataId, DataId>([...evolvedOf].map(([base, evolved]) => [evolved, base]));

export function kindOf(item: DataId): ItemKind {
  if (evolvedOf.has(item)) return 'weapon';
  if (RELIC_IDS.includes(item)) return 'relic';
  throw new Error(`"${item}" is no base weapon and no relic of the catalogue`);
}

/** The relic that evolves a weapon. */
export function partnerRelic(weapon: DataId): DataId {
  const relic = partner.get(weapon);
  if (!relic) throw new Error(`"${weapon}" is no weapon of the weapons table`);
  return relic;
}

/** The base weapon a slot's item stands for: the item itself, or the base of an evolved id; null for a fusion. */
export function baseOf(slotItem: DataId): DataId | null {
  if (evolvedOf.has(slotItem)) return slotItem;
  return baseOfEvolved.get(slotItem) ?? null;
}

/** The parents of a fusion id; an empty list for anything else. */
export function fusionParents(item: DataId): readonly DataId[] {
  return fusions[item]?.parents ?? [];
}

/** The place of an item in the stable order: the weapons of the catalogue, then the relics of the plan's table. */
export function stableIndex(item: DataId): number {
  const w = WEAPON_IDS.indexOf(item);
  return w >= 0 ? w : WEAPON_IDS.length + RELIC_IDS.indexOf(item);
}

export interface CardWeights {
  ownedWeaponRank: number;
  newWeapon: number;
  newWeaponEarly: number;
  recipeRelic: number;
  otherRelic: number;
}

/**
 * The hidden draw weights (card_weights, game-plan/BALANCE.md l.999).
 * PICK (BALANCE.md l.999): the data holds this setting as unparsed text, so this one function reads it from
 * the setting's own text by its labelled words and throws if the text is another. The lead is adding a typed
 * view of it; when it is on main this function is the one place to swap.
 */
export function cardWeights(): CardWeights {
  const raw = settings.card_weights.raw;
  const m = typeof raw === 'string' ? /^owned weapon rank (\d+), new weapon (\d+) \(first two hands (\d+)\), recipe relic (\d+), other relic (\d+)$/.exec(raw) : null;
  if (!m) throw new Error(`The setting card_weights is not in the words this reader knows: "${String(raw)}"`);
  return { ownedWeaponRank: Number(m[1]), newWeapon: Number(m[2]), newWeaponEarly: Number(m[3]), recipeRelic: Number(m[4]), otherRelic: Number(m[5]) };
}
