import type { WorldSink } from '../../contracts/world';
import type { FrameBook } from './index';

type Stamp = (name: string, u: number, v: number, width: number, height: number, angle: number,
  ax: number, ay: number, tint?: number, alpha?: number) => void;

// Offsets from the tracked brow to the nape and from the haunch to the dock,
// in trimmed ride-mounts pixels. Rearing folds the neck independently of the rump.
type Roots = readonly [neckX: number, neckY: number, dockX: number, dockY: number];
type Fit = { mane: number; tail: number; stride: Roots; halt: Roots; rear1: Roots; rear2: Roots };
const fits: Record<string, Fit> = {
  'ride-mount_aurochs': {
    mane: .61, tail: .77, stride: [-13,-6,-5,-7], halt: [-12,-6,-9,-8],
    rear1: [-29,9,-5,0], rear2: [-26,13,-5,1],
  },
  'ride-mount_giant_boar': {
    mane: .69, tail: .64, stride: [-19,-12,1,-12], halt: [-24,-8,1,-11],
    rear1: [-28,3,1,-3], rear2: [-27,8,1,0],
  },
  'ride-mount_gryphon': {
    mane: .66, tail: .73, stride: [-19,-8,-10,-3], halt: [-20,-4,-12,-3],
    rear1: [-26,11,-15,3], rear2: [-22,14,-14,9],
  },
  // Below the antler beams, on the back edge of the white neck.
  'ride-mount_ninth': {
    mane: .55, tail: .56, stride: [-17,6,-5,-6], halt: [-14,7,-7,-12],
    rear1: [-12,16,-4,0], rear2: [-9,19,-4,9],
  },
  'ride-mount_sabre_cat': {
    mane: .63, tail: .85, stride: [-19,-10,5,-14], halt: [-16,-9,0,-15],
    rear1: [-22,9,-4,-10], rear2: [-19,13,-6,-12],
  },
  'ride-mount_war_bear': {
    mane: .61, tail: .49, stride: [-17,-7,4,-17], halt: [-15,-6,-2,-15],
    rear1: [-26,8,-5,-9], rear2: [-17,14,-5,-10],
  },
  'ride-mount_war_wolf': {
    mane: .65, tail: .92, stride: [-18,-9,0,-11], halt: [-16,-7,0,-9],
    rear1: [-24,9,1,-7], rear2: [-22,12,1,-4],
  },
  'ride-mount_wingless_drake': {
    mane: .75, tail: 1, stride: [-20,-9,-7,-11], halt: [-16,-6,-4,-9],
    rear1: [-25,9,-9,-3], rear2: [-20,13,-10,1],
  },
};

// The flowing locks lag the stride; use the pose key rather than a second clock.
type Pose = readonly [stance: 'stride' | 'halt' | 'rear1' | 'rear2', lock: number, crestAngle: number, tailAngle: number];
const poses: Record<string, Pose> = {
  'gallop-1': ['stride', 1, .26, -.13], 'gallop-2': ['stride', 2, .24, -.10],
  'gallop-3': ['stride', 3, .21, -.07], 'gallop-4': ['stride', 3, .19, -.04],
  'gallop-5': ['stride', 2, .22, -.08], 'gallop-6': ['stride', 1, .25, -.11],
  'halt-1': ['halt', 2, .12, -.65], 'halt-2': ['halt', 3, .07, -.76],
  'rear-1': ['rear1', 2, -.42, -.63], 'rear-2': ['rear2', 3, -.72, -.91],
};

export function earnedStorm(_sink: WorldSink, frames: FrameBook, part: string, key: string, rank: number,
  marks: readonly number[], stamp: Stamp): boolean {
  const fit = fits[part], pose = poses[key];
  if (!fit || !pose || !Number.isInteger(rank) || rank < 1 || rank > 3) return false;
  const [stance, lock, crestAngle, tailAngle] = pose;
  const prefix = `mount-destrier/storm-${rank}-`;
  const crest = prefix + 'mane-' + lock, tail = prefix + 'tail-' + lock;
  const maneFrame = frames(crest), tailFrame = frames(tail);
  if (!maneFrame || !tailFrame) return false;

  const [nx, ny, tx, ty] = fit[stance];
  const [brow, top, , , , , hip, flank] = marks;
  const neckScale = 98.534446 * fit.mane, dockScale = 98.534446 * fit.tail;
  // The Gryphon's tuft hangs below its folded wing even at full gallop.
  const drop = part === 'ride-mount_gryphon' && stance === 'stride' ? .65 : 0;
  stamp(tail, hip + tx, flank + ty, tailFrame.wL * dockScale, tailFrame.hL * dockScale,
    tailAngle - drop, tailFrame.ax, tailFrame.ay);
  // MO2-2 has a short, steep neck. Run the streaks down from behind the
  // horns instead of streaming back under the knight's gauntlet.
  const neck = part === 'ride-mount_aurochs' && (stance === 'stride' || stance === 'halt')
    ? crestAngle - .76 : crestAngle;
  stamp(crest, brow + nx, top + ny, maneFrame.wL * neckScale, maneFrame.hL * neckScale,
    neck, maneFrame.ax, maneFrame.ay);
  return true;
}
