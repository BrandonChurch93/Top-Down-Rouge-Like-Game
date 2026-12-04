// The dev page's line for a holed mark (R81; the lead's ruling of Dec 4, 2026, 3:17 AM MT: "A sheet for my
// eye with the hand-in: the holed mark at game size in wide and on the upright phone"). No rule lays a holed
// shape yet (the scene's mail of Dec 4, 2026, 3:54 AM MT: "Today no rule lays a holed shape ... so no item
// carries one yet"), so the built page cannot show one. This line names the row `hazard` again after the
// app's boot with a painter that hands every hazard of one look on as the plan's holed mark: a ring with a
// gap about the hazard's own place, and cut out of it the strip behind a stone, as wide as the plan's
// `boggart.lee_width_L` (game-plan/boss-cards/LA7-gloaming-glade.md l.53), read by its name of the data.
// The shape is the proof, the hazard is not that hazard: a stand-in, and the sheet reads it back from the
// drawn picture.
// The asking is written on the page by still.mjs before this file is named (`window.marksHole`, a record of
// words; no size of the game is typed here):
//   look: <word>          the hazards handed on: those whose look begins with it
//   ring: <inner>x<outer> the ring's two radii in L
//   gap: <deg>            half the arc of the ring's gap; bearing: <deg> where the gap lies
//   strip: <from>x<to>    the strip's near and far end, in L from the mark's middle
//   way: <deg>            the way from the mark's middle along the strip
//   t: <share>            the share of the tell, in the place of the item's own
//   whole: yes            the same mark with no hole: the still the holed one is held against
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { settingNumber } from '../../../data/index';
import { ANY, register } from '../../index';
import { hazard } from '../paint';
import { afterBoot } from './after-boot';

const asked: Record<string, string> = (window as unknown as { marksHole?: Record<string, string> }).marksHole ?? {};
const RAD = Math.PI / 180;
const look = asked['look'] ?? '';
const pair = (word: string | undefined): [number, number] | null => (word === undefined ? null : (word.split('x').map(Number) as [number, number]));
const ring = pair(asked['ring']);
const strip = pair(asked['strip']);
const gap = asked['gap'] !== undefined ? Number(asked['gap']) * RAD : null;
const bearing = Number(asked['bearing'] ?? 0) * RAD;
const way = Number(asked['way'] ?? 0) * RAD;
const share = asked['t'] !== undefined ? Number(asked['t']) : null;
const whole = asked['whole'] === 'yes';
/** Half the strip's width: the plan's own, by its name. */
const wide = settingNumber('boggart.lee_width_L') / 2;

function holed(from: WorldItem): WorldItem {
  let to = from;
  // A ring with a gap is a sector whose arc leaves the gap out, with its hole (paint.ts, CARD_OF.sector).
  if (ring !== null) to = { ...to, look: `sector${to.look.slice(to.look.indexOf('.') < 0 ? to.look.length : to.look.indexOf('.'))}`, size2: ring[0], size: ring[1], angle: bearing + Math.PI, arc: Math.PI - (gap ?? 0) } as WorldItem;
  if (share !== null) to = { ...to, t: share } as WorldItem;
  if (whole || strip === null) return to;
  const ux = Math.cos(way);
  const uy = Math.sin(way);
  const half = (strip[1] - strip[0]) / 2;
  const mid = (strip[0] + strip[1]) / 2;
  const run = Math.max(half - wide, 0);
  const mx = to.x + ux * mid;
  const my = to.y + uy * mid;
  return { ...to, hole: { x: mx - ux * run, y: my - uy * run, x2: mx + ux * run, y2: my + uy * run, size: wide, size2: half, angle: way } } as WorldItem;
}
const painter: WorldPainter = (it, sink) => hazard(look.length > 0 && it.look.startsWith(look) ? holed(it) : it, sink);

afterBoot(() => register('hazard', ANY, ANY, painter));
