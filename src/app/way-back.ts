// A RESULTS SCREEN ON THE WAY BACK TO THE MENU (the lead's ruling of Dec 6, 2026, 5:42 PM MT: "STILL. Defeat
// stands whole over ONE picture of its field of the size of the canvas from the press until the menu is laid;
// the land is let go as today; the picture is let go when the menu is laid ... Victory goes the same way").
//
// What it cures: from the press that leaves an ended run until the menu's pictures have come, the page keeps
// the picture of the screen before (src/app/game.ts `stale`: "the picture of the screen before stays, and
// nothing of it can be pressed"), and the run is gone, so its field was drawn no more: the panel stood alone
// on black. This file says, picture by picture, WHAT IS DONE WITH THE ONE PICTURE OF THE FIELD: taken, kept or
// let go. It draws nothing: the page takes the picture (src/app/game.ts `paint`), before the land is let go.
//
// PICK W1 (the ruling names Defeat and Victory; it does not name the other ways out of a run, as Leave on the
// Pause's prompt): EVERY WAY OUT OF A RUN GOES THE SAME WAY. The rule here reads no screen's name: a run stood
// and its field was drawn at the picture before, no run stands now, and the page waits. To undo: tell `next`
// the screen before and answer null for the others.
// Pure: no Pixi, no page, no clock.

/** What the page tells of the picture it is about to draw. */
export interface WayBackTold {
  /** A run's state stands (src/app/core.ts `state`). */
  riding: boolean;
  /** The land of the run is still coming in: its field is not drawn (src/app/world.ts `entering`). */
  entering: boolean;
  /** The screen showing waits, and the picture of the screen before stays (src/app/game.ts `stale`). */
  waits: boolean;
}

/** What is done with the picture of the field at this picture: taken now, kept, let go now; null: there is none and none is due. */
export type WayBackDeed = 'take' | 'keep' | 'drop' | null;

export interface WayBack {
  /** Told each picture, before the land is let go and before anything is drawn. */
  next(told: WayBackTold): WayBackDeed;
  /** Whether the picture of the field is held now. */
  held(): boolean;
}

export function createWayBack(): WayBack {
  /** The picture before drew a run's field. */
  let field = false;
  let held = false;
  return {
    next({ riding, entering, waits }) {
      const back = !riding && waits && (held || field);
      field = riding && !entering;
      if (back && !held) { held = true; return 'take'; }
      if (back) return 'keep';
      if (held) { held = false; return 'drop'; }
      return null;
    },
    held: () => held,
  };
}
