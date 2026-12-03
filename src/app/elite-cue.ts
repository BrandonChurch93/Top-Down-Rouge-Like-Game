// The app's memory of the elites that withdrew at a boss's warning (game-plan/ENEMIES-bosses.md l.71: "withdraws
// off the screen with an edge cue"). The rules send the event eliteWithdrawn {id, body, hp} and keep the place
// in state.departed (Departure.pos) for one tick; the cue stands longer than that, so the place is kept here,
// from the step the event came in until the warning is over: the side and the place on the screen as they were
// on that tick, read once and not tracked. The cue itself is laid by src/ui/edge-marker.ts
// (withdrawCues), which holds its picks. Nothing of the rules reads this: a replay shows the same cue, as its
// steps send the same events.
import type { SimEvent, State } from '../sim/contract/index';
import { leavingOf, warningStands } from '../ui/edge-marker';
import type { Leaving } from '../ui/edge-marker';

export interface EliteCues {
  /** After a step of the rules: take the elites that withdrew on it; forget them all when no warning stands. */
  note(state: State, events: readonly SimEvent[]): void;
  /** A run begins: nothing is remembered. */
  reset(): void;
  /** The elites whose cue shows on the state as it stands. */
  standing(state: State): readonly Leaving[];
}

const NONE: readonly Leaving[] = [];

export function createEliteCues(): EliteCues {
  // The withdrawals of the warning that stands, in the order they left; null for one with no place to show.
  let held: (Leaving | null)[] = [];
  let shown: readonly Leaving[] = NONE;
  const show = (): void => { shown = held.filter((left): left is Leaving => left !== null); };
  return {
    note(state, events) {
      if (!warningStands(state)) { held = []; shown = NONE; return; }
      for (const event of events) {
        // One that comes back while the warning stands: its square ends on the tick its coming cue begins, so no
        // body bears two signs that point opposite ways (the lead's pick of Dec 3, 2026, 2:35 PM MT, sent to the
        // manager). The rules give the returned body a new id and hand the held ones back in the order they left
        // (src/sim/director/index.ts, `heldElites.shift()`, the event eliteReturned on the tick the body is asked
        // for, which is the tick the scene's cue of his coming begins): the oldest square is the one that ends.
        // PICK (game-plan/ENEMIES-bosses.md l.71 names no pairing; the event names the new body, not the one
        // that left): by that order. A withdrawal that left no
        // square (no record of its place) holds its turn too, so the squares stay in step with the rules' list.
        if (event.type === 'eliteReturned') { held.shift(); show(); continue; }
        if (event.type !== 'eliteWithdrawn') continue;
        // The place is the body's record of this tick; a body taken off with no record has no place to show.
        const left = state.departed.find((d) => d.enemyId === event.id);
        held.push(left === undefined ? null : leavingOf(state, event.id, left.pos));
        show();
      }
    },
    reset() { held = []; shown = NONE; },
    standing: (state) => (warningStands(state) ? shown : NONE),
  };
}
