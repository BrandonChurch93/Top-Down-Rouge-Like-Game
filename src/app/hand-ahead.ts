// WHEN THE HAND'S WORDS AND GROUNDS ARE MADE AHEAD (O1894; src/app/game.ts `handAhead`, src/ui/paint.ts
// `ScreenPainter.ahead`). This file says, picture by picture, WHAT IS DONE WITH THE PAINTING AHEAD: made now,
// let go now, or nothing. It draws nothing and reads no page: the page tells it each picture it is about to
// show, makes what it is told to make where it can (the hand's file held, the widths' table come), and says
// so (`made`). Pure: no Pixi, no page, no clock.
//
// THE RULE (the lead's ruling of Dec 8, 2026, 2:30 AM MT: "The painting ahead is laid only in pictures drawn
// before the ride's clock begins and never in a picture that makes a step; where no picture was drawn before
// a hand (a driven page; a run resumed at a hand, UNKNOWN) it falls at the hand as main has it, under the
// hand, where no Pause can come of it. Not spread over several pictures"; the judge is the plan's line,
// game-plan/BALANCE-feel.md l.412: a stall over the stall length pauses the game, and the making is one
// picture's work). In a ride that is on, it is made at the first picture the clock gave no frame, the
// window having stood for a picture (in a ride or before it): the pictures of the wait for the land, the
// land's first picture. A picture the clock gave a frame makes nothing, but under the hand: there it is
// made as before it was ever made ahead, in the hand's first picture, where the rules step nothing. Made
// again when the window, the Text size or the face changes, by the same rule; let go when no ride is on.
// PICKS (the plan names no moment for it): (1) a window that is being dragged makes nothing ahead until it
// has stood for one picture; (2) a screen opened with a fixed state (a door of the review) and a ride that
// has ended make nothing ahead (the page says `ride` so); (3) a picture under the Pause or under a chest is
// a picture the clock gave a frame as any other and makes nothing: the ruling names the hand alone (to undo:
// tell `hand` for every screen that stands over the run).
// (4) A DRIVEN PAGE HAS NO CLOCK: its steps are made between its pictures (src/app/game.ts `advance`), no
// picture of it makes a step and none is judged for a stall (the stall is the loop's, src/app/core.ts
// `frame`), so there the painting ahead is made at the first picture drawn in a ride, and at the hand where
// the hand's picture is the first ("where no picture was drawn before a hand"). MEASURED with a driven
// page's steps told as the clock's (Dec 8, 2026, 2:55 AM MT, tests/doorways/hand-paint-check.mjs, whose
// ride draws its first picture after a second of steps): the making fell at the hand and the hand's first
// picture made 24, 22, 24, 21 textures against that check's line of 20, which the ruling keeps. To undo:
// say `clocked` in `stepOnce` and let it go at the end of `draw` (src/app/game.ts).

/** What the page tells of the picture it is about to show. */
export interface AheadTold {
  /** A ride is on: a run stands, it has not ended, and no screen is opened with a fixed state. */
  ride: boolean;
  /** The window's layout, by its identity (src/app/core.ts `layout`). */
  lay: unknown;
  /** The Text size the screens are laid at, in hundredths. */
  pct: number;
  /** The face the words are set in (src/ui/paint.ts `Kit.face`). */
  face: string;
  /** This picture took a frame from the ride's clock (src/app/frame-clock.ts `next`): the rules are stepped in it. Never on a driven page, which has no clock. */
  clocked: boolean;
  /** The Level Up hand stands over the run on this picture: no field runs under it. */
  hand: boolean;
}

/** What is done with the painting ahead at this picture: made now (where the page can), let go now; null: nothing. */
export type AheadDeed = 'make' | 'drop' | null;

export interface HandAhead {
  /** Told each picture, before the screen is shown. */
  next(told: AheadTold): AheadDeed;
  /** The page made it at this picture, as told. */
  made(told: AheadTold): void;
}

export function createHandAhead(): HandAhead {
  /** What the painting ahead that stands was made for: the window, the Text size, the face. */
  let stands: readonly [unknown, number, string] | null = null;
  /** The window the picture before stood in. */
  let saw: unknown = null;
  return {
    next({ ride, lay, pct, face, clocked, hand }) {
      if (!ride) {
        // The window is seen outside a ride too: a ride's first picture finds it standing.
        saw = lay;
        if (stands === null) return null;
        stands = null;
        return 'drop';
      }
      if (stands !== null && stands[0] === lay && stands[1] === pct && stands[2] === face) return null;
      if (saw !== lay) { saw = lay; return null; }
      // Never in a picture that makes a step: at the hand alone, where none is made.
      if (clocked && !hand) return null;
      return 'make';
    },
    made({ lay, pct, face }) { stands = [lay, pct, face]; },
  };
}
