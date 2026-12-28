import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

/** Free travel only. The stride clock changes the planted foot every half
 * turn. The bottom rows of both cuts stay with that foot, not the shoulder. */
export function paceLA2(item: WorldItem, key: string, w: number, h: number, rot: number,
  cycle: number): PictureBend | undefined {
  if (item.deadAt !== undefined || item.flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.leaving) ||
      (item.state !== undefined && item.state !== 'move') ||
      !(key.endsWith(item.look) || key.endsWith(item.look + '_stride'))) return;
  const phase = 2*Math.PI*cycle;
  const step = Math.sin(phase), plant = Math.cos(phase);
  let from: number, to: number, reach: number, drop: number;
  switch (item.look) {
    case 'enemy_la2_briar_thrall':
      // The long knuckles swing past the leaf belt on alternate steps.
      from = 35/179; to = 108/179;
      reach = .058*plant - .024*step;
      drop = -.035*step + .018*(plant*plant - step*step);
      break;
    case 'enemy_la2_dire_wolf':
      // Gather on the tucked stride, stretch out into the long paw cut.
      from = 20/115; to = 61/115;
      reach = -.063*step + .024*plant;
      drop = .056*plant + .028*step;
      break;
    case 'enemy_la2_barkskin_treant': {
      // The shield keeps descending just after each root heel plants.
      const lag = 2*phase - .86;
      from = 37/165; to = 105/165;
      reach = .031*plant - .014*step - .026*Math.sin(lag);
      drop = .047*Math.cos(lag) + .012*plant;
      break;
    }
    case 'enemy_la2_alpha_dire_wolf':
      // Brace low before driving the thorn mantle over the chained paw.
      from = 47/198; to = 118/198;
      reach = -.047*step + .034*Math.sin(2*phase - .6);
      drop = .063*Math.cos(2*phase - .5) + .019*plant;
      break;
    case 'enemy_la2_elder_briar_witch':
      // Transfer weight through the woven skirt; the wide wand line
      // trails the change of direction rather than bouncing like a runner.
      from = 29/171; to = 106/171;
      reach = .033*Math.sin(phase - .78);
      drop = .038*Math.cos(2*phase - .7) - .021*step;
      break;
    default: return;
  }
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -h*from, to: -h*to, dx: w*reach*c - h*drop*s, dy: w*reach*s + h*drop*c };
}
