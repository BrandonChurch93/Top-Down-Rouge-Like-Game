// THE DEAF MOMENT (the keeper's row O1365: "A Pause the ride lays on itself under a steering thumb: the thumb's
// next tap opens Settings"). THE RULING (the lead's of Dec 5, 2026, 12:04 AM MT, as the sandbox prober states
// it in work/reports/sandbox_prober.md of agent/packs, the section of Dec 5, 2026, 12:16 AM MT, point 2, THE
// THUMB, l.35 to 41): "a Pause the player did not ask for takes no press for a short deaf moment after it
// opens; the layout stays." MEASURED there on the upright phone: "The steering thumb rests at (196, 682). A
// Pause that opens by itself under a held thumb: the lift presses nothing; the thumb's next tap at its place
// opens Settings".
//
// PICK 1, HOW LONG (the ruling says "short" and names no length; game-plan/ names none either: the word is in
// no file of it but an index line of game-plan/rulings/LR511.md l.235, and BALANCE-feel.md, SCREENS-run.md and
// GAME-PLAN-exact-rules.md hold no guard of the Pause; `card_input_delay_s` (BALANCE-feel.md l.537) is the
// hand's guard and `overlay_safety_s` the knight's, each another rule's number, and neither is borrowed). So
// no number is typed and no clock is read: the moment is ONE PRESS long. It is deaf to the first landing of a
// finger in the stick's zone after such a Pause opens, and to nothing else; that landing ends it. The screens
// app builder's reading (his brief of Dec 10, 2026, 5:25 AM MT: "deaf to every finger that was down as it
// opened and to the first landing in the stick's zone after it, and to nothing else (keys, controller, mouse
// and a tap outside the zone answer at once)"). The plan's own way where it guards a screen that opens under
// a hand is a fresh press and no count too (GAME-PLAN-exact-rules.md l.195, I6: "require Resume or return to
// the still-frozen decision with a fresh press"; GAME-PLAN-settings.md l.318: "plus key release before
// committing").
//   THE COST: a player whose thumb was off the glass as the Pause opened, and who then taps a button in the
//   lower share of the window, taps twice: the first tap does nothing and shows nothing.
//   THE OTHER READING: a moment by the clock (so many steps of the page after the Pause opens, deaf to every
//   finger in the zone). It costs nothing after the moment and drops every tap within it; it needs a number
//   the plan must name first. Undone here by `hears` alone: the count would stand where `deaf` is let go.
// PICK 2, WHAT ENDS IT BESIDE THAT LANDING (the brief says what it is deaf to, not what ends it): any press the
// Pause takes (a key, a button of the controller, the mouse, a finger outside the zone) and the end of that
// Pause. A player who has pressed the Pause has seen it: his next tap is meant. The other reading (it stands
// until a landing in the zone is dropped, however long) would drop a tap minutes later, back from Settings;
// "short" is against it. Undone by the one line of `hears` that lets go.
// PICK 3, WHICH PAUSE (the ruling: "a Pause the player did not ask for"): the Pause the page lays while the
// ride is under the thumb: a stalled frame, the window's focus lost (BALANCE-feel.md l.412: "Any single frame
// stall longer than `0.50 s` (or tab/app backgrounding) triggers `pause_on_focus_loss = on`"), the window
// turned on its side (src/app/core.ts `applyWindow`). NOT the Pause of a page gone out of sight or of a
// profile taken over by another tab (GAME-PLAN-exact-rules.md l.195, I6; l.129, H6): the player left the page
// himself, no thumb steers when he is back, and his first tap back is the "fresh press" I6 asks for. The other
// reading (every Pause but the pressed one) costs every player a dead first tap on Resume after each return to
// the game. Undone by one more `owed()` in the core's `away`.
//
// WHAT IT IS NOT: no state of the rules, no input, no field of the contract; no ride's hash moves by it. The
// layout stays: nothing is drawn of it. The fingers that were down as the Pause opened need nothing here: a
// press held back acts only on the screen it was made on (src/app/game.ts `screenKey`), and the stick's finger
// lifts on nothing (the prober's measure above).
// THE ZONE is the stick's own (BALANCE-feel.md l.270, `touch_stick_zone_pct`; src/app/inputs/touch.ts
// `stickZoneTop`): where a thumb that steers lands, and nowhere else.
import { stickZoneTop } from './inputs/touch';

/** A place of the window, in its own pixels. */
export interface Place { x: number; y: number }

/** True where the place lies in the stick's zone of a window this high: as the page begins the stick (src/app/game.ts, pointerdown). */
export function inStickZone(at: Place, heightPx: number): boolean {
  return at.y >= stickZoneTop(heightPx);
}

export interface DeafMoment {
  /** The page tells the rules, for the step to come, of a Pause the player did not ask for (a stalled frame, the focus lost, the window turned). */
  owed(): void;
  /** The player asked for the Pause himself, for the step to come: that Pause stays as it is, whatever else the step is told. */
  asked(): void;
  /**
   * One step of the rules has passed. `stood`: a Pause stood before it; `stands`: one stands after it. The
   * moment begins where the step opened a Pause that was owed and not asked for; it is gone with its Pause.
   * What was told for the step is forgotten with it, whether a Pause opened or not.
   */
  stepped(stood: boolean, stands: boolean): void;
  /**
   * A press of the player. `finger`: the place a finger landed at; none for a key, a button of the controller
   * and the mouse. `heightPx`: the window's height. `pauseStands`: whether a Pause stands now. False where the
   * moment is deaf to it: the press is dropped. The moment is over with this press either way.
   */
  hears(finger: Place | undefined, heightPx: number, pauseStands: boolean): boolean;
  /** True while the moment stands: the next landing in the stick's zone would be dropped. */
  deaf(): boolean;
}

export function deafMoment(): DeafMoment {
  let owes = false;
  let asks = false;
  let deaf = false;
  return {
    owed() { owes = true; },
    asked() { asks = true; },
    stepped(stood, stands) {
      if (!stands) deaf = false;
      else if (!stood && owes && !asks) deaf = true;
      owes = false;
      asks = false;
    },
    hears(finger, heightPx, pauseStands) {
      const dropped = deaf && pauseStands && finger !== undefined && inStickZone(finger, heightPx);
      deaf = false;
      return !dropped;
    },
    deaf: () => deaf,
  };
}
