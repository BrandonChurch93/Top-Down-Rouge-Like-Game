// The seam between a menu screen and the road (game-plan/SCREENS-menus.md l.569, "Parent and Back").
// A screen's binder file answers a press with a step; the app walks it. Types only: nothing is written here.
// A reducer is pure: it reads its view and the control's id and gives the step. What changes the account
// is a deed, handed by the app to the save (src/app/save/); the view after a deed is made again from the
// account by the screen's own view maker. The Back arrow (`back`), Escape and the controller's B are one
// control, `back`: the road gives it to the screen's reducer first (a panel or a pick that is open closes:
// a `stay` with the closed view), and where the reducer answers null the road returns to the opener.

/** A change asked of the account or the save, named by the screen that asks it; its fields are the deed's own. */
export interface Deed { type: string; [field: string]: string | number | boolean }

/** What a press asks of the road. `view` is the screen's view after the press, kept for when the road returns to it. */
export type Step<V> =
  /** The screen stays and shows its view anew: a tab, a pick, a stepper's arrow. */
  | { kind: 'stay'; view: V }
  /** Another screen opens from this one, which becomes its way back; `with` is what the opened screen's view needs. */
  | { kind: 'open'; view: V; screen: string; with?: unknown }
  /** A sibling takes this screen's place (a tab that is a screen of its own): the opened screen's way back is this one's opener, not this one. */
  | { kind: 'swap'; view: V; screen: string; with?: unknown }
  /** Return to the opener: Cancel of a prompt, a panel's X, Continue of a screen with one thing to press. */
  | { kind: 'back'; view: V }
  /** Hand the deed to the save, then stay, return to the opener, or go to a named screen with no way back to this one. */
  | { kind: 'deed'; view: V; deed: Deed; then: 'stay' | 'back' | { screen: string } };

/** A screen's reducer: null where the control is not this screen's, or takes no press as the view stands. */
export type Press<V> = (view: V, control: string) => Step<V> | null;
