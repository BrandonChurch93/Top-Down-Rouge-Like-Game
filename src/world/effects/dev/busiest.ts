// THE STRETCH OF A RIDE A MEASURE TAKES, CHOSEN BY THE RIDE AND BY NO EYE (the one method of measuring flashes, the lead's fx99 of
// Dec 11, 2026; assets-src/fx-flare/flash_guide.py, term h). For a measure alone: nothing of the game and nothing of a ride reads it.
//
// The dev page notes, by step played, how many events the rules reported on it, by the event's own name (dev.ts). Of those steps
// `busiestOf` names the first of the `span` steps in a row with the most, the earliest where two tie. With a name `by` it counts
// that ONE event alone (the rules' own word for it, as `riderHit` for a hit on the knight: src/sim/contract/events.ts), so a measure
// can take the stretch where the knight is hit most, which the stretch of every event (the end of a boss fight) need not hold.
// An event no step reported gives a count of 0: it is said as none and never passed off as another stretch.

/** By the event's name (`type` of the rules' report), how many of it one step reported; a step with none may be left out. */
export type StepEvents = Readonly<Record<string, number>> | undefined;

export interface Busiest {
  /** The first step of the stretch, counted from 1 as the ride's steps are. */
  first: number;
  /** The events counted in the stretch; -1 where fewer than `span` steps were played. */
  events: number;
  /** The events counted in the whole ride. */
  eventsOfTheRide: number;
  /** The one event counted, or '' where every event is. */
  by: string;
}

export function busiestOf(steps: readonly StepEvents[], span: number, by = ''): Busiest {
  const of = (i: number): number => {
    const s = steps[i];
    if (!s) return 0;
    if (by !== '') return s[by] ?? 0;
    let n = 0;
    for (const k in s) n += s[k] ?? 0;
    return n;
  };
  let sum = 0, best = -1, first = 0, all = 0;
  for (let i = 0; i < steps.length; i++) {
    const e = of(i);
    sum += e; all += e;
    if (i >= span) sum -= of(i - span);
    if (i >= span - 1 && sum > best) { best = sum; first = i - span + 1; }
  }
  return { first: first + 1, events: best, eventsOfTheRide: all, by };
}
