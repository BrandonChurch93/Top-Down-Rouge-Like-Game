import type { PictureBend, WorldItem } from '../../contracts/world';
import { FLAG } from '../sheets/words';

// Local offsets in hundredths of standing height. Six-key gaits insert
// a loaded heel between each contact and pass; paws and boots stay pinned.
type Step = readonly [forward: number, down: number];
type Gait = readonly [pin: number, row: number, steps: readonly Step[]];
const gaits: Record<string, Gait> = {
  // The trailing sword drags the near shoulder back as the other arm reaches.
  enemy_la5_frost_draugr: [.19, .77, [[-6, 2], [-2, -4], [6, 1], [3, 4]]],
  // The ruff extends low on the catch and bunches as the paws pass under it.
  enemy_la5_snow_stalker: [.25, .56, [[10, 3], [-6, -6], [7, 5], [-8, 1]]],
  // Lag the shield behind the heel, then haul the heavy rim up.
  enemy_la5_icebound_huskarl: [.17, .54, [[-3, 0], [-7, 5], [1, -2], [4, 0], [6, 3], [-1, -3]]],
  // Keep the raised fist and shaft together above the hunter's shoulder.
  enemy_la5_rime_javelineer: [.26, .69, [[-4, 2], [2, -3], [5, 1], [-1, 3]]],
  // The mine banks around its lowest ice spur, below the rigid iron cage.
  enemy_la5_shatter_wisp: [.11, .29, [[5, 1], [1, -6], [-5, -1], [-2, 4]]],
  // The coiled horns pitch past the forehoof before the withers recover.
  enemy_la5_glacial_ram: [.19, .51, [[4, 1], [7, 7], [-4, -3], [2, 0], [5, 5], [-6, -2]]],
  // Lead with the crowned ribs; leave the trailing mist behind the blade.
  enemy_la5_frost_revenant: [.13, .65, [[7, -2], [3, -5], [-3, 1], [4, 3]]],
  // Rock the loaded shoulder around the rune pillar's grounded base.
  enemy_la5_runecarver: [.2, .71, [[-4, 3], [-2, -1], [3, 4], [1, -2]]],
  // Advance the maw from the stacked plates, then gather above the snow.
  enemy_la5_ice_burrower: [.23, .63, [[9, 5], [2, -4], [-6, -7], [-3, 2]]],
  // No alternate leg cuts: load over each boot before lifting the axe.
  enemy_la5_frost_giant_jarl: [.24, .87, [[-5, 1], [-10, 6], [-4, -2], [6, 1], [9, 5], [2, -3]]],
  // The staff leads the hood on the near step; the hem stays on the snow.
  enemy_la5_blizzard_caller: [.21, .7, [[5, -1], [7, 2], [1, -4], [-4, 0], [-6, 3], [0, -2]]],
};

export function paceLA5(item: WorldItem, key: string, w: number, h: number, rot: number,
  cycle: number): PictureBend | undefined {
  if (item.kind !== 'enemy' || item.state !== undefined || item.card || item.deadAt !== undefined ||
      item.pose === 'air' || item.pose === 'under' || item.pale !== undefined ||
      item.flags & (FLAG.reduceMotion | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      !w || h <= 0 || !Object.hasOwn(gaits, item.look)) return;
  const [pin, row, steps] = gaits[item.look]!;
  const pack = key.startsWith('field-la5-veteran/') ? 'field-la5-veteran/' :
    key.startsWith('field-la5-tough/') ? 'field-la5-tough/' : 'field-la5/';
  const base = pack + item.look;
  if (key !== base && key !== base + '_stride') return;

  // The extra heel beat splits only the contact-to-pass quarter.
  const quarter = cycle*4;
  const beat = steps.length === 4 ? quarter :
    quarter + Math.floor(quarter/2) + Math.min(1, quarter%2);
  const start = Math.floor(beat);
  const a = steps[start % steps.length]!, b = steps[(start + 1) % steps.length]!;
  const t = beat - start, blend = t*t*(3 - 2*t);
  const dx = Math.sign(w)*h*.01*(a[0] + blend*(b[0] - a[0]));
  const dy = h*.01*(a[1] + blend*(b[1] - a[1]));
  const c = Math.cos(rot), s = Math.sin(rot);
  return { from: -pin*h, to: -row*h, dx: dx*c - dy*s, dy: dx*s + dy*c };
}
