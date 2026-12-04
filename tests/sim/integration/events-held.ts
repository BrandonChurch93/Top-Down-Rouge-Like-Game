// THE WALLS' SEAM, the bed's reading of a level's field events (the manager's BUILD-40, points 1 to 3; the
// lead's yes of Dec 4, 2026, 12:18 AM MT): by level, the events that started and the events that fell due
// and were NOT held, by kind and by why. Read from the events alone (eventStarted, eventNotHeld): no key of
// State and nothing of the director's own.
import { NOT_HELD_WHYS } from '../../../src/sim/contract/index';
import type { NotHeldWhy, SimEvent } from '../../../src/sim/contract/index';

export interface EventsHeld {
  /** eventStarted by kind. */
  started: Record<string, number>;
  /** eventNotHeld by kind, then by why; a kind or a why that was never sent is absent. */
  notHeld: Record<string, Partial<Record<NotHeldWhy, number>>>;
}

/** The count of a ride's field events, started and not held. */
export function eventsHeld(events: readonly SimEvent[]): EventsHeld {
  const out: EventsHeld = { started: {}, notHeld: {} };
  for (const e of events) {
    if (e.type === 'eventStarted') out.started[e.kind] = (out.started[e.kind] ?? 0) + 1;
    else if (e.type === 'eventNotHeld') {
      const row = (out.notHeld[e.kind] ??= {});
      row[e.why] = (row[e.why] ?? 0) + 1;
    }
  }
  return out;
}

/** How many events of `kind` were not held, for one why or for every why. */
export function notHeldCount(held: EventsHeld, kind: string, why?: NotHeldWhy): number {
  const row = held.notHeld[kind] ?? {};
  const whys: readonly NotHeldWhy[] = why ? [why] : NOT_HELD_WHYS;
  return whys.reduce((n, w) => n + (row[w] ?? 0), 0);
}

export interface LevelAsk {
  /** A walled level: Field.bounds is no null. */
  walled: boolean;
  /** The word the director says for the gold runner's event (its own; the contract names no kind). */
  runner: string;
}

/** The whys that are the walls': said on a walled level alone. The third, 'noRoom', is the cap's and is said on any level. */
const WALLS_WHYS = ['noPlace', 'walled'] as const satisfies readonly NotHeldWhy[];

/**
 * The faults of a level's count against the ruling, each a line that names its kind; none = [].
 *  - an open level holds every event its caps have room for: nothing is not held there for the walls
 *    ('noPlace', 'walled'); an event not held for no room under its cap ('noRoom', the manager's BUILD-47
 *    (b)) is no fault, there or on a walled level;
 *  - on a walled level the gold runner's event never starts, and it is said not held, for the walls;
 *  - 'walled' is said of the gold runner's event alone; any other event not held had no place or no room.
 */
export function heldFaults(ask: LevelAsk, held: EventsHeld): string[] {
  const faults: string[] = [];
  for (const kind of Object.keys(held.notHeld).sort()) {
    const forWalls = WALLS_WHYS.reduce((n, w) => n + notHeldCount(held, kind, w), 0);
    if (!ask.walled && forWalls > 0) faults.push(`${kind}: not held for the walls on an open level (${forWalls})`);
    if (kind !== ask.runner && notHeldCount(held, kind, 'walled') > 0) faults.push(`${kind}: said 'walled', which is the gold runner's alone`);
  }
  if (ask.walled && (held.started[ask.runner] ?? 0) > 0) faults.push(`${ask.runner}: started on a walled level (${held.started[ask.runner]})`);
  if (ask.walled && notHeldCount(held, ask.runner, 'noPlace') > 0) faults.push(`${ask.runner}: said 'noPlace' on a walled level, where its why is 'walled'`);
  if (ask.walled && notHeldCount(held, ask.runner, 'noRoom') > 0) faults.push(`${ask.runner}: said 'noRoom' on a walled level, where its why is 'walled'`);
  return faults;
}

/** One line of the table: the level, what started, what was not held. */
export function heldLine(level: string, held: EventsHeld): string {
  const started = Object.keys(held.started).sort().map((k) => `${k} ${held.started[k]}`).join(', ') || 'none';
  const not = Object.keys(held.notHeld).sort().flatMap((k) => NOT_HELD_WHYS.filter((w) => held.notHeld[k]![w]).map((w) => `${k} ${held.notHeld[k]![w]} (${w})`)).join(', ') || 'none';
  return `${level}: started ${started} | not held ${not}`;
}
