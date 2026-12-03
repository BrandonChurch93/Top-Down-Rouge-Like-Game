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
  let held: Leaving[] = [];
  return {
    note(state, events) {
      if (!warningStands(state)) { held = []; return; }
      for (const event of events) {
        if (event.type !== 'eliteWithdrawn') continue;
        // The place is the body's record of this tick; a body taken off with no record has no place to show.
        const left = state.departed.find((d) => d.enemyId === event.id);
        if (left === undefined) continue;
        held.push(leavingOf(state, event.id, left.pos));
      }
    },
    reset() { held = []; },
    standing: (state) => (warningStands(state) ? held : NONE),
  };
}
