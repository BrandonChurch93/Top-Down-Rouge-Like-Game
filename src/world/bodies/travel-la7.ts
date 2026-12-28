import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { stepHz } from './plan';

export function travelBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const speed = item.speed ?? 0;
  if (item.kind !== 'enemy' || item.form !== 'boss' || item.card ||
      item.pose === 'out' || item.pose === 'under' ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour || item.heldSince !== undefined ||
      item.flags & (FLAG.stunned | FLAG.untargetable | FLAG.leaving | FLAG.open | FLAG.reduceMotion) ||
      sink.now === undefined || item.since === undefined) return;
  const dread = key === 'field-la7-dread/' + item.look;
  if (!dread && key !== 'field-la7/' + item.look) return;

  const seconds = (sink.now - item.since - (item.heldTicks ?? 0)) / stepHz();
  if (item.pose === 'air') {
    if (item.look !== 'enemy_la7_deaths_head_moth' ||
        (item.state !== 'rest' && item.state !== 'flight' && item.state !== 'beat')) return;
    // Both cuts carry the skull at 45% down and the tall forewing above
    // it. Sweep its tip back on the upstroke, then fold it in faster.
    // Hovering at the wall keeps the beat even when speed drops to zero.
    const phase = seconds * 2 * Math.PI * 4.5;
    const flap = Math.sin(phase) + .19 * Math.sin(2 * phase);
    const u = Math.sign(w) * h * (.074 * flap + .024 * Math.cos(phase));
    const v = h * (.035 + .133 * flap);
    return { from: -.62 * h, to: -.97 * h,
      dx: u * Math.cos(rot) - v * Math.sin(rot), dy: u * Math.sin(rot) + v * Math.cos(rot) };
  }
  if (speed <= 0 || item.state !== (item.look === 'enemy_la7_hob_horse_thief' ? 'run' : 'rest')) return;
  // Follow the field's lift clock, including time lost to holds. One full
  // weight transfer across both feet takes two successive lifts.
  const beat = seconds * Math.PI * 2 * Math.min(4, 1.6 + speed * .34) + item.id * 2.4;
  const rise = Math.sin(beat), pass = Math.cos(beat), sway = Math.sin(beat / 2);
  let from: number, to: number, reach: number, drop: number;
  switch (item.look) {
    case 'enemy_la7_briar_boggart':
      // Load the long forearm before hauling the crown through. Keep the
      // chained stones of the second cut below the shoulder roll.
      from = dread ? .34 : .19; to = .69;
      reach = .052 * pass + .036 * sway;
      drop = .064 * Math.max(0, -rise) - .018 * rise;
      break;
    case 'enemy_la7_lantern_courtier':
      // Feather hem trails the glide; the low bow and mask travel together.
      from = .06; to = .51;
      reach = .046 * Math.cos(beat / 2);
      drop = .027 * rise - .018 * sway;
      break;
    case 'enemy_la7_spore_duchess':
      // Root steps compress the bell tiers, not the wide rigid cap.
      from = .08; to = dread ? .41 : .49;
      reach = .029 * sway;
      drop = (.038 + .023 * Math.min(1, Math.max(0, speed - 2.4))) * pass;
      break;
    case 'enemy_la7_hollow_herald':
      // Lever the entire banner and torso across the two stilt tips.
      from = .04; to = .38;
      reach = .082 * sway;
      drop = .032 * Math.abs(sway) - .012 * rise;
      break;
    case 'enemy_la7_hob_horse_thief':
      // Foreleg reaches, the rider pitches over the mane on landing.
      // Start above the trailing chest on the chained Dread mount.
      from = dread ? .26 : .12; to = .61;
      reach = .069 * pass + .023 * rise;
      drop = .055 * Math.max(0, -rise) - .031 * pass;
      break;
    default: return;
  }
  const u = Math.sign(w) * h * reach, v = h * drop;
  return { from: -from * h, to: -to * h,
    dx: u * Math.cos(rot) - v * Math.sin(rot), dy: u * Math.sin(rot) + v * Math.cos(rot) };
}
