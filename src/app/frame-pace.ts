// The picture's pace (game-plan/GAME-PLAN-settings.md l.42, `frame_cap`: "Caps the render frame rate while the
// simulation stays fixed at `60` per second"; its choices `30`, `60`, `120`, `unlimited`; game-plan/
// BALANCE-feel.md l.555). Pure: it reads no clock. The page hands it the time of each of the display's frames
// (the browser's requestAnimationFrame gives it) and the cap in pictures a second, and it answers whether this
// frame is one the loop draws. A frame it leaves out does nothing at all: nothing is stepped, read or painted,
// and the loop's own clock (src/app/frame-clock.ts) never hears of it, so the next picture's frame is the time
// since the picture before, as on a slower display. The fixed step and its accumulator (src/app/core.ts,
// `frame`) are as they were: they are handed longer frames and run the same ticks.
//
// The schedule: a picture is due every 1/cap of a second from the first, and each due picture goes to the
// display's frame nearest its time: a frame is drawn when the due time lies no further ahead than half of the
// display's own frame (the time since the frame before, never counted longer than the cap's own period). The
// due times do not slide with the frames drawn, so the pictures of any stretch are never more than the cap
// gives, and a display slower than the cap draws its every frame.
//
// PICK (l.42 names the cap and not the pace on a display whose rate is no multiple of it; undone by this
// file alone): the cap's own count is kept and the spacing gives. `60` on a 144 Hz display draws 60 pictures a
// second, each held for two or three of the display's frames in turn (13.9 and 20.8 ms), which a player sees
// as a faint unevenness in steady scrolling; the other reading, one picture every third frame, is even but
// draws 48 where the player asked for 60. On a display a hair faster than the cap (60.06 Hz at `60`) one
// frame in about a thousand is left out, the price of "at most".
//
// PICK (game-plan/GAME-PLAN-settings.md l.42 says what the cap does to the pictures and to the simulation, and
// nothing of the input; undone in src/app/game.ts `loop` alone): the input is read once a drawn picture, as
// before this file. At `30` the two steps of a picture take one reading of the keys, the pad and the touch.
// The other reading, to step and read at every frame of the display and paint at the cap, saves less of the
// device's work, which is what a player sets a cap for.

const MS_PER_S = 1000;
const HALF = 2;

export interface FramePace {
  /**
   * One frame of the display at `tMs`. `cap` is the pictures a second the player allows, or null for the
   * display's own rate (the plan's `unlimited`). True where the loop draws this frame.
   */
  draws(tMs: number, cap: number | null): boolean;
}

export function framePace(): FramePace {
  /** When the next picture is due; null before the first frame, and where no cap stands. */
  let due: number | null = null;
  /** The time of the display's frame before this one. */
  let last: number | null = null;
  /** The cap the schedule was laid for: another cap begins it anew. */
  let laidFor: number | null = null;
  return {
    draws(tMs, cap) {
      const sinceLast = last === null ? 0 : tMs - last;
      last = tMs;
      if (cap === null || !(cap > 0)) { due = null; laidFor = null; return true; }
      const period = MS_PER_S / cap;
      if (due === null || laidFor !== cap) { due = tMs + period; laidFor = cap; return true; }
      if (tMs + Math.min(sinceLast, period) / HALF < due) return false;
      // The next due time stands on the schedule, not on this frame; a schedule the frames have fallen a
      // whole period behind (a slower display, a stall) begins anew at this frame.
      const next = due + period;
      due = next > tMs ? next : tMs + period;
      return true;
    },
  };
}

/** The cap of a value of the setting `frame_cap`: its number, or null for the choice that is no number (the plan's `unlimited`). */
export const capOf = (value: string | number): number | null => (typeof value === 'number' && value > 0 ? value : null);
