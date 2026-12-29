import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { enemyCardNumber, lordNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { chevronStep, diskShare, REDUCE_MOTION_BIT, TOLL_SIGNS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const litany = 'A5. Ember Litany, The Ashen Monarch';
const wind = ticksOf(enemyCardNumber(litany, 'Tell', 'time_s'));
const delay = ticksOf(lordNumber(litany, 'secondOn_s'));
const lance = 'field-la6/enemy_la6_the_ashen_monarch_phase3_strike';

/** One fixed dotted rim from the second pair's lock through its surviving fire. */
export function litanyRim(sink: WorldSink, x: number, y: number, room: number, n: PaintNumbers, w: Widths): void {
  const dot = TOLL_SIGNS.dotL/2, outer = dot + w.surround;
  if (!(room > 4*outer)) return;
  const radius = room - outer;
  const count = Math.floor(Math.PI*2*radius / Math.max(TOLL_SIGNS.stepL, 3*outer));
  for (let i = 0; i < count; i++) {
    const a = Math.PI*2*i/count;
    const px = x + radius*Math.cos(a), py = y + radius*Math.sin(a);
    sink.add('disc', px, py, outer, outer, 0, n.edge, 1);
    sink.add('disc', px, py, dot, dot, 0, n.palette.bright, 1);
  }
}

/** FX6-7 on the locked disks. The scene's t stops at the first fall, but
 * the second pair must still close through the harmless interval. Keep
 * liveAt unchanged: the landing sprays also read that shared clock. */
export function litanyTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  const beat = it.strikeBeat;
  if (it.card !== 'A5' || it.form !== 'tell' || it.seen === 'spent' ||
      (beat !== 1 && beat !== 2) || card.kind !== 'round' || card.hole !== 0) return false;
  const { x, y, r } = card;
  const room = r + n.outsetL - w.dark - w.pale;
  if (!(room > 0) || !Number.isFinite(x + y + r + it.t)) return false;
  const t = Math.max(0, Math.min(1, it.t));
  const age = sink.now === undefined || it.liveAt === undefined ? 0 : Math.max(0, sink.now - it.liveAt);
  const progress = beat === 1 ? t : Math.min(1, (wind*t + age) / (wind + delay));
  const p = progress < 1 && (it.flags & REDUCE_MOTION_BIT) ? chevronStep(progress) : progress;
  const front = Math.min(room + w.pale/2, diskShare(p)*(r + n.outsetL));
  sink.add('discBig', x, y, front, front, 0, n.palette.core, n.coreStrength);
  const rim = (outer: number, inner: number, colour: number) =>
    sink.add('annulus', x, y, outer, outer, 0, colour, 1, Math.max(0, inner/outer));
  rim(front + w.surround, front - w.pale - w.surround, n.edge);
  rim(front, front - w.pale, n.palette.bright);

  // The first legal second-beat disk is chosen by the rules, not by screen side.
  if (beat === 2 && it.lingeringSector) litanyRim(sink, x, y, room, n, w);
  // One or two falling strokes remain countable even when the rings overlap.
  const width = Math.max(w.pale, room*.105), height = room*.4;
  const steel = it.lordMark && sink.part && frameInfo(lance);
  const rider = sink.riderBox?.();
  const py = y - room*.45*(1 - p);
  // Count the pair as a unit: never leave one painted ember beside a
  // clipped dash. The hot point turns down inside the original ink.
  const across = width/2 + (beat - 1)*(width + w.surround);
  const paint = steel && steel.w === 320 && steel.h === 166 &&
    Math.hypot(across, y - py + height/2) <= r &&
    (!rider || x + across < rider.x0 || x - across > rider.x1 ||
      py + height/2 < rider.y0 || py - height/2 > rider.y1) &&
    !cutting(sink, x, py, Math.max(across, height/2));
  for (let i = 0; i < beat; i++) {
    const px = x + (2*i + 1 - beat)*(width + w.surround);
    sink.add('box', px, py, width + 2*w.surround, height + 2*w.surround, 0, n.edge, 1);
    if (paint && sink.part) {
      sink.part(lance, px, py, steel.w*height/42, steel.h*width/12, Math.PI/2, 0xffffff, 1,
        287/steel.w, 95/steel.h, false, px-height/2, py-width/2, px+height/2, py+width/2);
    } else sink.add('box', px, py, width, height, 0, n.palette.bright, 1);
  }
  return true;
}
