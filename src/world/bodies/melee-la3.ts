import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

export function meleeBendLA3(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const hook = item.card === 'Hook, Swarmer';
  const reinforcement = item.form === 'helper' || item.form === 'event';
  if ((!hook && item.card !== 'Cut-in, Pack Flanker') || (item.form !== 'regular' && !reinforcement) ||
    item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) ||
    item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const span = item.until - item.stateSince, t = sink.now - item.stateSince;
  if (t < 0 || t >= span) return;
  const cut = hook ? '/enemy_la3_bog_drowned' : '/enemy_la3_marsh_leech';
  const p = t / span;
  let reach: number, drop: number;
  // Reinforcements can keep the standing cut during a tell. Only a real
  // Hook or Cut-in loads it; a touch-only brood leech has neither card.
  if (item.state === 'tell' && (key.endsWith(cut + '_tell') || (reinforcement && key.endsWith(cut)))) {
    const plant = Math.min(1, 3 * p);
    const load = Math.max(0, Math.min(1, 3 * p - 1));
    // Draw the crook up behind the shoulder; gather the leech low against its tail.
    reach = hook ? -0.17 * load : 0.06 * plant - 0.25 * load;
    drop = hook ? 0.07 * plant - 0.13 * load : 0.07 * plant;
  } else if (item.state === 'strike' && key.endsWith(cut + '_strike')) {
    // The Hook passes through centre and down. Cut-in travel belongs to the
    // simulation: straighten along the lane, then tuck before the skid.
    const extension = 4 * p * (1 - p);
    reach = hook ? 0.06 + 0.13 * extension : 0.04 + 0.21 * extension;
    drop = hook ? 0.19 * p - 0.04 : 0.04 - 0.08 * extension;
  } else if (item.state === 'recover' && (key.endsWith(cut + '_strike') || key.endsWith(cut))) {
    reach = hook ? 0.08 * (1 - p) : 0.04 * (1 - p) - 0.11 * Math.sin(Math.PI * p);
    drop = (hook ? 0.14 : 0.06) * (1 - p);
  } else return;

  // Cancel field lean at the painted grip (192x190) or jaw (192x105)
  // so the locked bearing, not the mirrored tilt, directs the release.
  const u = w * (hook ? 12 : 70) / 192;
  const v = -h * (hook ? 87 / 190 : 39 / 105);
  const c = Math.cos(rot), s = Math.sin(rot);
  // A steep lock plus a backwards flinch must not fold the jaw under the tail.
  const dy = h * (drop + reach * Math.sin(item.angle)) + v * (1 - c) - u * s;
  return {
    from: -h * (hook ? 0.14 : 0.06), to: v,
    dx: h * reach * Math.cos(item.angle) + u * (1 - c) + v * s,
    dy: Math.min(0.22 * h, dy),
  };
}
