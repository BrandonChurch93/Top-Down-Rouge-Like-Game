import type { PictureBend, WorldItem } from '../../contracts/world';

// Rows up from the sole to the moving landmark on base/tell/strike/open.
// A lower starting landmark leaves less room to fold before the floor.
interface Fold {
  height: number;
  sole: number;
  rows: readonly [number, number, number, number];
  delay: number;
  reach: number;
  compression: number;
}

const folds = new Map<string, Fold>([
  // The loaded cap follows the claws down, rolling over the front root.
  ['enemy_la2_rotcap_sporemother', {
    height: 320, sole: 39, rows: [202, 214, 168, 132], delay: .19, reach: .104, compression: .61,
  }],
  // The horizontal hook is already at the belt on release.
  ['enemy_la2_wolfmother_thane', {
    height: 320, sole: 54, rows: [193, 187, 147, 132], delay: .13, reach: .146, compression: .69,
  }],
  // Bow hand, high at full draw; the open cut is already on one knee.
  ['enemy_la2_briar_huntmistress', {
    height: 320, sole: 61, rows: [192, 215, 184, 143], delay: .08, reach: .092, compression: .74,
  }],
  // The ember hangs back until the root knuckles buckle.
  ['enemy_la2_hollow_sentinel', {
    height: 260, sole: 35, rows: [138, 114, 105, 99], delay: .31, reach: .119, compression: .72,
  }],
  // The chest clears the tucked forelegs; the open rack points down already.
  ['enemy_la2_reliquary_hart', {
    height: 238, sole: 23, rows: [138, 115, 132, 84], delay: .11, reach: .103, compression: .65,
  }],
  // Gather the long primaries toward the talons, not past them.
  ['enemy_la2_hollowmoon_owl', {
    height: 223, sole: 41, rows: [183, 202, 126, 109], delay: .04, reach: .083, compression: .66,
  }],
]);

export function bossFallLA2(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  if (item.form !== 'boss' || !(progress >= 0 && progress <= 1)) return;
  const fold = folds.get(item.look);
  if (!fold) return;
  const cut = key.endsWith('_open') ? 3 : key.endsWith('_strike') ? 2 : key.endsWith('_tell') ? 1 :
    key.endsWith(item.look) ? 0 : undefined;
  if (cut === undefined) return;

  const { sole, rows, height, delay, reach, compression } = fold;
  const span = rows[cut] - sole;
  const t = Math.max(0, progress - delay) / (1 - delay);
  // Tip first, then let the weight catch up. Both finish at rest.
  const tip = progress*progress*(3 - 2*progress);
  const sink = t*t*(3 - 2*t);
  const u = w*reach*tip*span/(rows[0] - sole);
  const v = h*compression*sink*span/height;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -h*sole/height, to: -h*rows[cut]/height, dx: u*c - v*s, dy: u*s + v*c };
}
