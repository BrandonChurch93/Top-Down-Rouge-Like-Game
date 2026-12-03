// The big painted bodies of LA1.1 (work/SAMPLE-MAP.md, P9): the Giant Boar Raider, the Siege-Breaker Ogre and
// the Ironclad Captain.
// Two doors, one list:
//   BODIES        the lines /root/bodies_builder's `installBodies()` names after its own (src/world/bodies/index.ts);
//   installBig()  the pack's install line (/root/sheets_builder's): names the same lines, safe to call twice,
//                 loads nothing.
// Each line hangs on its pack, so a body whose sheet is not loaded keeps the scene's stand-in.
import { frameInfo, paint } from '../../index';
import type { BodyLine } from '../index';
import type { FrameBook } from '../regular';
import { CAPTAIN_PART, captainBody } from './captain';
import type { EliteBody } from './elite';
import { elitePainter } from './elite';
import { GIANT_BOAR_PART, giantBody } from './giant';
import { OGRE_PART, ogreBody } from './ogre';
import type { BigBody } from './painter';
import { bigPainter } from './painter';
import { partKeys } from './plan';

let giant: BigBody | null = null;
/** The giant's body, made at the first asking: the data is read then and not when the file is loaded. */
function giantOnce(): BigBody {
  giant ??= giantBody(GIANT_BOAR_PART);
  return giant;
}

let ogre: BigBody | null = null;
function ogreOnce(): BigBody {
  ogre ??= ogreBody(OGRE_PART);
  return ogre;
}

let captain: EliteBody | null = null;
function captainOnce(): EliteBody {
  captain ??= captainBody(CAPTAIN_PART);
  return captain;
}

const GIANT = partKeys(GIANT_BOAR_PART);
const OGRE = partKeys(OGRE_PART);
const CAPTAIN = partKeys(CAPTAIN_PART);

export const BODIES: readonly BodyLine[] = [
  { pack: GIANT.pack, look: GIANT.look, form: GIANT.form, painter: (frames: FrameBook) => bigPainter(giantOnce(), frames) },
  { pack: OGRE.pack, look: OGRE.look, form: OGRE.form, painter: (frames: FrameBook) => bigPainter(ogreOnce(), frames) },
  { pack: CAPTAIN.pack, look: CAPTAIN.look, form: CAPTAIN.form, painter: (frames: FrameBook) => elitePainter(captainOnce(), frames) },
];

/** Name the big bodies' painters in the register. Answers how many lines were named. */
export function installBig(): number {
  for (const line of BODIES) paint(line.pack, 'enemy', line.look, line.form, line.painter(frameInfo));
  return BODIES.length;
}

export { giantBody, GIANT_BOAR_PART } from './giant';
export { ogreBody, OGRE_PART } from './ogre';
export { captainBody, CAPTAIN_PART } from './captain';
export { elitePainter, elitePoseAt, eliteMomentOf, eliteAttackOf } from './elite';
export type { EliteBody, EliteClips, EliteAttack, EliteMoment, ElitePose } from './elite';
export { bigPainter } from './painter';
export type { BigBody } from './painter';
export { bigPoseAt, bigMomentOf, deathTicks, attackOf } from './big';
export type { BigMoment, BigPose, BigClips, BigAttack, BigOwnClip } from './big';
