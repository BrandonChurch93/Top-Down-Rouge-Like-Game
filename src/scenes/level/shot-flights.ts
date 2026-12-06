// The flight of a missile, as the scene remembers it (the effects' painter's ask by the mapper's row O1398,
// its line of Dec 5, 2026, 4:30 AM MT; the lead's ruling of 6:15 AM MT: "what a shot is owed more (how far
// flown, its way, the bow's mouth) keeps its place in your T48"). The rules hold a shot as the place it was
// and the place it is (src/sim/contract/types.ts, Hazard.prev, H9) and no word of where it left the bow or
// how far it has come. So the scene keeps, for every missile it sees, the place it first saw it leave from,
// the way it flies and the length of the way behind it.
// T49: the rules now have the two words (types.ts, Hazard.mouth, Hazard.flown); where a shot's maker writes
// them the scene hands those on (model.ts, hazard) and this memory is for a shot whose maker writes none.
// Everything here moves in ticks of the rules: the same run gives the same list at any picture rate.
import type { State } from '../../sim/contract/index';
import { isShot } from './footprint';

/** What the scene holds of one missile in flight. */
export interface ShotFlight {
  /** The bow's mouth: the first end of the missile's capsule at the first tick the scene saw it, in L. */
  readonly mouth: { readonly x: number; readonly y: number };
  /** Its way at the last tick it moved, in radians as a sector's `dir`. */
  way: number;
  /** The length of the way behind the place it was at this tick (its capsule's first end), in L. */
  behind: number;
  /** The length of this tick's step, in L. */
  step: number;
  /** The last tick the scene saw it. */
  seenAt: number;
}

/**
 * The scene's memory of the missiles in flight.
 * PICK (types.ts, Hazard: a shot says no place of its release; game-plan/BALANCE-feel.md l.200 to l.202
 * speak of the missile's outline and tail and name no mouth): the mouth is where the scene first saw the
 * missile come from, the first end of its capsule at its first tick as a missile. Its maker lays that end
 * (the Crossbowman's at his body's edge on the line of aim); where the rules come to tell the bow's own
 * mouth, that word takes this reading's place. A missile first seen in mid flight (a state shown by hand,
 * a jump of the state) has its mouth where it was first seen: wrong toward a shorter flight only.
 * PICK (the same): the way flown is the length of the path behind it, tick by tick, not the straight line
 * from the mouth: the two are one on a straight shot and the path is the true one on a shot that turns.
 * To undo either: this file alone.
 */
export class ShotFlights {
  private readonly flights = new Map<number, ShotFlight>();

  reset(): void {
    this.flights.clear();
  }

  /** After each tick of the rules. */
  tick(state: State): void {
    const now = state.clock.tick;
    for (const h of state.hazards) {
      if (h.phase === 'spent' || !isShot(h)) continue;
      const s = h.shape;
      if (s.kind !== 'capsule') continue;
      const dx = s.x1 - s.x0;
      const dy = s.y1 - s.y0;
      const step = Math.hypot(dx, dy);
      let f = this.flights.get(h.id);
      if (f === undefined) {
        f = { mouth: { x: s.x0, y: s.y0 }, way: 0, behind: 0, step: 0, seenAt: now };
        this.flights.set(h.id, f);
      } else if (f.seenAt !== now) {
        f.behind += f.step;
      }
      f.step = step;
      // A missile that stands for a tick keeps the way it had.
      if (step > 0) f.way = Math.atan2(dy, dx);
      f.seenAt = now;
    }
    if (this.flights.size > 0) for (const [id, f] of this.flights) if (f.seenAt !== now) this.flights.delete(id);
  }

  /** The flight of the missile `id`, or undefined where the scene has not seen it at a tick. */
  of(id: number): ShotFlight | undefined {
    return this.flights.get(id);
  }
}
