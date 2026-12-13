// The picture's clock of a flinch, for the sound's tests to ride beside the sound's own.
//
// It is the scene's own keeper of a body's moments (src/scenes/level/bodies.ts, BodyMoments), told of a hit as
// the scene's model tells it (src/scenes/level/model.ts, the event enemyHit: `blow = !guarded && !tickOfStatus`,
// `if (blow) this.moments.hit(e.id, e.tick)`), and asked what it holds before and after. No rule of the flinch
// is written here a second time and no number of the game is read: a blow began a flinch where the tick the
// picture holds as the flinch's beginning moved by it.
import { BodyMoments } from '../../src/scenes/level/bodies';
import type { SimEvent } from '../../src/sim/contract/index';

/** The word a tick of a status carries (src/sim/contract/events.ts, enemyHit, `kind`). */
const STATUS = 'status';

/**
 * A picture of its own, with no body hit yet. What it gives back takes an event of the rules and says: null
 * where the event is no blow to the picture (no hit, a hit a guard halved, a tick of a status); true where the
 * blow began a flinch of its body anew; false where it fell inside a flinch in course.
 */
export function pictureClock(): (event: SimEvent) => boolean | null {
  const moments = new BodyMoments();
  return (event) => {
    if (event.type !== 'enemyHit' || event.guarded === true || event.kind === STATUS) return null;
    const before = moments.flinchAtOf(event.id);
    moments.hit(event.id, event.tick);
    return moments.flinchAtOf(event.id) !== before;
  };
}
