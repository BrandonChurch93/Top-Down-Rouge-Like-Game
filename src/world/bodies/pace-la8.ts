import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Shoulder offsets in hundredths of the painted height. The ends of each
// half-cycle are heel plants; the heavy cuts load before lifting the heel.
type Step = readonly [forward: number, down: number];
interface Pace {
  ankle: number;
  shoulder: number;
  steps: readonly Step[];
}
const march: Record<string, Pace> = {
  // The file keeps the upright sword square over the hem. The alternate
  // boot is already in the first half's stride painting.
  enemy_la8_marble_acolyte: {
    ankle: .15, shoulder: .57,
    steps: [[2, 2], [.5, -3.5], [-2, 2], [-.5, 3.5]],
  },
  // The stride already turns the six blades. Bank over the bottom spoke
  // and keep the carved pupil at the centre of the moving rim.
  enemy_la8_brazen_eye_wheel: {
    ankle: .06, shoulder: .34,
    steps: [[-2, 1], [3, -1], [2, 1], [-3, -1]],
  },
  // Small gliding steps under a narrow column: the tuning ring, blindfold
  // and upright sceptre share the same displacement above the belt.
  enemy_la8_choir_cantor: {
    ankle: .12, shoulder: .47,
    steps: [[1, 0], [.5, -2], [-1, 0], [-.5, 2]],
  },
  // Each diagonal pair of bronze legs takes the weight of the cage.
  // Both contacts dip; the side transfer comes between them.
  enemy_la8_votive_censer: {
    ankle: .08, shoulder: .32,
    steps: [[1, 3], [4, -2], [-1, 3], [-4, -2]],
  },
  // Hold the empty frame square in both fists; lag the heavy stone behind
  // the extended boot, then catch it on the shorter step.
  enemy_la8_shattered_idol: {
    ankle: .18, shoulder: .39,
    steps: [[-3, 3], [2, -1], [3, 4], [-1, -2]],
  },
  // Let the arch trail the key-staff as the veil changes feet.
  enemy_la8_gate_prelate: {
    ankle: .12, shoulder: .64,
    steps: [[-2, 1], [-3, -2], [2, -1], [3, 2]],
  },
  // The Standard rides a broad plinth rather than boots. Keep that base
  // level while the high, side-loaded sun banner sways above the grip.
  enemy_la8_standard_of_dawn: {
    ankle: .24, shoulder: .78,
    steps: [[-4, 0], [-1, -.5], [3, 0], [1, .5]],
  },
  // Let the tower shield catch up after each planted heel. The long pike
  // above the visor travels with the pauldrons, not a second pendulum.
  enemy_la8_marble_praetor: {
    ankle: .17, shoulder: .56,
    steps: [[-3, 2], [4, 5], [2, -3], [1, 2], [-4, 4], [-2, -2]],
  },
  // Keep the full width of the horizontal lance on one rigid row.
  enemy_la8_dawn_lancer: {
    ankle: .16, shoulder: .49,
    steps: [[4, 1], [1, -2], [-3, 1], [0, 2.5]],
  },
  // No stride cut: load the bastion shield, lift, then settle on the
  // halberd side. The grounded butt and both boots stay on the marble.
  enemy_la8_judicator_of_the_gate: {
    ankle: .19, shoulder: .55,
    steps: [[-2, 2], [4, 6], [3, -2], [0, 2], [-5, 5], [-3, -3]],
  },
  // Ground-targetable low hover, not a Flier. Carry the four wings and
  // twin rings together in a single slow sweep without a boot impact.
  enemy_la8_chime_caller: {
    ankle: .09, shoulder: .46,
    steps: [[-3, 0], [-2, -3], [1, -4], [3, 0], [2, 3], [-1, 4]],
  },
};

export function paceLA8(item: WorldItem, key: string, w: number, h: number, rot: number, cycle: number): PictureBend | undefined {
  if (item.state !== undefined || item.card || item.pose === 'air' || item.deadAt !== undefined ||
      !(item.speed && item.speed > 0) || item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion)) return;
  const pace = march[item.look];
  if (!pace || (!key.endsWith('/' + item.look) && !key.endsWith('/' + item.look + '_stride'))) return;
  const { ankle, shoulder, steps } = pace;
  const frame = (cycle - Math.floor(cycle)) * steps.length;
  const i = Math.floor(frame), t = frame - i;
  const a = steps[i]!, b = steps[(i + 1) % steps.length]!;
  const mix = t * t * (3 - 2 * t);
  // Bend is in world coordinates. Cancel the walking lean at the shoulder
  // before shifting weight, keeping the feet on their original anchor.
  const forward = Math.sign(w) * (a[0] + (b[0] - a[0]) * mix) / 100;
  const down = (a[1] + (b[1] - a[1]) * mix) / 100;
  return { from: -ankle * h, to: -shoulder * h, dx: h * (forward - shoulder * Math.sin(rot)), dy: h * down };
}
