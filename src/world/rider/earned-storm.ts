import type { WorldSink } from '../../contracts/world';
import type { FrameBook } from './index';
import { GRYPHON } from './gryphon-light';
import { gryphonCrest } from './gryphon-storm';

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
};

// MO14-2 has no mane. Follow the leading spine back to the saddle and
// the bony tail out to its tip, rather than hanging locks under the cape.
type Ridge = readonly [crestX: number, crestY: number, slope: number, tailX: number, tailY: number, sweep: number];
const drakeRidge: Record<string, Ridge> = {
  'gallop-1': [116,10,.65, 46,27,.28],
  'gallop-2': [113,10,.65, 44,29,.17],
  'gallop-3': [117,10,.65, 45,31,.10],
  'gallop-4': [113,10,.65, 45,33,.08],
  'gallop-5': [113,10,.65, 44,34,.04],
  'gallop-6': [111,10,.65, 44,32,.09],
  'halt-1': [100,10,.65, 39,42,.05],
  'halt-2': [107,10,.65, 40,36,.04],
  'rear-1': [78,6,-.32, 41,86,-.32],
  'rear-2': [58,9,-.57, 40,101,-.48],
};

// MU9-2 leaves the scaled tail below the lightning. The broad Storm III
// lock otherwise hides its entire free length under the Holy wing.
// Height of the top spines at the dock and slope toward the tip in MO14-2.
const stormSpines: Record<string, readonly [height: number, slope: number]> = {
  'gallop-1': [20, .23], 'gallop-2': [21, .08], 'gallop-3': [22, -.02],
  'gallop-4': [24, -.065], 'gallop-5': [27, -.16], 'gallop-6': [25, -.10],
  'halt-1': [35, -.04], 'halt-2': [30, -.03],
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

/** MU7 mane anchor in the trimmed mount frame, also the launch of Stormcrest. */
export function stormNeck(part: string, key: string, marks: readonly number[]) {
  if (part === GRYPHON) return gryphonCrest(key);
  const ridge = part === 'ride-mount_wingless_drake' && drakeRidge[key];
  if (ridge) return { x: ridge[0], y: ridge[1] };
  const fit = fits[part], pose = poses[key];
  if (!fit || !pose) return null;
  const [nx, ny] = fit[pose[0]];
  return { x: marks[0]! + nx, y: marks[1]! + ny };
}

export function earnedStorm(_sink: WorldSink, frames: FrameBook, part: string, key: string, rank: number,
  marks: readonly number[], stamp: Stamp): boolean {
  const fit = fits[part], pose = poses[key];
  if (part === GRYPHON && pose && Number.isInteger(rank) && rank >= 1 && rank <= 3) {
    const body = frames(part + '/' + key);
    if (!body) return false;
    stamp(`gryphon-storm/${rank}/${key}`, 0, 0, body.wL * 98.534446, body.hL * 98.534446, 0, 0, 0);
    return true;
  }
  const ridge = part === 'ride-mount_wingless_drake' && drakeRidge[key];
  if ((!fit && !ridge) || !pose || !Number.isInteger(rank) || rank < 1 || rank > 3) return false;
  const [stance, lock, crestAngle, tailAngle] = pose;
  const prefix = `mount-destrier/storm-${rank}-`;
  const crest = prefix + 'mane-' + lock, tail = prefix + 'tail-' + lock;
  const maneFrame = frames(crest), tailFrame = frames(tail);
  if (!maneFrame || !tailFrame) return false;

  if (ridge) {
    const [cx, cy, slope, tx, ty, sweep] = ridge;
    const spine = rank === 3 && stormSpines[key];
    if (spine) {
      // Leave only the outer sparks beyond the tip at the trimmed left edge.
      stamp(tail, tx, spine[0], (tx + 3) / tailFrame.ax, tailFrame.hL * 42, spine[1], tailFrame.ax, tailFrame.ay);
    } else {
      stamp(tail, tx, ty, tailFrame.wL * 100, tailFrame.hL * 66, sweep, tailFrame.ax, tailFrame.ay);
    }
    stamp(crest, cx, cy, maneFrame.wL * 64, maneFrame.hL * 43, slope, maneFrame.ax, .5);
    return true;
  }

  const [, , tx, ty] = fit[stance];
  const [, , , , , , hip, flank] = marks;
  const anchor = stormNeck(part, key, marks)!;
  const neckScale = 98.534446 * fit.mane, dockScale = 98.534446 * fit.tail;
  stamp(tail, hip + tx, flank + ty, tailFrame.wL * dockScale, tailFrame.hL * dockScale,
    tailAngle, tailFrame.ax, tailFrame.ay);
  // MO2-2 has a short, steep neck. Run the streaks down from behind the
  // horns instead of streaming back under the knight's gauntlet.
  const neck = part === 'ride-mount_aurochs' && (stance === 'stride' || stance === 'halt')
    ? crestAngle - .76 : crestAngle;
  stamp(crest, anchor.x, anchor.y, maneFrame.wL * neckScale, maneFrame.hL * neckScale,
    neck, maneFrame.ax, maneFrame.ay);
  return true;
}
