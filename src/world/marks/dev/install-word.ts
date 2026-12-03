// The dev page's line for the neutral families (the lead's mail of Dec 3, 2026, 12:03 PM MT: "The four looks
// are yours after R71's rev: one sheet at play size on the built page, looked at by me, before any goes in
// a pack"). The contract's R71 words the four (spark, aura, spot, bracket) and says "no maker writes a
// neutral word yet": no ride lays one, so the built page cannot show them. This line names the row `warning`
// again after the app's boot with a painter that hands every mark of the look `neutral` on with the asked
// word on it, so a rally of a ride is painted as the family will be: the look is the proof, the hazard is
// not that hazard.
// The asking is the page's own address of this file (still.mjs writes it; no size of the game is typed here):
//   ?word=<spark|aura|spot|bracket>   the word written on the item's `mark`
//   &size=<L>                         the footprint's radius in its place (a spot's, a spark's own size)
//   &box=<long>x<thick>&turn=<deg>    the footprint as a box of that size at the item's place, turned so
//   &as=solid                         the look `solid` in the place of `neutral` (the tan)
//   &t=<share>                        the share of the tell, in the place of the item's own
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { ANY, register } from '../../index';
import { NEUTRAL_LOOK, SOLID_LOOK, warning } from '../paint';
import { afterBoot } from './after-boot';

const asked = new URL(import.meta.url).searchParams;
const word = asked.get('word') ?? '';
const size = asked.has('size') ? Number(asked.get('size')) : null;
const box = asked.has('box') ? (asked.get('box') ?? '').split('x').map(Number) : null;
const turn = (Number(asked.get('turn') ?? 0) * Math.PI) / 180;
const solid = asked.get('as') === 'solid';
const share = asked.has('t') ? Number(asked.get('t')) : null;

function worded(it: WorldItem): WorldItem {
  let to: WorldItem = { ...it, mark: word, look: solid ? SOLID_LOOK : it.look } as WorldItem;
  if (share !== null) to = { ...to, t: share } as WorldItem;
  if (size !== null) to = { ...to, size } as WorldItem;
  if (box !== null) {
    const [long, thick] = box as [number, number];
    const reach = (long - thick) / 2;
    const ux = Math.cos(turn);
    const uy = Math.sin(turn);
    to = { ...to, shape: 'capsule', x: it.x - ux * reach, y: it.y - uy * reach, x2: it.x + ux * reach, y2: it.y + uy * reach, size: thick / 2 } as WorldItem;
  }
  return to;
}
const painter: WorldPainter = (it, sink) => warning(it.look === NEUTRAL_LOOK ? worded(it) : it, sink);

afterBoot(() => register('warning', ANY, ANY, painter));
