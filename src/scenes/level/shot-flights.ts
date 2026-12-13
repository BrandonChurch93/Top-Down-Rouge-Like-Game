// The flight of a missile, as the scene remembers it (the effects' painter's ask by the mapper's row O1398,
// its line of Dec 5, 2026, 4:30 AM MT; the lead's ruling of 6:15 AM MT: "what a shot is owed more (how far
// flown, its way, the bow's mouth) keeps its place in your T48"). The rules hold a shot as the place it was
// and the place it is (src/sim/contract/types.ts, Hazard.prev, H9) and no word of where it left the bow or
// how far it has come. So the scene keeps, for every missile it sees, the place it first saw it leave from,
// the way it flies and the length of the way behind it.
// T49: the rules now have the two words (types.ts, Hazard.mouth, Hazard.flown); where a shot's maker writes
// them the scene hands those on (model.ts, hazard) and this memory is for a shot whose maker writes none.
// Everything here moves in ticks of the rules: the same run gives the same list at any picture rate.
import type { BoxShape, State } from '../../sim/contract/index';
import { isShot, laneOf } from './footprint';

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
  /** Of a box that is a shot alone (front, below): the front at the tick before this one and the front now, in L. */
  was?: { readonly x: number; readonly y: number };
  front?: { readonly x: number; readonly y: number };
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
      if (s.kind === 'box') {
        this.front(h.id, s, now);
        continue;
      }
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

  /**
   * A box that is a shot (footprint.ts, isShot: the front of a bolt line that travels; lent to the lords'
   * builder by the scene's builder, Dec 10, 2026, 9:00 PM MT). A box says no place it was, so the scene keeps
   * one: THE FRONT is the far end of the capsule that lies in the box (laneOf), and the tick's step runs from
   * the front the scene saw at the tick before to the front now.
   * PICK (no line of the plan says where a front's shot lies or where it came from): at the first tick the
   * mouth is that capsule's first end and the way behind is the capsule's own length, so the way flown is the
   * way from the mouth to the front; the front stood there, with no step. Its way is the box's own.
   */
  private front(id: number, box: BoxShape, now: number): void {
    const lane = laneOf(box);
    if (lane === null) return;
    const f = this.flights.get(id);
    if (f === undefined) {
      this.flights.set(id, { mouth: { x: lane.x0, y: lane.y0 }, way: lane.way ?? 0, behind: Math.hypot(lane.x1 - lane.x0, lane.y1 - lane.y0), step: 0, seenAt: now, was: { x: lane.x1, y: lane.y1 }, front: { x: lane.x1, y: lane.y1 } });
      return;
    }
    if (f.seenAt !== now) {
      f.behind += f.step;
      f.was = f.front;
    }
    f.front = { x: lane.x1, y: lane.y1 };
    f.step = f.was === undefined ? 0 : Math.hypot(lane.x1 - f.was.x, lane.y1 - f.was.y);
    f.way = lane.way ?? 0;
    f.seenAt = now;
  }

  /** The flight of the missile `id`, or undefined where the scene has not seen it at a tick. */
  of(id: number): ShotFlight | undefined {
    return this.flights.get(id);
  }
}
