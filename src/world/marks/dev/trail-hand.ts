// THE TRAIL BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `trail`): the sheet of the Fox's
// dust trail (the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3: "a dev lay that hands the word by hand").
//
// The scene lists no trail (no builder was asked: the sheet goes to the lead first), so this page stands on
// the line of the arena's painter: the arena is listed once a picture, on the ground and under every mark
// of danger and every body (src/scenes/level/model.ts, "A boss's ring"), and right after the game's own
// painter of it this page hands the marks' painter of the row `warning` ONE item more, made by hand: the
// look `trail` (numbers.ts, TRAIL.look), `x`, `y` and `size` the Runner's place and body radius as the
// loaded state holds them (the lay sets its last place to its place, so the place shown is that one), and
// `path`, the places of the state's trail (fight.own['runner.la1'].trail), nearest first. So the dust lies
// over the floor and the arena's band and under everything else. Every other item goes as it came.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import type { State } from '../../../sim/contract/index';
import { lookFor } from '../../index';
import { TRAIL } from '../numbers';
import { overOwnArena } from './own-arena';
import { trailOf } from './trail-lay';

let state: State | null = null;
let own: WorldPainter | null = null;
let handed = 0;

const over: WorldPainter = (it, sink) => {
  if (own === null) return;
  own(it, sink);
  if (state === null || !state.boss) return;
  const fight = state.boss;
  const body = state.enemies.find((e) => e.id === fight.enemyId);
  const path = trailOf(state);
  const paint = lookFor('warning', TRAIL.look, 'tell');
  if (!body || path.length === 0 || paint === null) return;
  handed++;
  paint({ ...it, kind: 'warning', id: fight.fight, look: TRAIL.look, form: 'tell', x: body.pos.x, y: body.pos.y, size: body.radius, size2: 0, t: 0, flags: 0, path } as unknown as WorldItem, sink);
};

/** From now on hand the trail of `state` after its arena (`null`: the game as built, no trail). To be called once the door was. */
export function trailOver(to: State | null): void {
  state = to;
  // One view stands on the arena's line at a time (dev/own-arena.ts): put only where a trail is asked.
  if (to === null) return;
  const stands = overOwnArena(over);
  if (stands !== null) own = stands;
}

/** How many trails the page handed since it began. */
export const trailsHanded = (): number => handed;
