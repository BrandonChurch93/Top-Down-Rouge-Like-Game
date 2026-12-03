// The binder of the found-weapon banner (game-plan/SCREENS-run.md, Screen 16, l.917 to l.934): the notice at
// the start of a level that lends a weapon, with the weapon's name and picture, over the run's own HUD. See
// src/ui/bind.ts for a binder's shape. The weapon is the level's loan (the contract's meta.start.loan,
// exact-rules A3: null once the weapon is bought); how long it stands is the setting found_weapon_banner_s.
import { settingNumber } from '../../data/index';
import type { DataId, State } from '../../sim/contract/index';
import { ticksOf } from '../../sim/contract/ticks';
import { bindHud, each, named, setVars } from '../bind';
import type { Binder } from '../bind';
import type { RunUi } from '../flow';
import { plainHud } from '../run-moments';
import { nameOf } from '../words';

export const screens = ['found_banner'] as const;

export const MOMENT = 'found_banner';
export const KEY = 'run.found.banner';
/** The setting of the seconds the banner stands (SCREENS-run.md l.70, l.927). */
export const STAYS = 'found_weapon_banner_s';
const BANNER = 'found weapon banner';

/** The weapon this level lends; null when it lends none. */
export const foundOf = (state: State): DataId | null => state.meta.start.loan;

/**
 * The moment that shows now, or null. The banner stands over the plain HUD from the level's start for
 * found_weapon_banner_s of world ticks (l.927: "Shows at level start"; it never pauses the clock, and the
 * world's ticks do not run under a hand, a chest or Pause). NOT HERE: the fade that follows it; its length is
 * in the plan's prose alone (l.927) and in no setting.
 */
export function momentOf(state: State, ui: RunUi): string | null {
  if (!plainHud(state, ui) || foundOf(state) === null) return null;
  return state.clock.tick < ticksOf(settingNumber(STAYS)) ? MOMENT : null;
}

export const bind: Binder = (elements, { state }) => {
  if (state === null) return;
  bindHud(elements, state);
  const banner = named(elements, BANNER);
  const weapon = foundOf(state);
  // No loan, no banner: the sample's weapon is not shown as this level's.
  if (weapon === null) { if (banner !== null) banner.hidden = true; return; }
  setVars(elements, KEY, { weapon: nameOf(weapon) });
  // The picture of the weapon, by the file's own way of naming it.
  for (const el of each(banner === null ? [] : [banner])) if (el.picture !== undefined) el.picture = el.picture.replace(/[^/]+(?=\.\w+$)/, weapon);
};
