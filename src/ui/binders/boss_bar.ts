// The binder of the boss bar: the boss's name over the bar and its health in the bar's fill, over the HUD;
// at the level's clear the empty bar with the name of the level's last fight. See src/ui/bind.ts for a
// binder's shape; what the two boss screens share is in ./boss_warning.
import { enemyById } from '../../sim/contract/index';
import { settingNumber } from '../../data/index';
import { bindHud, bossStands, byKey, each, named, setVars, share } from '../bind';
import type { Binder } from '../bind';
import { bossName, fightOf, hudKeys } from './boss_warning';

export const screens = ['boss_bar'] as const;

/**
 * How many phases a fight has (contract 3, B1, src/sim/contract/types.ts: "the phase the fight is in, from 1,
 * and how many it has (the setting lord_phases for a lord). Absent = 1 and 1, a boss or a giant. The bar's
 * notches read `phases`"): the record's own; where it names none or no record stands (the level cleared),
 * the setting for a lord's fight of the level's row, and one for the rest.
 */
export function phasesOf(boss: { phases?: number } | null, fight: { row: { lord?: boolean } } | null): number {
  return boss?.phases ?? (fight?.row.lord === true ? settingNumber('lord_phases') : 1);
}

export const bind: Binder = (elements, { state }) => {
  // The name stands in the middle of its box, which is the middle of its plate: where the composed box holds
  // two lines (the iPad, the upright phone) and begins above the plate, a name of one line set at the box's
  // top would sit on the plate's top edge. A screen opened from outside at a fixed moment is its file as
  // it stands (src/ui/bound.ts), so the sample's name there stays where the composed layout sets it.
  for (const el of byKey(elements, 'run.boss.bar_name')) el.valign = 'middle';
  if (state === null) return;
  hudKeys(elements);
  bindHud(elements, state);
  const fight = fightOf(state);
  if (fight !== null) setVars(elements, 'run.boss.bar_name', { boss: bossName(state, fight) });
  // The fill is the boss's body's health of its maximum; with no body standing (it fell, or the level is
  // cleared) the bar is empty, as the layout of bar_level_clear holds it.
  const body = state.boss !== null && bossStands(state) ? enemyById(state, state.boss.enemyId) : undefined;
  const fill = named(elements, 'boss health bar fill');
  if (fill !== null) fill.amount = body === undefined || body.gone ? 0 : share(body.hp, body.maxHp);
  // The phase notches are of a fight of more than one phase (a lord's): the composed clear's bar carries
  // them (bar_level_clear), and a boss or a giant that had no phases shows none, at its clear too.
  if (phasesOf(state.boss, fight) <= 1) {
    for (const el of each(elements)) if (el.name.startsWith('phase notch')) el.hidden = true;
  }
  // The sample's hit number on the field is the painting's, not the run's.
  for (const top of elements) {
    for (const el of top.children ?? []) if (el.name.startsWith('damage number')) el.hidden = true;
  }
};
