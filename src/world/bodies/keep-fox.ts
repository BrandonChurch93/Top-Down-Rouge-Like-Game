import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import type { BigPose } from './big/big';
import { FOX_PART, foxBody, foxMomentOf, saddlesOf } from './big/fox';
import { bigPainter } from './big/painter';

const part = 'command-la1/' + FOX_PART;
const mount = 'move-1';
const saddle = saddlesOf(FOX_PART).down[mount]!;
let rescue: WorldPainter | undefined;

// Resolve from the native keys, not the current act: the spill releases in
// its rest, and hitstop holds the pose of the blow, even on a rear throw.
function compact(pose: BigPose): BigPose {
  const key = pose.frame;
  if (key.startsWith('death-')) return { ...pose, frame: 'death-4' };
  if (key.startsWith('open-') || key.startsWith('headoff-') || key.startsWith('gore-recovery-'))
    return { ...pose, frame: 'open-1' };
  if (key.startsWith('gore-tell-')) return { ...pose, frame: 'gore-tell-3' };
  if (key.startsWith('gore-strike-')) return { ...pose, frame: 'gore-strike-1' };

  // Only the galloping boar needs a separate rider. Its own saddle,
  // not the absent stride's, anchors every one of the throwing cuts.
  const top = pose.over?.frame;
  const frame = top?.includes('-tell-') ? top.slice(0, -1) + '3'
    : top?.includes('-strike-') ? top : 'rider-ride-1';
  return { ...pose, frame: mount, over: { frame, dy: saddle } };
}

export function keepFoxFallback(look: string, form: string): WorldPainter | null {
  if (look !== 'enemy_la1_fox_plunder_rider' || form !== 'boss' ||
      !frameInfo(part + '/' + mount) || !frameInfo(part + '/rider-ride-1')) return null;
  if (!rescue) {
    const fox = foxBody();
    rescue = bigPainter({ ...fox, part, behind: undefined,
      poseAt: (at, now) => compact(fox.poseAt!(at, now)) }, frameInfo, foxMomentOf);
  }
  return rescue;
}
