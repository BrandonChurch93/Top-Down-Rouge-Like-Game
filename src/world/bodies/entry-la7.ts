import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';

const plain = 'field-la7/', dread = 'field-la7-dread/';

export function entryBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.form !== 'boss' || item.state !== 'entry' || item.card ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour || item.heldSince !== undefined ||
      item.pose === 'out' || item.pose === 'under' ||
      item.flags & (FLAG.stunned | FLAG.untargetable | FLAG.leaving | FLAG.open | FLAG.reduceMotion) ||
      item.stateSince === undefined || item.until === undefined || sink.now === undefined) return;
  // Entry is a fight pose over a move act. Never restart from visibility,
  // a thaw, or the first frame the painter happens to see.
  if (item.since !== undefined && item.since !== item.stateSince) return;
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  const strong = key.startsWith(dread);
  if (key !== (strong ? dread : plain) + item.look) return;

  // Four body-card keys, easing back into the registered standing cut.
  // The lower rows stay on the same support throughout each gesture.
  const beat = 4 * t / span;
  const step = (at: number): number => {
    const p = Math.max(0, Math.min(1, beat - at));
    return p * p * (3 - 2 * p);
  };
  const a = 1 - step(0), b = step(0) - step(1), c = step(1) - step(2), d = step(2) - step(3);
  let from: number, to: number, x: number, down: number;
  switch (item.look) {
    case 'enemy_la7_briar_boggart':
      // Shoulder through low, rear under the crown, then bare the teeth.
      // The Dread chains and both stones hang below the grip.
      from = strong ? .31 : .2; to = .73;
      x = -.11 * a + .112 * b - .064 * c + .066 * d;
      down = .092 * a + .17 * b - .108 * c + .044 * d;
      break;
    case 'enemy_la7_lantern_courtier':
      // Unfold the feathered gown, hold the bow hand, incline the mask.
      from = .22 + .31 * step(1); to = .84;
      x = -.107 * a + .067 * b - .042 * c + .093 * d;
      down = .081 * a - .048 * b - .023 * c + .082 * d;
      break;
    case 'enemy_la7_spore_duchess':
      // Rise out of the skirt tiers; the taller second bell sits over
      // a compressed dress. Finish with a small turn under the brim.
      from = .09 + (strong ? .33 : .41) * step(1); to = strong ? .72 : .81;
      x = -.038 * a + .034 * b - .054 * c + .044 * d;
      down = .235 * a + .112 * b - .087 * c + .022 * d;
      break;
    case 'enemy_la7_deaths_head_moth':
      // Fold the upper eye-spots toward the skull on the drop, flare
      // once and bank. The field owns the air lift and shadow.
      from = .14; to = .77;
      x = -.125 * a + .144 * b - .113 * c + .079 * d;
      down = -.09 * a + .162 * b - .081 * c + .026 * d;
      break;
    case 'enemy_la7_hollow_herald':
      // Lead with the silk, shift weight across the stilts, plant the
      // pole and bow above the waist without moving either stilt tip.
      from = .39; to = .83;
      x = -.059 * a + .073 * b - .036 * c + .108 * d;
      down = -.1 * a - .039 * b + .074 * c + .053 * d;
      break;
    case 'enemy_la7_hob_horse_thief':
      // Skid nose-first, glance back at the coffer, stamp. Keep the
      // second coffer below the Dread saddle hinge.
      from = strong ? .31 : .19; to = .64;
      x = .123 * a - .09 * b - .137 * c + .059 * d;
      down = -.044 * a + .104 * b - .037 * c + .082 * d;
      break;
    default: return;
  }
  const u = Math.sign(w) * h * x, v = h * down;
  return { from: -from * h, to: -to * h,
    dx: u * Math.cos(rot) - v * Math.sin(rot), dy: u * Math.sin(rot) + v * Math.cos(rot) };
}
