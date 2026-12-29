import type { WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import type { FrameBook } from './index';

type Stamp = (name: string, u: number, v: number, width: number, height: number, angle: number,
  ax: number, ay: number, tint?: number, alpha?: number, halfWidth?: number, halfHeight?: number) => void;

// Centres of the haunch and breast on the trimmed ride-mounts paintings.
// The hide mark can be a tail root or the fold of a wing, not a plate seat.
// Gallop 1–6, halt 1–2, rear 1–2. Depth is independent of the back's length.
type Seat = readonly [number, number, number, number];
const seats: Record<string, { depth: number; poses: readonly Seat[] }> = {
  'ride-mount_aurochs': { depth: .76, poses: [
    [39,32,94,33], [33,33,85,33], [35,31,86,32], [33,34,84,32], [35,36,85,34], [41,36,96,35],
    [27,46,77,37], [27,39,77,32], [38,84,76,53], [38,91,61,55],
  ] },
  'ride-mount_giant_boar': { depth: .81, poses: [
    [32,43,86,37], [34,43,86,37], [36,43,87,37], [37,44,87,38], [36,45,88,39], [36,47,89,41],
    [37,51,89,42], [36,46,87,37], [36,83,76,44], [35,95,61,43],
  ] },
  'ride-mount_gryphon': { depth: .76, poses: [
    [44,37,98,35], [43,41,97,40], [43,41,97,40], [44,41,99,39], [40,39,94,37], [42,39,96,37],
    [42,42,87,37], [42,43,88,38], [34,74,80,48], [34,91,63,49],
  ] },
  'ride-mount_ninth': { depth: .62, poses: [
    [22,66,74,66], [21,69,72,69], [47,69,99,69], [41,68,93,68], [34,73,84,69], [22,70,74,70],
    [24,82,73,72], [24,74,72,65], [23,110,69,91], [24,108,61,66],
  ] },
  'ride-mount_sabre_cat': { depth: .65, poses: [
    // MO9-3: the high rump stays by the back hem while the paws cross.
    // The breast tucks back under the forward point of the cloth.
    [57,29,106,35], [50,29,96,35], [40,28,86,35], [39,28,84,35], [50,29,93,35], [59,29,108,34],
    [44,41,96,38], [41,35,93,33], [47,85,86,45], [48,97,78,53],
  ] },
  // The bear's haunch drops into the stride. Hang the mail from the
  // back edge of the saddlecloth and the shoulder strap, not the thigh.
  'ride-mount_war_bear': { depth: .69, poses: [
    [39,33,89,30], [30,33,81,30], [18,32,65,30], [17,33,61,30], [16,34,61,31], [35,33,85,31],
    [21,40,63,32], [19,36,62,29], [20,71,53,41], [19,84,41,44],
  ] },
  'ride-mount_war_wolf': { depth: .68, poses: [
    [44,35,91,34], [43,37,90,35], [45,37,93,35], [47,35,95,36], [44,37,92,36], [45,36,93,35],
    [42,44,90,37], [42,39,90,33], [34,69,82,49], [33,87,67,50],
  ] },
  'ride-mount_wingless_drake': { depth: .66, poses: [
    [56,36,97,34], [49,39,91,37], [54,40,95,37], [50,39,92,35], [54,41,96,37], [53,42,94,38],
    // MO14-2: on the planted keys the chest strap rises past the boot.
    // Seat the mail on the upper haunch, not down at the folded hock.
    [50,44,89,35], [52,38,94,31], [49,77,82,51], [48,92,65,49],
  ] },
};

// Use the same neutral cut throughout: the two seats above, not the horse's
// leg cycle, articulate it. MU5-1 has a breast alone; MU5-2 adds the cantle
// and MU5-3 keeps the mail skirt below the same attachment points.
const cuts = [
  { w: 34, h: 41, front: 18, row: 23 },
  { w: 103, h: 50, front: 86, row: 24 },
  { w: 105, h: 58, front: 87, row: 25 },
] as const;

export function earnedSteel(sink: WorldSink & Pick<PictureSink, 'part'>, frames: FrameBook, part: string, key: string,
  rank: number, _marks: readonly number[], stamp: Stamp): boolean {
  const cut = cuts[rank - 1];
  const fit = seats[part];
  if (!cut || !fit || !/^(gallop-[1-6]|halt-[12]|rear-[12])$/.test(key)) return false;
  const first = key.startsWith('gallop') ? 0 : key.startsWith('halt') ? 6 : 8;
  const [hip, flank, chest, breast] = fit.poses[first + Number(key.at(-1)) - 1]!;
  const name = 'mount-destrier/steel-' + rank + '-horse-gallop-1';
  const plate = frames(name);
  if (!plate || !frames(part + '/' + key)) return false;
  const dx = chest - hip, dy = breast - flank;
  const span = Math.hypot(dx, dy) / 69;
  // MU9-1: the bear has a continuous mail skirt below the stirrup.
  // Overlap two scallops of MU5-3's riveted cantle hem under the plates,
  // following the saddle line even when the bear stands up.
  if (part === 'ride-mount_war_bear' && rank === 3 && sink.part &&
      'w' in plate && plate.w === 105 && 'h' in plate && plate.h === 58) {
    const drop = 13 / (69 * span);
    for (const t of [.38, .62]) {
      stamp(name, hip + dx * t - dy * drop, flank + dy * t + dx * drop,
        105 * span, 58 * .86, Math.atan2(dy, dx), 20 / 105, 47 / 58,
        0xffffff, 1, 12 * span, 11 * .86);
    }
  }
  stamp(name, chest, breast, cut.w * span, cut.h * fit.depth, Math.atan2(dy, dx),
    cut.front / cut.w, cut.row / cut.h);
  return true;
}
