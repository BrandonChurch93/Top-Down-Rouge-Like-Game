import { hartHocks } from './hart-fire';
import type { WorldSink } from '../../contracts/world';
import type { FrameBook } from './index';
import { aurochsLegs } from './aurochs-fire';
import { boarRestLegs } from './boar-fire';

type Stamp = (name: string, u: number, v: number, width: number, height: number,
  angle: number, ax: number, ay: number, tint?: number, alpha?: number) => void;

const plume = 'fx-trail/soft-ab';
const crown = 'fx-trail/front';

// MO9-3: sole to first bend on the trimmed keys, far pair first. In the
// collected stride the front paws trade places; the longest reach can be
// almost horizontal, so the horse's upright flame misses the leg.
type Leg = readonly [x: number, y: number, kneeX: number, kneeY: number];
const catLegs: Record<string, readonly Leg[]> = {
  'gallop-1': [[33,72,50,52], [130,72,111,55], [9,60,25,46], [142,56,117,47]],
  'gallop-2': [[43,74,37,54], [101,73,88,55], [9,68,23,47], [126,75,116,58]],
  'gallop-3': [[50,58,34,54], [63,64,78,49], [36,69,23,54], [95,67,85,50]],
  'gallop-4': [[22,73,26,54], [94,56,94,45], [40,71,27,58], [63,70,77,50]],
  'gallop-5': [[10,61,23,45], [100,62,103,52], [28,74,31,56], [129,44,114,37]],
  'gallop-6': [[10,46,29,39], [137,42,119,36], [12,67,26,46], [148,39,129,36]],
  'halt-1': [[46,83,38,63], [103,81,95,62], [23,85,27,62], [87,85,86,63]],
  'halt-2': [[47,76,40,58], [104,74,95,56], [24,78,29,57], [87,76,86,55]],
  'rear-1': [[60,115,53,99], [115,71,113,62], [30,119,26,101], [124,53,104,49]],
  'rear-2': [[55,147,45,126], [109,59,106,51], [27,150,18,129], [111,47,98,47]],
};

// MO14-2 / MU9-2: the far hind reaches forward under the belly as
// the near fore folds back. Follow the visible claws, not the two
// outermost foot marks. On key six the hind claws share one silhouette.
const drakeLegs: Record<string, readonly Leg[]> = {
  'gallop-1': [[7,59,31,45], [94,74,100,56], [47,74,50,53], [121,73,110,58]],
  'gallop-2': [[66,77,58,55], [76,76,89,64], [16,81,34,58], [102,78,98,64]],
  'gallop-3': [[80,70,67,56], [104,56,97,53], [45,74,47,55], [91,73,95,63]],
  'gallop-4': [[32,77,41,57], [119,63,99,55], [64,77,53,56], [75,76,87,64]],
  'gallop-5': [[73,74,57,60], [123,76,113,59], [10,83,31,59], [84,68,98,57]],
  'gallop-6': [[105,75,103,65], [25,76,41,55], [115,68,98,59]],
  'halt-1': [[26,88,34,66], [102,87,98,65], [42,90,41,68], [86,90,87,67]],
  'halt-2': [[28,84,35,62], [104,83,100,65], [45,85,44,64], [89,83,90,65]],
  'rear-1': [[62,112,55,98], [109,65,101,53], [46,113,43,94], [93,79,92,62]],
  'rear-2': [[64,141,57,115], [109,48,91,46], [49,141,44,113], [94,61,82,56]],
};

// MO5-3 / MU9-1: the ivory forepaw passes in front of the darker one.
// Omit the covered hind paw on the reach and the covered forepaw on
// the last key. In the tuck the short far leg ends just below the chest.
const bearLegs: Record<string, readonly Leg[]> = {
  'gallop-1': [[129,62,107,52], [8,70,13,56], [112,64,88,51]],
  'gallop-2': [[103,71,96,61], [9,76,10,61], [94,60,72,49]],
  'gallop-3': [[34,59,23,55], [51,65,57,55], [12,68,7,57], [65,67,56,52]],
  'gallop-4': [[57,57,58,51], [23,74,16,61], [38,66,43,51]],
  'gallop-5': [[7,75,6,62], [81,63,73,54], [20,76,12,63], [69,63,55,50]],
  'gallop-6': [[9,71,17,56], [23,68,20,55], [121,62,94,52]],
  'halt-1': [[24,81,18,70], [72,81,67,62], [12,85,8,73], [59,82,57,63]],
  'halt-2': [[24,78,18,68], [72,77,65,59], [13,80,9,68], [60,78,57,60]],
  'rear-1': [[36,107,32,96], [80,89,73,73], [24,110,22,97], [85,70,63,60]],
  'rear-2': [[34,138,31,120], [80,98,70,80], [19,140,20,119], [90,80,68,68]],
};

// MO7-1 / MU9-4: near hind, near fore, then the visible far soles.
// On the tucked stride the near pair cross inside the far pair.
const boarFeet: Record<string, readonly [number, number, number, number, number?, number?, number?, number?]> = {
  'gallop-1': [8, 78, 106, 82, 34, 74],
  'gallop-2': [16, 78, 93, 88, 46, 80, 69, 73],
  'gallop-3': [46, 74, 66, 80],
  'gallop-4': [49, 84, 63, 72, 26, 78, 87, 79],
  'gallop-5': [22, 89, 100, 74, 6, 84, 75, 72],
  'gallop-6': [9, 82, 110, 79],
};

// MO4-1: the dark forepaw folds behind the white one on the gathered
// stride, then reaches the ground ahead of it in the next cut.
const wolfLegs: Record<string, readonly Leg[]> = {
  'gallop-1': [[69,68,53,59], [89,61,114,53], [60,75,44,63], [76,62,104,60]],
  'gallop-2': [[63,82,52,62], [96,52,112,48], [37,79,43,58], [125,63,118,49]],
  'gallop-3': [[31,71,45,59], [136,60,116,49], [9,75,28,59], [142,71,124,54]],
  'gallop-4': [[14,59,34,48], [130,78,119,61], [9,72,32,55], [140,74,131,58]],
  'gallop-5': [[14,55,32,51], [88,80,101,64], [9,64,32,59], [109,82,111,65]],
  'gallop-6': [[56,57,48,47], [73,75,92,68], [27,63,43,51], [76,67,103,62]],
};

// The lower ranks keep a single ember on the far hind paw.
const wolfFarHind: Record<string, readonly [number, number]> = {
  'gallop-1': [69, 68], 'gallop-2': [63, 82], 'gallop-3': [31, 71],
  'gallop-4': [14, 59], 'gallop-5': [22, 55], 'gallop-6': [56, 56],
};

// MO12-3: far hind, near hind, near talon. The existing front pin
// follows the far talon, hidden behind the near one in the first cut.
const gryphonFeet: Record<string, readonly [number, number, number, number, number, number]> = {
  'gallop-1': [40, 68, 60, 76, 122, 69],
  'gallop-2': [22, 74, 35, 82, 117, 76],
  'gallop-3': [17, 67, 8, 75, 133, 69],
  'gallop-4': [23, 68, 8, 64, 116, 77],
  'gallop-5': [32, 75, 13, 73, 77, 80],
  'gallop-6': [60, 68, 46, 74, 94, 71],
  'halt-1': [45, 81, 29, 84, 89, 83],
  'halt-2': [45, 82, 29, 84, 91, 85],
  'rear-1': [42, 102, 31, 109, 106, 62],
  'rear-2': [31, 132, 20, 140, 94, 65],
};

/** MU5-4 to MU5-6. The destrier's four-hoof overlay would float between these
 * feet. Pin the hot seam of the tapered trail cut to each painted sole instead. */
export function earnedFire(_sink: WorldSink, frames: FrameBook, part: string, key: string,
  rank: number, marks: readonly number[], stamp: Stamp): boolean {
  if (rank !== 1 && rank !== 2 && rank !== 3) return false;
  const [, , paw = NaN, toes = NaN, heel = NaN, pad = NaN] = marks;
  if (!Number.isFinite(paw + toes + heel + pad)) return false;
  const fire = frames(plume);
  const flare = rank > 1 ? frames(crown) : null;
  if (!fire || (rank > 1 && !flare)) return false;
  const seam = fire.ay;

  // The back foot carries the longer tongue. Fold it upright on a halt
  // or rear; a mark on a lifted paw must not become another ground trail.
  const running = key.startsWith('gallop-');
  const broad = part === 'ride-mount_war_bear' || part === 'ride-mount_giant_boar';
  const span = broad ? 15 : 12;
  const length = rank === 1 ? 16 : rank === 2 ? 23 : 30;
  const rake = running ? .62 : 1.21;
  const hart = part === 'ride-mount_ninth';
  const legs = rank === 3 && (hart ? hartHocks[key]
    : part === 'ride-mount_giant_boar' ? boarRestLegs[key]
    : part === 'ride-mount_sabre_cat' ? catLegs[key]
    : part === 'ride-mount_war_bear' ? bearLegs[key]
    : part === 'ride-mount_war_wolf' ? wolfLegs[key]
    : part === 'ride-mount_aurochs' ? aurochsLegs[key]
    : part === 'ride-mount_wingless_drake' && drakeLegs[key]);
  if (legs && flare) {
    legs.forEach(([x, y, kneeX, kneeY], i) => {
      const dx = kneeX - x, dy = kneeY - y;
      const reach = Math.hypot(dx, dy);
      const far = i < legs.length - 2;
      const width = hart ? (far ? 7 : 9) : (far ? 10 : 14);
      // MU5-6: bright lip at the toes, tapered end running up the leg.
      stamp(plume, x, y, reach * 1.2, width, Math.atan2(-dy, -dx), .78, seam);
      stamp(crown, x, y, width, reach / flare.ay, Math.atan2(dx, -dy), flare.ax, flare.ay);
    });
    return true;
  }
  function foot(u: number, v: number, back: boolean): void {
    const width = back ? length : length * .8;
    const angle = back ? rake : rake + .19;
    stamp(plume, u, v - 2, width, span + rank * 2, angle, .73, seam);
    if (!flare) return;
    // The cut's white lip sits at its own anchor; its tips curl up the leg.
    stamp(crown, u, v - 1, span + 2, rank === 2 ? 12 : 17, back ? -.47 : -.28, flare.ax, flare.ay);
    if (rank === 3) stamp(plume, u + 3, v - 3, width * .8, span * .72, angle + .55, .77, seam);
  }
  // Keep the far ember behind the near flames when the legs cross.
  const boar = rank >= 2 && part === 'ride-mount_giant_boar' && boarFeet[key];
  if (boar && flare) {
    for (let i = 4; rank === 3 && i < boar.length; i += 2) {
      const x = boar[i]!, y = boar[i + 1]! - 1;
      stamp(plume, x, y, 19, 13, rake, .73, seam);
      stamp(crown, x, y, 12, 13, i === 4 ? -.47 : -.28, flare.ax, flare.ay);
    }
    foot(boar[0], boar[1], true);
    foot(boar[2], boar[3], false);
    return true;
  }
  const feet = rank === 3 && part === 'ride-mount_gryphon' && gryphonFeet[key];
  if (feet && flare) {
    const [hx, hy, bx, by, tx, ty] = feet;
    // MU9-3: smaller fires on the far pair so the near claws stay distinct.
    stamp(plume, hx, hy - 1, 19, 12, rake, .73, seam);
    stamp(crown, hx, hy - 1, 10, 11, -.47, flare.ax, flare.ay);
    if (key !== 'gallop-1') {
      stamp(plume, paw, toes - 1, 19, 13, rake + .19, .73, seam);
      stamp(crown, paw, toes - 1, 11, 13, -.28, flare.ax, flare.ay);
    }
    foot(bx, by, true);
    foot(tx, ty, false);
    return true;
  }
  const far = part === 'ride-mount_war_wolf' && wolfFarHind[key];
  if (far) stamp(plume, far[0], far[1] - 1, length * .7, span * .75, rake, .73, seam);
  foot(heel, pad, true);
  foot(paw, toes, false);
  return true;
}
