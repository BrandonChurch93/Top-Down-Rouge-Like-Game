// The binder of the found-weapon banner (game-plan/SCREENS-run.md, Screen 16, l.917 to l.934): the notice at
// the start of a level that lends a weapon, with the weapon's name and picture, over the run's own HUD. See
// src/ui/bind.ts for a binder's shape. The weapon is the level's loan (the contract's meta.start.loan,
// exact-rules A3: null once the weapon is bought); how long it stands is the setting found_weapon_banner_s,
// and how long it then fades the setting found_weapon_banner_fade_s (DV17, the data agent, Dec 3, 2026).
import { settingNumber } from '../../data/index';
import type { DataId, State } from '../../sim/contract/index';
import { ticksOf } from '../../sim/contract/ticks';
import { bindHud, each, named, setVars } from '../bind';
import type { Binder } from '../bind';
import type { RunUi } from '../flow';
import { fadeShare, fadeTo, plainHud } from '../run-moments';
import type { RunUiFacts } from '../run-moments';
import { nameOf } from '../words';

export const screens = ['found_banner'] as const;

export const MOMENT = 'found_banner';
export const KEY = 'run.found.banner';
/** The setting of the seconds the banner stands (SCREENS-run.md l.70, l.927). */
export const STAYS = 'found_weapon_banner_s';
/** The setting of the seconds of the fade that follows (SCREENS-run.md l.927, "followed by a `0.4 s` fade-out"). */
export const FADES = 'found_weapon_banner_fade_s';
/** The tick at which the banner is gone: its stay and the fade after it. */
const endsAt = (): number => ticksOf(settingNumber(STAYS)) + ticksOf(settingNumber(FADES));
const BANNER = 'found weapon banner';

/** The weapon this level lends; null when it lends none. */
export const foundOf = (state: State): DataId | null => state.meta.start.loan;

/**
 * The moment that shows now, or null. The banner stands over the plain HUD from the level's start for
 * found_weapon_banner_s of world ticks and through the fade that follows (l.927: "Shows at level start";
 * it never pauses the clock, and the world's ticks do not run under a hand, a chest or Pause).
 */
export function momentOf(state: State, ui: RunUi): string | null {
  if (!plainHud(state, ui) || foundOf(state) === null) return null;
  const tick = state.clock.tick - ((ui as RunUiFacts).foundFrom ?? 0);
  return tick >= 0 && tick < endsAt() ? MOMENT : null;
}
/** How much of the banner shows at a tick: whole while it stays, less through the fade (`fadeShare`). */
export const shareAt = (tick: number): number => fadeShare(tick, endsAt(), ticksOf(settingNumber(FADES)));

export const bind: Binder = (elements, { state, ui }) => {
  if (state === null) return;
  bindHud(elements, state);
  const banner = named(elements, BANNER);
  const weapon = foundOf(state);
  // No loan, no banner: the sample's weapon is not shown as this level's.
  if (weapon === null) { if (banner !== null) banner.hidden = true; return; }
  setVars(elements, KEY, { weapon: nameOf(weapon) });
  // The words of another colour, and the words the breaker keeps whole on a line, are the name shown: the
  // file's own `hl` is its sample's weapon (research/round7/compose/compose.py l.955; src/ui/line-break.ts).
  for (const el of each(elements)) if (el.text_key === KEY && el.hl !== undefined) el.hl = [nameOf(weapon)];
  if (banner !== null) fadeTo(banner, shareAt(state.clock.tick - ((ui as RunUiFacts).foundFrom ?? 0)));
  // The picture of the weapon, by the file's own way of naming it.
  for (const el of each(banner === null ? [] : [banner])) if (el.picture !== undefined) el.picture = el.picture.replace(/[^/]+(?=\.\w+$)/, weapon);
};
