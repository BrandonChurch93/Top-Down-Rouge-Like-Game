// WHOSE MISSILE A SHOT IS (src/contracts/world.ts, WorldItem.by; the lead's ct86 of Dec 10, 2026, 10:04 PM MT,
// on the effects' painter's ask: "on kind `shot` the item says which missile it is"; the lead's sc201 of
// 10:39 PM MT). The item of a missile says the word its shooter's own item of the kind enemy says in `look`
// (kinds.ts, bodyLook). The shooter is the body the rules name: makerOf (src/sim/contract/maker.ts).
// The contract: "The body may be gone from the state while its missile flies: the scene keeps the word from
// the tick it first lists the missile"; "Absent, never '': where `makerOf` reads null ..., where the scene
// has seen no body of that id". So the word is read ONCE, on the first tick the scene sees the missile, and
// kept to the end of its flight.
// PICK (the contract says "has seen" and names no length of the scene's memory): a shooter the state holds
// no more on the missile's first tick is still named where the scene saw him alive at the tick before (the
// bodies' own memory, bodies.ts, which forgets a body on the first tick the state holds it no more). A
// body that looses and falls in one tick is so named; one that went earlier is not, and can have loosed
// nothing since. To undo: drop the second reading in `tick`.
// Everything here moves in ticks of the rules: the same run gives the same list at any picture rate.
import { enemyById, makerOf } from '../../sim/contract/index';
import type { Hazard, State } from '../../sim/contract/index';
import { isShot } from './footprint';
import { bodyLook, landBodies } from './kinds';

/** What the scene holds of one missile: its word, read once (undefined: none to say), and the last tick it was seen. */
interface Loosed { by: string | undefined; seenAt: number }

// A paused snapshot may be painted before the first tick. Resolve the
// surviving shot without populating or advancing the scene's tick cache.
function snapshotShooter(h: Hazard): string | undefined {
  if (h.owner !== 'enemies' || h.own['hand'] !== 'skirmisher.shot' ||
      h.own['stays'] !== true || makerOf(h) === null) return;
  const by = h.own['by'];
  return typeof by === 'string' && landBodies().some(b => b.id === by) ? by : undefined;
}

export class ShotBy {
  private readonly shots = new Map<number, Loosed>();

  reset(): void {
    this.shots.clear();
  }

  /**
   * After each tick of the rules, BEFORE the bodies' memory looks at the tick's state (model.ts, tick):
   * `sawBody` answers the data's id of a body the scene saw alive at the tick before, else undefined.
   */
  tick(state: State, sawBody: (id: number) => string | undefined): void {
    const now = state.clock.tick;
    for (const h of state.hazards) {
      if (!isShot(h)) continue;
      let s = this.shots.get(h.id);
      if (s === undefined) {
        const maker = makerOf(h);
        const body = maker === null ? undefined : enemyById(state, maker)?.body ?? sawBody(maker) ?? snapshotShooter(h);
        s = { by: body === undefined ? undefined : bodyLook(body).id, seenAt: now };
        this.shots.set(h.id, s);
      }
      s.seenAt = now;
    }
    if (this.shots.size > 0) for (const [id, s] of this.shots) if (s.seenAt !== now) this.shots.delete(id);
  }

  /** The word of the missile `id`, or undefined where it has none or the scene has not seen it at a tick. */
  of(id: number, held?: Hazard): string | undefined {
    const shot = this.shots.get(id);
    return shot ? shot.by : held && snapshotShooter(held);
  }
}
