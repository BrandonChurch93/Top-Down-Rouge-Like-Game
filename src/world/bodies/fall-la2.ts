import type { PictureBend, WorldItem } from '../../contracts/world';

// Heights above the foot on each packed canvas, then the final forward
// reach and drop. Leave the heel/root rows fixed until the fallen painting.
const folds = new Map<string, readonly [number, number, number, number]>([
  ['enemy_la2_briar_thrall', [31/179, 125/179, .105, .34]],
  ['enemy_la2_dire_wolf', [17/115, 68/115, .064, .257]],
  ['enemy_la2_barkskin_treant', [32/165, 123/165, .129, .298]],
  ['enemy_la2_thorn_archer', [38/192, 127/192, .101, .337]],
  ['enemy_la2_spore_puff', [39/188, 122/188, .117, .185]],
  ['enemy_la2_bramble_pod', [43/192, 119/192, -.079, .186]],
  ['enemy_la2_coven_hexer', [30/192, 146/192, .149, .402]],
  ['enemy_la2_root_creeper', [29/131, 94/131, .069, .235]],
  ['enemy_la2_relic_stag', [26/144, 101/144, .087, .309]],
  ['enemy_la2_alpha_dire_wolf', [39/198, 120/198, .054, .249]],
  ['enemy_la2_elder_briar_witch', [26/171, 120/171, .114, .366]],
]);

function smooth(t: number) {
  const p = Math.max(0, Math.min(1, t));
  return p*p*(3 - 2*p);
}

/** One recoil into the folded silhouette. The field owns the whole-body
 * tilt and descent; never turn or compress the grounded cut again. */
export function fallLA2(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (key.endsWith('_fall') || item.form === 'boss' || item.form === 'giant' || item.form === 'lord' ||
      !(progress >= 0 && progress <= 1)) return;
  const owl = item.look === 'enemy_la2_night_owlkin';
  const fold = folds.get(item.look);
  if (!owl && !fold) return;
  const recoil = smooth(progress/.27)*(1 - smooth((progress-.27)/.48));
  const sink = smooth((progress-.14)/.86);
  let from: number, to: number, u: number, v: number;
  if (owl) {
    // The barred tips are below the harness only on the downstroke.
    // The strike painting already brings the upper wing halfway down.
    const low = key.endsWith('_stride');
    from = 60/141;
    to = (low ? 14 : key.endsWith('_strike') ? 100 : 130)/141;
    u = .085*sink - .033*recoil;
    v = (to-from)*(.69*sink - .09*recoil);
  } else {
    const [foot, shoulder, reach, drop] = fold!;
    from = foot;
    to = shoulder;
    // Drop the guard after the shield foot gives way, not at first hit.
    const weight = item.look === 'enemy_la2_barkskin_treant' ? smooth((progress-.32)/.68) : sink;
    u = reach*weight - .045*recoil;
    v = drop*weight - .025*recoil;
  }
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -h*from, to: -h*to, dx: w*u*c - h*v*s, dy: w*u*s + h*v*c };
}
