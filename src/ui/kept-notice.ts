// THE LINE OF WHAT A RESTART KEPT (the lead's order of Dec 9, 2026, 12:53 AM MT, sa8 (2): "Kept {amount} gold
// from the last run." (run.pause.restart_kept) "is a passing notice at the place of the Found banner as the
// restarted level opens at 0:00; where the level also has a Found banner the kept line goes first (LR367)").
// THE PLAN: game-plan/SCREENS-run.md l.1100 ("a passing notice (rule PN) at the place of the Found banner, as
// the restarted level opens at `0:00`"); l.89, rule PN ("drawn on the notice plate ... one at a time. It stays
// `found_weapon_banner_s` (4.0 s) and fades over 0.4 s ... It never takes focus and never stops the clock. Two
// that arise together are shown in the order they arose."); game-plan/GAME-PLAN-exact-rules.md l.114 (Restart:
// "show retained amount briefly").
//
// NO NEW FORM IS DRAWN: the notice is the screen `found_banner` with its carried file, the Found banner's own
// plate at its own place; this binder lays the kept line's words where the banner's stand. It is chosen in
// src/ui/bound.ts while the notice stands (`keptMoment`), and the Found banner's binder is not called then.
// What was kept is the app's fact (RunFacts.restartKept, src/app/core.ts: the gold the rules banked for the
// ride the Restart ended, their event `runEnded { bankedGold }`); this file works out no rule of the game.
import { settingNumber } from '../data/index';
import type { State } from '../sim/contract/index';
import { ticksOf } from '../sim/contract/ticks';
import { bindHud, count, named } from './bind';
import type { Binder } from './bind';
import { FADES, MOMENT, STAYS } from './binders/found_banner';
import type { RunUi } from './flow';
import { fadeShare, fadeTo, plainHud } from './run-moments';
import type { RunUiFacts } from './run-moments';

/** The screen whose file and place the notice takes. */
export const KEPT_SCREEN = 'found_banner';
/** The words of the notice (game-plan/GAME-PLAN-text.md, `run.pause.restart_kept`). */
export const KEPT_KEY = 'run.pause.restart_kept';
/** The figure's name in those words. */
const VAR = 'amount';
/** The pieces of the carried file, by their names in it: the plate, the weapon's picture, the words. */
const BANNER = 'found weapon banner';
const LEAD = `${BANNER} lead`;
const WORDS = `${BANNER} words`;
const [X, W] = [0, 2] as const;

/** The tick at which the notice is gone: rule PN's stay and the fade after it, from the level's start. */
export const keptEndsAt = (): number => ticksOf(settingNumber(STAYS)) + ticksOf(settingNumber(FADES));

/**
 * WHETHER WHAT A RESTART KEPT IS SAID AT ALL (the lead's ruling of Dec 9, 2026, 8:56 AM MT, sa16 (3): "NO
 * notice where nothing was kept. The line exists to answer a gold box that would read 0 a moment later (the
 * plan: SCREENS-run.md l.89 rule PN and l.1100, GAME-PLAN-text.md l.282, row LR367); where the figure is 0
 * there is nothing to answer and the plate says a thing that reads as a fault").
 */
export const keptWorthSaying = (banked: number): boolean => banked > 0;

/** What the Restart that began this ride kept, where it kept a thing; null where it kept nothing or the ride began otherwise. */
const keptOf = (ui: RunUi): number | null => {
  const kept = (ui as RunUiFacts).restartKept ?? null;
  return kept !== null && keptWorthSaying(kept) ? kept : null;
};

/**
 * The moment that shows now, or null: the notice stands over the plain HUD of a ride a Restart began, from the
 * level's start for the stay and through the fade (the world's ticks; they do not run under a hand, a chest or
 * Pause, and the notice stops no clock).
 */
export function keptMoment(state: State, ui: RunUi): string | null {
  if (keptOf(ui) === null || !plainHud(state, ui)) return null;
  return state.clock.tick < keptEndsAt() ? MOMENT : null;
}

/**
 * The Found banner's file with the kept line in the place of its words. PICK (game-plan/SCREENS-run.md l.1100
 * says the place and the words and draws no picture of the notice): the weapon's picture is not shown, and the
 * words take its room with their own and stand in the middle of the plate, on the lines the file gives them.
 * To undo: the two lines of the box and the align.
 */
export const bindKept: Binder = (elements, { state, ui }) => {
  if (state === null) return;
  bindHud(elements, state);
  const kept = keptOf(ui);
  const banner = named(elements, BANNER);
  if (banner === null) return;
  if (kept === null) { banner.hidden = true; return; }
  const lead = named([banner], LEAD);
  const words = named([banner], WORDS);
  if (lead !== null) lead.hidden = true;
  if (words !== null) {
    words.text_key = KEPT_KEY;
    words.vars = { [VAR]: count(kept) };
    // The Found banner's own run of another colour and its break are the weapon's name: not this line's.
    delete words.hl;
    delete words.break;
    if (lead?.box !== undefined && words.box !== undefined) {
      const [, y, , h] = words.box;
      const right = words.box[X]! + words.box[W]!;
      words.box = [lead.box[X]!, y!, right - lead.box[X]!, h!];
      words.align = 'center';
    }
  }
  fadeTo(banner, fadeShare(state.clock.tick, keptEndsAt(), ticksOf(settingNumber(FADES))));
};
