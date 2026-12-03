// How a rider answers the Pharaoh of Dust's cards (each card's "Rider answer", game-plan/ENEMIES-lords.md
// l.295 to l.370): D1 "Hold the unfilled seam"; D2 "a short lateral turn across an edge of the broad mark";
// D3 "Step off the marked mouth"; D4 "Cross the short edge. After D6 take the dry angle not already occupied
// by grit"; D5 "Stay in a clear wedge for both beats"; D6 "Take the dry middle"; D7 "Stay in the intersection".
import type { Enemy, Vec } from '../../../../src/sim/contract/index';
import type { LordOwn } from '../../../../src/sim/boss/lords/index';
import { hazards } from './helpers';
import type { LordFixture } from './helpers';
import { behind, held } from './lord-suite';

/** A step clear of a mark's edge: a length of the test, no number of the game. */
const STEP = 1.5;

export function pharaohAnswer(f: LordFixture, o: LordOwn, body: Enemy): Vec | null {
  const ring = f.state.boss!.ring!;
  const rider = f.state.rider.pos;
  const marks = hazards(f);
  switch (o.card) {
    // The seam: where he stood at the lock, on the lord's aim.
    case 'D1':
      return null;
    case 'D2': {
      // Out of the bank's lane to the side he is on (the right when he is on its middle line).
      const lane = marks[0]?.shape;
      if (lane?.kind !== 'capsule') return null;
      const side = rider.x < ring.x ? -1 : 1;
      return held(f, { x: ring.x + side * (lane.r + STEP), y: rider.y });
    }
    case 'D3': {
      // Off the mouth, toward the ring's middle (down the screen when the mouth is on it).
      const mouth = marks[0]?.shape;
      if (mouth?.kind !== 'circle') return null;
      const d = Math.hypot(ring.x - mouth.x, ring.y - mouth.y);
      const u = d > 1e-6 ? { x: (ring.x - mouth.x) / d, y: (ring.y - mouth.y) / d } : { x: 0, y: 1 };
      return { x: mouth.x + u.x * (mouth.r + STEP), y: mouth.y + u.y * (mouth.r + STEP) };
    }
    case 'D4': {
      const jaw = marks.find((h) => h.own['card'] === 'D4')?.shape;
      const grit = marks.find((h) => h.own['card'] === 'D6')?.shape;
      if (jaw?.kind !== 'circle') return null;
      if (grit?.kind !== 'circle') return behind(f, o, body);
      // The dry angle: out of the jaw straight away from the lingering disk.
      const d = Math.hypot(jaw.x - grit.x, jaw.y - grit.y);
      return held(f, { x: jaw.x + ((jaw.x - grit.x) / d) * (jaw.r + STEP), y: jaw.y + ((jaw.y - grit.y) / d) * (jaw.r + STEP) });
    }
    // The dry middle, and the intersection: where he stood at the lock.
    case 'D6':
    case 'D7':
      return null;
    // D5: the wedge behind him.
    default:
      return behind(f, o, body);
  }
}
