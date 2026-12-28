import type { PictureBend, WorldItem } from '../../contracts/world';

// Local offsets in thousandths of the cut. Four poses alternate plant/pass;
// six put a weight transfer between each plant and the following lift.
type Step = readonly [reach: number, drop: number];
interface Gait {
  pin: number;
  full: number;
  steps: readonly Step[];
}

const gaits: Record<string, Gait | undefined> = {
  // Six legs trade support under a low shell; keep the jaw line travelling.
  enemy_la4_sand_skitterer: {
    pin: .21, full: .54, steps: [[-23, 18], [31, -24], [-15, 26], [21, -10]],
  },
  // Drive the trophy shoulder and both grips ahead of the trailing paw.
  enemy_la4_jackal_raider: {
    pin: .16, full: .59, steps: [[-29, 49], [51, -65], [-17, 37], [34, -39]],
  },
  // Heel lands first. The shield catches up after the slab settles.
  enemy_la4_sandstone_golem: {
    pin: .19, full: .63, steps: [[-37, 12], [14, 43], [29, -21], [-18, 9], [28, 34], [8, -16]],
  },
  // Leave the crushing claws down; the raised tail trails the change of side.
  enemy_la4_dune_scorpion: {
    pin: .32, full: .76, steps: [[-31, 8], [-51, 24], [-9, -16], [33, 12], [49, 21], [5, -13]],
  },
  // Load the forelegs, then carry the horn forward with the armoured dome.
  enemy_la4_obsidian_scarab_guard: {
    pin: .18, full: .51, steps: [[-22, 13], [-9, 52], [31, -25], [-13, 7], [4, 39], [19, -19]],
  },
  // The sunburst follows the hips across the planted staff and robe hem.
  enemy_la4_sun_priestess: {
    pin: .15, full: .83, steps: [[-19, 5], [-32, 19], [8, -17], [22, 4], [35, 16], [-7, -14]],
  },
};

export function paceLA4(item: WorldItem, key: string, w: number, h: number, rot: number,
  cycle: number): PictureBend | undefined {
  const gait = gaits[item.look];
  if (!gait || item.pose === 'air' || item.state !== undefined) return;
  const cut = key.slice(key.indexOf('/') + 1);
  if (cut !== item.look && cut !== item.look + '_stride') return;

  const { steps, pin, full } = gait;
  const phase = cycle * steps.length;
  const i = Math.floor(phase), t = phase - i;
  const a = steps[i % steps.length]!, b = steps[(i + 1) % steps.length]!;
  const weight = t * t * (3 - 2 * t);
  const reach = (a[0] + (b[0] - a[0]) * weight) * w / 1000;
  const drop = (a[1] + (b[1] - a[1]) * weight) * h / 1000;
  const c = Math.cos(rot), s = Math.sin(rot);
  return { dx: reach * c - drop * s, dy: reach * s + drop * c, from: -pin * h, to: -full * h };
}
