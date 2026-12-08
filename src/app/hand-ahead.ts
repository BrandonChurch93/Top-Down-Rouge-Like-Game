// WHEN THE HAND'S WORDS AND GROUNDS ARE MADE AHEAD (O1894; src/app/game.ts `handAhead`, src/ui/paint.ts
// `ScreenPainter.ahead`). This file says, picture by picture, WHAT IS DONE WITH THE PAINTING AHEAD: made now,
// let go now, or nothing. It draws nothing and reads no page: the page tells it each picture it is about to
// show, makes what it is told to make where it can (the hand's file held, the widths' table come), and says
// so (`made`). Pure: no Pixi, no page, no clock.
//
// THE RULE AS IT STOOD (the row of the hand's first picture, tests/doorways/hand-paint.mjs: "what a hand needs
// of such is made before the ride's clock begins (the land's first picture, which the plan's line leaves
// out)"): in a ride that is on, made at the first picture after the window has stood for a picture; again
// when the window, the Text size or the face changes; let go when no ride is on.
// PICKS (the plan names no moment for it but the row's "the land's first picture"): (1) a window that is
// being dragged makes nothing ahead until it has stood for one picture; (2) a screen opened with a fixed
// state (a door of the review) and a ride that has ended make nothing ahead (the page says `ride` so).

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
  /** This picture took a frame from the ride's clock (src/app/frame-clock.ts `next`): the rules are stepped in it. */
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
    next({ ride, lay, pct, face }) {
      if (!ride) {
        saw = null;
        if (stands === null) return null;
        stands = null;
        return 'drop';
      }
      if (stands !== null && stands[0] === lay && stands[1] === pct && stands[2] === face) return null;
      if (saw !== lay) { saw = lay; return null; }
      return 'make';
    },
    made({ lay, pct, face }) { stands = [lay, pct, face]; },
  };
}
