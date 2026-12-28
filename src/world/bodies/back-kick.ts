import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Height above the planted foot of the raised hoof, pack or heel on the regional cuts.
const rear = new Map([
  ['enemy_la2_relic_stag', .4],
  ['enemy_la3_sunken_peddler', .46],
  ['enemy_la7_gilded_hob', .3],
]);

export function backKickBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, _w: number, h: number, rot: number): PictureBend | undefined {
  if (item.card !== 'Back Kick, Plunderer' || item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.open)) return;
  const tell = item.state === 'tell';
  if (!tell && item.state !== 'strike') return;
  const suffix = tell ? '_tell' : '_strike';
  if (!key.endsWith(suffix)) return;
  const row = rear.get(key.slice(key.lastIndexOf('/') + 1, -suffix.length));
  if (!row || item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const phase = (sink.now - item.stateSince) / Math.max(1, item.until - item.stateSince);
  if (phase < 0 || phase >= 1) return;

  // Cock on the second beat. The cone is live immediately on S1; return under the chest by S3.
  const load = Math.min(1, Math.max(0, phase * 3 - 1));
  const snap = Math.min(1, Math.max(0, 2 - phase * 3));
  const strength = tell ? load : snap;
  if (!strength) return;
  const scale = h * strength * (item.flags & FLAG.reduceMotion ? .4 : 1);
  const reach = scale * (tell ? .055 : .17);
  const height = row * h;
  // The act points along the escape, not at the rider. Cancel the generic forward
  // strike lean at this row before driving it back in world space (already mirrored).
  return {
    from: 0, to: -height,
    dx: -Math.cos(item.angle) * reach - (tell ? 0 : height * Math.sin(rot) * snap),
    dy: -Math.sin(item.angle) * reach - (tell ? scale * .055 : height * (1 - Math.cos(rot)) * snap),
  };
}
