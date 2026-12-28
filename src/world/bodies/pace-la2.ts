import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

/** Free travel only. The stride clock changes the planted foot every half
 * turn. The bottom rows of both cuts stay with that foot, not the shoulder. */
export function paceLA2(item: WorldItem, key: string, w: number, h: number, rot: number,
  cycle: number): PictureBend | undefined {
  if (item.deadAt !== undefined || item.card || item.pose === 'under' || item.pose === 'air' ||
      item.flags & (FLAG.stunned | FLAG.reduceMotion | FLAG.leaving | FLAG.untargetable) ||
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
    case 'enemy_la2_thorn_archer':
      // Counter the step at the leaf belt. The nocked shaft and bow hand
      // sit above the bend and travel together, level across the pass.
      from = 48/192; to = 111/192;
      reach = -.033*step + .014*plant;
      drop = .019*plant - .01*step;
      break;
    case 'enemy_la2_spore_puff':
      // Keep both stubby legs below the gills. The dome rolls over the
      // planted foot a little after the stem changes direction.
      from = 43/188; to = 107/188;
      reach = .052*Math.sin(phase - .62);
      drop = .057*Math.cos(2*phase - .48) + .014*step;
      break;
    case 'enemy_la2_bramble_pod':
      // A heavy chestnut carried between alternating pairs of root legs.
      from = 51/192; to = 102/192;
      reach = .039*Math.sin(phase - 1.12);
      drop = .035*Math.cos(2*phase - 1.09) + .012*plant;
      break;
    case 'enemy_la2_coven_hexer':
      // The staff ferrule stays planted beside the cloak; the ring head
      // lags the forward shoulder as the trailing leg comes through.
      from = 33/192; to = 148/192;
      reach = -.056*plant + .026*step;
      drop = -.029*step + .013*plant;
      break;
    case 'enemy_la2_root_creeper':
      // Draw the beak low over the planted talons, then pull clear.
      from = 36/131; to = 86/131;
      reach = .046*step - .024*plant;
      drop = .051*step + .023*Math.sin(2*phase);
      break;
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
