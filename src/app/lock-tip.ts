// MAIN'S LOCK TIP UNDER A REST: THE FOCUS OF THE KEYS OR A CONTROLLER, AND THE MOUSE THAT RESTS ON A DOOR
// (the keeper's rows O3256 and O3232; game-plan/LEAD-RULINGS.md l.330, LR243 (3): "Where the screen has none (a
// locked row of the Main menu, and any later case), selecting the locked thing opens the `tooltip` part ... It
// closes on the next tap, or by Back, Escape or B ... With a mouse it also shows on hover; with a controller, on
// focus."; the lead's ruling fr7r6 (c) of Dec 11, 2026, 6:05 PM MT: "the ring of the keys is read as the
// controllers ... ONE cure: the tip opens on focus and closes when the focus leaves"; the composed proposal of
// Main's `early_locked`: "Any tap, on the tooltip too, or a move of the focus puts it away").
//
// WHAT THIS FILE IS: the one question the core asks when the page tells it where a rest stands (src/app/core.ts
// `restOn`): which control of Main is to be pressed by Main's own reducer (src/ui/binders/main_menu.ts `press`:
// a press on a locked door opens its tip, Back with a tip open puts it away), or none. No line of the binder is
// changed and no view is made here: the tip is opened and shut by the presses the binder already takes.
//
// A rest is told at its CHANGE alone (`Rested.at`): a rest that stays where it was asks nothing, so a tip put
// away by Back, by a press or by the binder is not opened again under a mouse that has not moved.
//
// PICK (LR243 (3) names the hover and the focus and not what the press of the door then does; floor reader 7's
// test says of it "the binder's `press` closes it today; the owner's pick"): A PRESS ON THE LOCKED DOOR WHOSE TIP
// STANDS BY A REST ALONE KEEPS THE TIP (`held`): it is the selecting LR243 names, the tip then stands as one
// opened by a press, and the next press on the door puts it away as before. Why: a click on a door under the
// mouse, or a Confirm on the door in focus, would else shut the line the player is reading. To undo: `held`
// answers false.
// PICK (LR243 (3) says the tip "shows on hover" and not when it goes): A TIP OPENED BY A REST LEAVES WHEN THAT
// REST LEAVES ITS DOOR; a tip opened by a tap or a click stays under a mouse that moves off (it "closes on the
// next tap, or by Back"), and leaves at a move of the focus, as the composed proposal says. To undo: the clause
// `view.tip === mem.door` out of `restPress`, and a mouse that moves off shuts no tip.
// PICK (game-plan/PACKS.md l.170: the packs' notice stands "on the first menu screen after the run"; the binder's
// pick, LR243: one tip at a time, "a press on Main puts the notice away"): WHILE THE PACKS' NOTICE STANDS A REST
// OPENS NO TIP: a mouse that crosses a door, or the ring walked over it, is no press and takes no notice from the
// player. A tap, a click or a Confirm on the door opens its tip as before. To undo: the clause of `notice` out.
import { EARNED, doorKey } from '../ui/binders/main_menu';
import type { MainView } from '../ui/binders/main_menu';

/** Whose rest: the focus of the keys or a controller, or the mouse's pointer. */
export type RestBy = 'focus' | 'mouse';
type Door = (typeof EARNED)[number];
/** What the core keeps of the rests told: the rest last told, and the door whose tip stands by a rest alone. */
export interface Rested { at: string | null; door: Door | null }
export const NO_REST: Rested = { at: null, door: null };

/** A rest as one word: whose it is and the control it stands on (none: off every control). */
export const restKey = (control: string | null, by: RestBy): string => `${by}:${control ?? ''}`;

/**
 * A rest come onto `control` of Main (null: onto none): the control to press by Main's reducer, or null, and what
 * is kept. A locked door whose tip is not open: the door (its tip opens, by the rest). Any other place with a tip
 * open: `back` (the tip is put away), where the focus moved, or where the tip stood by a rest alone.
 */
export function restPress(view: MainView, mem: Rested, control: string | null, by: RestBy, back: string): { press: string | null; mem: Rested } {
  const at = restKey(control, by);
  const door = mem.door !== null && view.tip === mem.door ? mem.door : null;
  if (at === mem.at) return { press: null, mem: { at, door } };
  const want = EARNED.find((d) => control === doorKey(d) && !view.doors.includes(d)) ?? null;
  if (want !== null) {
    if (view.tip === want) return { press: null, mem: { at, door } };
    if (view.notice !== undefined) return { press: null, mem: { at, door } };
    return { press: doorKey(want), mem: { at, door: want } };
  }
  if (view.tip !== null && (by === 'focus' || view.tip === door)) return { press: back, mem: { at, door: null } };
  return { press: null, mem: { at, door } };
}

/**
 * Main's view as it would stand with the tip of each locked door open: the forms a rest may bring (`Core.restForms`),
 * which the page asks for ahead so that the tip is drawn at the rest and a press that follows it meets a laid screen.
 */
export const tipViews = (view: MainView): MainView[] => EARNED.filter((d) => !view.doors.includes(d)).map((tip) => ({ ...view, tip }));

/** Whether a press on `control` lands on the locked door whose tip stands by a rest alone: the tip is kept (the first PICK above). */
export function held(view: MainView, mem: Rested, control: string): boolean {
  return mem.door !== null && view.tip === mem.door && control === doorKey(mem.door);
}
