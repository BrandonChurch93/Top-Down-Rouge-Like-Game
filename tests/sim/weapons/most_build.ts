// A bed whose build holds the most of a stat the data can give, for a test of what a stat does to a weapon
// (game-plan/BALANCE-build.md l.34 to l.36). No number of the game is typed: the ranks are the forge's own
// table, the relic's last rank the setting rank_cap, and the build is made by the game's own `rebuild`.
import { dataTableNumbers, settingNumber } from '../../../src/data/index';
import type { Slot } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

type Upgrade = 'up_attack_speed' | 'up_area' | 'up_damage';
type Relic = 'relic_hourglass' | 'relic_grimoire' | 'relic_whetstone';
export type Most = 'speed' | 'area' | 'damage';

/** What a build holds the most of: each is the forge's permanent upgrade and the relic of the same stat. */
const MOST: Record<Most, [Upgrade, Relic]> = {
  speed: ['up_attack_speed', 'relic_hourglass'],
  area: ['up_area', 'relic_grimoire'],
  damage: ['up_damage', 'relic_whetstone'],
};

/**
 * The weapon `id` of a row in a build that holds the most of the named stats the data can give: every rank the
 * forge sells of the permanent upgrade (the table's prices, one a rank) and the relic at its last rank. As the
 * bed of every weapon's test (helper.ts, weaponFixture): the view of 1 by name, no crit, no line of the mount.
 * With no stat named it is weaponFixture's own bed.
 */
export function builtMost(id: string, r: CheckRow, ...most: Most[]): WeaponFixture {
  const fx = weaponFixture(id, r.rank, r.form);
  const ranks: Record<string, number> = {};
  const relics: Slot[] = [];
  for (const stat of most) {
    const [upgrade, relic] = MOST[stat];
    ranks[upgrade] = dataTableNumbers('upgrades', upgrade, 'Rank 1 to 5 prices').length;
    relics.push({ item: relic, rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} });
  }
  fx.state.meta.start.permanentRanks = { ...fx.state.meta.start.permanentRanks, ...ranks };
  fx.state.build.relics = relics;
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  fx.state.build.mutation = {};
  return fx;
}
