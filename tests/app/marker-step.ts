// THE JUDGING OF ONE MARKER-STEP (the lead's pr238 of Dec 12, 2026, 10:46 PM MT: "the judging of one marker-step is
// drawn out as a function and asked with made boxes"). One marker of one step of a ride, as
// tests/app/small-bar-ride.test.ts reads it: where the marker FIRST LAY (the page's mark before clearOfHud), where
// the BARE marker ends (cleared of the HUD alone), where the CLEARED marker ends (cleared of the HUD and of the
// small bars of the bodies whose arrow is laid), and those bars with the half of the window each lies in.
// ASKED BY: tests/app/small-bar-ride.test.ts (the stored rides) and tests/app/marker-step.test.ts (made boxes).
// THE RULES IT JUDGES BY: src/ui/edge-marker.ts `clearOfHud` ("each pass goes under every part the box lies
// over": the marker goes up over a part of the window's lower half and down under one of its upper half, never
// sideways), and the lead's order of the keeper's row O1829: "the edge marker gives way to its own body".
// No length of the game is in this file: it compares boxes handed to it.
import type { Rect } from '../../src/ui/window-rule';

/** The small bar of a body whose arrow is laid: its box, and whether it lies in the window's lower half. */
export interface OwnBar { rect: Rect; foot: boolean }

/** What one marker-step is judged to be. */
export interface Judged<B extends OwnBar> {
  /** Where the marker met such a bar: where the bare marker ENDS, on its WAY alone (between where it first lay and that end), or nowhere. */
  met: 'end' | 'way' | 'none';
  /** The bars met there. */
  over: B[];
  /** The half of the window those bars lie in: the lower (the marker goes up), the upper (it goes down), both; null where none is met. */
  half: 'foot' | 'top' | 'both' | null;
  /** How often the cleared marker went another way than its rule sends it: across, and up or down against the half. */
  wrongWay: number;
  /** The cleared marker is elsewhere than the bare one though the marker met no such bar, at its end or on its way. */
  movedForNothing: boolean;
  /** How far the cleared marker stands from the bare one, up or down, where a bar was met. */
  px: number;
}

export const meets = (a: Rect, b: Rect): boolean => Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > 0 && Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > 0;

/** The marker's way: all it lay over between where it first lay and where the bare one ends (it goes up and down alone). */
export const wayOf = (first: Rect, was: Rect): Rect => {
  const x = Math.min(first.x, was.x);
  const y = Math.min(first.y, was.y);
  return { x, y, width: Math.max(first.x + first.width, was.x + was.width) - x, height: Math.max(first.y + first.height, was.y + was.height) - y };
};

const halfOf = (bars: readonly OwnBar[]): 'foot' | 'top' | 'both' => {
  const feet = bars.filter((b) => b.foot).length;
  return feet === bars.length ? 'foot' : feet === 0 ? 'top' : 'both';
};

/** Over bars of the lower half the marker goes up; under bars of the upper half, down (of both halves neither is asked): 1 where the cleared marker did not. */
const againstOf = (half: 'foot' | 'top' | 'both', was: Rect, now: Rect): number => ((half === 'foot' && !(now.y < was.y)) || (half === 'top' && !(now.y > was.y)) ? 1 : 0);

/** One marker-step judged: `first` where the mark first lay, `was` where the bare marker ends, `now` where the cleared one ends, `own` the bars of the bodies whose arrow is laid. */
export function judgeStep<B extends OwnBar>(first: Rect, was: Rect, now: Rect, own: readonly B[]): Judged<B> {
  const px = Math.abs(was.y - now.y);
  const across = now.x !== was.x ? 1 : 0;
  const over = own.filter((b) => meets(was, b.rect));
  if (over.length === 0) {
    if (now.x === was.x && now.y === was.y) return { met: 'none', over: [], half: null, wrongWay: 0, movedForNothing: false, px: 0 };
    const way = wayOf(first, was);
    const onWay = own.filter((b) => meets(way, b.rect));
    if (onWay.length === 0) return { met: 'none', over: [], half: null, wrongWay: 0, movedForNothing: true, px: 0 };
    // THE SAME QUESTION AS AT THE END (the lead's pr238 (b)): by the half of the bars met on the path.
    const half = halfOf(onWay);
    return { met: 'way', over: onWay, half, wrongWay: againstOf(half, was, now) + across, movedForNothing: false, px };
  }
  const half = halfOf(over);
  return { met: 'end', over, half, wrongWay: againstOf(half, was, now) + across, movedForNothing: false, px };
}
