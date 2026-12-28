import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Heights measured up from the foot. The stag lands heavily; the tall
// pack pitches farther forward than the Hob's shoulder coffer.
const poses = new Map([
  ['enemy_la2_relic_stag', { rear: .4, shoulder: .55, tip: .09, catch: .098 }],
  ['enemy_la3_sunken_peddler', { rear: .46, shoulder: .56, tip: .14, catch: .072 }],
  ['enemy_la7_gilded_hob', { rear: .3, shoulder: .61, tip: .105, catch: .048 }],
]);

function ease(t: number): number {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

export function backKickBend(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, _w: number, h: number, rot: number): PictureBend | undefined {
  if (item.card !== 'Back Kick, Plunderer' || item.deadAt !== undefined ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.open)) return;
  const pose = poses.get(item.look);
  if (!pose || item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  const phase = (sink.now - item.stateSince) / Math.max(1, item.until - item.stateSince);
  if (!(phase >= 0 && phase < 1)) return;
  if (item.state === 'recover') {
    if (item.flags & FLAG.reduceMotion || item.pale !== undefined ||
        !(key.endsWith('/' + item.look + '_strike') || key.endsWith('/' + item.look))) return;
    // The strike cut releases into standing during R1. Drive both from
    // the same clock, with no change to the locked exit or the anchor.
    const tip = ease(phase * 3);
    const catchFoot = ease(phase * 3 - 1);
    const settle = 1 - ease(phase * 3 - 2);
    const height = h * pose.shoulder;
    const reach = h * pose.tip * (1 - .58 * catchFoot);
    const weight = tip * settle;
    return {
      from: 0, to: -height,
      dx: weight * (Math.cos(item.angle) * reach - height * Math.sin(rot)),
      dy: weight * (Math.sin(item.angle) * reach + h * pose.catch * catchFoot - height * (1 - Math.cos(rot))),
    };
  }
  const tell = item.state === 'tell';
  if (!tell && item.state !== 'strike') return;
  const suffix = tell ? '_tell' : '_strike';
  if (!key.endsWith('/' + item.look + suffix)) return;

  // Cock on the second beat. The cone is live immediately on S1; return under the chest by S3.
  const load = Math.min(1, Math.max(0, phase * 3 - 1));
  const snap = Math.min(1, Math.max(0, 2 - phase * 3));
  const strength = tell ? load : snap;
  if (!strength) return;
  const scale = h * strength * (item.flags & FLAG.reduceMotion ? .4 : 1);
  const reach = scale * (tell ? .055 : .17);
  const height = pose.rear * h;
  // The act points along the escape, not at the rider. Cancel the generic forward
  // strike lean at this row before driving it back in world space (already mirrored).
  return {
    from: 0, to: -height,
    dx: -Math.cos(item.angle) * reach - (tell ? 0 : height * Math.sin(rot) * snap),
    dy: -Math.sin(item.angle) * reach - (tell ? scale * .055 : height * (1 - Math.cos(rot)) * snap),
  };
}
