// THE ADDED LIGHT OF A KNIGHT'S BLOW AND THE PLAYER'S `flashing`: one answer for every painter of a weapon.
//
// The plan (game-plan/GAME-PLAN-settings.md l.36): "`reduced` caps luminance pulses and drops bright strike
// flares; `off` removes all flashes and uses steady outlines." (l.96, Reduce Motion: "Removes bright rim flares
// and vignette pulses".) THE LEAD'S RULINGS of Dec 6, 2026, 6:44 PM and 7:09 PM MT, on the sheet of the
// Greatsword's blow four ways (assets-src/fx-greatsword/proof/): "The added light of a blow of a knight weapon
// IS a bright strike flare by the plan: under REDUCED it is NOT LAID (the plan says drops, not halves); under
// OFF it is not laid; the paint stays in both, since the blow must be seen." "under off the paint stays at its
// strength." "The rule covers every knight weapon that lays an added light ..., not the Greatsword alone".
//
// A weapon's picture is laid twice: as paint, over what lies under it, and then as light, ADDED to it
// (WorldSink.picture, `add`). The painter asks `flareLaid` before the second and changes nothing of the first.
// It reads the sink's word and nothing else: no state, no tick, no clock.
//
// WITH FLASHING ON THE LIGHT IS LAID AT A SHARE OF ITSELF AND THE PAINT UNDER IT RAISED (Dec 11, 2026; the cure of
// the flashes of level 5 of Land 1 on the computer, the lead's fx115 of 7:27 AM MT: "The cure may lie in how often,
// how large or how steep a light is, not only in how bright; a weapon must still read as the players own and as
// strong as now"; his ruling of 1:12 PM MT on the sheet of the offer beside the build, assets-src/fx-flare/proof/:
// "BUILD THE OFFER (the weapons added light at 0.33 of itself, the paint raised) as a working look"). The painter
// asks `flareShare` in the place of `flareLaid`, lays its paint at `paintUnder` and its light at the share. Under
// `reduced` and `off` nothing moves: the share is nothing, the light is not laid and the paint stays at its strength.
import type { WorldSink } from '../../contracts/world';

/** The words of the player's `flashing` under which a blow's added light is not laid (game-plan/GAME-PLAN-settings.md l.36), as `WorldSink.flashing` hands them. Words of a setting, not numbers. */
export const FLARE_DROPPED: readonly string[] = ['reduced', 'off'];

/**
 * Whether a blow's ADDED light is laid in this picture: yes where nobody handed a word (the setting's own
 * start, `on`: src/contracts/world.ts, WorldSink.flashing) and under `on`; no under `reduced` and under `off`.
 * A word this file does not know lays it, as a sink with no word does.
 */
export function flareLaid(sink: Pick<WorldSink, 'flashing'>): boolean {
  const word = sink.flashing;
  return word === undefined || !FLARE_DROPPED.includes(word);
}

/**
 * PICKS, working (no line of the plan or of the kit sets them; the lead's ruling of Dec 11, 2026, 1:12 PM MT names
 * the first, "at 0.33 of itself, the paint raised"; the sheet assets-src/fx-flare/proof/ and its record hold the
 * measure): `share`, of its own strength at which a blow's added light is laid with Flashing on; `raise`, of what
 * the light gave up, by which the paint under it is raised (1: the whole of it), held at 1. Shares of a look, not
 * numbers of the game.
 */
export const FLARE = { share: 0.33, raise: 1 } as const;

/**
 * The share of itself at which a blow's ADDED light is laid in this picture: FLARE.share where `flareLaid` says
 * yes (no word, `on`, a word this file does not know), nothing under `reduced` and under `off` (not laid).
 */
export function flareShare(sink: Pick<WorldSink, 'flashing'>): number {
  return flareLaid(sink) ? FLARE.share : 0;
}

/**
 * The strength of the paint under a blow's light: `paint` raised by FLARE.raise of what the light gives up at the
 * `share` it is laid at (`light`: the light's whole strength), held at 1; `paint` as it is where the light is not
 * laid (the share is nothing: the lead's ruling of Dec 6, 2026, 7:09 PM MT, "under off the paint stays at its
 * strength").
 */
export function paintUnder(paint: number, light: number, share: number): number {
  if (!(share > 0)) return paint;
  const raised = paint + FLARE.raise * (1 - share) * light;
  return raised > 1 ? 1 : raised;
}
