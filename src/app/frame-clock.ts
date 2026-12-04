// The loop's clock (src/app/game.ts): how long the picture before took, for the accumulator of
// game-plan/BALANCE-feel.md l.412 ("Any single frame stall longer than `0.50 s` ... triggers
// `pause_on_focus_loss = on`"). Pure: it reads no clock; the page hands it the time of each picture (the
// browser's requestAnimationFrame gives it), and it answers the seconds to step, or null for a picture that
// steps nothing.
//
// The land's first drawing is no frame of the ride (the lead's ruling of Dec 3, 2026, 5:55 PM MT: "the ride
// takes its first tick only when the level's first view is ready and has been drawn once behind the entry ...
// and the frame clock handed to the rules is set anew at that frame"). The first picture after the land has
// answered draws the land and steps nothing; the clock begins at the picture after it, at zero. So neither
// the time the land took to answer nor the time its first drawing took (the pictures laid on the card, the
// programs made: 667 to 1,033 ms on the software card, the packs' agent's probe of 5:51 PM MT) is measured
// for the stall. The plan's rule itself is as written: a frame longer than the stall length in the ride
// pauses it, the first drawing's frame alone left out; no grace time, no other limit.

const MS_PER_S = 1000;

export interface FrameClock {
  /**
   * One picture at `tMs`. `riding`: a ride is in hand and its land has answered. The answer is the length of
   * the frame in seconds, or null where this picture steps nothing.
   */
  next(tMs: number, riding: boolean): number | null;
  /**
   * True where the picture last asked for is a land's first: the page draws it and waits until the card has
   * drawn it (src/core/renderer.ts, `finish`), so the cost of the first drawing lies in this picture and not
   * in one after it.
   */
  first(): boolean;
}

export function frameClock(): FrameClock {
  /** The time of the picture before, of the ride's own pictures; null where the clock begins anew. */
  let last: number | null = null;
  /** The land of this ride has been drawn once. */
  let drawn = false;
  let first = false;
  return {
    next(tMs, riding) {
      first = riding && !drawn;
      if (!riding) { drawn = false; last = null; return null; }
      // The land's first picture: drawn with no step, and the clock begins after it.
      if (first) { drawn = true; last = null; return null; }
      const frameS = last === null ? 0 : (tMs - last) / MS_PER_S;
      last = tMs;
      return frameS;
    },
    first: () => first,
  };
}
