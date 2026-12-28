import type { WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { backKickBend } from './back-kick';

const stag = 'enemy_la2_relic_stag';

export function cargoLA2(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number): void {
  if (item.look !== stag || item.deadAt !== undefined || key.endsWith('_fall') || !(h > 0)) return;
  // The coins and chalice sit at (75,52) on both 192x144 coats. The
  // outstretched kick tips the coffer slightly down and toward the tail.
  const kick = key.endsWith('_strike');
  const u = ((kick ? 73 : 75) - 96)*w/192, v = ((kick ? 55 : 52) - 144)*h/144;
  const c = Math.cos(rot), s = Math.sin(rot);
  // The chest is above the top row of the hoof bend, so it takes the
  // whole offset in world space, including when the cut faces left.
  const bend = backKickBend(item, sink, key, x, y, w, h, rot);
  const cx = x + u*c - v*s + (bend?.dx ?? 0), cy = y + u*s + v*c + (bend?.dy ?? 0);
  const quiet = item.flags & FLAG.reduceMotion || sink.flashing === 'reduced' || sink.flashing === 'off';
  const wave = quiet ? 0 : Math.sin((sink.now ?? 0)*.10);
  const a = rot + .16*wave, r = h*(.155 + .032*wave);
  // Crossed gold facets with a constant dark edge, not an additive flash.
  sink.add('diamond', cx, cy, .122*h, r + .046*h, a, 0x191009, 1);
  sink.add('diamond', cx, cy, .101*h, .16*h, a + Math.PI/2, 0x191009, 1);
  sink.add('diamond', cx, cy, .076*h, r, a, 0xffbf27, 1);
  sink.add('diamond', cx, cy, .052*h, .121*h, a + Math.PI/2, 0xffdc52, 1);
  sink.add('diamond', cx, cy, .049*h, .082*h, a, 0xfff5ba, 1);
}
