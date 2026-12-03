// Every weapon of the pool by its data id (work/PHASE-1-MAP.md l.93: the ten weapons of LA1.1), and the
// fusions reachable on this level. One file a weapon.
import type { DataId } from '../contract/index';
import { blightCurse } from './blight_curse';
import { censer } from './censer';
import { fireball } from './fireball';
import type { WeaponDef } from './frame';
import { frostHorn } from './frost_horn';
import { greatsword } from './greatsword';
import { ironBulwark } from './iron_bulwark';
import { knightLance } from './knight_lance';
import { longbow } from './longbow';
import { spikedFlail } from './spiked_flail';
import { thunderBell } from './thunder_bell';

const LIST: WeaponDef[] = [greatsword, knightLance, spikedFlail, longbow, fireball, frostHorn, ironBulwark, thunderBell, censer, blightCurse];

export const WEAPONS: Record<DataId, WeaponDef> = Object.fromEntries(LIST.map((w) => [w.id, w]));

/** The weapon of a slot's item. Throws on an item no file is written for: a pool is never cut silently. */
export function weaponOf(item: DataId): WeaponDef {
  const def = WEAPONS[item];
  if (!def) throw new Error(`No weapon file is written for "${item}" (src/sim/weapons/registry.ts)`);
  return def;
}
