// THE ROAR'S GUST BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `gust`): the sheet of the
// Rallying Roar's gust (the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3: "a dev lay that hands the
// word by hand").
//
// No builder of the scene lists the gust: the role keeps the banner's place and the gust's front in its own
// bag (src/sim/boss/warlord.ts, `banner`, `gust`), which the scene does not read. So this page stands on
// the line of the arena's painter (the arena is listed once a picture, on the ground and under every mark
// of danger and every body) and right after the game's own painter of it hands the marks' painter ONE item
// more, made by hand: the row `warning`, the look `gust`, `x` and `y` the banner's foot, `x2`, `y2` and
// `size2` the ring's middle and wall; in the tell `form` 'tell', `t` the share of it run and `size` the
// radius of the body that stands on the foot; in the strike `form` 'live' and `size` the front's distance
// from the banner. Every other item goes as it came.
// No file of the game reads this one.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import type { State } from '../../../sim/contract/index';
import { GUST } from '../numbers';
import { warning } from '../paint';
import { roarOf } from './gust-lay';
import { overOwnArena } from './own-arena';

let state: State | null = null;
let own: WorldPainter | null = null;
let handed = 0;

const over: WorldPainter = (it, sink) => {
  if (own === null) return;
  own(it, sink);
  if (state === null) return;
  const roar = roarOf(state);
  if (!roar) return;
  handed++;
  warning({
    kind: 'warning', id: 0, x: roar.banner.x, y: roar.banner.y, x2: roar.ring.x, y2: roar.ring.y, size: roar.live ? roar.front : roar.body, size2: roar.ring.r,
    angle: 0, arc: 0, facing: 1, look: GUST.look, form: roar.live ? 'live' : 'tell', t: roar.t, value: 0, flags: 0,
  } as unknown as WorldItem, sink);
};

/** From now on hand the gust of `state` after its arena (`null`: the game as built). To be called once the door was. */
export function gustOver(to: State | null): void {
  state = to;
  // One view stands on the arena's line at a time (dev/own-arena.ts): put only where the gust is asked.
  if (to === null) return;
  const stands = overOwnArena(over);
  if (stands !== null) own = stands;
}

/** How many gusts the page handed since it began. */
export const gustsHanded = (): number => handed;
