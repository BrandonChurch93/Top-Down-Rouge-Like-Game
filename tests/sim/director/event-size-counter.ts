// O1041, THE COUNTER OF THE FIGURE (tests/sim/director/events-under-size-count.test.ts plays the stored rides
// through it; tests/sim/director/event-size-counter.test.ts holds it on made rides whose answer is known).
// It reads a ride step by step, from the state after each step and the events of that step, and counts the
// events of the director's three kinds (EVENT_KINDS) as they are told and as they land. It moves nothing.
//
// A BIRTH IS READ FROM THE STEP'S OWN WORD: the events `enemySpawned` of the form `event` that the step sent.
// The list of bodies after the step does not show every birth: a body felled in the step of its birth is
// gone from the list before the step ends (the enemies' step takes a body that is gone out of the list at
// its end, src/sim/enemies/index.ts), and a counter that read the list called its landing cut (MEASURED Dec
// 12, 2026 on main 02dfdff0 by the floor's first reader: four landings of an ambush on two stored rides, each
// with its whole size said born and the bodies lacking said killed in that same step by a weapon). The
// failing test: tests/sim/director/event-size-counter.test.ts, clause 6.
//
// WHAT IS COUNTED, kind by kind, on every step of a ride:
//   told       the events of the kind that were told (`eventStarted` of the kind);
//   toldUnder  of them, told with a size under the low end (`ev_<kind>_size`, "from"). For an event that waits
//              for its landing the size is its entry's in the director's own list (Pending.size); for a flock
//              that forms at once (a stampede on a level that has met the flock) it is the bodies of the form
//              `event` said born on that step;
//   landed     the events of the kind that landed (an entry gone from the list on or after its tick, Pending.at);
//   bornUnder  of them, landed with fewer bodies of the form `event` said born on that step than the low end;
//   bornNone   of `bornUnder`, with none;
//   cut        of `landed`, with fewer bodies said born on that step than the size told. The counter reads
//              that they were fewer and not why;
//   dropped    the events of the kind whose entry left the list before its tick (the director's dropPending: a
//              warning taken back, no body born); an entry dropped on the very tick it would land reads as
//              landed with none born, which the state cannot tell apart;
//   mixed      a step on which bodies of the form `event` were born for more than one cause (two landings, or
//              a landing and a flock): none of its landings stands in bornUnder, bornNone or cut, for the
//              bodies cannot be told apart by what the state holds.
// BY ITS MAKING toldUnder <= told, bornNone <= bornUnder <= landed and cut <= landed: each of the smaller is
// counted only beside its greater, so these four orders cannot fail and prove nothing of the counter. What
// proves it is a ride whose answer is known (the counter's own test).
// No number of the game is typed here.
import type { SimEvent, State } from '../../../src/sim/contract/index';
import { EVENT_KINDS } from '../../../src/sim/director/index';

export type Kind = (typeof EVENT_KINDS)[number];
export interface Count { told: number; toldUnder: number; landed: number; bornUnder: number; bornNone: number; cut: number; dropped: number; mixed: number }
export type Tally = Record<Kind, Count>;
/** What the counter reads of an entry of the director's own list (src/sim/director/index.ts, Pending). */
interface Entry { kind: Kind; at: number; size: number }

export const none = (): Count => ({ told: 0, toldUnder: 0, landed: 0, bornUnder: 0, bornNone: 0, cut: 0, dropped: 0, mixed: 0 });
export const COLUMNS = Object.keys(none()) as (keyof Count)[];
export const blank = (): Tally => Object.fromEntries(EVENT_KINDS.map((k) => [k, none()])) as Tally;
export function add(into: Tally, from: Tally): void {
  for (const kind of EVENT_KINDS) for (const k of COLUMNS) into[kind][k] += from[kind][k];
}
export const words = (c: Count): string => COLUMNS.map((k) => `${k} ${c[k]}`).join(', ');

/** The entries of the director's own list of events between their warning and their landing. */
function entries(state: State): Entry[] {
  const own = state.director.own as unknown as { pending: Entry[] };
  return own.pending.map((p) => ({ kind: p.kind, at: p.at, size: p.size }));
}
const same = (a: Entry, b: Entry): boolean => a.kind === b.kind && a.at === b.at;

export interface Counter {
  /** The count so far. */
  tally: Tally;
  /** The sizes told so far, kind by kind, in the order they were told. */
  sizes: Record<Kind, number[]>;
  /** One step of the ride: the state after it and the events it sent. */
  step(state: State, events: readonly SimEvent[]): void;
}

/**
 * A counter for one ride, begun on the state the ride stands in: an entry that waits there already is not
 * counted told; a body that stands there already was born on no step the counter is given, and is counted
 * born on none. `low` is the low end of a kind's size, read from the data by the caller.
 */
export function makeCounter(state: State, low: (kind: Kind) => number): Counter {
  const tally = blank();
  const sizes = Object.fromEntries(EVENT_KINDS.map((k) => [k, [] as number[]])) as Record<Kind, number[]>;
  let before = entries(state);
  return {
    tally,
    sizes,
    step(now: State, events: readonly SimEvent[]): void {
      const after = entries(now);
      // The bodies of the form `event` that this step brought, by the step's own word of each birth: one
      // felled in the same step is born all the same, and stands in no list after it.
      let born = 0;
      for (const ev of events) if (ev.type === 'enemySpawned' && ev.form === 'event') born += 1;
      // The entries this step added (told, waiting for their landing) and the ones it took away: landed where
      // their tick has come (the loop moves the clock before the modules step, src/sim/loop/sim.ts, so the tick
      // read here is the one the director read), dropped where it has not.
      const tick = now.clock.tick;
      const added = after.filter((a) => !before.some((b) => same(a, b)));
      const left = before.filter((b) => !after.some((a) => same(a, b)));
      const landed = left.filter((p) => p.at <= tick);
      for (const p of left) if (p.at > tick) tally[p.kind].dropped += 1;
      // The kinds told on this step with no entry added: a flock that formed at once.
      const flocks: Kind[] = [];
      for (const ev of events) {
        if (ev.type !== 'eventStarted') continue;
        const kind = EVENT_KINDS.find((k) => k === ev.kind);
        if (kind === undefined) continue;
        tally[kind].told += 1;
        const entry = added.find((a) => a.kind === kind);
        if (entry === undefined) flocks.push(kind);
        else {
          sizes[kind].push(entry.size);
          if (entry.size < low(kind)) tally[kind].toldUnder += 1;
        }
      }
      const causes = landed.length + flocks.length;
      for (const kind of flocks) {
        if (causes > 1) { tally[kind].mixed += 1; continue; }
        sizes[kind].push(born);
        if (born < low(kind)) tally[kind].toldUnder += 1;
      }
      for (const p of landed) {
        tally[p.kind].landed += 1;
        if (causes > 1) { tally[p.kind].mixed += 1; continue; }
        if (born < low(p.kind)) tally[p.kind].bornUnder += 1;
        if (born === 0) tally[p.kind].bornNone += 1;
        if (born < p.size) tally[p.kind].cut += 1;
      }
      before = after;
    },
  };
}
