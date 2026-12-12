// THE DEAF MOMENT (the keeper's row O1365: "A Pause the ride lays on itself under a steering thumb: the thumb's
// next tap opens Settings"). THE RULING (the lead's of Dec 5, 2026, 12:04 AM MT, as the sandbox prober states
// it in work/reports/sandbox_prober.md of agent/packs, the section of Dec 5, 2026, 12:16 AM MT, point 2, THE
// THUMB, l.35 to 41): "a Pause the player did not ask for takes no press for a short deaf moment after it
// opens; the layout stays." MEASURED there on the upright phone: "The steering thumb rests at (196, 682). A
// Pause that opens by itself under a held thumb: the lift presses nothing; the thumb's next tap at its place
// opens Settings".
//
// HOW LONG, RULED (the lead's sa90 of Dec 11, 2026, 4:32 AM MT, after floor reader 10's measure that the first
// tap on RESUME was unheard however long the player waited): "a landing in the stick zone is dropped from the
// opening of an unasked Pause until 0.4 s after the first picture of that Pause is drawn; after that the first
// tap is taken." The moment was ONE PRESS long before (no number was named then); it is bound in TIME now, on
// the app's own clock: the time the page hands the core at every picture (src/app/core.ts `frame`). A picture
// is drawn after its frame, so the Pause's first picture is drawn after the frame that opened it and the
// count begins with the frame after that one (`pictured`).
// PICK 1, THE LENGTH: no number is typed here; the core hands it. It hands `card_input_delay_s`
// (BALANCE-feel.md l.537), the plan's own guard of a screen that opens under a hand, READ of the data: the
// ruling's own figure has no line of the plan or of the data yet. Undone by the one word of the core's call.
// PICK 2, WHAT ENDS IT BESIDE THE TIME: the end of that Pause, and nothing else. By the ruling's letter every
// landing in the zone is dropped until the time has passed; a key, a button of the controller, the mouse and
// a finger outside the zone answer at once and end nothing (before the ruling such a press ended the moment).
// Undone by one line of `hears`.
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
   * One picture's time on the page's clock: `seconds` since the frame before, `lengthS` the moment's length.
   * The first call after the moment began counts nothing: the Pause's first picture was drawn within it. The
   * moment is over where the time counted since has reached the length.
   */
  pictured(seconds: number, lengthS: number): void;
  /**
   * A press of the player. `finger`: the place a finger landed at; none for a key, a button of the controller
   * and the mouse. `heightPx`: the window's height. `pauseStands`: whether a Pause stands now. False where the
   * moment is deaf to it: the press is dropped. No press ends the moment.
   */
  hears(finger: Place | undefined, heightPx: number, pauseStands: boolean): boolean;
  /** True while the moment stands: a landing in the stick's zone would be dropped. */
  deaf(): boolean;
}

export function deafMoment(): DeafMoment {
  let owes = false;
  let asks = false;
  let deaf = false;
  /** The time counted since the Pause's first picture; none until that picture's frame has passed. */
  let since: number | null = null;
  return {
    owed() { owes = true; },
    asked() { asks = true; },
    stepped(stood, stands) {
      if (!stands) deaf = false;
      else if (!stood && owes && !asks) { deaf = true; since = null; }
      owes = false;
      asks = false;
    },
    pictured(seconds, lengthS) {
      if (!deaf) return;
      if (since === null) { since = 0; return; }
      since += seconds;
      if (since >= lengthS) deaf = false;
    },
    hears(finger, heightPx, pauseStands) {
      return !(deaf && pauseStands && finger !== undefined && inStickZone(finger, heightPx));
    },
    deaf: () => deaf,
  };
}
