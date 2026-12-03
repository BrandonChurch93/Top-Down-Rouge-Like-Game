// How a hit shows on a big painted body, by the word of the player's `flashing` the sink carries
// (`sink.flashing`, src/contracts/world.ts; game-plan/GAME-PLAN-settings.md l.36: `on`, `reduced`, `off`).
//   on, or no word handed   the white shape of the body for the flash's time, as before;
//   reduced                 no bright shape: the same shape in the body's own dark edge colour, laid over the
//                           body at the opacity of the contact shadow ("enemy HitFlash becomes a gentle 0.05 s
//                           opacity tint with no bright pulse", game-plan/GAME-PLAN-settings.md l.97);
//   off                     nothing, whatever the item's flag says (the scene sets no flag then).
// The scene times the flag (HitFlash_s from the hit); nothing here is timed.
//
// PICK, /root/bodies_builder's and mine alike (his mail of 12:40 PM MT, Dec 3, 2026; the plan's line gives the
// tint's time and no strength): the tint's colour is `edge_dark_rgb` (game-plan/BALANCE-feel.md l.214) and its
// opacity `contact_shadow_alpha_pct` (l.216), the dark the plan lays under every body, so no number is typed.
// He exports `hitLookOf` and `reducedHitTint` from src/world/bodies/plan.ts in his next rev; these two are
// their bodies as he worded them, and this file gives way to an import of his once his rev is on main.
import type { EdgeAndShadow } from '../plan';

export type HitLook = 'white' | 'tint' | 'none';

const REDUCED = 'reduced';
const OFF = 'off';

/** What a hit lays over the body under the word of `flashing`. */
export function hitLookOf(flashing: string | undefined): HitLook {
  return flashing === OFF ? 'none' : flashing === REDUCED ? 'tint' : 'white';
}

/** The tint of a hit under `reduced`: its colour, and its share of the body's own opacity. */
export function reducedHitTint(look: EdgeAndShadow): { rgb: number; alpha: number } {
  return { rgb: look.darkRgb, alpha: look.shadowAlpha };
}
