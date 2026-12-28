import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import { reaveLA2 } from './reave-la2';
import { reaveLA3 } from './reave-la3';
import { reaveLA4 } from './reave-la4';
import { reaveLA5 } from './reave-la5';
import { reaveLA6 } from './reave-la6';
import { reaveLA7 } from './reave-la7';
import { reaveLA8 } from './reave-la8';
import type { Card } from './shapes';

export type ReaveArtist = (sink: WorldSink, x: number, y: number, angle: number, span: number, t: number) => void;
export const reaveArtists: Record<string, ReaveArtist | undefined> = {
  LA2: reaveLA2, LA3: reaveLA3, LA4: reaveLA4, LA5: reaveLA5,
  LA6: reaveLA6, LA7: reaveLA7, LA8: reaveLA8,
};

// Keep the entire artist's disc inside both radial edges, including at onset.
const reach = .76, diameter = .38;
const margin = Math.asin(diameter / (2 * reach)) + .035;

export function reave(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers): void {
  const { reaveLand, liveAt, endAt } = it, now = sink.now;
  if (!reaveLand || it.kind !== 'hazard' || it.form !== 'live' || it.seen === 'spent' ||
      it.edges || it.line || it.lordMark || it.card !== 'W3' || card.kind !== 'wedge' || card.hole ||
      !(card.r > 0 && card.half > margin) || liveAt === undefined || endAt === undefined ||
      now === undefined || !(now >= liveAt && now < endAt)) return;

  // The full sector hurts immediately. This short trailing cut is contact,
  // never a travelling boundary or a second pulse of damage.
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  const angle = card.dir + (2*t - 1) * (card.half - margin);
  const tail = Math.min(.48, angle - (card.dir - card.half) - .04);
  const { x, y, r } = card;
  sink.add('sector', x, y, .79*r, .79*r, angle - tail/2, n.edge, 1, tail/2, .72/.79);
  sink.add('sector', x, y, .77*r, .77*r, angle - tail*.46, n.palette.bright, 1, tail*.45, .74/.77);
  reaveArtists[reaveLand]?.(sink, x + Math.cos(angle)*reach*r, y + Math.sin(angle)*reach*r,
    angle, diameter*r, t);
}
