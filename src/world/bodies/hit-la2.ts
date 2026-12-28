import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';
import { blackwoodRecruit } from './arrive-la2';

// Match the walk hinges so the extra pull never lifts a planted toe.
// Last two values are shoulder travel in widths and dip in heights.
const shoulders = new Map<string, readonly [number, number, number, number]>([
  ['enemy_la2_briar_thrall', [35/179, 108/179, .073, .029]],
  ['enemy_la2_dire_wolf', [20/115, 61/115, .054, .036]],
  ['enemy_la2_barkskin_treant', [37/165, 105/165, .044, .061]],
  ['enemy_la2_thorn_archer', [48/192, 111/192, .068, .023]],
  ['enemy_la2_spore_puff', [43/188, 107/188, .056, .047]],
  ['enemy_la2_bramble_pod', [51/192, 102/192, .042, .038]],
  ['enemy_la2_coven_hexer', [33/192, 148/192, .079, .025]],
  ['enemy_la2_root_creeper', [36/131, 86/131, .053, .033]],
  ['enemy_la2_relic_stag', [26/144, 92/144, .043, .032]],
  ['enemy_la2_alpha_dire_wolf', [47/198, 118/198, .059, .041]],
  ['enemy_la2_elder_briar_witch', [29/171, 106/171, .071, .033]],
]);

function ease(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x*x*(3 - 2*x);
}

export function hitLA2(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const elite = item.form === 'elite' || item.form === 'namedElite' || item.form === 'veteran';
  if ((!elite && item.form !== 'regular' && !blackwoodRecruit(item)) || item.deadAt !== undefined || item.card ||
      (item.state !== undefined && item.state !== 'move' && item.state !== 'idle') ||
      item.pose === 'under' || item.pose === 'out' || item.pale !== undefined || item.glamour ||
      item.flags & (FLAG.stunned | FLAG.leaving | FLAG.reduceMotion | FLAG.open | FLAG.untargetable) ||
      !(progress >= 0 && progress <= 1)) return;
  const stride = key.endsWith(item.look + '_stride');
  if (!stride && !key.endsWith(item.look)) return;

  const c = Math.cos(rot), s = Math.sin(rot);
  const snap = 1 - ease((progress - .18)/.82);
  if (item.look === 'enemy_la2_night_owlkin') {
    // Only the near wing reaches these outer rows. Slide the barred tips
    // toward the breast; vertical compression is already in the wingbeat.
    const tuck = w*(stride ? .052 : .081)*snap;
    return { from: -h*60/141, to: -h*(stride ? 14 : 126)/141, dx: tuck*c, dy: tuck*s };
  }
  const hinge = shoulders.get(item.look);
  if (!hinge) return;
  const [foot, shoulder, pull, dip] = hinge;
  const heavy = item.look === 'enemy_la2_barkskin_treant';
  // Elites stagger into the second beat. The Treant's shield keeps
  // sinking after its shoulder stops moving back.
  const brace = 1 - ease((progress - .41)/.59);
  const recoil = elite ? (.52 + .48*ease(progress/.37))*brace : snap;
  const weight = heavy ? (.33 + .67*ease(progress/.46))*(1 - ease((progress-.46)/.54)) : recoil;
  const u = -w*pull*recoil, v = h*dip*weight;
  return { from: -h*foot, to: -h*shoulder, dx: u*c - v*s, dy: u*s + v*c };
}
