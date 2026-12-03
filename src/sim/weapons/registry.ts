// Every weapon of the pool by its data id (work/PHASE-1-MAP.md l.93: the ten weapons of LA1.1), and the
// fusions reachable on this level. One file a weapon.
import type { DataId } from '../contract/index';
import { blightCurse } from './blight_curse';
import { cathedralOfDawn } from './cathedral_of_dawn';
import { censer } from './censer';
import { cinderHatchets } from './cinder_hatchets';
import { cometFlail } from './comet_flail';
import { fireball } from './fireball';
import type { WeaponDef } from './frame';
import { frostfireMaelstrom } from './frostfire_maelstrom';
import { frostHorn } from './frost_horn';
import { greatsword } from './greatsword';
import { ironBulwark } from './iron_bulwark';
import { ironSnares } from './iron_snares';
import { knightLance } from './knight_lance';
import { longbow } from './longbow';
import { plagueMire } from './plague_mire';
import { pyreNova } from './pyre_nova';
import { rimeGlaive } from './rime_glaive';
import { runeStones } from './rune_stones';
import { saintsRay } from './saints_ray';
import { stormFalcons } from './storm_falcons';
import { stormwardSnares } from './stormward_snares';
import { spikedFlail } from './spiked_flail';
import { theWildHunt } from './the_wild_hunt';
import { thunderBell } from './thunder_bell';
import { unbrokenCharge } from './unbroken_charge';

const LIST: WeaponDef[] = [
  greatsword, knightLance, spikedFlail, longbow, fireball, frostHorn, ironBulwark, thunderBell, censer, blightCurse,
  // Phase 2 (work/PHASE-2-MAP.md, 3.1, C1): one line a weapon.
  cinderHatchets,
  ironSnares,
  plagueMire,
  pyreNova,
  // Phase 2 (work/PHASE-2-MAP.md, C2), one line a weapon.
  saintsRay,
  rimeGlaive,
  runeStones,
  stormFalcons,
  // The two fusions whose parents are both in the pool (BALANCE-weapons.md l.1097, l.1134).
  unbrokenCharge, cometFlail,
  // Phase 2 (work/PHASE-2-MAP.md, 3.1, C3): one line a fusion.
  cathedralOfDawn,
  frostfireMaelstrom,
  theWildHunt,
  stormwardSnares,
];

export const WEAPONS: Record<DataId, WeaponDef> = Object.fromEntries(LIST.map((w) => [w.id, w]));

/** The weapon of a slot's item. Throws on an item no file is written for: a pool is never cut silently. */
export function weaponOf(item: DataId): WeaponDef {
  const def = WEAPONS[item];
  if (!def) throw new Error(`No weapon file is written for "${item}" (src/sim/weapons/registry.ts)`);
  return def;
}
