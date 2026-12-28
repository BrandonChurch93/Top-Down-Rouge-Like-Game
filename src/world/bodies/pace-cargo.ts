import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { gaitSpeedL } from './plan';

const walk = gaitSpeedL('Walk');
const run = gaitSpeedL('Run');
const sprint = gaitSpeedL('Sprint');

/** The two leg cuts own the step. Compress above the boots and let the
 * load settle late, keeping its painted rim and the glint on one row band. */
export function paceCargo(item: WorldItem, key: string, w: number, h: number, rot: number,
  cycle: number): PictureBend | undefined {
  const { look, speed } = item;
  if (!speed || speed <= 0 || item.card || (item.state !== undefined && item.state !== 'move') ||
      item.deadAt !== undefined || item.clearedAt !== undefined || item.glamour || item.pale !== undefined ||
      item.flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.leaving | FLAG.untargetable) ||
      !(key.endsWith('/' + look) || key.endsWith('/' + look + '_stride'))) return;
  if (look !== 'enemy_la2_relic_stag' && look !== 'enemy_la3_sunken_peddler' && look !== 'enemy_la7_gilded_hob') return;

  const drive = speed > (run + sprint) / 2 ? 1.22 : speed > (walk + run) / 2 ? 1 : .66;
  const phase = 2 * Math.PI * cycle;
  const step = Math.sin(phase);
  const plant = Math.cos(phase);
  let from: number, to: number, reach: number, drop: number;
  if (look === 'enemy_la2_relic_stag') {
    // EN13-5: gather over the tucked hooves, then drive the vine saddle
    // forward on the extended cut. The chest bottom is 62 rows above ground.
    from = 22 / 144; to = 61 / 144;
    reach = -.049 * step + .016 * plant;
    drop = .042 * Math.cos(2 * phase - .44) + .013 * plant;
  } else if (look === 'enemy_la3_sunken_peddler') {
    // EN15-5: keep the boots under the torn hem. The high rug and chest
    // rock together, a little behind the shoulder as the leading boot lands.
    from = 32 / 192; to = 93 / 192;
    reach = .043 * Math.cos(phase - .66) - .014 * step;
    drop = .034 * Math.cos(2 * phase - .82) + .008 * step;
  } else {
    // Hob: the raised heel clears the curled toe at both plants. Shift
    // the silver box with its supporting hand, above the gold waistcoat.
    from = 44 / 192; to = 103 / 192;
    reach = .054 * plant - .027 * step;
    drop = .045 * Math.cos(2 * phase - .35) - .009 * step;
  }
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -h * from, to: -h * to,
    dx: drive * (w * reach * c - h * drop * s),
    dy: drive * (w * reach * s + h * drop * c) };
}
