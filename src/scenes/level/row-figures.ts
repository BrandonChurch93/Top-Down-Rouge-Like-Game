// THE FIGURES OF A ROW (the contract's key Hazard.figures, src/sim/contract/types.ts: "the figures that SHOW
// on this tick ... It is for the picture alone: the scene lays each figure as a body of that look and washes
// it"; the lead's ruling of Dec 6, 2026, 3:19 PM MT, (1): "the guards of the land from bodies the pack holds,
// each in its own walk, washed pale and see-through, no rim, no bar"; card W4, Muster Line,
// game-plan/ENEMIES-bosses.md l.522 "Six spectral guards form side by side in one straight row", l.524 "in
// the land's guard looks (pale and see-through, no rim)", "They are a formation effect, not helpers", l.526
// "the spectral guards are the guards' own walk poses with a pale wash").
//
// WHAT IS LISTED (model.ts): for each figure of a hazard in its tell or live, ONE item of the kind `enemy`:
// the look of its body, the form of a regular, its place, the size a regular of that body has in the rules,
// facing the way of the march; no speed and no first tick (a body's painter then plays its walk, and no
// arrival), no act, no flag, no bar, no status mark; the scene's own word `pale` (kinds.ts, DrawItem.pale),
// by which the scene thins and washes all that is laid for it (table.ts, paleBy). Among the bodies by its
// foot, as a keg on its spot is.
//
// PICKS (each the easiest to undo; the plan gives the guards no number):
//  - ONLY WHERE A PAINTER ANSWERS THE REGULAR LOOK (the lead's yes of Dec 6, 2026, 4:46 PM MT: "a guard is
//    drawn only where its lands pack holds the regular look with a move set; else no figure and the band
//    alone; never another lands body, never a giant shrunk"). Read as: a painter of the kind `enemy`, the
//    body's look and the form `regular` is registered, and it is that look's own line (not the line of
//    every look). A stand-in is never a guard. To undo: figureLook.
//  - HOW STRONG: `shot_tail_alpha` (game-plan/BALANCE-feel.md l.202, l.479), A PICK OF Dec 7, 2026 (the lead's
//    ruling of 3:25 AM MT on the sheet of the guards at the first step of the tell: "At 0.40 the thing that
//    hurts reads as a smudge; at 0.60 the body reads and is still see-through, which is what l.522 asks";
//    "The guards are the strike of an enemy, not an effect of a weapon: l.1209 binds the listed weapons and
//    says the mark itself is never dimmed, so it does not hold the row to 0.40"). The plan says
//    "see-through" and no share, and no setting is the row's own: the strength borrows the name of the
//    data that holds the share ruled, and WANTS A SETTING OF ITS OWN (the lead writes the row in
//    kit/REQUESTS.md). Before it read `effect_in_mark_alpha` (BALANCE-weapons.md l.1208 to l.1210).
//    MEASURED on the sheet (the upright phone, the first step of the tell): the mean step of light from a
//    pixel to the next over the guards' pixels 9.1 as it was, under the bare ground's own 10.0, and 12.9
//    at this strength. To undo: figureStrength.
//  - HOW PALE: the plan's one pale neutral (`neutral_cue_inner_rgb`, game-plan/GAME-PLAN-settings.md), laid
//    over each picture as its own shape so that of what is seen the body's own colours are the strength and
//    the pale the rest. The plan says "a pale wash" and no colour. To undo: figurePale, and paleBy.
//  - THE ID IS 0, no id of the state (the contract, rule 3: "a figure has no id"): no bar, no number and no
//    mark of the state is laid by it, and a painter that steps a walk by the id steps the row as one.
//  - A SPENT HAZARD shows none (the key: "Given from the tick the tell begins to the hazard's end").
//  - THE WAY IT FACES is the way of the hazard's printed mark along x (the key: "A figure says no way: the
//    march's way is the mark's own"): a box's half vector; with no box, or one that runs straight up or
//    down the screen, to the right.
import { settingNumber } from '../../data/index';
import { buildData } from '../../sim/contract/index';
import type { BossFight, BossFigure, EnemyForm, Hazard, HazardFigure } from '../../sim/contract/index';
import { bodyDef } from '../../sim/enemies/bodies';
import { lookFor } from '../../world/index';
import { ashColour, bodyLook } from './kinds';

/** The form a figure wears: a regular's. */
export const FIGURE_FORM: EnemyForm = 'regular';
/** The id of a figure's item: none of the state's. */
export const FIGURE_ID = 0;

const NONE: readonly HazardFigure[] = [];

/** The figures a hazard shows on this tick: its list while it is in its tell or live; else none. */
export function rowFiguresOf(h: Hazard): readonly HazardFigure[] {
  if (h.figures === undefined || (h.phase !== 'tell' && h.phase !== 'live')) return NONE;
  return h.figures;
}

/** The look a figure of this body is laid in, or null where no painter answers that form of it (a regular's unless said). */
export function figureLook(body: string, form: EnemyForm = FIGURE_FORM): string | null {
  const look = bodyLook(body).id;
  // The body's own line, not the line of a look no one names (a painter named for every look of the kind is
  // no pack that holds this body).
  const painter = lookFor('enemy', look, form);
  return painter === null || painter === lookFor('enemy', '', form) ? null : look;
}

const NO_FALSE: readonly BossFigure[] = [];

/**
 * THE FALSE FIGURES OF A LORD (the contract's key BossFight.figures, src/sim/contract/types.ts, B14: "a
 * false figure of a lord. It has no collision and deals no damage ... only the scene reads it"; written by
 * src/sim/boss/lords/queen.ts, showFigures; the plan: game-plan/ENEMIES-lords.md l.575 "one translucent
 * copy", l.576 "No floor art, shadow decal, impact cue or sound comes from either copy", l.619 "one pale
 * false silhouette", l.626 "no collision, targeting, sound, reward or mark"): the figures a fight shows on
 * this tick, each laid as a figure of a row is: a body's item of its look, with the scene's word `pale`,
 * among the bodies by its foot, no bar, no status mark, no mark on the ground.
 * PICKS: (1) the form and the size are those of the fight's own body (model.ts), the figure being her
 * picture; to undo: the two lines there. (2) the strength is a row's figure's (figureStrength): the plan
 * says "translucent" and "pale" and no share; to undo: a name of its own there. (3) it is listed only where
 * a painter answers the look in that form: the scene has no stand-in for a false figure. (4) the item says
 * no tick and no word of the figure (`since`, `until`, `kind`): a painter reads nothing for it, as for a
 * row's figure; its hollow crown and its bow (l.580, l.578) are pictures and a word of the contract not
 * asked yet.
 */
export function lordFiguresOf(fight: BossFight | null | undefined): readonly BossFigure[] {
  return fight?.figures ?? NO_FALSE;
}

const radii = new Map<string, number>();

/** The size of a figure: the body radius a regular of that body has in the rules, in L. */
export function figureRadius(body: string): number {
  let r = radii.get(body);
  if (r === undefined) {
    r = bodyDef(buildData(), body, FIGURE_FORM).radius;
    radii.set(body, r);
  }
  return r;
}

/** The way a hazard's figures face: the way of its printed mark along x. */
export function figureFacing(h: Hazard): 1 | -1 {
  const s = h.mark?.shape;
  return s !== undefined && s.kind === 'box' && s.hx < 0 ? -1 : 1;
}

/**
 * How strong a figure is laid, over 0 and under 1.
 * PICK (the lead's ruling of Dec 7, 2026, 3:25 AM MT; game-plan/ENEMIES-bosses.md l.524: "pale and
 * see-through", no share named; game-plan/BALANCE-feel.md l.479, `shot_tail_alpha`): the row has no setting
 * of its own yet and reads the name of the data that holds the share ruled. To undo: one name.
 */
export function figureStrength(): number {
  return settingNumber('shot_tail_alpha');
}

/** The pale a figure is washed with, as a number. */
export function figurePale(): number {
  return ashColour();
}
