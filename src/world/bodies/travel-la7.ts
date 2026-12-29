import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { gaitSpeedL, stepHz } from './plan';

const hobRun = gaitSpeedL('Run');

// A Sprint lengthens the horse's stride. Multiplying its entire age by
// the new speed would skip a half-bound at the switch, saddle and all.
export function hobStride(item: WorldItem, speed: number): number {
  return item.look === 'enemy_la7_hob_horse_thief' && (item.state === 'run' || item.state === 'gate') && speed > 0
    ? hobRun : speed;
}

export function hobGate(item: WorldItem): boolean {
  return item.look === 'enemy_la7_hob_horse_thief' && item.state === 'gate';
}

export function hobEscape(item: WorldItem, sink: WorldSink, x: number, y: number, w: number, h: number,
  rot: number, bend: PictureBend | undefined): void {
  if (item.flags & FLAG.leaving) {
    // The water breaks only once the horse is no longer catchable.
    if (item.flags & FLAG.reduceMotion) return;
    const t = item.t, r = item.size;
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      const reach = .3 + .36 * i;
      const px = item.x + side * r * reach * (.5 + t);
      const py = item.y - r * (1.6 - reach) * Math.sin(Math.PI * t);
      const tilt = side * (.24 + reach * .54);
      sink.add('disc', px, py, .14*r, .34*r, tilt, 0x173337, 1);
      sink.add('disc', px, py, .09*r, .28*r, tilt, 0x549797, 1);
      sink.add('disc', px + side*.21*r, py - .36*r, .065*r, .12*r, tilt, 0x95e5df, 1);
    }
    return;
  }
  if (sink.now === undefined || item.stateSince === undefined || sink.now - item.stateSince >= .45 * stepHz()) return;
  // Rein hand on both 320 × 290 cuts. Only its socket mirrors; the
  // extended finger points at the unbarred gate, not the last pin.
  const u = w * 32/320, v = -h * 222/290;
  const gx = x + u*Math.cos(rot) - v*Math.sin(rot) + (bend?.dx ?? 0);
  const gy = y + u*Math.sin(rot) + v*Math.cos(rot) + (bend?.dy ?? 0);
  const a = item.angle, dx = h*Math.cos(a), dy = h*Math.sin(a);
  function stroke(at: number, length: number, width: number, tint: number) {
    sink.add('box', gx + at*dx, gy + at*dy, length*h, width*h, a, tint, 1);
  }
  stroke(.085, .21, .061, 0x1b121a);
  stroke(.21, .112, .032, 0x1b121a);
  stroke(.087, .176, .04, 0xb8a49a);
  stroke(.126, .033, .054, 0xd1993b);
  stroke(.21, .097, .014, 0xffefd6);
}

export function travelBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, _y: number, w: number, h: number, rot: number): PictureBend | undefined {
  const speed = item.speed ?? 0;
  if (item.kind !== 'enemy' || item.form !== 'boss' || item.card ||
      item.pose === 'out' || item.pose === 'under' ||
      item.deadAt !== undefined || item.pale !== undefined || item.glamour || item.heldSince !== undefined ||
      item.flags & (FLAG.stunned | FLAG.untargetable | FLAG.open | FLAG.reduceMotion) ||
      (item.flags & FLAG.leaving && !hobGate(item)) ||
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
  if (speed <= 0 || (!hobGate(item) && item.state !== (item.look === 'enemy_la7_hob_horse_thief' ? 'run' : 'rest'))) return;
  // Follow the field's lift clock, including time lost to holds. One full
  // weight transfer across both feet takes two successive lifts.
  const beat = seconds * Math.PI * 2 * Math.min(4, 1.6 + hobStride(item, speed) * .34) + item.id * 2.4;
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
