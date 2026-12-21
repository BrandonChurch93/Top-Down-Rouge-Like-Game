// A finger on a control inside a list that scrolls (the lead's ruling of Dec 5, 2026, 4:14 AM MT: "on touch,
// inside a list that scrolls, a press on a control does not act at the press: it acts at the release if the
// finger has not moved past a small threshold (a tap), and a finger that moves past it drags the list and picks
// nothing. Outside a scrolling list and with a mouse nothing changes"). The threshold is the stick's dead zone,
// as the stick itself counts it (the lead's word of 4:45 AM: "a finger that moves farther than the stick's dead
// zone drags, less is a tap; the named setting, no number typed"; the plan names none: GAME-PLAN-settings.md
// l.247 to l.248, LEAD-RULINGS.md l.391, BALANCE-feel.md l.272): TouchStick.rests, the setting
// `touch_stick_deadzone` of the stick's own reach.

/** A press held back: the finger, the control it landed on, the screen it stood on, where it landed and how far along the control. */
export interface Tap { pointer: number; id: string; screen: string; x: number; y: number; along: number | undefined }

// Observation only. A slip never returns to waiting or authorizes a lift.
const slips = new WeakMap<TapWatch, Tap>();
export const slidFrom = (watch: TapWatch, tap: Tap) => slips.get(watch) === tap;

/** One finger's press on a control of a list, held until the finger lifts (a tap) or leaves its landing (a drag). */
export class TapWatch {
  private held: Tap | null = null;
  /** The press waits: nothing has been picked. */
  begin(tap: Tap): void { slips.delete(this); this.held = tap; }
  /** A press is waiting on this finger. */
  waits(pointer: number): boolean { return this.held !== null && this.held.pointer === pointer; }
  /** A press is waiting on another finger than this one (row O1523: the second finger; src/app/inputs/lists.ts `secondFinger`). */
  other(pointer: number): boolean { return this.held !== null && this.held.pointer !== pointer; }
  /** The press that waits on this finger, left waiting; null where none does. */
  waiting(pointer: number): Tap | null { return this.held !== null && this.held.pointer === pointer ? this.held : null; }
  /**
   * The finger moved. `true`: it still rests where it landed (`rests` of its way from the landing, the stick's
   * dead zone), the press still waits and nothing moves. `false`: no press waits on it, or it has left its
   * landing and the press is dropped for good: the list is the finger's from here.
   */
  stays(pointer: number, x: number, y: number, rests: (dx: number, dy: number) => boolean): boolean {
    if (this.held === null || this.held.pointer !== pointer) return false;
    if (rests(x - this.held.x, y - this.held.y)) return true;
    slips.set(this, this.held);
    this.held = null;
    return false;
  }
  /** The finger lifted: the press that waited on it, to act now; null where none did. */
  lift(pointer: number): Tap | null {
    if (slips.get(this)?.pointer === pointer) slips.delete(this);
    if (this.held === null || this.held.pointer !== pointer) return null;
    const tap = this.held;
    this.held = null;
    return tap;
  }
  /** The press is dropped: the touch was taken away, or the held input was cleared. */
  drop(): void { slips.delete(this); this.held = null; }
}
