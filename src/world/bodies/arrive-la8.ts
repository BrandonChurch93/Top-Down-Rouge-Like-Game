import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// The cuts pivot at bottom centre. The two rows delimit the flexible
// strip above the lead foot; the weapon and shoulders above it stay rigid.
type Pose = readonly [forward: number, down: number];
type Entry = readonly [foot: number, shoulder: number, plant: Pose, follow: Pose, brace: Pose];
const arrivals: Readonly<Record<string, Entry>> = {
  // Offset pairs are hundredths of the cut height, in facing space.
  enemy_la8_marble_acolyte:       [.15, .57, [-8, 5], [ 3, -2], [ 0,  1]],
  enemy_la8_brazen_eye_wheel:     [.06, .34, [-6, 1], [ 6, -1], [ 2,  0]],
  enemy_la8_marble_praetor:       [.17, .56, [-9, 8], [ 6,  4], [ 3,  1]],
  enemy_la8_choir_cantor:         [.12, .47, [-4, 5], [ 1, -3], [ 0, -1]],
  enemy_la8_votive_censer:        [.08, .32, [-5, 6], [ 5, -2], [ 1,  3]],
  enemy_la8_dawn_lancer:          [.16, .49, [-9, 3], [ 7, -1], [ 3,  0]],
  enemy_la8_shattered_idol:       [.18, .39, [-7, 7], [ 4,  3], [-1,  1]],
  enemy_la8_gate_prelate:         [.12, .64, [-6, 2], [-2, -4], [ 2, -1]],
  enemy_la8_standard_of_dawn:     [.24, .78, [-8, 1], [ 4,  0], [-2,  0]],
  // The bastion shield catches the weight late. The low-hover Caller
  // sweeps its four wings as one above the anchored trailing hem.
  enemy_la8_judicator_of_the_gate: [.19, .55, [-10, 8], [ 7, 4], [ 4,  2]],
  enemy_la8_chime_caller:          [.09, .46, [ -5, 3], [-2,-6], [ 3, -2]],
};

function ease(value: number): number {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

export function arriveLA8(item: WorldItem, key: string, w: number, h: number, rot: number, progress: number): PictureBend | undefined {
  const elite = item.form === 'elite' || item.form === 'namedElite' || item.form === 'veteran';
  const recruit = item.fieldRecruit === true && (item.form === 'helper' || item.form === 'event');
  if (!(progress >= 0 && progress < 1) || (!elite && item.form !== 'regular' && !recruit) ||
      item.kind !== 'enemy' || item.heldSince !== undefined ||
      item.deadAt !== undefined || item.card || item.state !== undefined || item.pose === 'air' ||
      item.splitterAge !== undefined || item.raiseRise !== undefined || item.huntEntry !== undefined ||
      item.glamour || item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion)) return;
  const entry = arrivals[item.look];
  if (!entry || (!key.endsWith('/' + item.look) && !key.endsWith('/' + item.look + '_stride'))) return;

  const [foot, shoulder, plant, follow, brace] = entry;
  // Elites first sink onto the leading boot (or trailing hem), then
  // carry the striking side forward while the scene brings in the rim.
  const phase = elite ? progress * 4 - 1 : progress * 3;
  const load = elite ? ease(phase + 1) : 1;
  const catchUp = ease(phase), set = ease(phase - 1), settle = 1 - ease(phase - 2);
  const weight = (axis: 0 | 1) => (plant[axis] * (.5 + .5 * load) + (follow[axis] - plant[axis]) * catchUp +
    (brace[axis] - follow[axis]) * set) / 100;
  return { from: -foot * h, to: -shoulder * h,
    dx: h * settle * (Math.sign(w) * weight(0) - shoulder * Math.sin(rot)),
    dy: h * settle * weight(1) };
}
