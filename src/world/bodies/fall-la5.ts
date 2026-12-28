import type { PictureBend, WorldItem } from '../../contracts/world';

// Heights above the packed foot, then local travel in shares of height.
// Keep drop shorter than the hinge span so the folding rows never invert.
type Fold = readonly [pin: number, row: number, reach: number, drop: number, lag: number];
const folds: Record<string, Fold> = {
  enemy_la5_frost_draugr: [.18, .72, .23, .36, .13],
  enemy_la5_snow_stalker: [.16, .59, .15, .27, .04],
  // The shield rim and iron-bound horns take the weight after the knees.
  enemy_la5_icebound_huskarl: [.14, .62, .12, .35, .23],
  enemy_la5_glacial_ram: [.15, .57, .16, .29, .19],
  enemy_la5_rime_javelineer: [.17, .77, .28, .42, .08],
  enemy_la5_shatter_wisp: [.09, .71, -.16, .44, .04],
  enemy_la5_frost_revenant: [.12, .79, .25, .47, .15],
  enemy_la5_runecarver: [.18, .81, -.17, .39, .25],
  // Fold the membrane over the claws; the field owns the airborne drop.
  enemy_la5_crag_wyvern: [.29, .87, .31, .39, .03],
  enemy_la5_ice_burrower: [.21, .74, .24, .38, .09],
  enemy_la5_frost_giant_jarl: [.21, .86, .22, .48, .25],
  enemy_la5_blizzard_caller: [.16, .73, -.23, .38, .12],
};

export function fallLA5(item: WorldItem, key: string, w: number, h: number, rot: number,
  progress: number): PictureBend | undefined {
  const { look, form } = item;
  if (item.kind !== 'enemy' || item.deadAt === undefined || !w || h <= 0 ||
      !(progress >= 0 && progress <= 1) || !Object.hasOwn(folds, look) ||
      (form !== 'regular' && form !== 'helper' && form !== 'event' &&
       form !== 'elite' && form !== 'namedElite' && form !== 'veteran')) return;
  const pack = key.startsWith('field-la5-tough/') ? 'field-la5-tough/' :
    key.startsWith('field-la5-veteran/') ? 'field-la5-veteran/' : 'field-la5/';
  const base = pack + look;
  if (key !== base && key !== base + '_stride' && key !== base + '_tell' && key !== base + '_strike') return;

  const [pin, row, reach, drop, lag] = folds[look]!;
  // Keep the outstretched arm or low muzzle on its own row rather than
  // pulling the retained strike up to the shoulder of the standing cut.
  const strike = key === base + '_strike';
  const low = strike && (look === 'enemy_la5_rime_javelineer' || look === 'enemy_la5_frost_draugr' ||
    look === 'enemy_la5_frost_giant_jarl' || look === 'enemy_la5_glacial_ram');
  const hinge = low ? row - .12 : row;
  const t = Math.max(0, (progress - lag)/(1 - lag));
  const sink = t*t*(3 - 2*t);
  const buckle = progress*(2 - progress);
  const dx = Math.sign(w)*h*reach*buckle;
  const dy = h*drop*sink*(hinge - pin)/(row - pin);
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -pin*h, to: -hinge*h, dx: dx*c - dy*s, dy: dx*s + dy*c };
}
